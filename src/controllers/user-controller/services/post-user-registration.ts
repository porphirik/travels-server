import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';
import { base64Decode } from '../../../lib/encoding.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function postUserRegistration(req: any, res: any, _next?: Function) {
  try {
    if (Object.keys(req.body).length > 0) {
      const USERS_TABLE = 'travels.users_info';
      const USER_ID_COLUMN = 'user_id';
      let actualUserId: number = 1;

      // Ищем пропуски в списке user_id, если находим - восстанавливаем, если нет - используем очередной
      const userIds = await pool.query(
        `SELECT ${USER_ID_COLUMN} FROM ${USERS_TABLE} ORDER BY ${USER_ID_COLUMN} ASC`,
      );
      if (userIds.rows.length > 0) {
        if (userIds.rows.length > 1) {
          const userIdsArray: Array<number> = [];
          for (const item of userIds.rows) {
            userIdsArray.push(item.user_id);
          }
          for (let i = 0; i < userIdsArray.length - 1; i++) {
            const difference: number = userIdsArray[i + 1] - userIdsArray[i];
            if (difference > 1) {
              actualUserId = userIdsArray[i] + 1;
              break;
            } else actualUserId = userIdsArray[userIdsArray.length - 1] + 1;
          }
        } else actualUserId = 2;
      } else actualUserId = 1;

      // console.log(req.body);

      // Логин и пароль декодируются при проверке на вредоносный html в catch-bad-html-middleware.ts
      // const login: string = base64Decode(atob(req.body.login));
      // const password: string = base64Decode(atob(req.body.password));
      const login: string = req.body.login;
      const password: string = req.body.password;
      console.log(login, password);
      const first_name: string = req.body.first_name;
      const last_name: string = req.body.last_name;
      const organization: string = req.body.organization;
      const telephone: string = req.body.telephone;
      const email: string = req.body.email;

      const poolQueryArgsArr: Array<string> = [
        `${login}`,
        `${password}`,
        `${first_name}`,
        `${last_name}`,
        `${organization}`,
        `${telephone}`,
        `${email}`,
      ];

      const nowServerDate: Date = new Date();
      // Позволяет использовать Date.parse(string)
      const reg_date: string = `${nowServerDate}`;
      // console.log(reg_date);
      // console.log(`${new Date(Date.parse(reg_date))}`);

      const LOGIN_COLUMN = 'login';
      const PASSWORD_COLUMN = 'password';
      const FIRST_NAME_COLUMN = 'first_name';
      const LAST_NAME_COLUMN = 'last_name';
      const ORGANIZATION_COLUMN = 'organization';
      const TELEPHONE_COLUMN = 'telephone';
      const EMAIL_COLUMN = 'email';
      const REG_DATE_COLUMN = 'reg_date';
      // const USER_ROLE_COLUMN = 'role_desc';

      // Чтобы postgres смог использовать crypto-функцию необходимо в запросе (один раз, через query tool) к используемой БД указать: CREATE EXTENSION pgcrypto;
      // Пример дальнейшей проверки хэшированного в БД пароля (pswhash):
      // SELECT (pswhash = crypt('entered password from user', pswhash)) AS pswmatch FROM ... ;
      // Этот запрос возвращает true, если введённый пароль правильный.
      // Или для проверки пользователя:
      // `
      //   SELECT ${LOGIN_COLUMN} FROM ${USERS_TABLE}
      //   WHERE ${LOGIN_COLUMN} = '${login}' AND ${PASSWORD_COLUMN} = crypt('${password}', ${PASSWORD_COLUMN})
      //   `;
      const regDbQuery = `
          INSERT INTO ${USERS_TABLE} (${USER_ID_COLUMN}, ${LOGIN_COLUMN}, ${PASSWORD_COLUMN}, ${FIRST_NAME_COLUMN}, ${LAST_NAME_COLUMN}, ${ORGANIZATION_COLUMN}, ${TELEPHONE_COLUMN}, ${EMAIL_COLUMN}, ${REG_DATE_COLUMN})
          VALUES (${actualUserId}, $1, crypt($2, gen_salt('bf')), $3, $4, $5, $6, $7, '${reg_date}')
          `;
      await pool.query(regDbQuery, poolQueryArgsArr);
      // const regDbQuery = `
      //     INSERT INTO ${USERS_TABLE} (${USER_ID_COLUMN}, ${LOGIN_COLUMN}, ${PASSWORD_COLUMN}, ${FIRST_NAME_COLUMN}, ${LAST_NAME_COLUMN}, ${ORGANIZATION_COLUMN}, ${TELEPHONE_COLUMN}, ${EMAIL_COLUMN}, ${REG_DATE_COLUMN})
      //     VALUES (${actualUserId}, '${login}', crypt('${password}', gen_salt('bf')), '${first_name}', '${last_name}', '${organization}', '${telephone}', '${email}', '${reg_date}')
      //     `;
      // await pool.query(regDbQuery);
      console.log('User registration was successful');
      res.status(200);
      return res.end();
    } else throw new Error('Request body is empty');
  } catch (error) {
    // console.log(error?.code);
    res.type('text/plain; charset=UTF-8');
    // Ошибка возникает при попытке зарегистрировать дубликат primary key (login)
    if (error?.code === '23505') {
      // Считается фронтом, юзер получит соответствующее предупреждение
      res.status(418);
      console.log('Такой логин уже был зарегистрирован!');
      return res.send('Такой логин уже был зарегистрирован!');
    } else {
      res.status(500);
      console.log(error.message);
      // return res.send('Ошибка при обращении к базе данных');
      return res.send(error.message);
    }
  }
}

export default postUserRegistration;
