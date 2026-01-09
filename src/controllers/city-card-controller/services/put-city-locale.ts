import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function postCityLocale(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (!reqParams?.id) throw new Error('invalid city id parameter in request');
    if (!reqParams?.localeType) throw new Error('localeType parameter is not exists in request');
    if (req.body === undefined) throw new Error('invalid data in request');
    const cityId: number = +reqParams.id;
    if (!isFinite(cityId)) throw new Error('invalid city id parameter in request');
    const reqData = req.body?.cityLocales;
    if (!reqData) throw new Error('city locales data is not exists in request');
    if (!reqData?.countryId && !reqData?.fedLocaleId && !reqData?.admLocaleId) {
      throw new Error('invalid locale id parameter in request');
    }

    const poolQueryArgsArr: Array<number | string> = [cityId];

    const CITIES_TABLE = 'travels.city';
    const CITY_ID_COLUMN = 'id';
    const queryConstraint = `WHERE ${CITIES_TABLE}.${CITY_ID_COLUMN} = $1;`;
    let dbQuery: string = `UPDATE ${CITIES_TABLE}`;

    switch (reqParams.localeType) {
      case 'country':
        const CITY_COUNTRY_COLUMN = 'country_id';
        const countryId: number = +reqData.countryId;
        poolQueryArgsArr.push(countryId);
        dbQuery = `${dbQuery} SET ${CITY_COUNTRY_COLUMN} = ($2) ${queryConstraint}`;
        break;
      case 'fedLocale':
        const CITY_FEDLOCALE_COLUMN = 'fed_districts_id';
        const fedLocaleId: number = +reqData.fedLocaleId;
        poolQueryArgsArr.push(fedLocaleId);
        dbQuery = `${dbQuery} SET ${CITY_FEDLOCALE_COLUMN} = ($2) ${queryConstraint}`;
        break;
      case 'admLocale':
        const CITY_DISTRICT_COLUMN = 'district_id';
        const districtId: number = +reqData.admLocaleId;
        poolQueryArgsArr.push(districtId);
        dbQuery = `${dbQuery} SET ${CITY_DISTRICT_COLUMN} = ($2) ${queryConstraint}`;
        break;
      default:
        throw new Error('wrong locale type parameter in req');
    }

    await pool.query(dbQuery, poolQueryArgsArr);
    res.status(200);
    return res.end();
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default postCityLocale;
