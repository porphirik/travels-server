import { JSDOM } from 'jsdom';
import DOMPurify from 'dompurify';
import chalk from 'chalk';

import { base64Decode } from '../lib/encoding.ts';

const window = new JSDOM('').window;
const purify = DOMPurify(window);

function catchBadHtml(req: any, res: any, next: any) {
  try {
    if (!req.body) next();
    // Проверка строк (редактор карточки города и пр.)
    if (typeof req.body === 'string') {
      const clean = purify.sanitize(req.body);
      if (req.body !== clean) {
        console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
        console.log(chalk.red(`${JSON.stringify(req.body)}`));
        req.body = clean;
      }
      // Проверка входных данных от инструмента добавления нового города
    } else if (req.body?.newCityTextInfo) {
      for (const key in req.body.newCityTextInfo) {
        const text = req.body.newCityTextInfo[key] as string;
        const clean = purify.sanitize(text);
        if (text !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(text)}`));
          req.body.newCityTextInfo[key] = clean;
        }
      }
      // Проверка входных данных от редактора локалей города
    } else if (req.body?.cityLocales) {
      if (req.body.cityLocales?.countryId) {
        const clean = purify.sanitize(req.body.cityLocales.countryId);
        if (req.body.cityLocales.countryId !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.cityLocales.countryId = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        }
      } else if (req.body.cityLocales?.fedLocaleId) {
        const clean = purify.sanitize(req.body.cityLocales.fedLocaleId);
        if (req.body.cityLocales.fedLocaleId !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.cityLocales.fedLocaleId = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        }
      } else if (req.body.cityLocales?.admLocaleId) {
        const clean = purify.sanitize(req.body.cityLocales.admLocaleId);
        if (req.body.cityLocales.admLocaleId !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.cityLocales.admLocaleId = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        }
      }
      // Проверка данных регистрации
    } else if (req.body?.login) {
      if (req.body.login) {
        const login = base64Decode(atob(req.body.login));
        const clean = purify.sanitize(login);
        if (login !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.login = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        } else req.body.login = login;
      }
      if (req.body?.password) {
        const password = base64Decode(atob(req.body.password));
        console.log(password);
        const clean = purify.sanitize(password);
        if (password !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.password = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        } else req.body.password = password;
      }
      if (req.body?.first_name) {
        const clean = purify.sanitize(req.body.first_name);
        if (req.body.first_name !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.first_name = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        }
      }
      if (req.body?.last_name) {
        const clean = purify.sanitize(req.body.last_name);
        if (req.body.last_name !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.last_name = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        }
      }
      if (req.body?.organization) {
        const clean = purify.sanitize(req.body.organization);
        if (req.body.organization !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.organization = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        }
      }
      if (req.body?.telephone) {
        const clean = purify.sanitize(req.body.telephone);
        if (req.body.telephone !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.telephone = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        }
      }
      if (req.body?.email) {
        const clean = purify.sanitize(req.body.email);
        if (req.body.email !== clean) {
          console.log(`BAD HTML HAS DETECTED FROM USER: ${req?.session?.user}:`);
          console.log(chalk.red(`${JSON.stringify(req.body)}`));
          req.body.email = clean;
          console.log(chalk.green(`${JSON.stringify(req.body)}`));
        }
      }
    }
    next();
  } catch (error) {
    console.log(error);
    res.status(403);
    return res.send(error.message);
  }
}

export default catchBadHtml;
