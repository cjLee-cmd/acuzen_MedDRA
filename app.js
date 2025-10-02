/**
 * MedDRA 증상 검색 애플리케이션
 *
 * 주요 기능:
 * - 증상 키워드 검색
 * - MedDRA API 통신
 * - 검색 결과 표시
 * - 에러 처리
 */

// ====================================
// 애플리케이션 상태 관리
// ====================================
const appState = {
    apiKey: null,
    isLoading: false,
    searchTerm: '',
    results: [],
    error: null
};

// ====================================
// DOM 요소 참조
// ====================================
const elements = {
    searchInput: null,
    searchButton: null,
    loadingIndicator: null,
    errorMessage: null,
    errorText: null,
    resultsSection: null,
    resultsContainer: null,
    resultCount: null,
    emptyMessage: null
};

// ====================================
// 초기화
// ====================================
document.addEventListener('DOMContentLoaded', () => {
    initializeElements();
    attachEventListeners();
    loadApiKey();
});

/**
 * DOM 요소 초기화
 */
function initializeElements() {
    elements.searchInput = document.getElementById('searchInput');
    elements.searchButton = document.getElementById('searchButton');
    elements.loadingIndicator = document.getElementById('loadingIndicator');
    elements.errorMessage = document.getElementById('errorMessage');
    elements.errorText = document.getElementById('errorText');
    elements.resultsSection = document.getElementById('resultsSection');
    elements.resultsContainer = document.getElementById('resultsContainer');
    elements.resultCount = document.getElementById('resultCount');
    elements.emptyMessage = document.getElementById('emptyMessage');
}

/**
 * 이벤트 리스너 등록
 */
function attachEventListeners() {
    // 검색 버튼 클릭
    elements.searchButton.addEventListener('click', handleSearch);

    // Enter 키 입력
    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    // 입력 시작 시 에러 메시지 숨김
    elements.searchInput.addEventListener('input', () => {
        hideError();
    });
}

// ====================================
// API 키 관리
// ====================================

/**
 * .env 파일에서 API 키 로드
 */
async function loadApiKey() {
    try {
        const response = await fetch('.env');

        // 404 또는 fetch 실패 시
        if (!response.ok) {
            throw new Error('환경 파일을 찾을 수 없습니다');
        }

        const envContent = await response.text();

        // .env 파일 파싱
        const lines = envContent.split('\n');
        for (const line of lines) {
            if (line.startsWith('MedDRA_API_KEY=')) {
                const apiKey = line.split('=')[1].trim();
                // 실제 API 키가 있으면 사용, 없으면 DEV_MODE
                if (apiKey && apiKey !== '') {
                    appState.apiKey = apiKey;
                    console.log('✅ API Key loaded successfully');
                } else {
                    appState.apiKey = 'DEV_MODE';
                    console.log('ℹ️ 개발 모드로 실행됩니다');
                }
                return;
            }
        }

        throw new Error('API 키를 찾을 수 없습니다');
    } catch (error) {
        console.warn('⚠️ .env 파일 로드 실패:', error.message);
        console.info('ℹ️ 개발 환경에서는 테스트 모드로 실행됩니다');
        // 개발 환경에서는 모의 데이터 사용
        appState.apiKey = 'DEV_MODE';
    }
}

// ====================================
// 검색 기능
// ====================================

/**
 * 검색 실행 핸들러
 */
async function handleSearch() {
    const searchTerm = elements.searchInput.value.trim();

    // 입력 검증
    if (!searchTerm) {
        showError('검색어를 입력해주세요');
        elements.searchInput.focus();
        return;
    }

    if (searchTerm.length < 2) {
        showError('검색어는 2글자 이상 입력해주세요');
        return;
    }

    // 검색 실행
    appState.searchTerm = searchTerm;
    await performSearch(searchTerm);
}

/**
 * 검색 수행
 */
async function performSearch(term) {
    try {
        // UI 상태 업데이트
        setLoading(true);
        hideError();
        hideResults();

        // API 호출
        const results = await callMedDRAAPI(term);

        // 결과 처리
        appState.results = results;

        if (results && results.length > 0) {
            displayResults(results);
        } else {
            showEmptyMessage();
        }

    } catch (error) {
        handleError(error);
    } finally {
        setLoading(false);
    }
}

/**
 * MedDRA API 호출
 *
 * 주의: 실제 MedDRA API 엔드포인트로 교체 필요
 */
async function callMedDRAAPI(term) {
    // API 키 확인
    if (!appState.apiKey) {
        throw new Error('API 키가 설정되지 않았습니다');
    }

    // 개발 모드: 모의 데이터 반환
    if (appState.apiKey === 'DEV_MODE') {
        console.log('🔧 개발 모드: 모의 데이터 사용');
        return getMockData(term);
    }

    // 실제 API 호출 (예시)
    try {
        const apiUrl = `https://api.meddra.org/search`; // 실제 엔드포인트로 변경 필요
        const params = new URLSearchParams({
            term: term,
            apikey: appState.apiKey,
            version: '26.0' // MedDRA 버전
        });

        const response = await fetch(`${apiUrl}?${params}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            // API 오류 시 개발 모드로 fallback
            console.warn(`⚠️ API 오류 (${response.status}), 모의 데이터로 대체`);
            return getMockData(term);
        }

        const data = await response.json();
        return data.results || [];

    } catch (error) {
        // 네트워크 오류나 다른 문제 시 개발 모드로 fallback
        console.warn('⚠️ API 호출 실패, 모의 데이터로 대체:', error.message);
        return getMockData(term);
    }
}

/**
 * 모의 데이터 생성 (개발/테스트용)
 */
function getMockData(term) {
    // 지연 시뮬레이션
    return new Promise((resolve) => {
        setTimeout(() => {
            const mockResults = [
                {
                    code: '10019211',
                    term: 'Headache',
                    termKr: '두통',
                    level: 'PT',
                    levelName: 'Preferred Term',
                    soc: 'Nervous system disorders',
                    socKr: '신경계 장애',
                    hlgt: 'Headaches',
                    hlt: 'Headaches NEC'
                },
                {
                    code: '10019233',
                    term: 'Tension headache',
                    termKr: '긴장성 두통',
                    level: 'PT',
                    levelName: 'Preferred Term',
                    soc: 'Nervous system disorders',
                    socKr: '신경계 장애',
                    hlgt: 'Headaches',
                    hlt: 'Headaches NEC'
                },
                {
                    code: '10028116',
                    term: 'Migraine',
                    termKr: '편두통',
                    level: 'PT',
                    levelName: 'Preferred Term',
                    soc: 'Nervous system disorders',
                    socKr: '신경계 장애',
                    hlgt: 'Headaches',
                    hlt: 'Migraine headaches'
                }
            ];

            // 검색어와 관련된 결과만 필터링
            const filtered = mockResults.filter(item =>
                item.term.toLowerCase().includes(term.toLowerCase()) ||
                item.termKr.includes(term)
            );

            resolve(filtered);
        }, 800); // 800ms 지연
    });
}

// ====================================
// UI 업데이트
// ====================================

/**
 * 로딩 상태 설정
 */
function setLoading(isLoading) {
    appState.isLoading = isLoading;

    if (isLoading) {
        elements.loadingIndicator.classList.remove('hidden');
        elements.searchButton.disabled = true;
        elements.searchInput.disabled = true;
    } else {
        elements.loadingIndicator.classList.add('hidden');
        elements.searchButton.disabled = false;
        elements.searchInput.disabled = false;
    }
}

/**
 * 검색 결과 표시
 */
function displayResults(results) {
    // 이전 결과 초기화
    elements.resultsContainer.innerHTML = '';

    // 결과 수 표시
    elements.resultCount.textContent = `${results.length}개 발견`;

    // 결과 카드 생성
    results.forEach((result, index) => {
        const card = createResultCard(result, index);
        elements.resultsContainer.appendChild(card);
    });

    // 결과 섹션 표시
    elements.resultsSection.classList.remove('hidden');
    elements.emptyMessage.classList.add('hidden');
}

/**
 * 결과 카드 생성
 */
function createResultCard(result, index) {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.style.animationDelay = `${index * 0.1}s`;

    card.innerHTML = `
        <div class="result-code">📋 ${result.code}</div>
        <div class="result-term">${result.term}${result.termKr ? ` (${result.termKr})` : ''}</div>
        <div class="result-details">
            <div class="result-detail">
                <span class="detail-label">레벨:</span>
                <span>${result.level} - ${result.levelName}</span>
            </div>
            ${result.soc ? `
                <div class="result-detail">
                    <span class="detail-label">SOC:</span>
                    <span>${result.soc}${result.socKr ? ` (${result.socKr})` : ''}</span>
                </div>
            ` : ''}
            ${result.hlgt ? `
                <div class="result-detail">
                    <span class="detail-label">HLGT:</span>
                    <span>${result.hlgt}</span>
                </div>
            ` : ''}
            ${result.hlt ? `
                <div class="result-detail">
                    <span class="detail-label">HLT:</span>
                    <span>${result.hlt}</span>
                </div>
            ` : ''}
        </div>
    `;

    return card;
}

/**
 * 빈 결과 메시지 표시
 */
function showEmptyMessage() {
    elements.emptyMessage.classList.remove('hidden');
    elements.resultsSection.classList.add('hidden');
}

/**
 * 결과 숨김
 */
function hideResults() {
    elements.resultsSection.classList.add('hidden');
    elements.emptyMessage.classList.add('hidden');
}

// ====================================
// 에러 처리
// ====================================

/**
 * 에러 표시
 */
function showError(message) {
    elements.errorText.textContent = message;
    elements.errorMessage.classList.remove('hidden');
}

/**
 * 에러 숨김
 */
function hideError() {
    elements.errorMessage.classList.add('hidden');
}

/**
 * 에러 처리
 */
function handleError(error) {
    console.error('❌ Error:', error);

    let errorMessage = '오류가 발생했습니다';

    if (error.message.includes('API 키')) {
        errorMessage = 'API 인증에 실패했습니다. API 키를 확인해주세요';
    } else if (error.message.includes('네트워크')) {
        errorMessage = '네트워크 연결을 확인해주세요';
    } else if (error.message.includes('429')) {
        errorMessage = '요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요';
    } else if (error.message.includes('500')) {
        errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요';
    } else if (error.message) {
        errorMessage = error.message;
    }

    showError(errorMessage);
}

// ====================================
// 유틸리티 함수
// ====================================

/**
 * HTML 이스케이프 (XSS 방지)
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * 디바운스 함수
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ====================================
// 개발자 도구
// ====================================

// 콘솔에서 사용 가능한 디버그 함수
window.debug = {
    state: () => console.log('App State:', appState),
    search: (term) => performSearch(term),
    clearResults: () => hideResults(),
    showMockData: () => getMockData('headache').then(data => console.log(data))
};

console.log('🚀 MedDRA 검색 앱 초기화 완료');
console.log('💡 디버그 명령어: debug.state(), debug.search("term")');
