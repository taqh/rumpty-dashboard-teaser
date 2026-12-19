// Where the capture scripts look for things. Override any of these with environment variables.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

/** A Chromium or Chrome binary. Leave unset to use Playwright's own (`npx playwright install chromium`). */
export const CHROME_PATH = process.env.CHROME_PATH || undefined;
/** The dashboard's production build, served with `pnpm preview --port 4173`. */
export const DASHBOARD_URL = process.env.DASHBOARD_URL || 'http://localhost:4173';
/** Where captures are written. Copy what you need into ../public afterwards. */
export const OUT_DIR = process.env.OUT_DIR || path.join(here, 'output');
/** The fake API host the dashboard build points at (VITE_API_URL). */
export const MOCK_API = 'https://mock-api.rumpty.test';
export const FAKES = path.join(here, 'fakes.json');

export const launchArgs = { executablePath: CHROME_PATH, args: ['--no-sandbox', '--headless=new', '--disable-gpu'] };
