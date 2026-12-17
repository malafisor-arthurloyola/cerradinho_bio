import { defineConfig, devices } from '@playwright/test';

const port = process.env.PARIDADE_PORTA || '5173';
if (!/^\d+$/.test(port) || Number(port) < 1 || Number(port) > 65535) {
  throw new Error('PARIDADE_PORTA deve ser uma porta TCP entre 1 e 65535.');
}
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/paridade-dashboard.spec.ts',
  use: { baseURL, ...devices['Desktop Chrome'], trace: 'retain-on-failure' },
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
  },
  timeout: 60_000,
});
