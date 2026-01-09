import session from 'express-session';
import sessionFileStore from 'session-file-store';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const sessionsDir = path.join(`${__dirname}`, '../../', 'sessions');
// console.log(sessionsDir);

const FileStore = sessionFileStore(session);
const sessionMidlware = session({
  store: new FileStore({
    logFn: () => {} /* Сообщения журнала. По умолчанию console.log */,
    path: sessionsDir /* По умолчанию./sessions */,
  }) /* экземпляр хранилища для сессии */,
  secret:
    process.env['SFFTDT_SESSION_SECRET'] ||
    'topsecret1234' /* подпись для уникального идентификатора сессии, записываемого в cookie */,
  resave: true /* перезаписывать сессию каждый раз */,
  saveUninitialized: false /* пустые сессии не попадут в хранилище */,
  name: 'travels.connect.sid' /* имя для идентификатора сесии в куки (для req и res) */,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24, // 24h - время жизни куки-файла
    // sameSite: 'none', // requires secure
    // secure: true, // https only
    // samesite: 'lax' // cors cookie only for GET reqs
  },
});
/* Чтобы хранилище могло быть синхронизировано с браузером клиента в запросах, его использующих, обязательно необходимо разрешать обмен куки.
В axios это параметр withCredentials: true. Если используется миддлвейр на CORS - так же необходима опция credentials: true. */
/* Сейчас сессия перезаписывается (куки теряются). В последствие желательно использовать БД для сессий. */

export default sessionMidlware;
