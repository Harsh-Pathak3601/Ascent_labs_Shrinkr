import {
  createShortLink,
  deleteUserLink,
  generateLinkQrDataUrl,
  generateLinkQrPngBuffer,
  getUserLinkById,
  listUserLinks,
  toggleUserLinkActive,
  updateUserLink,
} from '../services/linkService.js';

export async function shortenPublicOrAuth(req, res, next) {
  try {
    const userId = req.user ? req.user._id : null;
    const link = await createShortLink(userId, req.body);
    res.status(201).json({
      success: true,
      data: { link },
    });
  } catch (err) {
    next(err);
  }
}

export async function createLink(req, res, next) {
  try {
    const link = await createShortLink(req.user._id, req.body);
    res.status(201).json({
      success: true,
      data: { link },
    });
  } catch (err) {
    next(err);
  }
}

export async function listLinks(req, res, next) {
  try {
    const result = await listUserLinks(req.user._id, req.validatedQuery);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function getLink(req, res, next) {
  try {
    const link = await getUserLinkById(req.user._id, req.params.id);
    res.status(200).json({
      success: true,
      data: { link },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateLink(req, res, next) {
  try {
    const link = await updateUserLink(req.user._id, req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: { link },
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteLink(req, res, next) {
  try {
    await deleteUserLink(req.user._id, req.params.id);
    res.status(200).json({
      success: true,
      message: 'Link deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}

export async function toggleLink(req, res, next) {
  try {
    const link = await toggleUserLinkActive(req.user._id, req.params.id);
    res.status(200).json({
      success: true,
      data: { link },
    });
  } catch (err) {
    next(err);
  }
}

export async function getLinkQr(req, res, next) {
  try {
    const link = await getUserLinkById(req.user._id, req.params.id);
    if (req.query.format === 'png') {
      const pngBuffer = await generateLinkQrPngBuffer(link.shortUrl);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', `attachment; filename="shrinkr-${link.shortCode}.png"`);
      return res.send(pngBuffer);
    }

    const dataUrl = await generateLinkQrDataUrl(link.shortUrl);
    return res.status(200).json({
      success: true,
      data: {
        shortUrl: link.shortUrl,
        qrDataUrl: dataUrl,
      },
    });
  } catch (err) {
    next(err);
  }
}
