
import { APP_CONFIG } from '../config.js';
import { bootstrapAdminSignUp, createAssignment, createCourse, createEvent, createSchedule, createToken, deleteRecord, getModeLabel, getSession, loadAdminData, signIn } from '../core/service.js';
import { renderFooter, renderHeader, setStatus, wireLogoutButtons } from '../core/ui.js';
import { escapeHtml, fmtDate, parseQuery, slugify } from '../core/utils.js';
import { resetDemoData } from '../core/demo-store.js';

renderHeader('admin');
renderFooter();
wireLogoutButtons();
document.getElementById('modeBadge').textContent = getModeLabel();

let session = await getSession();
let adminData = null;

function toggleAuthState(isLoggedIn) {
  document.getElementById('adminAuthSection').classList.toggle('hidden', isLoggedIn);
  document.getElementById('adminAppSection').classList.toggle('hidden', !isLoggedIn);
}

async function refreshAdmin() {
  adminData = await loadAdminData();
  if (!adminData.session?.user) {
    toggleAuthState(false);
    return;
  }
  toggleAuthState(true);
  renderScope();
  renderCourseSelects();
  renderStats();
  renderTables();
}

function renderScope() {
  const scopeBox = document.getElementById('scopeBox');
  const isSuper = adminData.scope?.isSuperAdmin;
  scopeBox.innerHTML = `
    <div class="notice-box">
      현재 권한: <strong>${isSuper ? '전체 어드민' : '강의별 어드민'}</strong>
      ${isSuper ? '<br>모든 강의를 생성·수정할 수 있습니다.' : '<br>배정된 강의만 조회·등록할 수 있습니다.'}
    </div>`;
  const courseCreateCard = document.getElementById('courseCreateCard');
  if (courseCreateCard) courseCreateCard.classList.toggle('hidden', !isSuper);
}

function renderCourseSelects() {
  const selects = ['courseSelectSchedule', 'courseSelectEvent', 'courseSelectAssignment', 'courseSelectToken'];
  const options = adminData.courses.map((course) => `<option value="${course.id}">${escapeHtml(course.title)}</option>`).join('');
  for (const id of selects) document.getElementById(id).innerHTML = options || '<option value="">강의 없음</option>';
}

function renderStats() {
  document.getElementById('statCourses').textContent = String(adminData.courses.length);
  document.getElementById('statSchedule').textContent = String(adminData.schedule.length);
  document.getElementById('statEvents').textContent = String(adminData.events.length);
  document.getElementById('statAssignments').textContent = String(adminData.assignments.length);
  document.getElementById('statTokens').textContent = String(adminData.tokens.length);
}

function actionButton(table, id) {
  return `<button class="btn btn-ghost small" data-delete-table="${table}" data-delete-id="${id}">삭제</button>`;
}

function resolveCourseTitle(courseId) {
  return adminData.courses.find((course) => course.id === courseId)?.title || '-';
}

function renderTables() {
  document.getElementById('courseTable').innerHTML = adminData.courses.length ? adminData.courses.map((course) => `
    <tr><td>${escapeHtml(course.title)}</td><td>${escapeHtml(course.slug || '-')}</td><td>${escapeHtml(course.subtitle || '-')}</td><td>${actionButton('courses', course.id)}</td></tr>`).join('') : '<tr><td colspan="4">강의가 없습니다.</td></tr>';

  document.getElementById('scheduleTable').innerHTML = adminData.schedule.length ? adminData.schedule.map((row) => `
    <tr><td>${escapeHtml(resolveCourseTitle(row.course_id))}</td><td>${escapeHtml(String(row.week_no || '-'))}</td><td>${escapeHtml(row.title)}</td><td>${escapeHtml(fmtDate(row.starts_at))}</td><td>${actionButton('course_schedule', row.id)}</td></tr>`).join('') : '<tr><td colspan="5">일정이 없습니다.</td></tr>';

  document.getElementById('eventTable').innerHTML = adminData.events.length ? adminData.events.map((row) => `
    <tr><td>${escapeHtml(resolveCourseTitle(row.course_id))}</td><td>${escapeHtml(row.title)}</td><td>${escapeHtml(row.category || '-')}</td><td>${escapeHtml(fmtDate(row.registration_open_at))}</td><td>${escapeHtml(fmtDate(row.registration_close_at))}</td><td>${actionButton('course_events', row.id)}</td></tr>`).join('') : '<tr><td colspan="6">행사가 없습니다.</td></tr>';

  document.getElementById('assignmentTable').innerHTML = adminData.assignments.length ? adminData.assignments.map((row) => `
    <tr><td>${escapeHtml(resolveCourseTitle(row.course_id))}</td><td>${escapeHtml(String(row.week_no || '-'))}</td><td>${escapeHtml(row.title)}</td><td>${escapeHtml(fmtDate(row.due_at))}</td><td>${actionButton('course_assignments', row.id)}</td></tr>`).join('') : '<tr><td colspan="5">과제가 없습니다.</td></tr>';

  document.getElementById('tokenTable').innerHTML = adminData.tokens.length ? adminData.tokens.map((row) => `
    <tr><td>${escapeHtml(resolveCourseTitle(row.course_id))}</td><td>${escapeHtml(row.token_name || '-')}</td><td><code>${escapeHtml(row.token)}</code></td><td>${escapeHtml(fmtDate(row.expires_at))}</td><td>${actionButton('signup_tokens', row.id)}</td></tr>`).join('') : '<tr><td colspan="5">토큰이 없습니다.</td></tr>';

  document.getElementById('tokenLinks').innerHTML = adminData.tokens.length ? adminData.tokens.map((row) => `
    <div class="token-preview">
      <strong>${escapeHtml(row.token_name || resolveCourseTitle(row.course_id))}</strong>
      <div class="muted" style="margin-top:6px">회원가입 링크</div>
      <code>${window.location.origin}${APP_CONFIG.siteBasePath || ''}/signup.html?token=${encodeURIComponent(row.token)}</code>
    </div>`).join('') : '<div class="empty-state">생성된 토큰이 없습니다.</div>';
  document.getElementById('tokenLinks').querySelectorAll('code').forEach((code) => {
    code.style.display = 'block';
    code.style.marginTop = '8px';
    code.style.wordBreak = 'break-all';
  });
}

async function handleAdminLogin(event) {
  event.preventDefault();
  try {
    setStatus('어드민 로그인 중...', '');
    await signIn(document.getElementById('adminEmail').value.trim(), document.getElementById('adminPassword').value.trim());
    await refreshAdmin();
    setStatus('어드민 화면을 불러왔습니다.', 'ok');
  } catch (error) {
    setStatus(error.message || '로그인에 실패했습니다.', 'err');
  }
}

async function handleBootstrap(event) {
  event.preventDefault();
  try {
    setStatus('첫 관리자 계정을 생성 중...', '');
    await bootstrapAdminSignUp(document.getElementById('bootstrapEmail').value.trim(), document.getElementById('bootstrapPassword').value.trim(), document.getElementById('bootstrapName').value.trim());
    setStatus('계정 생성이 완료되었습니다. SQL에서 super_admin 권한 부여 단계를 이어가세요.', 'ok');
  } catch (error) {
    setStatus(error.message || '관리자 계정 생성에 실패했습니다.', 'err');
  }
}

async function submitCourse(event) {
  event.preventDefault();
  try {
    await createCourse({
      title: document.getElementById('courseTitle').value.trim(),
      subtitle: document.getElementById('courseSubtitle').value.trim(),
      description: document.getElementById('courseDescription').value.trim(),
      accentColor: document.getElementById('courseColor').value.trim() || '#ff9d4d',
      slug: slugify(document.getElementById('courseTitle').value.trim()),
    });
    await refreshAdmin();
    setStatus('강의를 생성했습니다.', 'ok');
    event.target.reset();
    document.getElementById('courseColor').value = '#ff9d4d';
  } catch (error) {
    setStatus(error.message || '강의 생성에 실패했습니다.', 'err');
  }
}

async function submitSchedule(event) {
  event.preventDefault();
  try {
    await createSchedule({
      courseId: document.getElementById('courseSelectSchedule').value,
      weekNo: document.getElementById('scheduleWeek').value,
      title: document.getElementById('scheduleTitle').value.trim(),
      startsAt: document.getElementById('scheduleStart').value,
      endsAt: document.getElementById('scheduleEnd').value,
      location: document.getElementById('scheduleLocation').value.trim(),
      description: document.getElementById('scheduleDescription').value.trim(),
    });
    await refreshAdmin();
    setStatus('강의 일정을 등록했습니다.', 'ok');
    event.target.reset();
  } catch (error) {
    setStatus(error.message || '강의 일정 등록에 실패했습니다.', 'err');
  }
}

async function submitEvent(event) {
  event.preventDefault();
  try {
    await createEvent({
      courseId: document.getElementById('courseSelectEvent').value,
      title: document.getElementById('eventTitle').value.trim(),
      category: document.getElementById('eventCategory').value,
      openAt: document.getElementById('eventOpen').value,
      closeAt: document.getElementById('eventClose').value,
      startsAt: document.getElementById('eventStart').value,
      endsAt: document.getElementById('eventEnd').value,
      location: document.getElementById('eventLocation').value.trim(),
      description: document.getElementById('eventDescription').value.trim(),
      applyUrl: document.getElementById('eventApplyUrl').value.trim(),
    });
    await refreshAdmin();
    setStatus('행사를 등록했습니다.', 'ok');
    event.target.reset();
  } catch (error) {
    setStatus(error.message || '행사 등록에 실패했습니다.', 'err');
  }
}

async function submitAssignment(event) {
  event.preventDefault();
  try {
    await createAssignment({
      courseId: document.getElementById('courseSelectAssignment').value,
      weekNo: document.getElementById('assignmentWeek').value,
      title: document.getElementById('assignmentTitle').value.trim(),
      dueAt: document.getElementById('assignmentDue').value,
      description: document.getElementById('assignmentDescription').value.trim(),
      materialUrl: document.getElementById('assignmentMaterialUrl').value.trim(),
      isRequired: document.getElementById('assignmentRequired').checked,
    });
    await refreshAdmin();
    setStatus('과제를 등록했습니다.', 'ok');
    event.target.reset();
    document.getElementById('assignmentRequired').checked = true;
  } catch (error) {
    setStatus(error.message || '과제 등록에 실패했습니다.', 'err');
  }
}

async function submitToken(event) {
  event.preventDefault();
  try {
    const tokenValue = document.getElementById('tokenValue').value.trim() || `${document.getElementById('tokenName').value.trim().replace(/\s+/g, '-').toUpperCase()}-${Date.now().toString().slice(-6)}`;
    await createToken({
      courseId: document.getElementById('courseSelectToken').value,
      tokenName: document.getElementById('tokenName').value.trim(),
      token: tokenValue,
      welcomeMessage: document.getElementById('tokenMessage').value.trim(),
      expiresAt: document.getElementById('tokenExpires').value,
      maxUses: document.getElementById('tokenMaxUses').value,
    });
    await refreshAdmin();
    setStatus('회원가입 토큰을 생성했습니다.', 'ok');
    event.target.reset();
  } catch (error) {
    setStatus(error.message || '토큰 생성에 실패했습니다.', 'err');
  }
}

document.getElementById('adminLoginForm').addEventListener('submit', handleAdminLogin);
document.getElementById('bootstrapForm').addEventListener('submit', handleBootstrap);
document.getElementById('courseForm').addEventListener('submit', submitCourse);
document.getElementById('scheduleForm').addEventListener('submit', submitSchedule);
document.getElementById('eventForm').addEventListener('submit', submitEvent);
document.getElementById('assignmentForm').addEventListener('submit', submitAssignment);
document.getElementById('tokenForm').addEventListener('submit', submitToken);

document.addEventListener('click', async (event) => {
  const deleteButton = event.target.closest('[data-delete-table]');
  if (deleteButton) {
    try {
      await deleteRecord(deleteButton.dataset.deleteTable, deleteButton.dataset.deleteId);
      await refreshAdmin();
      setStatus('선택 항목을 삭제했습니다.', 'ok');
    } catch (error) {
      setStatus(error.message || '삭제에 실패했습니다.', 'err');
    }
  }
  if (event.target.closest('[data-action="reset-demo"]')) {
    resetDemoData();
    setStatus('데모 데이터가 초기화되었습니다.', 'ok');
    await refreshAdmin();
  }
});

await refreshAdmin();
if (adminData?.session?.user) setStatus('어드민 데이터를 불러왔습니다.', 'ok');
