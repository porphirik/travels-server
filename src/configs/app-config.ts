import dotenv from 'dotenv';
// import test from './test.js';
// console.log(test.a);
dotenv.config();
// console.log(process.env);
export default {
  port: Number(process.env.SFFTDT_PORT) || 5442,
  dataFolder: process.env.SFFTDT_DATA_FOLDER || 'D:/projects/travels/data',
  // auth: {
  //   getDomain() {
  //     return `http://${this.host}:${this.port}`;
  //   },
  //   host: process.env.SFFTDT_AUTH_HOST || 'localhost',
  //   port: Number(process.env.SFFTDT_AUTH_PORT) || 8080,
  // },
  db: {
    host: process.env.SFFTDT_DB_HOST || 'localhost',
    port: Number(process.env.SFFTDT_DB_PORT) || 5432,
    database: process.env.SFFTDT_DB_NAME || 'db_travels',
  },
};
