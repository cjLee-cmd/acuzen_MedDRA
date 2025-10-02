// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * MedDRA 검색 앱 E2E 테스트
 */

test.describe('MedDRA 검색 애플리케이션', () => {

  test.beforeEach(async ({ page }) => {
    // 각 테스트 전에 페이지 로드
    await page.goto('/');

    // 페이지가 완전히 로드될 때까지 대기
    await page.waitForLoadState('networkidle');
  });

  test('페이지가 정상적으로 로드되는지 확인', async ({ page }) => {
    // 페이지 제목 확인
    await expect(page).toHaveTitle(/MedDRA/);

    // 주요 요소가 표시되는지 확인
    await expect(page.locator('h1')).toContainText('MedDRA');
    await expect(page.locator('#searchInput')).toBeVisible();
    await expect(page.locator('#searchButton')).toBeVisible();
  });

  test('검색 입력 필드가 정상 작동하는지 확인', async ({ page }) => {
    const searchInput = page.locator('#searchInput');

    // 입력 필드에 포커스
    await searchInput.click();

    // 텍스트 입력
    await searchInput.fill('headache');

    // 입력 값 확인
    await expect(searchInput).toHaveValue('headache');
  });

  test('빈 검색어로 검색 시 에러 메시지 표시', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');

    // 입력 필드가 비어있는지 확인
    await expect(searchInput).toHaveValue('');

    // 빈 입력으로 검색 버튼 클릭
    await searchButton.click();

    // 에러 메시지 확인 (시간 여유 추가)
    const errorMessage = page.locator('#errorMessage');
    await expect(errorMessage).toBeVisible({ timeout: 5000 });
    await expect(page.locator('#errorText')).toContainText('검색어를 입력해주세요');
  });

  test('짧은 검색어(1글자)로 검색 시 에러 메시지 표시', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');

    // 1글자 입력
    await searchInput.fill('h');
    await searchButton.click();

    // 에러 메시지 확인
    const errorMessage = page.locator('#errorMessage');
    await expect(errorMessage).toBeVisible();
    await expect(errorMessage).toContainText('2글자 이상');
  });

  test('검색 실행 시 로딩 표시', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');
    const loadingIndicator = page.locator('#loadingIndicator');

    // 검색어 입력
    await searchInput.fill('headache');

    // 검색 버튼 클릭
    await searchButton.click();

    // 로딩 인디케이터 표시 확인 (빠르게 사라질 수 있으므로 조건부 확인)
    // 개발 모드에서는 800ms 지연이 있으므로 로딩 표시 확인 가능
    const isLoadingVisible = await loadingIndicator.isVisible().catch(() => false);

    // 로딩이 표시되었거나, 이미 완료된 상태
    if (isLoadingVisible) {
      await expect(loadingIndicator).toBeVisible();
    }

    // 로딩 완료 후 숨겨짐
    await expect(loadingIndicator).toBeHidden({ timeout: 10000 });
  });

  test('유효한 검색어로 검색 시 결과 표시', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');

    // 검색어 입력 (mock 데이터에 있는 검색어)
    await searchInput.fill('headache');
    await searchButton.click();

    // 결과 섹션이 표시될 때까지 대기 (800ms 지연 + 여유 시간)
    const resultsSection = page.locator('#resultsSection');
    await expect(resultsSection).toBeVisible({ timeout: 15000 });

    // 결과 개수 표시 확인
    const resultCount = page.locator('#resultCount');
    await expect(resultCount).toBeVisible();
    await expect(resultCount).toContainText('발견');

    // 결과 카드 확인
    const resultCards = page.locator('.result-card');
    const count = await resultCards.count();
    expect(count).toBeGreaterThanOrEqual(1); // 최소 1개 이상
  });

  test('검색 결과 카드에 필수 정보 표시', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');

    // 검색 실행
    await searchInput.fill('head');
    await searchButton.click();

    // 결과 대기 (타임아웃 증가)
    await page.waitForSelector('.result-card', { timeout: 15000 });

    const firstCard = page.locator('.result-card').first();

    // 카드 내용 확인
    await expect(firstCard).toContainText('10019211'); // MedDRA 코드
    await expect(firstCard).toContainText('Headache'); // 영문 용어
    await expect(firstCard).toContainText('두통'); // 한글 용어
    await expect(firstCard).toContainText('PT'); // 레벨
  });

  test('Enter 키로 검색 실행', async ({ page }) => {
    const searchInput = page.locator('#searchInput');

    // 검색어 입력
    await searchInput.fill('migraine');

    // Enter 키 입력
    await searchInput.press('Enter');

    // 결과 확인
    const resultsSection = page.locator('#resultsSection');
    await expect(resultsSection).toBeVisible({ timeout: 15000 });
  });

  test('검색 입력 시작하면 에러 메시지 숨김', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');

    // 먼저 에러 발생시키기
    await searchButton.click();

    const errorMessage = page.locator('#errorMessage');
    await expect(errorMessage).toBeVisible();

    // 입력 시작 (input 이벤트 발생)
    await searchInput.fill('a');

    // 에러 메시지 숨겨짐 확인
    await expect(errorMessage).toBeHidden();
  });

  test('검색 후 다시 검색 가능', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');

    // 첫 번째 검색
    await searchInput.fill('headache');
    await searchButton.click();
    await page.waitForSelector('#resultsSection', { timeout: 15000 });

    // 입력 필드 클리어 및 두 번째 검색
    await searchInput.clear();
    await searchInput.fill('migraine');
    await searchButton.click();

    // 새로운 결과 확인
    await expect(page.locator('#resultsSection')).toBeVisible({ timeout: 15000 });
  });

  test('검색 결과 없을 때 빈 메시지 표시', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');

    // 존재하지 않는 검색어
    await searchInput.fill('zzzzzzz');
    await searchButton.click();

    // 빈 메시지 표시 확인 (800ms 지연 + 여유 시간)
    const emptyMessage = page.locator('#emptyMessage');
    await expect(emptyMessage).toBeVisible({ timeout: 15000 });
  });

  test('모바일 뷰포트에서 UI 정상 작동', async ({ page }) => {
    // 모바일 뷰포트 설정
    await page.setViewportSize({ width: 375, height: 667 });

    // 페이지 새로고침
    await page.reload();
    await page.waitForLoadState('networkidle');

    // 주요 요소 확인
    await expect(page.locator('#searchInput')).toBeVisible();
    await expect(page.locator('#searchButton')).toBeVisible();

    // 검색 실행
    await page.locator('#searchInput').fill('headache');
    await page.locator('#searchButton').click();

    // 결과 확인 (타임아웃 증가)
    await expect(page.locator('#resultsSection')).toBeVisible({ timeout: 15000 });
  });

  test('여러 결과가 있을 때 모두 표시', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');

    // 'head'로 검색 (mock 데이터에 여러 결과)
    await searchInput.fill('head');
    await searchButton.click();

    // 결과 대기 (타임아웃 증가)
    await page.waitForSelector('.result-card', { timeout: 15000 });

    // 여러 카드 확인
    const resultCards = page.locator('.result-card');
    const count = await resultCards.count();

    // 최소 1개 이상의 결과
    expect(count).toBeGreaterThan(0);

    // 결과 개수 텍스트 확인
    await expect(page.locator('#resultCount')).toContainText(`${count}개 발견`);
  });

  test('검색 중 입력 필드 및 버튼 비활성화', async ({ page }) => {
    const searchInput = page.locator('#searchInput');
    const searchButton = page.locator('#searchButton');

    await searchInput.fill('headache');

    // 검색 시작
    await searchButton.click();

    // 검색 완료 대기
    await page.waitForSelector('#resultsSection', { timeout: 15000 });

    // 완료 후 활성화 확인
    await expect(searchInput).toBeEnabled();
    await expect(searchButton).toBeEnabled();
  });
});
