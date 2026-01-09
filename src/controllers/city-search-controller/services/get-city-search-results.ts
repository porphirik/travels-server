import pg from 'pg';
import pgPoolConfig from '../../../configs/db-connection-config.ts';

const { Pool } = pg;
const pool = new Pool(pgPoolConfig);

async function getCitySearchResults(req: any, res: any, _next?: Function) {
  try {
    const reqParams = req.query;
    if (reqParams?.searchString === undefined || typeof reqParams?.searchString !== 'string') {
      throw new Error('invalid search string parameter in request');
    }
    /* ------------------------------------------------------ */
    // Базовый вид запроса к БД
    const SEARCH_COLUMN = 'name';
    const CITIES_TABLE = 'travels.city';
    const CITY_DESC_TABLE = 'travels.city_desc';
    const COUNTRIES_TABLE = 'travels.countries';
    const FEDLOCALE_TABLE = 'travels.federal_districts';
    const ADMLOCALE_TABLE = 'travels.districts';
    const SELECTED_COLUMNS = `
    ${CITIES_TABLE}.id, ${CITIES_TABLE}.name, ${CITIES_TABLE}.image_city, ${CITIES_TABLE}.rank, 
    ${CITY_DESC_TABLE}.description, 
    ${COUNTRIES_TABLE}.country_name_rus, 
    ${FEDLOCALE_TABLE}.fd_name_rus, 
    ${ADMLOCALE_TABLE}.district_name_rus
    `;
    const join: string = `
    LEFT JOIN ${CITY_DESC_TABLE} ON ${CITY_DESC_TABLE}.city_id = ${CITIES_TABLE}.id 
    LEFT JOIN ${COUNTRIES_TABLE} ON ${COUNTRIES_TABLE}.id = ${CITIES_TABLE}.country_id 
    LEFT JOIN ${FEDLOCALE_TABLE} ON ${FEDLOCALE_TABLE}.id = ${CITIES_TABLE}.fed_districts_id 
    LEFT JOIN ${ADMLOCALE_TABLE} ON ${ADMLOCALE_TABLE}.id = ${CITIES_TABLE}.district_id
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
      searchStr = reqParams.searchString; /* также используется в функции сортировки */
      poolQueryArgsArr.push(`%${searchStr}%`);
    }

    const baseSelect: string = `SELECT ${SELECTED_COLUMNS} FROM ${CITIES_TABLE} ${join}`;
    let baseConstraint: string = `${SEARCH_COLUMN} ILIKE $1`;
    let dbQuery: string = `${baseSelect} WHERE ${baseConstraint}`;
    /* ------------------------------------------------------ */
    // Добавление к запросу ограничения по быстрым фильтрам (с фронта приходит только один из трех видов)
    interface sqfReqParamsType {
      countrySqf?: Array<string | undefined>;
      fedLocaleSqf?: Array<string | undefined>;
      admLocaleSqf?: Array<string | undefined>;
    }
    const sqfReqParamsObj: sqfReqParamsType | undefined = reqParams?.sqf;
    if (sqfReqParamsObj && Object.keys(sqfReqParamsObj).length) {
      let sqfConstraint: string = '';
      if (sqfReqParamsObj['admLocaleSqf']?.length) {
        const ADMLOCALESQF_COLUMN = `${ADMLOCALE_TABLE}.district_name_rus`;
        let poolQueryArgsCounterForSqf: number = poolQueryArgsArr.length;
        for (const item of sqfReqParamsObj['admLocaleSqf']) {
          if (sqfConstraint === '') {
            poolQueryArgsCounterForSqf++;
            poolQueryArgsArr.push(`%${item}%`);
            sqfConstraint = `(${baseConstraint} AND ${ADMLOCALESQF_COLUMN} ILIKE $${poolQueryArgsCounterForSqf})`;
          } else {
            poolQueryArgsCounterForSqf++;
            poolQueryArgsArr.push(`%${item}%`);
            sqfConstraint = `${sqfConstraint} OR (${baseConstraint} AND ${ADMLOCALESQF_COLUMN} ILIKE $${poolQueryArgsCounterForSqf})`;
          }
        }
      } else if (sqfReqParamsObj['fedLocaleSqf']?.length) {
        const FEDLOCALESQF_COLUMN = `${FEDLOCALE_TABLE}.fd_name_rus`;
        let poolQueryArgsCounterForSqf: number = poolQueryArgsArr.length;
        for (const item of sqfReqParamsObj['fedLocaleSqf']) {
          if (sqfConstraint === '') {
            poolQueryArgsCounterForSqf++;
            poolQueryArgsArr.push(`%${item}%`);
            sqfConstraint = `(${baseConstraint} AND ${FEDLOCALESQF_COLUMN} ILIKE $${poolQueryArgsCounterForSqf})`;
          } else {
            poolQueryArgsCounterForSqf++;
            poolQueryArgsArr.push(`%${item}%`);
            sqfConstraint = `${sqfConstraint} OR (${baseConstraint} AND ${FEDLOCALESQF_COLUMN} ILIKE $${poolQueryArgsCounterForSqf})`;
          }
        }
      } else if (sqfReqParamsObj['countrySqf']?.length) {
        const COUNTRYSQF_COLUMN = `${COUNTRIES_TABLE}.country_name_rus`;
        let poolQueryArgsCounterForSqf: number = poolQueryArgsArr.length;
        for (const item of sqfReqParamsObj['countrySqf']) {
          if (sqfConstraint === '') {
            poolQueryArgsCounterForSqf++;
            poolQueryArgsArr.push(`%${item}%`);
            sqfConstraint = `(${baseConstraint} AND ${COUNTRYSQF_COLUMN} ILIKE $${poolQueryArgsCounterForSqf})`;
          } else {
            poolQueryArgsCounterForSqf++;
            poolQueryArgsArr.push(`%${item}%`);
            sqfConstraint = `${sqfConstraint} OR (${baseConstraint} AND ${COUNTRYSQF_COLUMN} ILIKE $${poolQueryArgsCounterForSqf})`;
          }
        }
      } else sqfConstraint = '';
      dbQuery = `${baseSelect} WHERE ${sqfConstraint}`;
    }
    /* ------------------------------------------------------ */
    // Ограничения по основным (статическим) фильтрам
    const mainFiltersReqParamsArr = reqParams?.mainFilters;
    const RATING_COLUMN = `${CITIES_TABLE}.rank`;
    let mainFiltersConstraint: string = `HAVING ${RATING_COLUMN} IS NOT NULL`;
    if (mainFiltersReqParamsArr && mainFiltersReqParamsArr.length) {
      let poolQueryArgsCounterForMainFilters: number = poolQueryArgsArr.length;
      for (const item of mainFiltersReqParamsArr) {
        if (item?.id === 'searchMainFilterStars' && item?.starsQuantity) {
          const starsQuantity: number = +item.starsQuantity;
          if (!isFinite(+item?.starsQuantity)) break;
          poolQueryArgsCounterForMainFilters++;
          poolQueryArgsArr.push(starsQuantity);
          if (mainFiltersConstraint === '') {
            mainFiltersConstraint = `HAVING ${RATING_COLUMN} = $${poolQueryArgsCounterForMainFilters}`;
          } else {
            mainFiltersConstraint = `${mainFiltersConstraint} AND ${RATING_COLUMN} = $${poolQueryArgsCounterForMainFilters}`;
          }
        }
      }
    }
    dbQuery = `${dbQuery} GROUP BY ${SELECTED_COLUMNS} ${mainFiltersConstraint}`;
    /* ------------------------------------------------------ */
    // Добавление к запросу (без к/л условий) инструкции к упорядочиванию результатов (всегда в предпоследнюю очерель)
    const ORDER_BY_MAIN_COLUMN = `${CITIES_TABLE}.rank DESC NULLS LAST`;
    const ORDER_BY_OVER_COLUMN = `${CITIES_TABLE}.name ASC`;
    const baseOrder: string = `ORDER BY ${ORDER_BY_MAIN_COLUMN}, ${ORDER_BY_OVER_COLUMN}`;
    dbQuery = `${dbQuery} ${baseOrder}`;

    // const baseMainOrder: string = `${CITIES_TABLE}.rank`;
    // const baseOverOrder: string = `${CITIES_TABLE}.name`;
    // poolQueryArgsArr.push(`${baseMainOrder}`);
    // const poolQueryArgsCounterForMainOrder: number = poolQueryArgsArr.length;
    // poolQueryArgsArr.push(`${baseOverOrder}`);
    // const poolQueryArgsCounterForOverOrder: number = poolQueryArgsCounterForMainOrder + 1;
    // dbQuery = `${dbQuery} ORDER BY $${poolQueryArgsCounterForMainOrder} DESC NULLS LAST, $${poolQueryArgsCounterForOverOrder} ASC`;
    /* ------------------------------------------------------ */
    // Добавление к запросу ограничения по лимиту и пропускам строк (всегда в последнюю очерель)
    const resLimit: number = +reqParams.limit;
    const resOffset: number =
      reqParams.offset && isFinite(+reqParams.offset) ? +reqParams.offset : 0;
    // Без лимита нет смысла в оффсете при использовании в поисковом ролле
    if (resLimit && isFinite(resLimit) && resLimit !== 0) {
      poolQueryArgsArr.push(`${resLimit}`);
      const poolQueryArgsIndexForLimit: number = poolQueryArgsArr.length;
      poolQueryArgsArr.push(`${resOffset}`);
      const poolQueryArgsIndexForOffset: number = poolQueryArgsIndexForLimit + 1;
      const limitConstraint = `LIMIT $${poolQueryArgsIndexForLimit} OFFSET $${poolQueryArgsIndexForOffset}`;
      dbQuery = `${dbQuery} ${limitConstraint}`;
    }

    // console.log(dbQuery);

    /* ------------------------------------------------------ */
    // Непосредственно выполнение поискового запроса к БД
    const data = await pool.query(dbQuery, poolQueryArgsArr);
    const resObj = data.rows;
    // console.log(resObj);

    // Подготовка бинарных данных изображений аватаров городов к передаче по сети без потери данных. На треть менее производительна.
    // Преобразоание отлючено. Нагрузка по конвертации node.js Booffer отведена клиенту. В JSON проблем нет.
    // for (const item of resObj) {
    //   if (item?.image_city) {
    //     item.image_city = item.image_city.toString('base64');
    //   }
    // }

    // Дополнительная сортировка по наибольшему совпадению
    if (searchStr) {
      const sortedResults = sortResults(resObj, SEARCH_COLUMN, searchStr);
      const jsonMk1 = JSON.stringify(sortedResults);
      return res.json(jsonMk1);
    } else {
      const jsonMk2 = JSON.stringify(resObj);
      return res.json(jsonMk2);
    }
  } catch (error) {
    console.log(error);
    res.status(500);
    return res.send(error.message);
  }
}

interface SearchResultsObject {
  [propName: string]: any;
}
/* Функция сортировки населенных пунктов */
function sortResults(
  resRecords: Array<SearchResultsObject>,
  searchColumn: string,
  inputStr: string,
): Array<SearchResultsObject> {
  // if (resRecords.length === 0) return resRecords;
  /* Сортируем по соответствию наименования (уже отсортировано по грейду в запросе к БД) */
  const sortedByNameAndGrade: { [propName: string]: any } = {
    firstPrior: [],
    secondPrior: [],
    thirdPrior: [],
    fourthPrior: [],
    fifthPrior: [],
  };
  // for (const item of resRecords) {
  //   if (item[searchColumn].toLowerCase() === inputStr.toLowerCase()) {
  //     sortedByNameAndGrade.firstPrior.push(item);
  //   } else {
  //     sortedByNameAndGrade.secondPrior.push(item);
  //   }
  // }
  for (const item of resRecords) {
    // Точное совпадение
    if (item[searchColumn].toLowerCase() === inputStr.toLowerCase()) {
      sortedByNameAndGrade.firstPrior.push(item);
    } else if (
      // Начинается с.., полностью совпадает с первой частью и после пробела содержит вторую часть (из любых других символов)
      item[searchColumn].toLowerCase().match(`^${inputStr.toLowerCase()} .*`) ||
      // Заканчивается на.., полностью совпадает со второй частью, указанной после первой части (из любых других символов) и пробела
      item[searchColumn].toLowerCase().match(`.* ${inputStr.toLowerCase()}`)
    ) {
      sortedByNameAndGrade.secondPrior.push(item);
      // Начинается с... и содержит любое количество других символов
    } else if (item[searchColumn].toLowerCase().match(`^${inputStr.toLowerCase()}.*`)) {
      sortedByNameAndGrade.thirdPrior.push(item);
    } else if (
      // Полностью совпадает с серединой, отделенной от первой и третьей частей пробелами
      item[searchColumn].toLowerCase().match(`.* ${inputStr.toLowerCase()} .*`) ||
      // Полностью совпадает с серединой, отделенной от первой и третьей частей дефисами
      item[searchColumn].toLowerCase().match(`.*-${inputStr.toLowerCase()}-.*`)
    ) {
      sortedByNameAndGrade.fourthPrior.push(item);
      // Является промежуточной частью, не разделенной пробелом или дефисом
    } else if (item[searchColumn].toLowerCase().match(`.*${inputStr.toLowerCase()}.*`)) {
      sortedByNameAndGrade.fifthPrior.push(item);
    }
  }
  /* Подсказка по спецзнакам (пробелы важны!):
        ^ - начинается с...
        . - любой символ
        * - любое количество повторов предыдущего символа (в данном случае точки) */
  return [].concat(...Object.values(sortedByNameAndGrade));
}

export default getCitySearchResults;

//     // Дополнительная сортировка по наибольшему совпадению
//     if (searchStr) {
//       const sortedResults = sortResults(resObj, SEARCH_COLUMN, searchStr);
//       const jsonMk1 = JSON.stringify(sortedResults);
//       return res.json(jsonMk1);
//     } else {
//       const jsonMk2 = JSON.stringify(resObj);
//       return res.json(jsonMk2);
//     }
//   } catch (error) {
//     console.log(error);
//     res.status(500);
//     return res.send(error.message);
//   }
// }
