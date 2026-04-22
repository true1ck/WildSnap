import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

export const pool = new Pool({
  user: process.env.POSTGRES_USER || 'game_user',
  host: process.env.POSTGRES_HOST || 'localhost',
  database: process.env.POSTGRES_DB || 'game_db',
  password: process.env.POSTGRES_PASSWORD || 'game_password',
  port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
});
