
import { APP_CONFIG } from '../config.js';
import { $, escapeHtml } from './utils.js';
import { getModeLabel, signOut } from './service.js';

export function renderHeader(active = '') {
  const header = document.getElementById('siteHeader');
  if (!header) return;
  const base = APP_CONFIG.siteBasePath || '';
  header.innerHTML = `
    <div class="container nav-wrap">
      <a class="brand" href="${base}/index.html">
        <span class="brand-mark" aria-hidden="true"></span>
        <span class="brand-text">귤귤</span>
      </a>
      <nav class="site-nav">
        <a href="${base}/index.html" class="${active === 'home' ? 'active' : ''}">로그인</a>
        <a href="${base}/dashboard.html" class="${active === 'dashboard' ? 'active' : ''}">내 강의</a>
        <a href="${base}/signup.html" class="${active === 'signup' ? 'active' : ''}">토큰 회원가입</a>
        <a href="${base}/admin/index.html" class="${active === 'admin' ? 'active' : ''}">어드민</a>
      </nav>
      <div class="nav-actions">
        <span class="pill orange">${escapeHtml(getModeLabel())}</span>
      </div>
    </div>`;
}

export function renderFooter() {
  const footer = document.getElementById('siteFooter');
  if (!footer) return;
  footer.innerHTML = `<div class="container"><div class="footer">귤귤 · GitHub Pages 정적 프런트 + Supabase 데이터 구조</div></div>`;
}

export function setStatus(message, type = '') {
  const bar = document.getElementById('statusBar');
  if (!bar) return;
  bar.className = `status-bar ${type}`.trim();
  bar.textContent = message;
}

export async function wireLogoutButtons() {
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-action="logout"]');
    if (!button) return;
    event.preventDefault();
    try {
      await signOut();
      const base = APP_CONFIG.siteBasePath || '';
      window.location.href = `${base}/index.html`;
    } catch (error) {
      setStatus(error.message || '로그아웃에 실패했습니다.', 'err');
    }
  });
}
