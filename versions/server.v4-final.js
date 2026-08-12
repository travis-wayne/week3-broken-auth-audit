const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');

const app = express();
app.use(bodyParser.json());

// Fix 1: use an environment secret, with a random local-development fallback.
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const users = {
  student: { id: 1, role: 'user' },
  admin: { id: 2, role: 'admin' },
};

app.post('/login', (req, res) => {
  const { username } = req.body;
  const user = users[username];

  if (!user) return res.status(401).json({ error: 'unknown user' });

  // Fix 2: expire access tokens after one hour.
  const token = jwt.sign(
    { sub: user.id, username: user.username || username, role: user.role },
    JWT_SECRET,
    { algorithm: 'HS256', expiresIn: '1h' },
  );

  res.json({ access_token: token });
});

app.get('/profile', (req, res) => {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const payload = jwt.verify(token, JWT_SECRET); // verifies, but never checks expiry
    res.json({ profile: payload });
  } catch {
    res.status(401).json({ error: 'invalid' });
  }
});

app.post('/validate', (req, res) => {
  try {
    const token = req.headers.authorization.split(' ')[1];

    // Fix 3: use only the identity from the verified token.
    const payload = jwt.verify(token, JWT_SECRET);
    const user = Object.values(users).find((candidate) => candidate.id === payload.sub);

    if (!user) return res.status(401).json({ error: 'invalid' });

    res.json({ valid: true, identity: user });
  } catch {
    res.status(401).json({ error: 'invalid' });
  }
});

app.get('/admin/dashboard', (req, res) => {
  try {
    const token = req.headers.authorization.split(' ')[1];
    const payload = jwt.verify(token, JWT_SECRET);

    if (payload.role !== 'admin') {
      return res.status(403).json({ error: 'forbidden' });
    }

    res.json({ dashboard: 'welcome, administrator' });
  } catch {
    res.status(401).json({ error: 'invalid' });
  }
});

app.listen(3002, () =>
  console.log('Broken auth service on http://localhost:3002'),
);
