import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getUserInfo(req: any, res: any, _next?: Function) {
  try {
    // Роли кейклока уже добавлены запрос мидлвейром check-user-roles-middleware.ts
    // return res.json(req?.roles);

    if (req?.session?.user) {
      const knockingUser: string = req.session.user;
      // console.log(knockingUser);
      const USERS_TABLE = 'travels.users_info';
      const LOGIN_COLUMN = 'login';
      const LOGIN_ROLE_COLUMN = 'role_desc';
      const poolQueryArgsArr: Array<string> = [`${knockingUser}`];
      const getRoleFromDbQuery: string = `SELECT ${LOGIN_ROLE_COLUMN} FROM ${USERS_TABLE} WHERE ${LOGIN_COLUMN} = $1`;
      const queryResult: any = await pool.query(getRoleFromDbQuery, poolQueryArgsArr);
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
          return res.send('Пользователю не предоставлены никакие права доступа');
      }

      // Подвержено взлому простым перебором:
      // if (userRoleId === 1) {
      //   userRole = 'default';
      // } else if (userRoleId === 2) {
      //   userRole = 'editor';
      // } else if (userRoleId === 3) {
      //   userRole = 'superuser';
      // } else {
      //   console.log('failed getting user role from DB');
      //   res.type('text/plain; charset=UTF-8');
      //   res.status(403);
      //   return res.send('Пользователю не предоставлены никакие права доступа');
      // }
      console.log('getting user role from DB success');
      res.status(200);
      return res.json({ user: knockingUser, role: userRole });
    } else {
      console.log('at getUserInfo(): There a no user in session');
      res.type('text/plain; charset=UTF-8');
      res.status(205);
      return res.send('Пользователь не авторизован');
    }
  } catch (error) {
    console.log(error);
    res.type('text/plain; charset=UTF-8');
    return res.send(error.message);
  }
}

export default getUserInfo;
