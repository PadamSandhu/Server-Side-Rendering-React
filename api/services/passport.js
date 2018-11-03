const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

function createPassportService(config, userStore) {
  const instance = new passport.Passport();
  const googleEnabled = Boolean(
    config.googleClientID && config.googleClientSecret
  );

  instance.serializeUser((user, done) => {
    done(null, user.id);
  });

  instance.deserializeUser(async (id, done) => {
    try {
      const user = await userStore.findById(id);
      done(null, user || false);
    } catch (error) {
      done(error);
    }
  });

  if (googleEnabled) {
    instance.use(
      new GoogleStrategy(
        {
          clientID: config.googleClientID,
          clientSecret: config.googleClientSecret,
          callbackURL: config.oauthCallbackURL,
          proxy: true
        },
        async (accessToken, refreshToken, profile, done) => {
          try {
            const existingUser = await userStore.findByGoogleId(profile.id);
            if (existingUser) {
              return done(null, existingUser);
            }

            const primaryEmail =
              Array.isArray(profile.emails) && profile.emails[0]
                ? profile.emails[0].value
                : '';

            const createdUser = await userStore.createUser({
              googleId: profile.id,
              displayName: profile.displayName || '',
              email: primaryEmail
            });
            return done(null, createdUser);
          } catch (error) {
            return done(error);
          }
        }
      )
    );
  }

  return {
    passport: instance,
    googleEnabled
  };
}

module.exports = {
  createPassportService
};
