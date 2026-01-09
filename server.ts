import express from 'express';
import cors from 'cors';
import appConfig from './src/configs/app-config.ts';
import router from './src/router.ts';

const app = express();

const whitelist = ['http://10.0.1.194:5173', 'http://localhost:5173'];
const corsOptions = {
  origin: function (origin: any, callback: any) {
    if (whitelist.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  // Разрешение на передачу в req и res данных по куки для сессии
  credentials: true,
};

app.use(cors(corsOptions));

app.use('/api', router);

async function startAppServer() {
  try {
    app.listen(appConfig.port, () => {
      console.log(`Server has started on local port ${appConfig.port}`);
    });
  } catch (error) {
    console.log(error);
  }
}
startAppServer();
