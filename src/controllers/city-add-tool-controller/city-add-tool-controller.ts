import chalk from 'chalk';

import postNewCityInfo from './services/post-new-city-info.ts';
import getPremoderatedCities from './services/get-premoderated-cities.ts';

class CityAddToolController {
  async writeNewCityInfo(req: any, res: any, _next: Function) {
    try {
      console.log(
        chalk.magenta(`put new city info connect`),
        chalk.magenta(`by user`),
        chalk.green(`${req?.session?.user}`),
      );
      await postNewCityInfo(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
  async readPremoderatedCities(req: any, res: any, _next: Function) {
    try {
      console.log(
        `get premoderated cities connect`,
        // `by user`,
        // chalk.green(`${req?.session?.user}`),
      );
      await getPremoderatedCities(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
}
export default new CityAddToolController();
