import {
  findLinkForRedirect,
  isLinkExpired,
  recordLinkClick,
  verifyLinkPassword,
} from '../services/redirectService.js';

function renderWarmHtmlPage({ title, heading, message, bodyHtml = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — SHRINKR</title>
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #FFF8E8; color: #563729; display: flex; min-height: 100vh; align-items: center; justify-content: center; padding: 24px; }
    .card { max-width: 440px; width: 100%; background: #FFFDF7; border: 1px solid rgba(86,55,41,0.16); border-radius: 20px; padding: 32px; box-shadow: 0 14px 32px rgba(86,55,41,0.1); text-align: center; }
    .brand { font-weight: 800; letter-spacing: 0.06em; font-size: 13px; color: #D76B36; margin-bottom: 12px; }
    h1 { margin: 0 0 10px; font-size: 24px; }
    p { margin: 0 0 20px; font-size: 14px; color: #7D5B4B; line-height: 1.5; }
    input { width: 100%; box-sizing: border-box; padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(86,55,41,0.22); background: #FFFBF2; color: #563729; font-size: 14px; margin-bottom: 12px; }
    button, a.btn { display: inline-block; width: 100%; box-sizing: border-box; padding: 12px 16px; border-radius: 12px; border: none; background: #D76B36; color: #FFF8E8; font-weight: 600; font-size: 14px; cursor: pointer; text-decoration: none; }
    button:hover, a.btn:hover { background: #C25A27; }
    .err { color: #B8412C; font-size: 13px; font-weight: 600; margin-bottom: 12px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand">SHRINKR</div>
    <h1>${heading}</h1>
    <p>${message}</p>
    ${bodyHtml}
  </div>
</body>
</html>`;
}

export async function handleRedirect(req, res, next) {
  try {
    const { shortCode } = req.params;
    const link = await findLinkForRedirect(shortCode);

    if (!link) {
      if (req.accepts(['html', 'json']) === 'json') {
        return res.status(404).json({ success: false, code: 'LINK_NOT_FOUND', message: 'Short link not found.' });
      }
      return res.status(404).send(
        renderWarmHtmlPage({
          title: 'Link Not Found',
          heading: 'Link not found',
          message: 'This short link does not exist or may have been removed.',
          bodyHtml: `<a class="btn" href="/">Go to SHRINKR</a>`,
        })
      );
    }

    if (isLinkExpired(link)) {
      if (req.accepts(['html', 'json']) === 'json') {
        return res.status(410).json({ success: false, code: 'LINK_EXPIRED', message: 'This link has expired or been deactivated.' });
      }
      return res.status(410).send(
        renderWarmHtmlPage({
          title: 'Link Expired',
          heading: 'This link has expired',
          message: 'The owner set an expiration or deactivated this short link.',
          bodyHtml: `<a class="btn" href="/">Back to SHRINKR</a>`,
        })
      );
    }

    if (link.hasPassword) {
      if (req.accepts(['html', 'json']) === 'json') {
        return res.status(401).json({
          success: false,
          code: 'PASSWORD_REQUIRED',
          message: 'This link is password-protected.',
          requiresPassword: true,
        });
      }
      return res.status(200).send(
        renderWarmHtmlPage({
          title: 'Password Required',
          heading: 'Protected link',
          message: 'Enter the password to continue to the destination URL.',
          bodyHtml: `
            <form method="POST" action="/${link.shortCode}/verify">
              <input type="password" name="password" placeholder="Enter link password" required />
              <button type="submit">Unlock &amp; Continue</button>
            </form>
          `,
        })
      );
    }

    await recordLinkClick(link, req);
    return res.redirect(302, link.originalUrl);
  } catch (err) {
    next(err);
  }
}

export async function handleVerifyLinkPassword(req, res, next) {
  try {
    const { shortCode } = req.params;
    const { password } = req.body;
    const link = await findLinkForRedirect(shortCode);

    if (!link) {
      return res.status(404).json({ success: false, code: 'LINK_NOT_FOUND', message: 'Short link not found.' });
    }
    if (isLinkExpired(link)) {
      return res.status(410).json({ success: false, code: 'LINK_EXPIRED', message: 'This link has expired.' });
    }

    const ok = await verifyLinkPassword(link, password || '');
    if (!ok) {
      if (req.headers['content-type']?.includes('application/x-www-form-urlencoded')) {
        return res.status(401).send(
          renderWarmHtmlPage({
            title: 'Incorrect Password',
            heading: 'Protected link',
            message: 'Enter the password to continue to the destination URL.',
            bodyHtml: `
              <div class="err">Incorrect password. Please try again.</div>
              <form method="POST" action="/${link.shortCode}/verify">
                <input type="password" name="password" placeholder="Enter link password" required />
                <button type="submit">Unlock &amp; Continue</button>
              </form>
            `,
          })
        );
      }
      return res.status(401).json({
        success: false,
        code: 'INVALID_LINK_PASSWORD',
        message: 'Incorrect link password.',
      });
    }

    await recordLinkClick(link, req);

    if (req.headers['content-type']?.includes('application/x-www-form-urlencoded')) {
      return res.redirect(302, link.originalUrl);
    }

    return res.status(200).json({
      success: true,
      data: { originalUrl: link.originalUrl },
    });
  } catch (err) {
    next(err);
  }
}
