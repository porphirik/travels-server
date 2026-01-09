import { Router } from 'express';

import bodyParser from 'body-parser';
import multer from 'multer';

import sessionMidlware from './middlewares/session-midlware.ts';
import checkUserEditorRole from './middlewares/check-user-editor-role-middleware.ts';
// import catchConnectionErrors from './middlewares/catch-connection-error-middleware.ts';

import catchBadHtml from './middlewares/catch-bad-html-middleware.ts';
import bodyJsonParse from './middlewares/body-json-parse-middleware.ts';

import UserController from './controllers/user-controller/user-controller.ts';
import CitySearchController from './controllers/city-search-controller/city-search-controller.ts';
import CityCardController from './controllers/city-card-controller/city-card-controller.ts';
import CityAddToolController from './controllers/city-add-tool-controller/city-add-tool-controller.ts';
import CollectionSearchController from './controllers/collection-search-controller/collection-search-controller.ts';

const storage = multer.memoryStorage();
const router = Router();

// Парсит стрим req.body (для всех запросов, сейчас используется только для определенных)
// // parse application/x-www-form-urlencoded
// router.use(bodyParser.urlencoded());
// // parse application/json
// router.use(bodyParser.json());
// // parse some custom thing into a Buffer
// router.use(bodyParser.raw({ type: 'application/vnd.custom-type' }))
// // parse an HTML body into a string
// router.use(bodyParser.text({ type: 'text/html' }))

/* ---------------------------------------------------------------------------------------- */
// При наличии keycloack-авторизации (не удалять!)
// router.use(checkUserEditorRole);
// router.use(catchConnectionErrors);
/* ---------------------------------------------------------------------------------------- */
router.use(sessionMidlware);
/* ---------------------------------------------------------------------------------------------------------------- */
router.get('/auth/get-user-info', UserController.checkUserInfo); // в последствие должно быть через UI Keycloack
router.post(
  '/auth/post-user-registration',
  bodyParser.json(),
  catchBadHtml,
  UserController.register,
); // в последствие должно быть через UI Keycloack
router.get('/auth/get-user-login', UserController.login); // в последствие должно быть через UI Keycloack
router.get('/auth/get-user-logout', UserController.logout); // в последствие должно быть через UI Keycloack
/* ---------------------------------------------------------------------------------------------------------------- */
router.get('/city-search/get-results', CitySearchController.checkCityResults);
router.get('/city-search/get-sqf', CitySearchController.checkCitySqf);
router.get('/city-search/get-autocomplete', CitySearchController.checkCityAutocomplete);
/* ---------------------------------------------------------------------------------------------------------------- */
router.get('/city-card/get-city-info', CityCardController.checkCityInfo);
router.get('/city-card/get-city-locales', CityCardController.checkCityLocales);
router.get('/city-card/get-city-locales-trueness', CityCardController.checkCityLocalesTrueness);
// router.get('/city-card/get-city-avatar', CityCardController.downloadCityAvatar);
const uploadCityCardAvatar = multer({ limits: { fileSize: 100000 }, storage: storage });
router.put(
  '/city-card/put-city-avatar',
  checkUserEditorRole,
  uploadCityCardAvatar.single('avatar'),
  CityCardController.uploadCityAvatar,
);
router.delete(
  '/city-card/delete-city-avatar',
  checkUserEditorRole,
  CityCardController.clearCityAvatar,
);
router.put(
  '/city-card/put-city-locale',
  bodyParser.json(),
  checkUserEditorRole,
  catchBadHtml,
  CityCardController.writeCityLocale,
);
router.put(
  '/city-card/put-city-text-info',
  checkUserEditorRole,
  bodyParser.text(),
  catchBadHtml,
  CityCardController.writeCityTextInfo,
);
router.put(
  '/city-card/put-city-rating',
  checkUserEditorRole,
  bodyParser.text(),
  catchBadHtml,
  CityCardController.writeCityRating,
);
/* ---------------------------------------------------------------------------------------------------------------- */
const uploadMultiformNewCity = multer({ limits: { fileSize: 10000000 }, storage: storage });
router.post(
  '/add-city-tool/post-new-city-info',
  uploadMultiformNewCity.fields([
    { name: 'newCityAvatar', maxCount: 1 },
    // { name: 'newCityPhotos', maxCount: 20 },
  ]),
  // uploadMultiformNewCity.single('avatar'),
  bodyJsonParse,
  catchBadHtml,
  CityAddToolController.writeNewCityInfo,
);
router.get('/add-city-tool/get-premoderated-cities', CityAddToolController.readPremoderatedCities);
/* ---------------------------------------------------------------------------------------------------------------- */
router.get(
  '/collection-search/get-collections-results',
  CollectionSearchController.checkCollectionResults,
);
router.get(
  '/collection-search/get-autocomplete',
  CollectionSearchController.checkCollectionAutocomplete,
);
router.get(
  '/collection-search/get-cities-results',
  CollectionSearchController.checkCollectionCitiesResults,
);
export default router;
