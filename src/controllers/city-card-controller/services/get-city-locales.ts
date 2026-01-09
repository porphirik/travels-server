import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCityLocales(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (!reqParams?.localeType) throw new Error('localeType parameter is not exists in request');
    if (!reqParams?.cityCountryId)
      throw new Error('cityCountryId parameter is not exists in request');
    const cityCountryId: number = +reqParams.cityCountryId;
    if (!isFinite(cityCountryId)) throw new Error('invalid city country_id parameter in request');

    let localesDataFields: string = '';
    let queryConstraint: string = '';
    let ORDER_BY_COLUMN: string = '';
    const poolQueryArgsArr: Array<number | undefined> = [];
    switch (reqParams.localeType) {
      case 'country':
        localesDataFields =
          'travels.countries.id, travels.countries.country_name_rus FROM travels.countries';
        queryConstraint = 'WHERE travels.countries.active = true';
        ORDER_BY_COLUMN = 'country_name_rus';
        break;
      case 'fedLocale':
        poolQueryArgsArr.push(cityCountryId);
        localesDataFields =
          'travels.federal_districts.id, travels.federal_districts.fd_name_rus FROM travels.federal_districts';
        queryConstraint =
          'WHERE travels.federal_districts.active = true AND travels.federal_districts.country_id = $1';
        ORDER_BY_COLUMN = 'fd_name_rus';
        break;
      case 'admLocale':
        poolQueryArgsArr.push(cityCountryId);
        localesDataFields =
          'travels.districts.id, travels.districts.district_name_rus FROM travels.districts';
        queryConstraint =
          'WHERE travels.districts.active = true AND travels.districts.country_id = $1';
        ORDER_BY_COLUMN = 'district_name_rus';
        break;
      default:
        throw new Error('wrong locale type parameter in req');
    }

    const dbQuery: string = `SELECT DISTINCT ${localesDataFields} ${queryConstraint} ORDER BY ${ORDER_BY_COLUMN} ASC`;
    const data = await pool.query(dbQuery, poolQueryArgsArr);
    const json = JSON.stringify(data.rows);
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default getCityLocales;
