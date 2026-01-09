import getCollectionSearchResults from './services/get-collection-search-results.ts';
import getCollectionSearchAutocomplete from './services/get-collection-search-autocomplete.ts';
import getCollectionCitySearchResults from './services/get-collection-cities-search-results.ts';

class CollectionSearchController {
  async checkCollectionResults(req: any, res: any, _next: Function) {
    try {
      console.log('get collection search results connect');
      await getCollectionSearchResults(req, res);
    } catch (error) {
      console.log(error);
      res.status(500);
      return res.send(error.message);
    }
  }
  async checkCollectionAutocomplete(req: any, res: any, _next: Function) {
    try {
      console.log('get collection search autocomplete connect');
      await getCollectionSearchAutocomplete(req, res);
    } catch (error) {
      console.log(error);
      res.status(500);
      return res.send(error.message);
    }
  }
  async checkCollectionCitiesResults(req: any, res: any, _next: Function) {
    try {
      console.log('get collection cities search results connect');
      await getCollectionCitySearchResults(req, res);
    } catch (error) {
      console.log(error);
      res.status(500);
      return res.send(error.message);
    }
  }
}
export default new CollectionSearchController();
