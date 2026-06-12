import { defineConfig, devices } from '@playwright/test';

/**
 * Suite Playwright com dois projects:
 *  - e2e: testes de interface contra o frontend (http://localhost:5173)
 *  - api: testes de contrato contra a API Express (http://localhost:3001)
 *
 * O webServer sobe a aplicacao inteira (backend + frontend) com `npm run dev`.
 */
export default defineConfig({
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['html'], ['list']],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run dev',
    // 127.0.0.1 (IPv4) de forma explicita: no Windows localhost resolve para ::1
    // primeiro, e o Vite faz bind apenas em IPv4 -> ECONNREFUSED nos testes de UI.
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'e2e',
      testDir: './e2e/tests/e2e',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:5173' },
    },
    {
      name: 'api',
      testDir: './e2e/tests/api',
      use: { baseURL: 'http://127.0.0.1:3001' },
    },
  ],
});
