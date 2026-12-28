import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from '@playwright/test'

const API_PORT = process.env.E2E_API_PORT || '7341'
const WEB_PORT = process.env.E2E_WEB_PORT || '7342'
const WEB_URL = `http://localhost:${WEB_PORT}`
const API_URL = `http://127.0.0.1:${API_PORT}`
const SERVER_TIMEOUT_MS = 120_000
const databasePath = join(mkdtempSync(join(tmpdir(), 'marketing-factory-e2e-')), 'e2e.sqlite')
process.env.E2E_API_URL = API_URL

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: WEB_URL,
    channel: 'chrome',
    permissions: ['clipboard-read', 'clipboard-write'],
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'empty-database', testMatch: /project\.spec\.ts/ },
    { name: 'with-projects', testMatch: /(channels|competitors|seo|linkedin|search-snapshot|seo-tab|youtube-research|market-research|x|tiktok|tiktok-pages|instagram|ads-research)\.spec\.ts/, dependencies: ['empty-database'] },
  ],
  webServer: [
    {
      command: 'pnpm --filter @infra/http exec tsx src/server.ts',
      url: `${API_URL}/projects`,
      env: { DATABASE_PATH: databasePath, API_PORT, WEB_ORIGIN: WEB_URL },
      reuseExistingServer: false,
      timeout: SERVER_TIMEOUT_MS,
    },
    {
      command: `pnpm --filter web build && pnpm --filter web exec vite preview --port ${WEB_PORT} --strictPort`,
      url: WEB_URL,
      env: { VITE_API_URL: API_URL },
      reuseExistingServer: false,
      timeout: SERVER_TIMEOUT_MS,
    },
  ],
})
