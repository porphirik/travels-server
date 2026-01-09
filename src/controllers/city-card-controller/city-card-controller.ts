import chalk from 'chalk';

import getCytyInfo from './services/get-city-info.ts';
import getCityLocales from './services/get-city-locales.ts';
import getCityLocalesTrueness from './services/get-city-locales-trueness.ts';
import getCityAvatar from './services/get-city-avatar.ts';
import putCityAvatar from './services/put-city-avatar.ts';
import deleteCityAvatar from './services/delete-city-avatar.ts';
import putCityLocale from './services/put-city-locale.ts';
import putCityTextInfo from './services/put-city-text-info.ts';
import putCityRating from './services/put-city-rating.ts';

class CityCardController {
  async checkCityInfo(req: any, res: any, _next: Function) {
    try {
      console.log('get search result info connect');
      await getCytyInfo(req, res);
    } catch (error) {
      console.log(error);
      res.status(500);
      return res.send(error.message);
    }
  }
  async checkCityLocales(req: any, res: any, _next: Function) {
    try {
      console.log('get city locales connect');
      await getCityLocales(req, res);
    } catch (error) {
      console.log(error);
      res.status(500);
      return res.send(error.message);
    }
  }
  async checkCityLocalesTrueness(req: any, res: any, _next: Function) {
    try {
      console.log('get city locales trueness connect');
      await getCityLocalesTrueness(req, res);
    } catch (error) {
      console.log(error);
      res.status(500);
      return res.send(error.message);
    }
  }
  async downloadCityAvatar(req: any, res: any, _next: Function) {
    try {
      console.log('get city avatar connect');
      await getCityAvatar(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
  async uploadCityAvatar(req: any, res: any, _next: Function) {
    try {
      console.log(
        chalk.magenta(`put city avatar connect by user`),
        chalk.green(`${req?.session?.user}`),
      );
      await putCityAvatar(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
  async clearCityAvatar(req: any, res: any, _next: Function) {
    try {
      console.log(
        chalk.magenta(`clear city avatar connect by user`),
        chalk.green(`${req?.session?.user}`),
      );
      await deleteCityAvatar(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
  async writeCityLocale(req: any, res: any, _next: Function) {
    try {
      console.log(
        chalk.magenta(`put city locale connect by user`),
        chalk.green(`${req?.session?.user}`),
      );
      await putCityLocale(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
  async writeCityTextInfo(req: any, res: any, _next: Function) {
    try {
      console.log(
        chalk.magenta(`put city text info connect by user`),
        chalk.green(`${req?.session?.user}`),
      );
      await putCityTextInfo(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
  async writeCityRating(req: any, res: any, _next: Function) {
    try {
      console.log(
        chalk.magenta(`put city rating connect by user`),
        chalk.green(`${req?.session?.user}`),
      );
      await putCityRating(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
}
export default new CityCardController();
