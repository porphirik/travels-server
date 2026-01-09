async function catchConnectionErrors(err: Error, _req: any, res: any, next: any) {
  if (err) {
    // *over logic
    res.send(err.message);
  } else next();
}

export default catchConnectionErrors;
