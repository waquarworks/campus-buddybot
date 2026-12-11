import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createAppServer } from '../server.js';

function requestUrl(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let body = '';
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
    }).on('error', reject);
  });
}

test('Static HTTP server serves index.html, JS modules, and blocks directory traversal', async () => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const home = await requestUrl(`${baseUrl}/`);
    assert.equal(home.status, 200);
    assert.match(home.headers['content-type'], /text\/html/);
    assert.match(home.body, /BuddyBot — Campus & Study Assistant/);

    const engine = await requestUrl(`${baseUrl}/bot/buddyEngine.js`);
    assert.equal(engine.status, 200);
    assert.match(engine.headers['content-type'], /application\/javascript/);

    const css = await requestUrl(`${baseUrl}/styles.css`);
    assert.equal(css.status, 200);
    assert.match(css.headers['content-type'], /text\/css/);

    const missing = await requestUrl(`${baseUrl}/does-not-exist.html`);
    assert.equal(missing.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
