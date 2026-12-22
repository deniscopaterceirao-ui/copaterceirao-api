import { config as configDotenv } from 'dotenv';
configDotenv();

export default {
  secret_key: process.env.SECRET_KEY,
  db_username: process.env.USER_DB_COPATERCEIRAO,
  db_host: process.env.HOST_DB_COPATERCEIRAO,
  db_password: process.env.PASSWORD_DB_COPATERCEIRAO,
  db_database: process.env.DATABASE_DB_COPATERCEIRAO,
  db_port: process.env.PORT_DB_COPATERCEIRAO,
  db_url: process.env.DATABASE_URL,
  email: process.env.EMAIL,
  passwordEmail: process.env.PASS_EMAIL,
  aws: {
    region: process.env.REGION_AWS,
    userKey: process.env.USER_KEY_AWS,
    userSecret: process.env.USER_SECRET_AWS,
    bucket: process.env.BUCKET_AWS,
  },
};
