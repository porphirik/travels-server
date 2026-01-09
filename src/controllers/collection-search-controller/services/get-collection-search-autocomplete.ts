import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCollectionSearchAutocomplete(req: any, res: any, _next?: Function) {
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

    const COLLECTIONS_TABLE = 'travels.collection';
    const SELECTED_COLUMNS = `${COLLECTIONS_TABLE}.id, ${COLLECTIONS_TABLE}.collection_name`;
    const SEARCH_COLUMN = 'collection_name';
    const ORDER_BY_MAIN_COLUMN = `${COLLECTIONS_TABLE}.collection_name ASC NULLS LAST`;
    // const ORDER_BY_OVER_COLUMN = `${COLLECTIONS_TABLE}.rank DESC NULLS LAST`;

    const dbQuery: string = `SELECT ${SELECTED_COLUMNS} FROM ${COLLECTIONS_TABLE} WHERE ${SEARCH_COLUMN} ILIKE $1 ORDER BY ${ORDER_BY_MAIN_COLUMN} LIMIT 20`;
    const data = await pool.query(dbQuery, poolQueryArgsArr);
    const json = JSON.stringify(data.rows);
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default getCollectionSearchAutocomplete;
