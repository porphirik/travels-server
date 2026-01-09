import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function putCityTextInfo(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (!reqParams?.newInfoType) throw new Error('invalid new info type parameter in request');
    if (!reqParams?.city_id) throw new Error('invalid city id parameter in request');
    if (req.body === undefined) throw new Error('invalid data in request');
    console.log(req.body);
    const cityId: number = +reqParams.city_id;
    if (!isFinite(cityId)) throw new Error('invalid city id parameter in request');
    let reqData: string | number = req.body;
    // if (reqParams?.newInfoType === 'cityF_year' && reqData !== null) {
    //   reqData = +reqData;
    // }
    const poolQueryArgsArr: Array<number | string | null> = [cityId];
    if (reqData === 'не указано' || reqData === '' || reqData === null || reqData === 0) {
      poolQueryArgsArr.push(null);
    } else {
      poolQueryArgsArr.push(reqData);
    }

    const CITIES_DESC_TABLE = 'travels.city_desc';
    const CITY_ID_COLUMN = 'city_id';
    const queryConstraint = `WHERE ${CITIES_DESC_TABLE}.${CITY_ID_COLUMN} = $1;`;
    let dbQuery: string = `UPDATE ${CITIES_DESC_TABLE}`;

    switch (reqParams.newInfoType) {
      case 'cityDescription':
        const CITY_DESCRIPTION_COLUMN = 'description';
        dbQuery = `${dbQuery} SET ${CITY_DESCRIPTION_COLUMN} = ($2) ${queryConstraint}`;
        break;
      case 'cityHowget':
        const CITY_HOW_GET_COLUMN = 'howget';
        dbQuery = `${dbQuery} SET ${CITY_HOW_GET_COLUMN} = ($2) ${queryConstraint}`;
        break;
      case 'cityF_year':
        const CITY_F_YEAR_COLUMN = 'f_year';
        dbQuery = `${dbQuery} SET ${CITY_F_YEAR_COLUMN} = ($2) ${queryConstraint}`;
        break;
      case 'cityHistory':
        const CITY_HISTORY_COLUMN = 'history';
        dbQuery = `${dbQuery} SET ${CITY_HISTORY_COLUMN} = ($2) ${queryConstraint}`;
        break;
      case 'cityInteresting':
        const CITY_INTERESTING_COLUMN = 'interesting';
        dbQuery = `${dbQuery} SET ${CITY_INTERESTING_COLUMN} = ($2) ${queryConstraint}`;
        break;
      case 'cityPlace':
        const CITY_PLACE_COLUMN = 'place';
        dbQuery = `${dbQuery} SET ${CITY_PLACE_COLUMN} = ($2) ${queryConstraint}`;
        break;
      case 'cityNote':
        const CITY_NOTE_COLUMN = 'note';
        dbQuery = `${dbQuery} SET ${CITY_NOTE_COLUMN} = ($2) ${queryConstraint}`;
        break;
      default:
        throw new Error('wrong new info type parameter in req');
    }

    await pool.query(dbQuery, poolQueryArgsArr);

    if (req?.session?.user) {
      const knockingUser: string = req.session.user;
      const USERS_TABLE = 'travels.users_info';
      const USER_ID_COLUMN_IN_USERS = 'user_id';
      const LOGIN_COLUMN = 'login';
      const poolQueryArgsArrForUserId: Array<string> = [`${knockingUser}`];
      const getRoleFromDbQuery: string = `SELECT ${USER_ID_COLUMN_IN_USERS} FROM ${USERS_TABLE} WHERE ${LOGIN_COLUMN} = $1`;
      const queryResult: any = await pool.query(getRoleFromDbQuery, poolQueryArgsArrForUserId);

      const userID: number = +queryResult.rows[0].user_id;
      if (userID && isFinite(+userID)) {
        const USER_ID_COLUMN_IN_CITY_DESC = 'user_id';
        const LAST_EDIT_COLUMN = 'date_edit';
        const poolQueryArgsArrForLog: Array<number | string | null> = [cityId];
        const dbQueryForLog: string = `
        UPDATE ${CITIES_DESC_TABLE} 
        SET (${USER_ID_COLUMN_IN_CITY_DESC}, ${LAST_EDIT_COLUMN}) = (${userID}, now()) 
        WHERE ${CITIES_DESC_TABLE}.${CITY_ID_COLUMN} = $1;
        `;
        await pool.query(dbQueryForLog, poolQueryArgsArrForLog);
      }
    }

    res.status(200);
    return res.end();
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default putCityTextInfo;
