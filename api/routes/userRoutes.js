const requireLogin = require('../middlewares/requireLogin');

module.exports = (app, { userStore }) => {
  app.get('/users', async (req, res, next) => {
    try {
      const users = await userStore.listUsers();
      res.status(200).json(users);
    } catch (error) {
      next(error);
    }
  });

  app.get('/admins', requireLogin, async (req, res, next) => {
    try {
      res.set('Cache-Control', 'private, no-store');
      const admins = await userStore.listAdmins();
      res.status(200).json(admins);
    } catch (error) {
      next(error);
    }
  });
};
