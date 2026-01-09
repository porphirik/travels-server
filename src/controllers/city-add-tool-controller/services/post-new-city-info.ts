import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function postNewCityInfo(req: any, res: any, _next?: Function) {
  try {
    if (!req?.session?.user) throw new Error('none user in request');
    // console.log(req.body.newCityTextInfo);
    if (!req?.body?.newCityTextInfo?.name) {
      throw new Error('none city name data in request');
    }
    const buffer: Buffer | null = req?.files?.['newCityAvatar']?.[0]?.buffer
      ? req.files['newCityAvatar'][0]?.buffer
      : null;
    if (!buffer && !req?.body?.newCityTextInfo && !Object.keys(!req.body.newCityTextInfo).length) {
      throw new Error('none data in request');
    }

    const hexForSavingBytea: string | null = buffer ? buffer.toString('hex') : null;
    const hexForSavingByteaCorrect: string | null = buffer ? `\\x${hexForSavingBytea}` : null;
    const reqDataObj = JSON.parse(JSON.stringify(req.body.newCityTextInfo));
    interface NewCityObject {
      'name': string | null;
      'country_name_rus': string | null;
      'fd_name_rus': string | null;
      'district_name_rus': string | null;
      'image_city': string | null;
      'rating': number | null;
      'description': string | null;
      'howget': string | null;
      'f_year': number | null;
      'history': string | null;
      'interesting': string | null;
      'place': string | null;
      'note': string | null;
      'suggestions': string | null;
      'user_name': string;
    }
    const newCity: NewCityObject = {
      'name': reqDataObj?.name ? reqDataObj?.name : null,
      'country_name_rus': reqDataObj?.country_name_rus ? reqDataObj?.country_name_rus : null,
      'fd_name_rus': reqDataObj?.fd_name_rus ? reqDataObj?.fd_name_rus : null,
      'district_name_rus': reqDataObj?.district_name_rus ? reqDataObj?.district_name_rus : null,
      'image_city': hexForSavingByteaCorrect,
      'rating': reqDataObj?.rating && isFinite(+reqDataObj?.rating) ? +reqDataObj?.rating : null,
      'description': reqDataObj?.description ? reqDataObj?.description : null,
      'howget': reqDataObj?.howget ? reqDataObj?.howget : null,
      'f_year': reqDataObj?.f_year && isFinite(+reqDataObj?.f_year) ? +reqDataObj?.f_year : null,
      'history': reqDataObj?.history ? reqDataObj?.history : null,
      'interesting': reqDataObj?.interesting ? reqDataObj?.interesting : null,
      'place': reqDataObj?.place ? reqDataObj?.place : null,
      'note': reqDataObj?.note ? reqDataObj?.note : null,
      'suggestions': reqDataObj?.suggestions ? reqDataObj?.suggestions : null,
      'user_name': req?.session?.user,
    };

    const newData = Object.entries(newCity);
    let queryFields: string = ``;
    let queryValues: string = ``;
    const poolQueryArgsArr: Array<string | number | Buffer | null | undefined> = [];
    for (const item of newData) {
      if (queryFields === '') {
        queryFields = `${item[0]}`;
      } else {
        queryFields = `${queryFields}, ${item[0]}`;
      }
      poolQueryArgsArr.push(item[1]);
      if (queryValues === '') {
        queryValues = `$${poolQueryArgsArr.length}`;
      } else {
        queryValues = `${queryValues}, $${poolQueryArgsArr.length}`;
      }
    }
    const CITY_TO_ADD_TABLE = 'travels.city_to_add';
    const regDbQuery: string = `INSERT INTO ${CITY_TO_ADD_TABLE} (${queryFields}, date) VALUES (${queryValues}, now())`;
    await pool.query(regDbQuery, poolQueryArgsArr);
    res.status(200);
    return res.end();
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default postNewCityInfo;
