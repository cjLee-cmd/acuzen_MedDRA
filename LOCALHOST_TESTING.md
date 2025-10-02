# 로컬 호스트 테스팅 가이드

## 🌐 로컬 서버 실행

### 1. HTTP 서버 시작

프로젝트 디렉토리에서 다음 명령어를 실행하세요:

```bash
python3 -m http.server 8080
```

서버가 시작되면 다음 메시지가 표시됩니다:
```
Serving HTTP on :: port 8080 (http://[::]:8080/) ...
```

### 2. 브라우저에서 애플리케이션 열기

웹 브라우저를 열고 다음 URL로 이동하세요:

```
http://localhost:8080
```

또는:

```
http://127.0.0.1:8080
```

## 🧪 Playwright 테스트 실행

### 기본 테스트 실행 (헤드리스 모드)

```bash
npm test
```

### 브라우저를 보면서 테스트 실행

```bash
npm run test:headed
```

이 명령어를 실행하면 Chromium 브라우저가 열리고 테스트가 실행되는 것을 직접 볼 수 있습니다.

### UI 모드로 테스트 실행 (권장)

```bash
npm run test:ui
```

Playwright UI가 열리며 다음 기능을 사용할 수 있습니다:
- 테스트를 하나씩 선택하여 실행
- 각 단계별로 실행 확인
- 타임라인 보기
- 스크린샷 및 비디오 확인
- 디버깅

### 특정 테스트만 실행

```bash
npx playwright test tests/meddra-search.spec.js --headed
```

### 디버그 모드로 테스트 실행

```bash
npm run test:debug
```

단계별로 실행을 멈추고 확인할 수 있습니다.

## 📊 테스트 결과 확인

### HTML 리포트 보기

테스트 실행 후 다음 명령어로 상세 리포트를 확인할 수 있습니다:

```bash
npm run test:report
```

브라우저에서 http://localhost:9323 으로 자동으로 열립니다.

리포트에서 확인할 수 있는 내용:
- ✅ 통과한 테스트
- ❌ 실패한 테스트
- 📸 스크린샷
- 🎥 비디오 녹화
- 📝 에러 로그
- ⏱️ 실행 시간

## 🔍 수동 테스트 시나리오

로컬 서버에서 애플리케이션을 직접 테스트할 때 확인할 사항:

### 1. 페이지 로드 확인
- [ ] 페이지가 정상적으로 표시됨
- [ ] "MedDRA 증상 검색" 제목이 보임
- [ ] 검색 입력 필드와 버튼이 표시됨

### 2. 입력 검증 테스트
- [ ] 빈 입력으로 검색 시 "검색어를 입력해주세요" 에러 표시
- [ ] 1글자 입력 시 "검색어는 2글자 이상 입력해주세요" 에러 표시
- [ ] 입력 시작하면 에러 메시지 자동 숨김

### 3. 검색 기능 테스트
- [ ] "headache" 검색 시 결과 표시
- [ ] "두통" 검색 시 결과 표시
- [ ] "migraine" 검색 시 결과 표시
- [ ] "zzzzz" 검색 시 "검색 결과가 없습니다" 메시지 표시

### 4. UI 동작 테스트
- [ ] 검색 중 로딩 인디케이터 표시
- [ ] 검색 중 입력 필드 및 버튼 비활성화
- [ ] Enter 키로 검색 실행 가능
- [ ] 연속 검색 가능

### 5. 검색 결과 확인
- [ ] MedDRA 코드 표시
- [ ] 영문 용어 표시
- [ ] 한글 용어 표시
- [ ] 레벨 정보 (PT, LLT 등) 표시
- [ ] SOC, HLGT, HLT 정보 표시

### 6. 반응형 디자인 테스트
- [ ] 브라우저 창 크기 조절 시 레이아웃 정상 동작
- [ ] 모바일 크기 (375px)에서 정상 표시

## 🐛 문제 해결

### 서버가 시작되지 않을 때

**증상**: "Address already in use" 에러

**해결책**:
```bash
# 8080 포트를 사용 중인 프로세스 찾기
lsof -ti:8080

# 프로세스 종료
kill -9 $(lsof -ti:8080)

# 서버 다시 시작
python3 -m http.server 8080
```

### 테스트가 실패할 때

**증상**: 타임아웃 에러 또는 요소를 찾을 수 없음

**해결책**:
1. 로컬 서버가 실행 중인지 확인
2. http://localhost:8080 에서 수동으로 테스트
3. 브라우저 콘솔에서 JavaScript 에러 확인
4. `npm run test:headed`로 실행하여 시각적으로 확인

### Playwright 설치 문제

**증상**: "Executable doesn't exist" 에러

**해결책**:
```bash
# Playwright 재설치
npm install -D @playwright/test

# 브라우저 설치
npx playwright install
```

## 📱 모바일 테스트

### Chrome DevTools 사용

1. 브라우저에서 http://localhost:8080 열기
2. F12 또는 Cmd+Option+I (Mac) / Ctrl+Shift+I (Windows) 눌러 DevTools 열기
3. 모바일 아이콘 클릭 (Cmd+Shift+M / Ctrl+Shift+M)
4. 다양한 디바이스 크기로 테스트

### Playwright로 모바일 테스트

```bash
# 특정 모바일 디바이스로 테스트
npx playwright test --project="Mobile Chrome" --headed
```

playwright.config.js에서 모바일 프로젝트 활성화:
```javascript
projects: [
  // ...
  {
    name: 'Mobile Chrome',
    use: {
      ...devices['Pixel 5'],
      baseURL: 'http://localhost:8080',
    },
  },
]
```

## ✅ 성공적인 테스트 확인

모든 테스트가 통과하면 다음과 같이 표시됩니다:

```
  14 passed (7.7s)
```

개별 테스트 항목:
1. ✅ 페이지가 정상적으로 로드되는지 확인
2. ✅ 검색 입력 필드가 정상 작동하는지 확인
3. ✅ 빈 검색어로 검색 시 에러 메시지 표시
4. ✅ 짧은 검색어(1글자)로 검색 시 에러 메시지 표시
5. ✅ 검색 실행 시 로딩 표시
6. ✅ 유효한 검색어로 검색 시 결과 표시
7. ✅ 검색 결과 카드에 필수 정보 표시
8. ✅ Enter 키로 검색 실행
9. ✅ 검색 입력 시작하면 에러 메시지 숨김
10. ✅ 검색 후 다시 검색 가능
11. ✅ 검색 결과 없을 때 빈 메시지 표시
12. ✅ 모바일 뷰포트에서 UI 정상 작동
13. ✅ 여러 결과가 있을 때 모두 표시
14. ✅ 검색 중 입력 필드 및 버튼 비활성화

## 📞 추가 정보

- **Playwright 공식 문서**: https://playwright.dev
- **테스트 리포트**: [TEST_REPORT.md](TEST_REPORT.md)
- **프로젝트 README**: [README.md](README.md)

---

**마지막 업데이트**: 2025년 10월 2일
**테스트 환경**: macOS, Chromium 140.0.7339.186
