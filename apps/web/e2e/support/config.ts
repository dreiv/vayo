// The E2E stack runs beside `pnpm dev`: its own ports, and a database it wipes on every run.
export const WEB_PORT = 4173;
export const API_PORT = 3100;
export const DATABASE_URL =
  process.env['E2E_DATABASE_URL'] ?? 'postgres://vayo:vayo@localhost:5432/vayo_e2e';
