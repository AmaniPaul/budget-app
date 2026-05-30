import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import pool from './pool.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(__dirname, 'schema.sql');
const migratePath = join(__dirname, 'migrate-auth.sql');

async function init() {
  await pool.query(readFileSync(schemaPath, 'utf8'));
  await pool.query(readFileSync(migratePath, 'utf8'));
  console.log('Database schema applied successfully.');
  await pool.end();
}

init().catch((err) => {
  console.error('Failed to initialize database:', err.message);
  process.exit(1);
});
