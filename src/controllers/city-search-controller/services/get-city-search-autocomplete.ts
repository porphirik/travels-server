import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCitySearchAutocomplete(req: any, res: any, _next?: Function) {
  try {
    let searchStr: string | undefined = req.query?.searchString;
    if (searchStr === undefined || typeof searchStr !== 'string') {
      throw new Error('invalid search string parameter in request');
    }
    const poolQueryArgsArr: Array<string | undefined> = [];
    if (searchStr === '' || searchStr === 'null' || searchStr === 'NaN') {
      poolQueryArgsArr.push('%');
    } else {
      poolQueryArgsArr.push(`%${searchStr}%`);
    }

    const CITIES_TABLE = 'travels.city';
    const SELECTED_COLUMNS = `${CITIES_TABLE}.id, ${CITIES_TABLE}.name`;
    const SEARCH_COLUMN = 'name';
    const ORDER_BY_MAIN_COLUMN = `${CITIES_TABLE}.rank DESC NULLS LAST`;
    const ORDER_BY_OVER_COLUMN = `${CITIES_TABLE}.name ASC`;

    const dbQuery: string = `SELECT ${SELECTED_COLUMNS} FROM ${CITIES_TABLE} WHERE ${SEARCH_COLUMN} ILIKE $1 ORDER BY ${ORDER_BY_MAIN_COLUMN}, ${ORDER_BY_OVER_COLUMN} LIMIT 20`;
    const data = await pool.query(dbQuery, poolQueryArgsArr);
    const json = JSON.stringify(data.rows);
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default getCitySearchAutocomplete;
