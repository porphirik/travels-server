import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function postCityAvatar(req: any, res: any, _next?: Function) {
  try {
    // console.log(req?.file?.buffer);
    const reqParams = req.query;
    if (!reqParams?.id) throw new Error('invalid city id parameter in request');
    if (req?.file?.buffer === undefined) throw new Error('invalid data in request');
    const cityId: number = +reqParams.id;
    if (!isFinite(cityId)) throw new Error('invalid city id parameter in request');
    const buffer: Buffer = req.file.buffer;
    const hexForSavingBytea: string = buffer.toString('hex');
    const hexForSavingByteaCorrect: string = `\\x${hexForSavingBytea}`;

    const CITIES_TABLE = 'travels.city';
    const CITIES_AVATARS_COLUMN = 'image_city';
    const CITY_ID_COLUMN = 'id';

    const poolQueryArgsArr: Array<number | string> = [cityId, hexForSavingByteaCorrect];
    const dbQuery: string = `
    UPDATE ${CITIES_TABLE} SET ${CITIES_AVATARS_COLUMN} = ($2)
    WHERE ${CITIES_TABLE}.${CITY_ID_COLUMN} = $1;
    `;
    await pool.query(dbQuery, poolQueryArgsArr);

    // или короче, но не защищает от SQL-инъекций:
    // const dbQuery = `
    // UPDATE ${CITIES_TABLE} SET ${CITIES_AVATARS_COLUMN} = ('\\x${hexForSavingBytea}')
    // WHERE ${CITIES_TABLE}.${CITY_ID_COLUMN} = ${cityId};
    // `;
    // await pool.query(dbQuery)

    res.status(200);
    return res.end();
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default postCityAvatar;
