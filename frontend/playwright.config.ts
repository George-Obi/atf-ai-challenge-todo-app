import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { defineConfig } from '@playwright/test'

// Runs the built site against the real backend with a throwaway SQLite database.
// Port 3000 is allowed by the backend's CORS settings and leaves 5173 free for `npm run dev`.
const apiUrl = 'http://localhost:8017'
const db = join(tmpdir(), 'tickd-e2e.db')
const python = process.env.PYTHON ?? 'python3'

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: [
    {
      command: `rm -f "${db}" && "${python}" init_db.py && "${python}" -m uvicorn main:app --port 8017`,
      cwd: '../backend',
      url: apiUrl,
      env: { DATABASE_URL: `sqlite:///${db}`, SECRET_KEY: 'only-for-local-tests-not-a-real-secret' },
    },
    {
      command:
        'npx vite build --outDir node_modules/.e2e --emptyOutDir && npx vite preview --outDir node_modules/.e2e --port 3000 --strictPort',
      url: 'http://localhost:3000',
      env: { VITE_API_URL: apiUrl },
    },
  ],
})
