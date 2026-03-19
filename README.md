
# 귤귤 코스 포털

GitHub Pages에서 먼저 동작시키고, 이후 Supabase를 연결해 실데이터 모드로 전환하는 정적 프런트 저장소입니다.

## 폴더 구조

- `/index.html` : 로그인
- `/signup.html` : 강의별 토큰 회원가입
- `/dashboard.html` : 내 강의 달력 / 모집중·마감·예정 행사 / n주차 과제
- `/admin/index.html` : 전체 어드민 / 강의별 어드민 관리 화면
- `/assets` : 공통 스타일과 JS 모듈
- `/supabase` : 스키마와 샘플 SQL
- `/docs/SETUP_KR.md` : 초보자용 연결 순서

## 데모 모드 기본 계정

- 수강생: `student@gyulgyul.demo / demo1234`
- 어드민: `admin@gyulgyul.demo / admin1234`

## Supabase 연결

1. `assets/js/config.js` 열기
2. `supabaseUrl`, `supabasePublishableKey` 입력
3. GitHub에 push
4. GitHub Pages로 배포
5. Supabase SQL 실행
6. `/admin` 에서 첫 관리자 계정 생성
7. SQL Editor에서 `select public.bootstrap_super_admin('이메일');` 실행
8. 다시 `/admin` 로그인 후 강의/일정/행사/과제/토큰 생성

## 첫 관리자 계정 생성 후 해야 하는 것

`bootstrap_super_admin()` 을 실행해야 전체 어드민 권한이 부여됩니다.

## 주의

- 이 저장소는 정적 프런트입니다.
- 비밀 키(`sb_secret`, `service_role`)는 절대 넣지 마세요.
- 브라우저에는 publishable key만 넣습니다.


## 이메일 확인 관련

Supabase Auth에서 **Confirm email** 이 켜져 있으면 회원가입 직후 바로 로그인되지 않을 수 있습니다. 처음 테스트할 때는 Supabase 대시보드에서 이메일 확인 설정을 확인하세요.
