# MedDRA 증상 검색 프로그램 - 설계 문서

## 1. 시스템 개요

### 목적
사용자가 증상을 입력하면 MedDRA API를 통해 해당하는 MedDRA 코드와 용어를 검색하는 웹 애플리케이션

### 핵심 기능
- 증상 키워드 검색
- MedDRA API 실시간 조회
- 검색 결과 표시 (코드, 용어, 계층 정보)
- 에러 처리 및 사용자 피드백

---

## 2. 시스템 아키텍처

### 구조도
```
[사용자] → [브라우저 UI] → [JavaScript] → [MedDRA API]
                ↓
           [검색 결과 표시]
```

### 기술 스택
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **API**: MedDRA REST API
- **인증**: API Key (.env 파일)

---

## 3. 컴포넌트 설계

### 3.1 HTML 구조 (index.html)
```
├── Header
│   └── 앱 제목 및 설명
├── Search Section
│   ├── 검색 입력 필드
│   └── 검색 버튼
└── Results Section
    ├── 로딩 인디케이터
    ├── 결과 컨테이너
    └── 에러 메시지 영역
```

### 3.2 스타일링 (styles.css)
- **레이아웃**: Flexbox/Grid 기반 반응형 디자인
- **색상 테마**:
  - Primary: #2196F3 (파란색)
  - Background: #F5F5F5 (연한 회색)
  - Text: #333333
- **타이포그래피**:
  - 헤더: 24px, bold
  - 본문: 16px
  - 결과: 14px
- **컴포넌트**:
  - 검색바: 그림자 효과, rounded corners
  - 결과 카드: 호버 효과, 애니메이션
  - 버튼: Material Design 스타일

### 3.3 JavaScript 로직 (app.js)

#### 주요 함수
```javascript
// 1. 초기화
init()
  - DOM 요소 참조
  - 이벤트 리스너 등록
  - API 키 로드

// 2. API 키 관리
loadApiKey()
  - .env 파일에서 API 키 로드
  - 환경변수 검증

// 3. 검색 기능
searchSymptom(symptom)
  - 입력 검증
  - API 호출
  - 결과 처리

// 4. API 통신
callMedDRAAPI(term, apiKey)
  - HTTP GET 요청
  - 응답 처리
  - 에러 핸들링

// 5. UI 렌더링
displayResults(results)
  - 결과 카드 생성
  - DOM 업데이트

// 6. 에러 처리
handleError(error)
  - 에러 메시지 표시
  - 로깅
```

---

## 4. API 통합

### 4.1 환경 변수 처리

#### 방법 1: Backend Proxy (권장)
```javascript
// Node.js/Express 서버
app.get('/api/search', async (req, res) => {
  const apiKey = process.env.MedDRA_API_KEY;
  const term = req.query.term;
  // MedDRA API 호출 후 결과 반환
});
```

#### 방법 2: 빌드 시점 주입
```javascript
// Webpack/Vite 설정
env: {
  MEDDRA_API_KEY: process.env.MedDRA_API_KEY
}
```

#### 방법 3: 클라이언트 직접 로드 (개발용만)
```javascript
// 보안 취약 - 프로덕션 부적합
fetch('.env')
  .then(response => response.text())
  .then(parseEnvFile);
```

### 4.2 MedDRA API 스펙 (예상)

**엔드포인트**: `GET /api/search`

**요청 파라미터**:
- `term`: 검색어 (증상)
- `apikey`: 인증 키
- `version`: MedDRA 버전 (선택사항)

**응답 형식**:
```json
{
  "status": "success",
  "count": 3,
  "results": [
    {
      "code": "10019211",
      "term": "Headache",
      "level": "PT",
      "soc": "Nervous system disorders",
      "hlgt": "Headaches",
      "hlt": "Headaches NEC"
    }
  ]
}
```

---

## 5. 데이터 흐름

### 검색 프로세스
```
1. 사용자 입력
   ↓
2. 입력 검증 (빈 값, 특수문자)
   ↓
3. UI 상태 변경 (로딩 표시)
   ↓
4. API 호출 (fetch)
   ↓
5. 응답 처리
   ├─ 성공 → 결과 파싱
   └─ 실패 → 에러 처리
   ↓
6. UI 업데이트
   ├─ 결과 렌더링
   └─ 로딩 숨김
```

### 상태 관리
```javascript
const appState = {
  isLoading: false,
  apiKey: null,
  searchTerm: '',
  results: [],
  error: null
};
```

---

## 6. 파일 구조

```
test_MedDRA/
├── .env                 # API 키 (gitignore 필수)
├── .gitignore          # 환경 변수 제외
├── CLAUDE.md           # 프로젝트 가이드
├── DESIGN.md           # 설계 문서 (본 파일)
├── index.html          # 메인 HTML
├── styles.css          # 스타일시트
├── app.js              # 애플리케이션 로직
├── config.js           # 환경 설정 (선택사항)
└── README.md           # 사용자 가이드
```

---

## 7. 보안 고려사항

### 7.1 API 키 보호
- ✅ `.env` 파일을 `.gitignore`에 추가
- ✅ 프론트엔드에서 API 키 직접 노출 금지
- ✅ Backend Proxy 사용 권장
- ✅ HTTPS 통신 필수

### 7.2 입력 검증
- ✅ XSS 방지: HTML 이스케이프 처리
- ✅ SQL Injection 방지: 파라미터 검증
- ✅ 입력 길이 제한 (max 100자)

### 7.3 CORS 처리
```javascript
// Backend에서 설정
res.header('Access-Control-Allow-Origin', 'https://yourdomain.com');
res.header('Access-Control-Allow-Methods', 'GET');
```

---

## 8. UI/UX 디자인

### 8.1 검색 인터페이스
```
┌─────────────────────────────────────────┐
│  MedDRA 증상 검색                       │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│                                         │
│  ┌─────────────────────────┐  [검색]  │
│  │ 증상을 입력하세요...     │          │
│  └─────────────────────────┘          │
└─────────────────────────────────────────┘
```

### 8.2 결과 카드 디자인
```
┌─────────────────────────────────────────┐
│  📋 코드: 10019211                      │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│  용어: Headache (두통)                  │
│  레벨: PT (Preferred Term)              │
│  SOC: Nervous system disorders          │
└─────────────────────────────────────────┘
```

### 8.3 상태별 UI
- **로딩**:
  - 스피너 애니메이션
  - "검색 중..." 메시지
- **성공**:
  - 결과 페이드인 효과
  - 카운트 표시 ("3개 결과 발견")
- **에러**:
  - 빨간색 배너
  - 명확한 에러 메시지
- **빈 결과**:
  - "검색 결과가 없습니다" 메시지
  - 검색 팁 제공

### 8.4 반응형 디자인
- **Desktop (>768px)**:
  - 중앙 정렬, max-width: 800px
  - 결과 2열 그리드
- **Mobile (<768px)**:
  - 전체 너비 사용
  - 결과 1열 스택

---

## 9. 성능 최적화

### 9.1 검색 최적화
- **Debounce**: 입력 후 300ms 대기
- **Caching**: 최근 검색 결과 저장 (5분)
- **Pagination**: 결과 10개씩 표시

### 9.2 로딩 최적화
- **Lazy Loading**: 이미지/아이콘 지연 로드
- **Code Splitting**: 필요시 모듈 분리
- **Minification**: CSS/JS 압축

---

## 10. 에러 처리 전략

### 에러 타입별 대응
```javascript
// 네트워크 에러
catch (NetworkError) {
  → "인터넷 연결을 확인해주세요"
}

// API 에러
if (status === 401) {
  → "API 인증 실패"
} else if (status === 429) {
  → "요청 한도 초과, 잠시 후 시도해주세요"
} else if (status === 500) {
  → "서버 오류, 잠시 후 시도해주세요"
}

// 파싱 에러
catch (ParseError) {
  → "응답 처리 중 오류 발생"
}
```

---

## 11. 테스트 계획

### 11.1 단위 테스트
- API 호출 함수
- 입력 검증 로직
- 결과 파싱 함수

### 11.2 통합 테스트
- 검색 플로우 전체
- 에러 핸들링
- 상태 관리

### 11.3 UI 테스트
- 반응형 레이아웃
- 접근성 (WCAG 2.1 AA)
- 크로스 브라우저 (Chrome, Firefox, Safari)

---

## 12. 구현 우선순위

### Phase 1: MVP (1-2일)
1. ✅ 기본 HTML 구조
2. ✅ 검색 UI
3. ✅ API 통합 (하드코딩 키)
4. ✅ 결과 표시

### Phase 2: 개선 (1일)
5. ✅ .env 환경변수 처리
6. ✅ 에러 처리
7. ✅ 스타일링 완성

### Phase 3: 최적화 (1일)
8. ✅ Debounce 적용
9. ✅ 캐싱
10. ✅ 반응형 디자인

### Phase 4: 배포 준비 (1일)
11. ✅ Backend Proxy 구현
12. ✅ 보안 강화
13. ✅ 문서화
