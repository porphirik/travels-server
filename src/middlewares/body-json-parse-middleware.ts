async function getBodyJsonParse(req: any, res: any, next: any) {
  try {
    if (req.body?.newCityTextInfo) {
      // Для отработки catchBadHtml-middleware
      req.body.newCityTextInfo = JSON.parse(req.body.newCityTextInfo);
      next();
    } else next();
  } catch (error) {
    res.status(500);
    console.log('Error in getBodyJsonParse().', error.message);
    return res.send(error.message);
  }
}

export default getBodyJsonParse;
