import chalk from 'chalk';

import getUserInfo from './services/get-user-info.ts';
import postUserRegistration from './services/post-user-registration.ts';
import getUserLogin from './services/get-user-login.ts';
import getUserLogout from './services/get-user-logout.ts';

class UserController {
  async checkUserInfo(req: any, res: any, _next: Function) {
    try {
      console.log('user info connect');
      await getUserInfo(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
  async register(req: any, res: any, _next: Function) {
    try {
      console.log(chalk.magenta('user registration connect'));
      await postUserRegistration(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
  async login(req: any, res: any, _next: Function) {
    try {
      console.log(chalk.blue('user login connect'));
      await getUserLogin(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
  async logout(req: any, res: any, _next: Function) {
    try {
      console.log(chalk.blue(`user logout by user`), chalk.green(`${req?.session?.user}`));
      await getUserLogout(req, res);
    } catch (error) {
      console.log(error);
      res.type('text/plain; charset=UTF-8');
      return res.send(error.message);
    }
  }
}

export default new UserController();
