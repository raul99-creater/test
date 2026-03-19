
insert into public.courses (slug, title, subtitle, description)
values
('shopping-shorts-master', '쇼핑쇼츠 마스터반', '상품 소싱부터 전환 구조까지 정리하는 실전 트랙', '수강생 전용 대시보드 샘플 강의입니다.'),
('ai-shorts-agency', 'AI 쇼츠 대행 부트캠프', '대행 구조와 운영 플로우를 다루는 트랙', '토큰 회원가입과 강의별 권한 구조 샘플입니다.')
on conflict (slug) do nothing;

insert into public.signup_tokens (course_id, token, token_name, welcome_message, is_active)
select c.id, 'SHOPPING-ALPHA-2026', '쇼핑쇼츠 1기 초대', '쇼핑쇼츠 마스터반 참여자 전용 회원가입 링크입니다.', true
from public.courses c where c.slug = 'shopping-shorts-master'
on conflict (token) do nothing;

insert into public.signup_tokens (course_id, token, token_name, welcome_message, is_active)
select c.id, 'AI-AGENCY-2026', 'AI 쇼츠 대행 초대', 'AI 쇼츠 대행 부트캠프 참여자 전용 회원가입 링크입니다.', true
from public.courses c where c.slug = 'ai-shorts-agency'
on conflict (token) do nothing;
