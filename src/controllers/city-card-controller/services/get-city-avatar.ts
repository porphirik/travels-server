import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCityAvatar(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (!reqParams?.id) throw new Error('invalid city id parameter in request');
    const cityId: number = +reqParams.id;
    if (!isFinite(cityId)) throw new Error('invalid city id parameter in request');
    const poolQueryArgsArr: Array<number | string> = [cityId];
    const CITIES_TABLE = 'travels.city';
    const CITIES_AVATARS_COLUMN = 'image_city';
    const CITY_ID_COLUMN = 'id';
    const dbQuery: string = `
    SELECT ${CITIES_AVATARS_COLUMN} FROM ${CITIES_TABLE} WHERE ${CITIES_TABLE}.${CITY_ID_COLUMN} = $1;`;

    const data = await pool.query(dbQuery, poolQueryArgsArr);

    const buffer = Object.values(data.rows)[0][CITIES_AVATARS_COLUMN];
    // const json = JSON.stringify({ bufferBase64: buffer.toString('base64') });
    const json = JSON.stringify(buffer);
    res.status(200);
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default getCityAvatar;
