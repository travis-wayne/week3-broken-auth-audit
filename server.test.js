import assert from 'node:assert/strict';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import { app, JWT_SECRET } from './server.js';

function listen() {
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function login(baseUrl, username) {
  const response = await fetch(`${baseUrl}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });

  assert.equal(response.status, 200);
  return response.json();
}

test('patched auth service closes the three planted flaws', async () => {
  const { server, baseUrl } = await listen();

  try {
    const { access_token: studentToken } = await login(baseUrl, 'student');
    const decoded = jwt.decode(studentToken);

    assert.equal(decoded.username, 'student');
    assert.equal(decoded.role, 'user');
    assert.equal(typeof decoded.exp, 'number');

    const forgedAdminToken = jwt.sign(
      { sub: 1, username: 'student', role: 'admin' },
      'secret',
      { algorithm: 'HS256', expiresIn: '1h' },
    );

    const forgedResponse = await fetch(`${baseUrl}/admin/dashboard`, {
      headers: { Authorization: `Bearer ${forgedAdminToken}` },
    });

    assert.equal(forgedResponse.status, 401);

    const expiredToken = jwt.sign(
      { sub: 1, username: 'student', role: 'user' },
      JWT_SECRET,
      { algorithm: 'HS256', expiresIn: '-1s' },
    );

    const expiredResponse = await fetch(`${baseUrl}/profile`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });

    assert.equal(expiredResponse.status, 401);

    const validationResponse = await fetch(`${baseUrl}/validate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${studentToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ user_id: 2 }),
    });

    assert.equal(validationResponse.status, 200);
    assert.deepEqual(await validationResponse.json(), {
      valid: true,
      identity: {
        id: 1,
        username: 'student',
        role: 'user',
      },
    });
  } finally {
    server.close();
  }
});
