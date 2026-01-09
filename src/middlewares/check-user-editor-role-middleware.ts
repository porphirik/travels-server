import pg from 'pg';
import pgPoolConfig from '../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function checkUserRoles(req: any, res: any, next: any) {
  try {
    const knockingUser: string = req?.session?.user;
    // console.log(knockingUser);
    if (!knockingUser) {
      console.log('There a no user in session');
      res.type('text/plain; charset=UTF-8');
      res.status(401);
      return res.send('Пользователь не авторизован');
    }
    const USERS_TABLE = 'travels.users_info';
    const LOGIN_COLUMN = 'login';
    const LOGIN_ROLE_COLUMN = 'role_desc';
    const poolQueryArgsArr: Array<string> = [`${knockingUser}`];
    const getRoleFromDbQuery: string = `SELECT ${LOGIN_ROLE_COLUMN} FROM ${USERS_TABLE} WHERE ${LOGIN_COLUMN} = $1`;
    const queryResult: any = await pool.query(getRoleFromDbQuery, poolQueryArgsArr);
    // console.log(queryResult.rows);
    const userRoleDesc: string = queryResult.rows[0].role_desc;
    if (
      userRoleDesc === 'decurio' ||
      userRoleDesc === 'tesserarius' ||
      userRoleDesc === 'optio' ||
      userRoleDesc === 'centurio' ||
      userRoleDesc === 'primus_pilus' ||
      userRoleDesc === 'tribunus_angusticlavius' ||
      userRoleDesc === 'praefectus_castrorum' ||
      userRoleDesc === 'legatus_legionis' ||
      userRoleDesc === 'tribunus_laticlavius'
    ) {
      console.log("getting editor's user role from DB success");
      next();
    } else {
      res.type('text/plain; charset=UTF-8');
      res.status(403);
      return res.send('Пользователь не обладает необходимыми правами доступа');
    }
  } catch (error) {
    res.type('text/plain; charset=UTF-8');
    res.status(500);
    console.log(error.message);
    return res.send(error.message);
  }
}

// Вариант с keycloack'ом:
// import axios from 'axios';
// import appConfig from '../configs/app-config.ts';

// axios.defaults.baseURL = `${appConfig.auth.getDomain()}`;
// async function checkUserRoles(req: any, _res: any, next: any) {
//   let userRoles: Array<string> | undefined;
//   const authHeader: string | undefined = req.headers?.authorization;
//   if (authHeader) {
//     const isBearer = authHeader.startsWith('Bearer ');
//     if (isBearer) {
//       const accessToken = authHeader.replace('Bearer ', '');
//       // console.log(accessToken);
//       await axios
//         .get(
//           // В Client scopes -> Roles -> Mappers -> realm roles (Token mapper) добавляем в нужные нам места (в д.с. в эндпойнт userinfo)
//           '/realms/travels_auth/protocol/openid-connect/userinfo',
//           {
//             headers: { Authorization: `Bearer ${accessToken}` },
//           },
//         )
//         .then((response) => {
//           if (response.status === 200) {
//             console.log('Token is valid. User has authorized (from keycloack with axios)');
//             userRoles = response.data?.realm_access?.roles;
//             if (userRoles) {
//               req.roles = userRoles;
//             } else {
//               console.log('Realm roles are unavailable in /userinfo (from keycloack with axios)');
//             }
//             next();
//           } else {
//             next(new Error('Token has sent, but something wrong (from keycloack with axios)'));
//           }
//         })
//         .catch((error) => {
//           if (error.response) {
//             // The request was made and the server responded with a status code
//             // that falls out of the range of 2xx
//             console.log(error.response.data);
//             console.log(error.response.status);
//             console.log(error.response.headers);
//           } else if (error.request) {
//             // The request was made but no response was received
//             // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
//             // http.ClientRequest in node.js
//             console.log(error.request);
//           } else {
//             // Something happened in setting up the request that triggered an Error
//             console.log('Error', error.message);
//           }
//           // console.log(error.config);
//           next(new Error('Error in trying to check user roles (from Express)'));
//         });
//     } else next();
//   } else next();
// }

export default checkUserRoles;
