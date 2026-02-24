import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { TOKENS } from '../common/types/tokens';
import { env } from '../config/env';
import * as schema from './schema/users';

export const drizzleProvider = {
  provide: TOKENS.DB,
  useFactory: () => {
    // Pool = producción-friendly
    const pool = mysql.createPool({
      host: env.DB_HOST,
      port: env.DB_PORT,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
      database: env.DB_NAME,
      connectionLimit: 10,
      enableKeepAlive: true,
    });

    return drizzle(pool, { schema, mode: 'default' });
  },
};
