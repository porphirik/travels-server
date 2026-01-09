import getCitySearchResults from './services/get-city-search-results.ts';
import getCitySearchQuickFilters from './services/get-city-search-quick-filters.ts';
import getCitySearchAutocomplete from './services/get-city-search-autocomplete.ts';

class CitySearchController {
  async checkCityResults(req: any, res: any, _next: Function) {
    try {
      console.log('get city search results connect');
      await getCitySearchResults(req, res);
    } catch (error) {
      console.log(error);
      res.status(500);
      return res.send(error.message);
    }
  }
  async checkCitySqf(req: any, res: any, _next: Function) {
    try {
      console.log('get city search quick filters connect');
      await getCitySearchQuickFilters(req, res);
    } catch (error) {
      console.log(error);
      res.status(500);
      return res.send(error.message);
    }
  }
  async checkCityAutocomplete(req: any, res: any, _next: Function) {
    try {
      console.log('get city search autocomplete connect');
      await getCitySearchAutocomplete(req, res);
    } catch (error) {
      console.log(error);
      res.status(500);
      return res.send(error.message);
    }
  }
}
export default new CitySearchController();
