import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function putCityRating(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (!reqParams?.city_id) throw new Error('invalid city id parameter in request');
    if (req.body === undefined) throw new Error('invalid data in request');
    console.log(req.body);
    const cityId: number = +reqParams.city_id;
    if (!isFinite(cityId)) throw new Error('invalid city id parameter in request');
    const reqData: string = req.body;
    const cityRating: number = +reqData;
    if (!isFinite(cityRating)) throw new Error('invalid city rating parameter in request');
    if (cityRating < 0 || cityRating > 5)
      throw new Error('invalid city rating parameter in request');

    const poolQueryArgsArr: Array<number | string | null> = [cityId];
    if (cityRating === 0) {
      poolQueryArgsArr.push(null);
    } else {
      poolQueryArgsArr.push(cityRating);
    }

    const CITIES_TABLE = 'travels.city';
    const CITY_ID_COLUMN = 'id';
    const CITY_RATING_COLUMN = 'rank';
    const queryConstraint = `WHERE ${CITIES_TABLE}.${CITY_ID_COLUMN} = $1;`;
    const dbQuery: string = `UPDATE ${CITIES_TABLE} SET ${CITY_RATING_COLUMN} = ($2) ${queryConstraint}`;

    await pool.query(dbQuery, poolQueryArgsArr);
    res.status(200);
    return res.end();
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default putCityRating;
