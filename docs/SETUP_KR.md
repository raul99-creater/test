
# 귤귤 GitHub Pages + Supabase 연결 가이드

아예 처음 하는 기준으로 적었습니다.

## 1. GitHub 저장소 만들기

1. GitHub에서 새 저장소를 만듭니다.
2. 이 압축을 풀고 **전체 파일**을 그대로 업로드합니다.
3. `main` 브랜치에 푸시합니다.

## 2. GitHub Pages 켜기

1. 저장소의 **Settings** 로 들어갑니다.
2. 왼쪽 메뉴에서 **Pages** 를 누릅니다.
3. Source를 **Deploy from a branch** 로 고릅니다.
4. Branch는 **main** 을 고릅니다.
5. Folder는 **/(root)** 를 고릅니다.
6. Save 를 누릅니다.
7. 잠시 후 `https://사용자명.github.io/저장소명/` 형태 주소가 생깁니다.

## 3. Supabase 프로젝트 만들기

1. Supabase에서 새 프로젝트를 만듭니다.
2. 프로젝트가 준비되면 **SQL Editor** 를 엽니다.
3. `supabase/schema.sql` 전체를 복사해서 실행합니다.
4. 샘플 데이터가 필요하면 `supabase/seed.sql` 도 실행합니다.

## 4. 프런트에 Supabase 키 넣기

`assets/js/config.js` 를 열어 아래 2개만 넣습니다.

```js
export const APP_CONFIG = {
  mode: 'auto',
  supabaseUrl: 'https://YOUR_PROJECT.supabase.co',
  supabasePublishableKey: 'sb_publishable_xxx',
  siteName: '귤귤',
  siteBasePath: '/저장소명',
};
```

### siteBasePath 설명

- `username.github.io` 저장소가 아니라 일반 프로젝트 저장소면 보통 `/저장소명` 을 넣습니다.
- 사용자 사이트(`username.github.io`)면 빈 문자열 `''` 로 둬도 됩니다.

## 5. 첫 관리자 계정 만들기

1. 배포된 사이트에서 `/admin/` 으로 들어갑니다.
2. **첫 관리자 계정 생성** 폼으로 이메일/비밀번호를 만듭니다.
3. Supabase 대시보드 → **Authentication > Users** 에 계정이 생겼는지 확인합니다.
4. 다시 SQL Editor에서 아래를 실행합니다.

```sql
select public.bootstrap_super_admin('방금만든이메일@example.com');
```

5. 이제 그 계정은 **전체 어드민** 이 됩니다.

## 6. 실제 사용 순서

1. `/admin/` 로그인
2. 강의 생성
3. 회원가입 토큰 생성
4. 강의 일정 등록
5. 모집 행사 등록
6. 과제 등록
7. 생성된 토큰 링크를 수강생에게 전달
8. 수강생은 `signup.html?token=...` 으로 회원가입
9. 로그인 후 `dashboard.html` 에서 자기 강의만 확인

## 7. 강의별 어드민 주는 방법

### 방법 1) SQL로 직접 부여

```sql
insert into public.course_admin_roles (user_id, course_id, role_type)
select u.id, 'COURSE_UUID_HERE', 'course_admin'
from auth.users u
where u.email = 'courseadmin@example.com';
```

### 방법 2) 나중에 어드민 UI 확장

현재 zip은 초반 구현 기준이라 **강의별 어드민 부여는 SQL 한 줄**로 먼저 처리하게 해두었습니다.

## 8. 막히는 포인트

### A. 로그인은 되는데 데이터가 안 보임
- RLS 정책이 아직 안 들어갔거나
- membership/token/course_admin_roles 데이터가 없는 상태일 가능성이 큽니다.

### B. GitHub Pages에서 링크가 깨짐
- `siteBasePath` 를 저장소명으로 안 넣은 경우가 많습니다.

### C. 관리자 계정인데 어드민이 안 열림
- `bootstrap_super_admin()` 을 아직 안 돌렸을 가능성이 큽니다.

## 9. 추천 점검 순서

1. 먼저 config 비운 상태로 데모 모드 확인
2. GitHub Pages 배포 확인
3. Supabase URL/키 입력
4. schema.sql 실행
5. admin 계정 생성
6. bootstrap_super_admin 실행
7. 강의 1개, 토큰 1개, 일정 1개, 행사 1개, 과제 1개 넣기
8. 학생용 토큰 회원가입 테스트


## 이메일 확인 관련

Supabase Auth에서 **Confirm email** 이 켜져 있으면 회원가입 직후 바로 로그인되지 않을 수 있습니다. 처음 테스트할 때는 Supabase 대시보드에서 이메일 확인 설정을 확인하세요.
