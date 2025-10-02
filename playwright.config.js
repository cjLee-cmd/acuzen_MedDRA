// @ts-check
const { defineConfig, devices } = require('@playwright/test');

/**
 * Playwright 테스트 설정
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './tests',

  /* 최대 실행 시간 */
  timeout: 30 * 1000,

  /* 각 테스트 30초 타임아웃 */
  expect: {
    timeout: 5000
  },

  /* 병렬 테스트 실행 */
  fullyParallel: true,

  /* CI에서 재시도 */
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,

  /* CI에서 워커 수 조절 */
  workers: process.env.CI ? 1 : undefined,

  /* 리포터 설정 */
  reporter: 'html',

  /* 모든 프로젝트에 공통 설정 */
  use: {
    /* 액션 전 대기 시간 */
    actionTimeout: 0,

    /* 스크린샷 및 비디오 설정 */
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',

    /* 트레이스 설정 */
    trace: 'on-first-retry',
  },

  /* 다양한 브라우저 및 환경에서 테스트 */
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:8080',
      },
    },

    // {
    //   name: 'firefox',
    //   use: {
    //     ...devices['Desktop Firefox'],
    //     baseURL: 'http://localhost:8080',
    //   },
    // },

    // {
    //   name: 'webkit',
    //   use: {
    //     ...devices['Desktop Safari'],
    //     baseURL: 'http://localhost:8080',
    //   },
    // },

    /* 모바일 뷰포트 테스트 */
    // {
    //   name: 'Mobile Chrome',
    //   use: {
    //     ...devices['Pixel 5'],
    //     baseURL: 'http://localhost:8080',
    //   },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: {
    //     ...devices['iPhone 12'],
    //     baseURL: 'http://localhost:8080',
    //   },
    // },
  ],

  /* 로컬 개발 서버 설정 */
  webServer: {
    command: 'python3 -m http.server 8080',
    port: 8080,
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
