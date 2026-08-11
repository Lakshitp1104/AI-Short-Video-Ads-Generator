import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: "https://9d6c5441e328047ae65733515df7e4e9@o4511863225188352.ingest.us.sentry.io/4511863342432256",
  environment: process.env.NODE_ENV || "development",
  tracesSampleRate: 1.0,
  dataCollection: {
    // To disable sending user data and HTTP bodies, uncomment the lines below. For more info visit:
    // https://docs.sentry.io/platforms/javascript/guides/node/configuration/options/#dataCollection
    // userInfo: false,
    // httpBodies: [],
  },
});