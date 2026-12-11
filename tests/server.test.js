import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createAppServer } from '../server.js';

function requestUrl(url, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method: options.method || 'GET', headers: options.headers || {} }, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

test('Static HTTP server serves HelpingBuddy HTML, JS modules, and /api/db persistence', async () => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'buddybot-db-'));
  const tempDb = path.join(tempDir, 'user-db.json');
  const server = createAppServer(undefined, tempDb);

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const home = await requestUrl(`${baseUrl}/`);
    assert.equal(home.status, 200);
    assert.match(home.headers['content-type'], /text\/html/);
    assert.match(home.body, /HelpingBuddy \(BuddyBot\)/);

    const engine = await requestUrl(`${baseUrl}/bot/buddyEngine.js`);
    assert.equal(engine.status, 200);
    assert.match(engine.headers['content-type'], /application\/javascript/);

    const store = await requestUrl(`${baseUrl}/db/campusStore.js`);
    assert.equal(store.status, 200);
    assert.match(store.headers['content-type'], /application\/javascript/);

    const css = await requestUrl(`${baseUrl}/styles.css`);
    assert.equal(css.status, 200);
    assert.match(css.headers['content-type'], /text\/css/);

    // Verify /api/db PUT and GET
    const initialDb = await requestUrl(`${baseUrl}/api/db`);
    assert.equal(initialDb.status, 200);
    assert.equal(initialDb.body, 'null');

    const samplePayload = { profile: { name: 'Aarav', faculty: 'Engineering & Tech' }, exams: [] };
    const putRes = await requestUrl(`${baseUrl}/api/db`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(samplePayload)
    });
    assert.equal(putRes.status, 200);

    const readBack = await requestUrl(`${baseUrl}/api/db`);
    assert.equal(readBack.status, 200);
    assert.equal(JSON.parse(readBack.body).profile.name, 'Aarav');

    const missing = await requestUrl(`${baseUrl}/does-not-exist.html`);
    assert.equal(missing.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});
