import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCollectionCitySearchResults(req: any, res: any, _next?: Function) {
  try {
    const collectionId = +req.query?.collection_id;
    if (!isFinite(collectionId)) {
      throw new Error('invalid id parameter in request');
    }
    /* ------------------------------------------------------ */
    const COLLECTIONS_CITIES_TABLE = 'travels.collection_city';
    const SEARCH_COLUMN = 'collection_id';
    const CITIES_TABLE = 'travels.city';
    const CITY_DESC_TABLE = 'travels.city_desc';
    const COUNTRIES_TABLE = 'travels.countries';
    const FEDLOCALE_TABLE = 'travels.federal_districts';
    const ADMLOCALE_TABLE = 'travels.districts';
    const SELECTED_COLUMNS = `
    ${CITIES_TABLE}.id, ${CITIES_TABLE}.name, ${CITIES_TABLE}.image_city, ${CITIES_TABLE}.rank, 
    ${CITY_DESC_TABLE}.description, 
    ${COUNTRIES_TABLE}.country_name_rus, 
    ${FEDLOCALE_TABLE}.fd_name_rus, 
    ${ADMLOCALE_TABLE}.district_name_rus
    `;
    const join: string = `
    JOIN ${COLLECTIONS_CITIES_TABLE} ON ${COLLECTIONS_CITIES_TABLE}.city_id = ${CITIES_TABLE}.id 
    LEFT JOIN ${CITY_DESC_TABLE} ON ${CITY_DESC_TABLE}.city_id = ${CITIES_TABLE}.id 
    LEFT JOIN ${COUNTRIES_TABLE} ON ${COUNTRIES_TABLE}.id = ${CITIES_TABLE}.country_id 
    LEFT JOIN ${FEDLOCALE_TABLE} ON ${FEDLOCALE_TABLE}.id = ${CITIES_TABLE}.fed_districts_id 
    LEFT JOIN ${ADMLOCALE_TABLE} ON ${ADMLOCALE_TABLE}.id = ${CITIES_TABLE}.district_id
    `;

    const poolQueryArgsArr: Array<number> = [collectionId];

    const baseSelect: string = `SELECT ${SELECTED_COLUMNS} FROM ${CITIES_TABLE} ${join}`;
    let baseConstraint: string = `${SEARCH_COLUMN} = $1`;
    let dbQuery: string = `${baseSelect} WHERE ${baseConstraint}`;

    const ORDER_BY_MAIN_COLUMN = `${CITIES_TABLE}.rank DESC NULLS LAST`;
    const ORDER_BY_OVER_COLUMN = `${CITIES_TABLE}.name ASC NULLS LAST`;
    const baseOrder: string = `ORDER BY ${ORDER_BY_MAIN_COLUMN}, ${ORDER_BY_OVER_COLUMN}`;
    dbQuery = `${dbQuery} ${baseOrder}`;

    const data = await pool.query(dbQuery, poolQueryArgsArr);
    const resObj = data.rows;
    // console.log(resObj);
    const json = JSON.stringify(resObj);
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}
export default getCollectionCitySearchResults;
