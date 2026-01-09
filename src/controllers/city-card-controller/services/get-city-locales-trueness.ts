import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCityLocalesTrueness(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (!reqParams?.cityFedLocale)
      throw new Error('cityFedLocale parameter is not exists in request');
    if (!reqParams?.cityAdmLocale)
      throw new Error('cityAdmLocale parameter is not exists in request');
    if (!reqParams?.cityCountryId)
      throw new Error('cityCountryId parameter is not exists in request');

    const cityCountryId: number = +reqParams.cityCountryId;
    if (!isFinite(cityCountryId)) throw new Error('invalid city country_id parameter in request');
    let fedLocaleTrueness: boolean | null;
    let admLocaleTrueness: boolean | null;

    if (reqParams.cityFedLocale === 'не указано') {
      fedLocaleTrueness = null;
    } else {
      const poolQueryArgsArrForFedLocale: [number, string] = [
        cityCountryId,
        `${reqParams.cityFedLocale}`,
      ];
      const dbQueryForFedLocale: string = `
      SELECT EXISTS (SELECT fd_name_rus FROM travels.federal_districts 
      WHERE country_id = $1 AND fd_name_rus = $2);
      `;
      const dataForFedLocale = await pool.query(dbQueryForFedLocale, poolQueryArgsArrForFedLocale);
      fedLocaleTrueness = dataForFedLocale.rows[0]?.exists;
    }

    if (reqParams.cityAdmLocale === 'не указано') {
      admLocaleTrueness = null;
    } else {
      const poolQueryArgsArrForAdmLocale: [number, string] = [
        cityCountryId,
        `${reqParams.cityAdmLocale}`,
      ];
      const dbQueryForAdmLocale: string = `
      SELECT EXISTS (SELECT district_name_rus FROM travels.districts 
      WHERE country_id = $1 AND district_name_rus = $2);
      `;
      const dataForAdmLocale = await pool.query(dbQueryForAdmLocale, poolQueryArgsArrForAdmLocale);
      admLocaleTrueness = dataForAdmLocale.rows[0]?.exists;
    }

    const json = JSON.stringify({
      'fedLocaleTrueness': fedLocaleTrueness,
      'admLocaleTrueness': admLocaleTrueness,
    });
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default getCityLocalesTrueness;
