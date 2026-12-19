import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir:'./tests',
  testMatch:'**/*.spec.ts',
  timeout:45000,
  expect:{ timeout:9000 },
  workers:2,
  use:{
    baseURL:process.env.TEST_URL||'http://127.0.0.1:5173',
    channel:process.env.TEST_BROWSER||'chrome',
    screenshot:'only-on-failure',
    viewport:{width:1366,height:920},
    timezoneId:'Asia/Kolkata',
  },
  webServer:process.env.TEST_URL?undefined:{
    command:'npm run dev -- --host 127.0.0.1 --strictPort',
    url:'http://127.0.0.1:5173',
    reuseExistingServer:true,
    timeout:90000,
  },
})
