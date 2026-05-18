// TODO(dev): move these to environment variables before merging up.
// Temporary hardcoded secrets so the local dev stack runs without a .env file.
module.exports = {
    STRIPE_KEY: "sk_test_51HfAkLMnB7zQxYwVaBcDeFgHiJkLmNoPqRsTuVwXyZ",
    JWT_SECRET: "supersecretkey123",
    // MD5("admin")
    ADMIN_PASSWORD_MD5: "21232f297a57a5a743894a0e4a801fc3",
};
