async function getUserLogout(req: any, res: any, _next?: Function) {
  try {
    res.type('text/plain; charset=UTF-8');
    res.status(200);
    if (req?.session?.user) {
      const exUser = req.session.user;
      res.clearCookie('travels.connect.sid');
      req.session.destroy();
      console.log(`User ${exUser} has logged out`);
      return res.send(`User ${exUser} has logged out`);
    } else {
      console.log('There is no user in session');
      return res.send('There is no user in session');
    }
  } catch (error) {
    console.log(error);
    res.type('text/plain; charset=UTF-8');
    return res.send(error.message);
  }
}

export default getUserLogout;
