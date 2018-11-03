module.exports = (app, { passport, googleEnabled }) => {
  const ensureOAuthConfigured = (req, res, next) => {
    if (!googleEnabled) {
      return res.status(503).json({ error: 'Google OAuth is not configured' });
    }
    return next();
  };

  app.get(
    '/auth/google',
    ensureOAuthConfigured,
    passport.authenticate('google', {
      scope: ['profile', 'email']
    })
  );

  app.get(
    '/auth/google/callback',
    ensureOAuthConfigured,
    passport.authenticate('google', { failureRedirect: '/' }),
    (req, res) => {
      res.redirect('/');
    }
  );

  app.get(
    '/api/auth/google/callback',
    ensureOAuthConfigured,
    passport.authenticate('google', { failureRedirect: '/' }),
    (req, res) => {
      res.redirect('/');
    }
  );

  app.get('/logout', (req, res) => {
    if (typeof req.logout === 'function') {
      req.logout();
    }
    req.session = null;
    res.redirect('/');
  });

  app.get('/current_user', (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.status(200).json(req.user || null);
  });
};
