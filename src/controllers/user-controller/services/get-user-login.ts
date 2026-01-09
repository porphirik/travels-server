import pg from 'pg';
import chalk from 'chalk';
import pgPoolConfig from '../../../configs/db-connection-config.ts';
import { base64Decode } from '../../../lib/encoding.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getUserLogin(req: any, res: any, _next?: Function) {
  try {
    const authHeader: string = req.headers?.authorization;
    if (!authHeader) {
      req.session.destroy();
      console.log('Данные для авторизации не предоставлены');
      throw new Error('Данные для авторизации не предоставлены');
    }
    if (!authHeader.startsWith('Basic')) {
      console.log('Заголовок авторизации некорректен');
      throw new Error('Заголовок авторизации некорректен');
    }
    // На входе: 'Basic login:password'. где отдельно 'login' и отдельно 'password' - под btoa и base64js
    const logPassStr: string = authHeader.split(' ')[1];
    const encodingLogin = logPassStr.split(':')[0];
    const encodingPassword = logPassStr.split(':')[1];
    const login = base64Decode(atob(encodingLogin));
    const password = base64Decode(atob(encodingPassword));
    const USERS_TABLE = 'travels.users_info';
    const LOGIN_COLUMN = 'login';
    const PASSWORD_COLUMN = 'password';

    const poolQueryArgsArrForIdent: Array<string> = [`${login}`];
    const identDbQuery = `
    SELECT ${LOGIN_COLUMN} FROM ${USERS_TABLE}
    WHERE ${LOGIN_COLUMN} = $1
    `;
    const identDbData = await pool.query(identDbQuery, poolQueryArgsArrForIdent);
    if (identDbData.rows.length === 0) {
      res.type('text/plain; charset=UTF-8');
      res.status(406);
      return res.send('Пользователь не был зарегистрирован');
    }

    const poolQueryArgsArrForAuth: Array<string> = [`${login}`, `${password}`];
    // Чтобы postgres смог использовать crypto-функцию необходимо в запросе (один раз, через query tool) к используемой БД указать: CREATE EXTENSION pgcrypto;
    const authDbQuery = `
    SELECT ${LOGIN_COLUMN} FROM ${USERS_TABLE}
    WHERE ${LOGIN_COLUMN} = $1 AND ${PASSWORD_COLUMN} = crypt($2, ${PASSWORD_COLUMN})
    `;
    const authDbData = await pool.query(authDbQuery, poolQueryArgsArrForAuth);
    // console.log(data.rows);
    if (authDbData.rows.length === 0) {
      res.type('text/plain; charset=UTF-8');
      res.status(401);
      return res.send(`Неверный пароль для ${login}`);
    }

    const LOGIN_DATE_COLUMN = 'last_visit';
    const nowServerDate: Date = new Date();
    // Позволяет использовать Date.parse(string)
    const last_visit: string = `${nowServerDate}`;
    const poolQueryArgsArrForLogDate: Array<string> = [`${login}`, `${last_visit}`];
    const logDateDbQuery = `
        UPDATE ${USERS_TABLE}
        SET ${LOGIN_DATE_COLUMN} = $2
        WHERE ${LOGIN_COLUMN} = $1
        `;
    await pool.query(logDateDbQuery, poolQueryArgsArrForLogDate);

    const LOGIN_ROLE_COLUMN = 'role_desc';
    const poolQueryArgsArrForRoles: Array<string> = [`${login}`];
    const getRoleFromDbQuery: string = `SELECT ${LOGIN_ROLE_COLUMN} FROM ${USERS_TABLE} WHERE ${LOGIN_COLUMN} = $1`;
    const queryResult: any = await pool.query(getRoleFromDbQuery, poolQueryArgsArrForRoles);
    // console.log(queryResult.rows);
    const userRoleDesc: string = queryResult.rows[0].role_desc;
    let userRole: string;
    switch (userRoleDesc) {
      case 'miles':
        userRole = 'default';
        break;
      case 'imaginifer':
        userRole = 'default';
        break;
      case 'tubercularius':
        userRole = 'default';
        break;
      case 'signifer':
        userRole = 'default';
        break;
      case 'aquilifer':
        userRole = 'default';
        break;
      case 'decurio':
        userRole = 'editor';
        break;
      case 'tesserarius':
        userRole = 'editor';
        break;
      case 'optio':
        userRole = 'editor';
        break;
      case 'centurio':
        userRole = 'editor';
        break;
      case 'primus_pilus':
        userRole = 'editor';
        break;
      case 'tribunus_angusticlavius':
        userRole = 'superuser';
        break;
      case 'praefectus_castrorum':
        userRole = 'superuser';
        break;
      case 'legatus_legionis':
        userRole = 'superuser';
        break;
      case 'tribunus_laticlavius':
        userRole = 'superuser';
        break;
      default:
        console.log('failed getting user role from DB');
        res.type('text/plain; charset=UTF-8');
        res.status(403);
        return res.send('Ошибка авторизации. БД не содержит данные о правах пользователя.');
    }
    req.session.user = login;
    console.log('User login was successful by', chalk.green(`${login}`));
    res.status(200);
    return res.json({ user: login, role: userRole });
  } catch (error) {
    res.type('text/plain; charset=UTF-8');
    res.status(500);
    console.log(error.message);
    return res.send(error.message);
  }
}

export default getUserLogin;
