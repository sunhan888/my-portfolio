'use strict';
// 본인의 GitHub 아이디를 확인하고 필요하면 변경하세요.
const GITHUB_USER = 'sunhan888';
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);

// 1. 상태: 현재 프로그램이 알고 있는 값
const state = {
  theme: 'light', menuOpen: false,
  projects: [], projectStatus: 'loading', projectError: '', filter: 'all',
  formErrors: {}, submitted: false
};

// 2. 다크 모드: 클릭 → 상태 변경 → DOM 반영 → 저장
const themeButton = $('#theme-toggle');
const renderTheme = () => {
  document.documentElement.dataset.theme = state.theme;
  const dark = state.theme === 'dark';
  themeButton.textContent = dark ? '☀' : '☾';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.setAttribute('aria-label', dark ? '라이트 모드' : '다크 모드');
};
try {
  const saved = localStorage.getItem('portfolio-theme');
  state.theme = ['dark', 'light'].includes(saved) ? saved :
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
} catch { /* 저장소 차단 시 기본 테마 사용 */ }
renderTheme();
themeButton.addEventListener('click', () => {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  renderTheme();
  try { localStorage.setItem('portfolio-theme', state.theme); } catch { /* 저장 실패해도 화면은 동작 */ }
});

// 3. 햄버거 메뉴와 앵커 링크
const menu = $('#nav-links');
const menuButton = $('#menu-toggle');
const renderMenu = () => {
  menu.classList.toggle('active', state.menuOpen);
  menuButton.setAttribute('aria-expanded', String(state.menuOpen));
  menuButton.setAttribute('aria-label', state.menuOpen ? '메뉴 닫기' : '메뉴 열기');
  menuButton.textContent = state.menuOpen ? '×' : '☰';
};
const closeMenu = () => { state.menuOpen = false; renderMenu(); };
menuButton.addEventListener('click', () => { state.menuOpen = !state.menuOpen; renderMenu(); });
$$('a[href^="#"]').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && state.menuOpen) { closeMenu(); menuButton.focus(); } });
matchMedia('(min-width: 768px)').addEventListener('change', closeMenu);

// 4. 스크롤: 60px 헤더 변화 / 300px 맨 위 버튼
const topButton = $('#scroll-top');
const handleScroll = () => {
  $('#header').classList.toggle('scrolled', window.scrollY >= 60);
  topButton.hidden = window.scrollY < 300;
};
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();
topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }));

// 5. 스크롤 애니메이션: 20%가 보이면 실행
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('pending');
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  $$('.reveal').forEach(section => { section.classList.add('pending'); observer.observe(section); });
}

// 6. GitHub API: 로딩/성공/빈 상태/실패
const grid = $('#project-grid');
const statusText = $('#project-status');
const retry = $('#retry-button');
const filters = $('#project-filters');
$('#github-link').href = `https://github.com/${GITHUB_USER}`;

// API에서 받은 외부 문자열을 innerHTML에 넣기 전 이스케이프
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const repoURL = value => {
  try { const url = new URL(value); return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : '#projects'; }
  catch { return '#projects'; }
};

const renderFilters = () => {
  const languages = [...new Set(state.projects.map(repo => repo.language).filter(Boolean))].sort();
  filters.replaceChildren();
  ['all', ...languages].forEach(language => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'filter-button';
    button.textContent = language === 'all' ? '전체' : language;
    button.setAttribute('aria-pressed', String(state.filter === language));
    button.addEventListener('click', () => { state.filter = language; renderProjects(); });
    filters.append(button);
  });
};
const renderProjects = () => {
  grid.innerHTML = '';
  grid.setAttribute('aria-busy', String(state.projectStatus === 'loading'));
  retry.hidden = state.projectStatus !== 'error';
  filters.hidden = state.projectStatus !== 'success';
  statusText.hidden = false;
  if (state.projectStatus === 'loading') { statusText.textContent = '로딩 중...'; return; }
  if (state.projectStatus === 'error') { statusText.textContent = `프로젝트를 불러올 수 없습니다. ${state.projectError}`; return; }
  if (state.projectStatus === 'empty') { statusText.textContent = '표시할 프로젝트가 없습니다.'; return; }
  const visible = state.projects.filter(repo => state.filter === 'all' || repo.language === state.filter);
  renderFilters();
  statusText.textContent = visible.length ? `프로젝트 ${visible.length}개` : '표시할 프로젝트가 없습니다.';
  // 구조분해 할당 + map + 템플릿 리터럴로 HTML 카드 생성
  grid.innerHTML = visible.map(({ name, description, language, stargazers_count, html_url }) => `
    <article>
      <h3><a href="${escapeHTML(repoURL(html_url))}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a></h3>
      <p>${escapeHTML(description || '설명이 등록되지 않았습니다.')}</p>
      <p class="repo-meta">${escapeHTML(language || '언어 미지정')} · ★ ${escapeHTML(stargazers_count ?? 0)}</p>
      <a href="${escapeHTML(repoURL(html_url))}" target="_blank" rel="noopener noreferrer">저장소 보기 ↗</a>
    </article>`).join('');
};
const loadProjects = async () => {
  state.projectStatus = 'loading'; state.projectError = ''; state.filter = 'all';
  renderProjects();
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USER)}/repos?sort=updated&per_page=100`);
    // fetch는 404/403 등의 HTTP 오류만으로 reject되지 않으므로 직접 검사
    if (!response.ok) {
      if (response.status === 403 || response.status === 429) throw new Error('API 요청 제한 또는 접근 제한입니다. 잠시 후 다시 시도해 주세요.');
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('응답 형식이 올바르지 않습니다.');
    state.projects = data;
    state.projectStatus = data.length ? 'success' : 'empty';
  } catch (error) {
    state.projects = []; state.projectStatus = 'error'; state.projectError = error.message;
  }
  renderProjects();
};
retry.addEventListener('click', loadProjects);
loadProjects();

// 7. 폼: 입력 → 검증 상태 변경 → 에러 메시지 렌더링
const form = $('#contact-form');
const fields = ['name', 'email', 'message'];
const validateField = field => {
  const input = $(`#${field}`);
  const value = input.value.trim();
  if (!value) return { name: '이름을 입력해 주세요.', email: '이메일을 입력해 주세요.', message: '메시지를 입력해 주세요.' }[field];
  if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '올바른 이메일 형식을 입력해 주세요.';
  return '';
};
const renderField = field => {
  const error = state.formErrors[field] || '';
  $(`#${field}-error`).textContent = error;
  $(`#${field}`).setAttribute('aria-invalid', String(Boolean(error)));
};
fields.forEach(field => {
  $(`#${field}`).addEventListener('input', () => {
    $('#form-status').textContent = '';
    state.formErrors[field] = validateField(field);
    renderField(field);
  });
});
form.addEventListener('submit', event => {
  event.preventDefault();
  state.submitted = true;
  $('#form-status').textContent = '';
  fields.forEach(field => { state.formErrors[field] = validateField(field); renderField(field); });
  const invalid = fields.find(field => state.formErrors[field]);
  if (invalid) { $(`#${invalid}`).focus(); return; }
  $('#form-status').textContent = '검증 성공! 입력이 완료되었습니다. (실제 전송은 하지 않습니다.)';
  form.reset(); state.formErrors = {}; state.submitted = false;
  fields.forEach(renderField);
});
