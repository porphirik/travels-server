import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getPremoderatedCities(_req: any, res: any, _next?: Function) {
  try {
    // const user = req?.session?.user;
    // if (!user) {
    //   throw new Error('none user name in request');
    // }
    // const poolQueryArgsArr: Array<string> = [user];
    const SEARCH_TABLE = 'travels.city_to_add';
    // const SEARCH_COLUMN = 'user_name';
    const SELECTED_COLUMNS =
      'name, country_name_rus, fd_name_rus, district_name_rus, description, image_city, date, user_name';
    const querySelect: string = `SELECT ${SELECTED_COLUMNS} FROM ${SEARCH_TABLE}`;
    // const queryConstraint: string = `WHERE ${SEARCH_COLUMN} = $1`;
    const queryConstraint: string = ``;
    const queryOrder: string = `ORDER BY ${SEARCH_TABLE}.date ASC`;
    const dbQuery: string = `${querySelect} ${queryConstraint} ${queryOrder}`;

    // const data = await pool.query(dbQuery, poolQueryArgsArr);
    const data = await pool.query(dbQuery);
    const resObj = data.rows;
    // console.log(resObj);
    const json = JSON.stringify(resObj);
    res.status(200);
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default getPremoderatedCities;
