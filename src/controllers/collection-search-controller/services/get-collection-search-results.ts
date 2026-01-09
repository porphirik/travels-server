import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCollectionSearchResults(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (reqParams?.searchString === undefined || typeof reqParams?.searchString !== 'string') {
      throw new Error('invalid search string parameter in request');
    }

    const SEARCH_COLUMN = 'collection_name';
    const COLLECTIONS_TABLE = 'travels.collection';
    const COUNTRIES_TABLE = 'travels.countries';
    const SELECTED_COLUMNS = `
    ${COLLECTIONS_TABLE}.id, ${COLLECTIONS_TABLE}.collection_name, ${COLLECTIONS_TABLE}.description, 
    ${COLLECTIONS_TABLE}.link, ${COLLECTIONS_TABLE}.image_collection, 
    ${COUNTRIES_TABLE}.country_name_rus 
    `;
    const join: string = `
    LEFT JOIN ${COUNTRIES_TABLE} ON ${COUNTRIES_TABLE}.id = ${COLLECTIONS_TABLE}.country_id 
    `;

    const poolQueryArgsArr: Array<string | number | undefined> = [];
    let searchStr: string | undefined = undefined;
    if (
      reqParams.searchString === '' ||
      reqParams.searchString === 'null' ||
      reqParams.searchString === 'NaN'
    ) {
      searchStr = '';
      poolQueryArgsArr.push('%');
    } else {
      searchStr = reqParams.searchString;
      poolQueryArgsArr.push(`%${searchStr}%`);
    }

    const baseSelect: string = `SELECT ${SELECTED_COLUMNS} FROM ${COLLECTIONS_TABLE} ${join}`;
    let baseConstraint: string = `${SEARCH_COLUMN} ILIKE $1`;
    let dbQuery: string = `${baseSelect} WHERE ${baseConstraint}`;
    /* ------------------------------------------------------ */
    // Ограничения по основным (статическим) фильтрам
    // const mainFiltersReqParamsArr = reqParams?.mainFilters;
    // const RATING_COLUMN = `${COLLECTIONS_TABLE}.rank`;
    // let mainFiltersConstraint: string = `HAVING ${RATING_COLUMN} IS NOT NULL`;
    // if (mainFiltersReqParamsArr && mainFiltersReqParamsArr.length) {
    //   let poolQueryArgsCounterForMainFilters: number = poolQueryArgsArr.length;
    //   for (const item of mainFiltersReqParamsArr) {
    //     if (item?.id === 'searchMainFilterStars' && item?.starsQuantity) {
    //       const starsQuantity: number = +item.starsQuantity;
    //       if (!isFinite(+item?.starsQuantity)) break;
    //       poolQueryArgsCounterForMainFilters++;
    //       poolQueryArgsArr.push(starsQuantity);
    //       if (mainFiltersConstraint === '') {
    //         mainFiltersConstraint = `HAVING ${RATING_COLUMN} = $${poolQueryArgsCounterForMainFilters}`;
    //       } else {
    //         mainFiltersConstraint = `${mainFiltersConstraint} AND ${RATING_COLUMN} = $${poolQueryArgsCounterForMainFilters}`;
    //       }
    //     }
    //   }
    // }
    // dbQuery = `${dbQuery} GROUP BY ${SELECTED_COLUMNS} ${mainFiltersConstraint}`;
    /* ------------------------------------------------------ */
    const ORDER_BY_MAIN_COLUMN = `${COLLECTIONS_TABLE}.collection_name ASC NULLS LAST`;
    // const ORDER_BY_OVER_COLUMN = `${COLLECTIONS_TABLE}.rank DESC NULLS LAST`;
    const baseOrder: string = `ORDER BY ${ORDER_BY_MAIN_COLUMN}`;
    dbQuery = `${dbQuery} ${baseOrder}`;
    /* ------------------------------------------------------ */
    const data = await pool.query(dbQuery, poolQueryArgsArr);
    const resObj = data.rows;
    // console.log(resObj);
    const json = JSON.stringify(resObj);
    return res.json(json);
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

export default getCollectionSearchResults;
