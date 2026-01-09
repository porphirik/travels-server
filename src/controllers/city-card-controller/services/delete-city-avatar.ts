import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function deleteCityAvatar(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (!reqParams?.id) throw new Error('invalid city id parameter in request');
    const cityId: number = +reqParams.id;
    if (!isFinite(cityId)) throw new Error('invalid city id parameter in request');

    const CITIES_TABLE = 'travels.city';
    const CITIES_AVATARS_COLUMN = 'image_city';
    const CITY_ID_COLUMN = 'id';

    const poolQueryArgsArr: Array<number> = [cityId];
    const dbQuery: string = `
    UPDATE ${CITIES_TABLE} SET ${CITIES_AVATARS_COLUMN} = null
    WHERE ${CITIES_TABLE}.${CITY_ID_COLUMN} = $1;
    `;
    await pool.query(dbQuery, poolQueryArgsArr);

    res.status(200);
    return res.end();
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default deleteCityAvatar;
