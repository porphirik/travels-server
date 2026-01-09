import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCytyInfo(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (!reqParams?.id) throw new Error('id parameter is empty');
    const cityId: number = +reqParams.id;
    if (!isFinite(cityId)) throw new Error('invalid city id parameter in request');
    const poolQueryArgsArr: Array<number | string> = [cityId];
    const SEARCH_COLUMN = 'id';
    const CITIES_TABLE = 'travels.city';
    const CITY_DESC_TABLE = 'travels.city_desc';
    const COUNTRIES_TABLE = 'travels.countries';
    const FEDLOCALE_TABLE = 'travels.federal_districts';
    const ADMLOCALE_TABLE = 'travels.districts';
    const SELECTED_COLUMNS = `
    ${CITIES_TABLE}.id, ${CITIES_TABLE}.name, ${CITIES_TABLE}.image_city, ${CITIES_TABLE}.rank, ${CITIES_TABLE}.country_id, 
    ${CITY_DESC_TABLE}.description, ${CITY_DESC_TABLE}.history, ${CITY_DESC_TABLE}.interesting, ${CITY_DESC_TABLE}.place, ${CITY_DESC_TABLE}.howget, ${CITY_DESC_TABLE}.note, ${CITY_DESC_TABLE}.f_year, 
    ${COUNTRIES_TABLE}.country_name_rus, 
    ${FEDLOCALE_TABLE}.fd_name_rus, 
    ${ADMLOCALE_TABLE}.district_name_rus
    `;
    const join = `
    LEFT JOIN ${CITY_DESC_TABLE} ON ${CITY_DESC_TABLE}.city_id = ${CITIES_TABLE}.id 
    LEFT JOIN ${COUNTRIES_TABLE} ON ${COUNTRIES_TABLE}.id = ${CITIES_TABLE}.country_id 
    LEFT JOIN ${FEDLOCALE_TABLE} ON ${FEDLOCALE_TABLE}.id = ${CITIES_TABLE}.fed_districts_id 
    LEFT JOIN ${ADMLOCALE_TABLE} ON ${ADMLOCALE_TABLE}.id = ${CITIES_TABLE}.district_id
    `;
    const baseSelect = `SELECT ${SELECTED_COLUMNS} FROM ${CITIES_TABLE} ${join}`;
    const baseConstraint = `${CITIES_TABLE}.${SEARCH_COLUMN} = $1`;
    let dbQuery: string = `${baseSelect} WHERE ${baseConstraint} LIMIT 1`;

    // console.log(dbQuery);

    const data = await pool.query(dbQuery, poolQueryArgsArr);
    const json = JSON.stringify(data.rows);
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default getCytyInfo;
