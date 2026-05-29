import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import pool from './pool.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(__dirname, 'schema.sql');

async function init() {
  const sql = readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
  console.log('Database schema applied successfully.');
  await pool.end();
}

init().catch((err) => {
  console.error('Failed to initialize database:', err.message);
  process.exit(1);
});
