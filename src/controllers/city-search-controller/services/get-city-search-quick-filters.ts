import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCitySearchQuickFilters(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (!reqParams?.sqfName)
      throw new Error('invalid search quick filter name parameter in request');

    let ORDER_BY_COLUMN: string = '';
    let sqfDataField: string = '';
    let sqfConstraint: string = '';
    switch (reqParams.sqfName) {
      case 'countrySqf':
        sqfDataField =
          'travels.countries.id, travels.countries.country_name_rus FROM travels.countries';
        sqfConstraint = ' WHERE travels.countries.active = true';
        ORDER_BY_COLUMN = 'country_name_rus';
        break;
      case 'fedLocaleSqf':
        sqfDataField =
          'travels.federal_districts.id, travels.federal_districts.fd_name_rus, travels.federal_districts.country_id FROM travels.federal_districts';
        sqfConstraint = ' WHERE travels.federal_districts.active = true';
        ORDER_BY_COLUMN = 'fd_name_rus';
        break;
      case 'admLocaleSqf':
        sqfDataField =
          'travels.districts.id, travels.districts.district_name_rus, travels.districts.country_id, travels.districts.fed_districts_id FROM travels.districts';
        sqfConstraint = ' WHERE travels.districts.active = true';
        ORDER_BY_COLUMN = 'district_name_rus';
        break;
      default:
        throw new Error('wrong search quick filter name parameter in request');
    }

    const dbQuery = `SELECT DISTINCT ${sqfDataField}${sqfConstraint} ORDER BY ${ORDER_BY_COLUMN} ASC`;
    const data = await pool.query(dbQuery);
    if (data.rows?.length === 0) return res.json(data.rows);

    // let resultsArray: Array<string> = [];
    // for (const item of data.rows) {
    //   if (item[ORDER_BY_COLUMN]) resultsArray.push(item[ORDER_BY_COLUMN]);
    // }
    // const json = JSON.stringify(resultsArray);
    const json = JSON.stringify(data.rows);
    // console.log(json);
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default getCitySearchQuickFilters;
