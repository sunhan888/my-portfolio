# My Portfolio
순수 HTML, CSS, JavaScript로 만든 교육자 개인 포트폴리오. 코디세이 첫 미션의 핵심인 이벤트 → 상태 → DOM 렌더링을 연습한다.

## 배포 URL
예정 주소: https://sunhan888.github.io/my-portfolio/ (GitHub Pages 설정 후 실제 접속 확인 필요)

## 사용 기술
- HTML5 시맨틱 구조, 접근성 속성
- CSS 변수, Flexbox, Grid, 모바일 퍼스트(768px, 1024px)
- JavaScript ES6+, DOM, 이벤트, localStorage, IntersectionObserver
- GitHub REST API (`/users/{username}/repos`, 최대 100개 공개 저장소 조회)
- 외부 라이브러리 없음

## 실행
VS Code에서 프로젝트 폴더를 열고 index.html을 Live Server로 실행한다. `js/main.js`의 `GITHUB_USER`를 본인 계정으로 확인한다. 프로필 SVG는 임시 이니셜 이미지이며 실제 사진으로 바꿀 수 있다.

## 기능 및 기준값
- 모바일 햄버거 메뉴: 768px 미만, `classList.toggle('active')`
- 앵커 링크 부드러운 스크롤: CSS `scroll-behavior: smooth`
- 상단 헤더 변화: 스크롤 60px 이상
- 맨 위로 버튼: 스크롤 300px 이상
- 다크 모드: localStorage 키 `portfolio-theme`, 최초 방문 시 시스템 설정 감지
- 스크롤 애니메이션: IntersectionObserver threshold 0.2
- GitHub 프로젝트: 로딩/성공/실패/빈 상태, 재시도 및 언어 필터. 403/429 응답 처리. 비인증 API 시간당 60회(IP 기준) 제한에 유의한다.
- 문의 폼: 이름/이메일/메시지 필수 및 이메일 형식 검증. 실제 전송하지 않음.

## 상태 → 렌더링
1. 테마 클릭 → `state.theme` 변경 → `renderTheme()` → data-theme 및 버튼 변경
2. 메뉴 클릭 → `state.menuOpen` 변경 → `renderMenu()` → active 클래스 변경
3. API 요청/응답 → `state.projectStatus` 변경 → `renderProjects()` → 상태 메시지/카드 변경
4. 폼 입력/제출 → `state.formErrors` 변경 → `renderField()` → 오류 문구 표시/숨김
5. 언어 필터 클릭 → `state.filter` 변경 → `renderProjects()` → 카드 목록 변경

## 스크린샷
아래는 격리된 Chromium 테스트 환경에서 HTML/CSS/JS를 주입하고 API 및 localStorage를 모의 처리해 촬영한 초기 예시이다. 실제 Live Server 실행, 실제 GitHub API 및 브라우저 저장소는 아직 검증하지 않았다. 실제 배포 후 본인 저장소 데이터가 표시되는 화면으로 교체한다.

![데스크톱](screenshots/desktop.png)
![모바일](screenshots/mobile.png)
![다크 모드](screenshots/dark.png)

## 검증 체크리스트
- [ ] 실제 GitHub 공개 저장소 조회
- [ ] 모바일 메뉴 열기/닫기, 앵커 이동
- [ ] 다크 모드 변경 및 새로고침 유지
- [ ] 헤더와 맨 위 버튼, 스크롤 애니메이션
- [ ] 폼 빈값/잘못된 이메일/정상 제출
- [ ] GitHub Pages 접속 및 기능 재검증
