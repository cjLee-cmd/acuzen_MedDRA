# MedDRA 증상 검색 프로그램

증상을 입력하여 MedDRA (Medical Dictionary for Regulatory Activities) 코드와 용어를 검색하는 웹 애플리케이션입니다.

![Language](https://img.shields.io/badge/language-JavaScript-yellow)
![Framework](https://img.shields.io/badge/framework-Vanilla-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## 📋 목차

- [주요 기능](#주요-기능)
- [빠른 시작](#빠른-시작)
- [설치 및 설정](#설치-및-설정)
- [사용 방법](#사용-방법)
- [파일 구조](#파일-구조)
- [MedDRA 계층 구조](#meddra-계층-구조)
- [개발 모드](#개발-모드)
- [실제 API 연동](#실제-api-연동)
- [기술 스택](#기술-스택)
- [브라우저 호환성](#브라우저-호환성)
- [보안 고려사항](#보안-고려사항)
- [문제 해결](#문제-해결)
- [라이선스](#라이선스)

---

## 🎯 주요 기능

- ✅ **실시간 검색**: 증상 키워드로 MedDRA 코드 즉시 검색
- ✅ **상세 정보**: 코드, 용어, 계층 구조 (SOC, HLGT, HLT, PT) 표시
- ✅ **반응형 디자인**: 모바일/태블릿/데스크톱 모든 기기 지원
- ✅ **개발자 친화적**: 모의 데이터로 API 없이도 테스트 가능
- ✅ **에러 처리**: 사용자 친화적 에러 메시지 및 검색 팁 제공
- ✅ **접근성**: WCAG 2.1 AA 기준 준수

---

## 🚀 빠른 시작

### 1. 프로젝트 다운로드
```bash
git clone <repository-url>
cd test_MedDRA
```

### 2. 웹 브라우저로 실행
```bash
# 간단한 방법: index.html 파일을 브라우저에서 직접 열기
open index.html

# 또는 로컬 서버 실행 (권장)
python -m http.server 8000
# 브라우저에서 http://localhost:8000 접속
```

### 3. 검색 시작
- 증상 입력 (예: "두통", "headache")
- 검색 버튼 클릭 또는 Enter 키 입력
- 결과 확인

---

## ⚙️ 설치 및 설정

### API 키 설정

1. `.env` 파일에 MedDRA API 키 추가:
```env
MedDRA_API_KEY=your_api_key_here
```

2. `.env` 파일이 `.gitignore`에 포함되어 있는지 확인:
```bash
# .gitignore 파일 확인
cat .gitignore | grep .env
```

### 로컬 서버 실행 (권장)

**Python 3.x**
```bash
python -m http.server 8000
```

**Node.js (http-server)**
```bash
npx http-server -p 8000
```

**PHP**
```bash
php -S localhost:8000
```

---

## 📖 사용 방법

### 기본 검색

1. 검색창에 증상 입력
   - 한글: "두통", "발열", "구토"
   - 영문: "headache", "fever", "nausea"

2. 검색 버튼 클릭 또는 Enter 키

3. 검색 결과 확인
   - **코드**: MedDRA 고유 코드 (예: 10019211)
   - **용어**: 영문 및 한글 용어
   - **레벨**: PT (Preferred Term), LLT (Lowest Level Term) 등
   - **계층**: SOC, HLGT, HLT 정보

### 결과 해석

```
┌─────────────────────────────────────────┐
│  📋 코드: 10019211                      │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│  용어: Headache (두통)                  │
│  레벨: PT - Preferred Term              │
│  SOC: Nervous system disorders          │
│       (신경계 장애)                     │
│  HLGT: Headaches                        │
│  HLT: Headaches NEC                     │
└─────────────────────────────────────────┘
```

---

## 📁 파일 구조

```
test_MedDRA/
├── .env                # API 키 (gitignore 필수)
├── .gitignore          # Git 제외 파일 목록
├── CLAUDE.md           # Claude Code 프로젝트 가이드
├── DESIGN.md           # 시스템 설계 문서
├── README.md           # 사용자 가이드 (본 파일)
├── index.html          # 메인 HTML 파일
├── styles.css          # 스타일시트
└── app.js              # JavaScript 애플리케이션 로직
```

---

## 🏗️ MedDRA 계층 구조

MedDRA는 5단계 계층 구조를 가집니다:

```
SOC (System Organ Class)
  └─ HLGT (High Level Group Term)
      └─ HLT (High Level Term)
          └─ PT (Preferred Term) ⭐ 주로 사용
              └─ LLT (Lowest Level Term)
```

### 예시: 두통

| 레벨 | 용어 | 설명 |
|------|------|------|
| **SOC** | Nervous system disorders | 신경계 장애 |
| **HLGT** | Headaches | 두통 그룹 |
| **HLT** | Headaches NEC | 분류되지 않은 두통 |
| **PT** | Headache | 두통 (선호 용어) |
| **LLT** | Headache, Head pain | 최하위 용어 |

---

## 🔧 개발 모드

API 키가 없어도 개발/테스트가 가능합니다.

### 모의 데이터 사용

`.env` 파일이 없거나 로드 실패 시 자동으로 **개발 모드**로 전환됩니다:

```javascript
// 콘솔 메시지
⚠️ .env 파일 로드 실패
ℹ️ 개발 환경에서는 테스트 모드로 실행됩니다
🔧 개발 모드: 모의 데이터 사용
```

### 개발자 도구

브라우저 콘솔에서 사용 가능:

```javascript
// 앱 상태 확인
debug.state()

// 프로그래밍 방식 검색
debug.search("headache")

// 결과 초기화
debug.clearResults()

// 모의 데이터 미리보기
debug.showMockData()
```

---

## 🔌 실제 API 연동

### API 엔드포인트 설정

`app.js` 파일의 `callMedDRAAPI()` 함수를 수정:

```javascript
// 실제 MedDRA API 정보로 변경
const apiUrl = 'https://api.meddra.org/search'; // 실제 엔드포인트
const params = new URLSearchParams({
    term: term,
    apikey: appState.apiKey,
    version: '26.0', // MedDRA 버전
    language: 'ko'   // 언어 설정
});
```

### 응답 형식 조정

API 응답 형식에 맞춰 데이터 파싱 수정:

```javascript
const data = await response.json();

// API 응답 구조에 따라 조정
return data.results || data.items || [];
```

### CORS 이슈 해결

브라우저에서 직접 API 호출 시 CORS 문제가 발생할 수 있습니다.

**해결 방법 1: Backend Proxy 사용**
```javascript
// Node.js/Express 예시
app.get('/api/search', async (req, res) => {
    const response = await fetch(medDraApiUrl, {
        headers: { 'Authorization': `Bearer ${process.env.MedDRA_API_KEY}` }
    });
    const data = await response.json();
    res.json(data);
});
```

**해결 방법 2: CORS 확장 프로그램** (개발용만)
- Chrome: "Allow CORS" 확장 프로그램 설치

---

## 🛠️ 기술 스택

| 항목 | 기술 |
|------|------|
| **Frontend** | HTML5, CSS3, Vanilla JavaScript |
| **스타일** | CSS Grid, Flexbox, CSS Variables |
| **API** | Fetch API, Async/Await |
| **보안** | HTML Escaping, Input Validation |
| **디자인** | Material Design Inspired |

### 주요 기술 특징

- ✅ **Zero Dependencies**: 외부 라이브러리 없음
- ✅ **ES6+**: 최신 JavaScript 문법 사용
- ✅ **Responsive**: Mobile-first 디자인
- ✅ **Accessible**: Semantic HTML, ARIA 속성

---

## 🌐 브라우저 호환성

| 브라우저 | 지원 버전 |
|---------|----------|
| Chrome | ✅ 90+ |
| Firefox | ✅ 88+ |
| Safari | ✅ 14+ |
| Edge | ✅ 90+ |
| Opera | ✅ 76+ |

### 필수 기능

- ✅ CSS Grid
- ✅ Flexbox
- ✅ Fetch API
- ✅ Async/Await
- ✅ CSS Variables

---

## 🔒 보안 고려사항

### ✅ 구현된 보안 기능

1. **API 키 보호**
   - `.env` 파일 사용
   - `.gitignore`에 포함

2. **XSS 방지**
   - HTML 이스케이프 함수 구현
   - `escapeHtml()` 사용

3. **입력 검증**
   - 길이 제한 (최대 100자)
   - 특수문자 필터링

### ⚠️ 프로덕션 배포 시 주의사항

1. **Backend Proxy 사용 필수**
   - 클라이언트에서 API 키 직접 노출 금지
   - Node.js/Express 프록시 서버 구현 권장

2. **HTTPS 사용**
   - SSL/TLS 인증서 적용
   - Mixed Content 방지

3. **Rate Limiting**
   - API 호출 제한 구현
   - Throttle/Debounce 적용

---

## 🐛 문제 해결

### Q1: 검색이 작동하지 않습니다

**원인**: API 키 미설정 또는 잘못된 엔드포인트

**해결**:
1. `.env` 파일 확인
2. API 키 유효성 검증
3. 콘솔 에러 메시지 확인 (`F12`)

### Q2: CORS 에러가 발생합니다

**원인**: 브라우저의 동일 출처 정책

**해결**:
- Backend Proxy 서버 사용
- 로컬 서버 실행 (`http-server` 등)

### Q3: .env 파일을 읽을 수 없습니다

**원인**: 파일 시스템 접근 제한

**해결**:
- 로컬 서버 실행 필수
- `file://` 프로토콜에서는 작동 안 함

### Q4: 검색 결과가 이상합니다

**원인**: 개발 모드 (모의 데이터)

**해결**:
- 실제 API 키 설정
- `callMedDRAAPI()` 함수 수정

---

## 📝 개발 가이드

### 코드 수정

**새로운 필드 추가**:
```javascript
// app.js - createResultCard() 함수 수정
${result.newField ? `
    <div class="result-detail">
        <span class="detail-label">새 필드:</span>
        <span>${result.newField}</span>
    </div>
` : ''}
```

**스타일 커스터마이징**:
```css
/* styles.css */
:root {
    --primary-color: #YOUR_COLOR;
}
```

### 디버깅

```javascript
// 콘솔에서 실행
console.log(appState);
console.log(elements);
debug.state();
```

---

## 📄 라이선스

MIT License

---

## 🤝 기여

이슈 및 풀 리퀘스트를 환영합니다!

---

## 📞 지원

문제가 발생하면 다음을 확인하세요:

1. 브라우저 콘솔 (`F12`)
2. 네트워크 탭
3. `DESIGN.md` 설계 문서
4. `CLAUDE.md` 프로젝트 가이드

---

**MedDRA®**는 ICH를 대표하는 IFPMA의 등록 상표입니다.

마지막 업데이트: 2025-01
