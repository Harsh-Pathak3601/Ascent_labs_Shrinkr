import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Link } from '../src/models/Link.js';

let mongod;
let userAToken;
let userBToken;
let createdLinkId;
let createdShortCode;

before(async () => {
  process.env.NODE_ENV = 'test';
  mongod = await MongoMemoryServer.create();
  await connectDatabase(mongod.getUri());
});

after(async () => {
  await disconnectDatabase();
  if (mongod) await mongod.stop();
});

describe('SHRINKR Backend End-to-End Verification', () => {
  it('1. Health check succeeds', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
  });

  it('2-3. Registration and Login work without exposing passwordHash', async () => {
    const regA = await request(app).post('/api/auth/register').send({
      name: 'Alice Tester',
      email: 'alice@shrinkr.test',
      password: 'Password123!',
    });
    assert.equal(regA.status, 201);
    assert.ok(regA.body.data.token);
    assert.equal(regA.body.data.user.email, 'alice@shrinkr.test');
    assert.equal(regA.body.data.user.passwordHash, undefined);
    userAToken = regA.body.data.token;

    const regB = await request(app).post('/api/auth/register').send({
      name: 'Bob Tester',
      email: 'bob@shrinkr.test',
      password: 'Password123!',
    });
    assert.equal(regB.status, 201);
    userBToken = regB.body.data.token;

    const loginA = await request(app).post('/api/auth/login').send({
      email: 'alice@shrinkr.test',
      password: 'Password123!',
    });
    assert.equal(loginA.status, 200);
    assert.ok(loginA.body.data.token);
  });

  it('4. JWT authentication protects private routes and supports profile/password', async () => {
    const unauth = await request(app).get('/api/auth/me');
    assert.equal(unauth.status, 401);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.email, 'alice@shrinkr.test');

    const forgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'alice@shrinkr.test' });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.body.previewResetToken);

    const reset = await request(app).post('/api/auth/reset-password').send({
      token: forgot.body.previewResetToken,
      newPassword: 'NewPassword123!',
    });
    assert.equal(reset.status, 200);
  });

  it('5. URL shortening validates schemes and generates unique short codes', async () => {
    const unsafe = await request(app)
      .post('/api/links')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ originalUrl: 'javascript:alert(1)' });
    assert.equal(unsafe.status, 400);

    const valid = await request(app)
      .post('/api/links')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        originalUrl: 'https://www.example.com/products/electronics/mobile',
        title: 'Mobile Product Page',
      });
    assert.equal(valid.status, 201);
    assert.ok(valid.body.data.link.shortCode);
    createdLinkId = valid.body.data.link._id;
    createdShortCode = valid.body.data.link.shortCode;
  });

  it('6. Short URLs redirect (302) and record click analytics', async () => {
    const redir = await request(app)
      .get(`/${createdShortCode}`)
      .set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0');
    assert.equal(redir.status, 302);
    assert.equal(redir.headers.location, 'https://www.example.com/products/electronics/mobile');

    const linkCheck = await request(app)
      .get(`/api/links/${createdLinkId}`)
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(linkCheck.status, 200);
    assert.equal(linkCheck.body.data.link.totalClicks, 1);
    assert.equal(linkCheck.body.data.link.uniqueVisitors, 1);

    const analytics = await request(app)
      .get('/api/analytics?range=30d')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(analytics.status, 200);
    assert.equal(analytics.body.data.totalClicks, 1);
    assert.equal(analytics.body.data.impressionsTracked, false);
    assert.equal(analytics.body.data.ctr, null);

    // Granular analytics endpoints
    const [ov, cl, co, dv, br, rf, single] = await Promise.all([
      request(app).get('/api/analytics/overview?range=7d').set('Authorization', `Bearer ${userAToken}`),
      request(app).get('/api/analytics/clicks?range=7d').set('Authorization', `Bearer ${userAToken}`),
      request(app).get('/api/analytics/countries?range=7d').set('Authorization', `Bearer ${userAToken}`),
      request(app).get('/api/analytics/devices?range=7d').set('Authorization', `Bearer ${userAToken}`),
      request(app).get('/api/analytics/browsers?range=7d').set('Authorization', `Bearer ${userAToken}`),
      request(app).get('/api/analytics/referrers?range=7d').set('Authorization', `Bearer ${userAToken}`),
      request(app).get(`/api/analytics/links/${createdLinkId}?range=7d`).set('Authorization', `Bearer ${userAToken}`),
    ]);
    assert.equal(ov.status, 200);
    assert.equal(cl.status, 200);
    assert.equal(co.status, 200);
    assert.equal(dv.status, 200);
    assert.equal(dv.body.data.devices[0].label, 'Desktop');
    assert.equal(br.status, 200);
    assert.equal(br.body.data.browsers[0].label, 'Chrome');
    assert.equal(rf.status, 200);
    assert.equal(single.status, 200);

    // User data isolation on analytics
    const userBAnalytics = await request(app)
      .get(`/api/analytics/links/${createdLinkId}?range=30d`)
      .set('Authorization', `Bearer ${userBToken}`);
    assert.equal(userBAnalytics.status, 403);
  });

  it('7. Custom aliases reject reserved words, reject duplicates, and allow editing', async () => {
    const reserved = await request(app)
      .post('/api/links')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ originalUrl: 'https://example.com', customAlias: 'admin' });
    assert.equal(reserved.status, 409);

    const custom = await request(app)
      .post('/api/links')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ originalUrl: 'https://example.com/portfolio', customAlias: 'portfolio' });
    assert.equal(custom.status, 201);
    assert.equal(custom.body.data.link.shortCode, 'portfolio');

    const dup = await request(app)
      .post('/api/links')
      .set('Authorization', `Bearer ${userBToken}`)
      .send({ originalUrl: 'https://example.com/other', customAlias: 'portfolio' });
    assert.equal(dup.status, 409);

    const edited = await request(app)
      .patch(`/api/links/${custom.body.data.link._id}`)
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ customAlias: 'my-portfolio' });
    assert.equal(edited.status, 200);
    assert.equal(edited.body.data.link.shortCode, 'my-portfolio');
  });

  it('8 & 12. Link management APIs (list, filter, toggle, ownership, delete) work', async () => {
    const list = await request(app)
      .get('/api/links?page=1&limit=10&sort=most_clicks')
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(list.status, 200);
    assert.ok(list.body.data.items.length >= 2);

    // Ownership check: User B cannot access or modify User A's link
    const forbiddenGet = await request(app)
      .get(`/api/links/${createdLinkId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    assert.equal(forbiddenGet.status, 403);

    const forbiddenDelete = await request(app)
      .delete(`/api/links/${createdLinkId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    assert.equal(forbiddenDelete.status, 403);

    const toggled = await request(app)
      .post(`/api/links/${createdLinkId}/toggle`)
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(toggled.status, 200);
    assert.equal(toggled.body.data.link.isActive, false);
  });

  it('9. Expired links return 410 and do not redirect', async () => {
    const expLink = await request(app)
      .post('/api/links')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        originalUrl: 'https://example.com/promo',
        customAlias: 'flash-sale',
        expirationPreset: '1d',
      });
    assert.equal(expLink.status, 201);

    // Force expiresAt into the past in DB to verify expiration enforcement
    await Link.updateOne(
      { _id: expLink.body.data.link._id },
      { $set: { expiresAt: new Date(Date.now() - 60000) } }
    );

    const res = await request(app)
      .get('/flash-sale')
      .set('Accept', 'application/json');
    assert.equal(res.status, 410);
  });

  it('10. Password-protected links hide destination until verified', async () => {
    const prot = await request(app)
      .post('/api/links')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        originalUrl: 'https://example.com/secret-doc',
        customAlias: 'secret-doc',
        password: 'vault-pass',
      });
    assert.equal(prot.status, 201);
    assert.equal(prot.body.data.link.hasPassword, true);
    assert.equal(prot.body.data.link.passwordHash, undefined);

    const gate = await request(app)
      .get('/secret-doc')
      .set('Accept', 'application/json');
    assert.equal(gate.status, 401);
    assert.equal(gate.body.requiresPassword, true);
    assert.equal(gate.body.originalUrl, undefined);

    const wrong = await request(app)
      .post('/secret-doc/verify')
      .send({ password: 'wrong' });
    assert.equal(wrong.status, 401);

    const right = await request(app)
      .post('/secret-doc/verify')
      .send({ password: 'vault-pass' });
    assert.equal(right.status, 200);
    assert.equal(right.body.data.originalUrl, 'https://example.com/secret-doc');
  });

  it('11. QR code generation returns data URL and PNG buffer', async () => {
    const qrJson = await request(app)
      .get(`/api/links/${createdLinkId}/qr`)
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(qrJson.status, 200);
    assert.ok(qrJson.body.data.qrDataUrl.startsWith('data:image/png;base64,'));

    const qrPng = await request(app)
      .get(`/api/links/${createdLinkId}/qr?format=png`)
      .set('Authorization', `Bearer ${userAToken}`);
    assert.equal(qrPng.status, 200);
    assert.equal(qrPng.headers['content-type'], 'image/png');
  });

  it('12. NoSQL injection operators are sanitized and account deletion cleans up', async () => {
    const inj = await request(app)
      .post('/api/auth/login')
      .send({ email: { $ne: '' }, password: 'Password123!' });
    assert.equal(inj.status, 400);

    const delAcc = await request(app)
      .delete('/api/auth/account')
      .set('Authorization', `Bearer ${userBToken}`);
    assert.equal(delAcc.status, 200);
  });
});
