/* Caelus Studio · Bug 反馈中心逻辑
   约定：token 走请求体（网关剥离 Authorization 头），与论坛共用 starid_token */
(function () {
  'use strict';
  var API = 'https://terminal.caelus.top';
  var TOKEN_KEY = 'starid_token';
  var THEME_KEY = 'theme';
  var LANG_KEY = 'bug_lang';
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- i18n ---------- */
  var LANGS = ['zh', 'zh-hant', 'en'];
  var I18N = {
    zh: {
      pageTitle: 'Bug 反馈中心 · Caelus Studio',
      pageDesc: '向 Caelus Studio 反馈产品 Bug，查看处理进度与修复状态。所有反馈对所有人可见。',
      brandSub: 'Bug 反馈中心', loginCta: 'Star ID 登录',
      heroTitle: 'Bug 反馈中心',
      heroDesc: '遇到问题？提交给工作室，处理进度和修复状态都在这里公开透明地追踪。所有反馈对所有人可见。',
      statTotal: '条反馈', statFixed: '已修复', statVia: '登录提交',
      loadingBugs: '正在加载反馈…', footerCenter: '反馈中心', footerHome: '返回主站', footerNews: '新闻中心',
      themeToggle: '切换主题', langToggle: '切换语言',
      justNow: '刚刚', minAgo: '分钟前', hourAgo: '小时前', dayAgo: '天前',
      svcError: '服务返回异常（', netRetry: '网络异常，请稍后重试',
      loginFailRetry: '登录失败，请重试', loginFail: '登录失败',
      loginTitle: '登录 Star ID',
      loginSub: '登录后即可提交 Bug 反馈、查看处理进度。没有 Star ID 也可用 OK / GitSource 账号直接登录或注册。',
      tabEmail: '邮箱登录', email: '邮箱', password: '密码', pwdPlaceholder: '输入密码',
      loginAction: '登录', fillEmailPwd: '请填写邮箱和密码', logging: '正在登录…',
      okAccount: 'OK 账号', xinghuanAccount: '星环设计', fillMsg: '请先登录 Star ID 再提交反馈',
      myAccount: '我的账号', submitFeedback: '提交反馈', logoutTitle: '退出登录', logout: '退出', accountCenter: '账号中心',
      myFeedback: '我的反馈', close: '关闭', emptyMine: '你还没有提交过反馈。点右上角「提交反馈」提第一条吧。',
      filterAll: '全部', filterAllStatus: '全部状态',
      stPending: '未受理', stFixed: '已修复', stWontfix: '不修复',
      viewGrid: '卡片', viewList: '列表',
      loadFail: '加载失败：', unknownErr: '未知错误', netRefresh: '网络异常，请稍后刷新重试',
      emptyList: '还没有反馈。登录后可提交第一条 Bug。', mine: '我提交的', noImage: '无图',
      loadingShort: '加载中…', screenshot: '截图', fixNote: '✓ 修复说明',
      submitted: '提交', updated: '更新',
      imgReadFail: '图片读取失败', imgParseFail: '图片解析失败，请用 JPG / PNG',
      uploadFail: '上传失败', netUploadFail: '网络异常，上传失败',
      submitTitle: '提交 Bug 反馈',
      submitSub: '描述得越清楚，越容易定位问题。状态会在处理后在列表中更新。',
      fTitle: '主题 *', fTitlePh: '一句话说明遇到的问题', fType: '类型 *',
      fDesc: '问题描述 *', fDescPh: '请描述：做了什么操作、期望的结果、实际发生的情况、发生频率等',
      fMaxChars: '最多 6000 字', fImages: '截图（可选，最多 3 张）',
      cancel: '取消', submitAction: '提交反馈', uploading: '正在上传图片…',
      titleShort: '主题至少写 4 个字', descShort: '请详细描述问题（至少 5 个字）',
      submitting: '提交中…', submitFail: '提交失败', netSubmitFail: '网络异常，请重试',
      defaultTypes: ['功能异常', '界面显示', '性能卡顿', '功能建议', '其他']
    },
    'zh-hant': {
      pageTitle: 'Bug 回饋中心 · Caelus Studio',
      pageDesc: '向 Caelus Studio 回饋產品 Bug，查看處理進度與修復狀態。所有回饋對所有人可見。',
      brandSub: 'Bug 回饋中心', loginCta: 'Star ID 登入',
      heroTitle: 'Bug 回饋中心',
      heroDesc: '遇到問題？提交給工作室，處理進度和修復狀態都在這裡公開透明地追蹤。所有回饋對所有人可見。',
      statTotal: '條回饋', statFixed: '已修復', statVia: '登入提交',
      loadingBugs: '正在載入回饋…', footerCenter: '回饋中心', footerHome: '返回主站', footerNews: '新聞中心',
      themeToggle: '切換主題', langToggle: '切換語言',
      justNow: '剛剛', minAgo: '分鐘前', hourAgo: '小時前', dayAgo: '天前',
      svcError: '服務回傳異常（', netRetry: '網路異常，請稍後重試',
      loginFailRetry: '登入失敗，請重試', loginFail: '登入失敗',
      loginTitle: '登入 Star ID',
      loginSub: '登入後即可提交 Bug 回饋、查看處理進度。沒有 Star ID 也可用 OK / GitSource 帳號直接登入或註冊。',
      tabEmail: '郵箱登入', email: '郵箱', password: '密碼', pwdPlaceholder: '輸入密碼',
      loginAction: '登入', fillEmailPwd: '請填寫郵箱和密碼', logging: '正在登入…',
      okAccount: 'OK 帳號', xinghuanAccount: '星環設計', fillMsg: '請先登入 Star ID 再提交回饋',
      myAccount: '我的帳號', submitFeedback: '提交回饋', logoutTitle: '登出', logout: '登出', accountCenter: '帳號中心',
      myFeedback: '我的回饋', close: '關閉', emptyMine: '你還沒有提交過回饋。點右上角「提交回饋」提第一條吧。',
      filterAll: '全部', filterAllStatus: '全部狀態',
      stPending: '未受理', stFixed: '已修復', stWontfix: '不修復',
      viewGrid: '卡片', viewList: '列表',
      loadFail: '載入失敗：', unknownErr: '未知錯誤', netRefresh: '網路異常，請稍後重新整理重試',
      emptyList: '還沒有回饋。登入後可提交第一條 Bug。', mine: '我提交的', noImage: '無圖',
      loadingShort: '載入中…', screenshot: '截圖', fixNote: '✓ 修復說明',
      submitted: '提交', updated: '更新',
      imgReadFail: '圖片讀取失敗', imgParseFail: '圖片解析失敗，請用 JPG / PNG',
      uploadFail: '上傳失敗', netUploadFail: '網路異常，上傳失敗',
      submitTitle: '提交 Bug 回饋',
      submitSub: '描述得越清楚，越容易定位問題。狀態會在處理後在列表中更新。',
      fTitle: '主題 *', fTitlePh: '一句話說明遇到的問題', fType: '類型 *',
      fDesc: '問題描述 *', fDescPh: '請描述：做了什麼操作、期望的結果、實際發生的情況、發生頻率等',
      fMaxChars: '最多 6000 字', fImages: '截圖（可選，最多 3 張）',
      cancel: '取消', submitAction: '提交回饋', uploading: '正在上傳圖片…',
      titleShort: '主題至少寫 4 個字', descShort: '請詳細描述問題（至少 5 個字）',
      submitting: '提交中…', submitFail: '提交失敗', netSubmitFail: '網路異常，請重試',
      defaultTypes: ['功能異常', '介面顯示', '效能卡頓', '功能建議', '其他']
    },
    en: {
      pageTitle: 'Bug Center · Caelus Studio',
      pageDesc: 'Report bugs to Caelus Studio and track their progress and fix status publicly.',
      brandSub: 'Bug Center', loginCta: 'Sign in with Star ID',
      heroTitle: 'Bug Center',
      heroDesc: 'Found an issue? Submit it to the studio. Progress and fix status are tracked openly here — all feedback is visible to everyone.',
      statTotal: 'reports', statFixed: 'fixed', statVia: 'via Star ID',
      loadingBugs: 'Loading reports…', footerCenter: 'Bug Center', footerHome: 'Home', footerNews: 'News',
      themeToggle: 'Toggle theme', langToggle: 'Switch language',
      justNow: 'just now', minAgo: 'min ago', hourAgo: 'h ago', dayAgo: 'd ago',
      svcError: 'Service error (', netRetry: 'Network error, please try again',
      loginFailRetry: 'Sign-in failed, please retry', loginFail: 'Sign-in failed',
      loginTitle: 'Sign in to Star ID',
      loginSub: 'Sign in to submit bug reports and track progress. No Star ID? Use OK / GitSource to sign in or register directly.',
      tabEmail: 'Email', email: 'Email', password: 'Password', pwdPlaceholder: 'Enter password',
      loginAction: 'Sign in', fillEmailPwd: 'Please enter email and password', logging: 'Signing in…',
      okAccount: 'OK Account', xinghuanAccount: 'Star Ring', fillMsg: 'Please sign in with Star ID before submitting',
      myAccount: 'My account', submitFeedback: 'Submit bug', logoutTitle: 'Sign out', logout: 'Sign out', accountCenter: 'Account center',
      myFeedback: 'My reports', close: 'Close', emptyMine: 'You haven\'t submitted any reports yet. Click "Submit bug" to post the first one.',
      filterAll: 'All', filterAllStatus: 'All status',
      stPending: 'Pending', stFixed: 'Fixed', stWontfix: "Won't fix",
      viewGrid: 'Cards', viewList: 'List',
      loadFail: 'Load failed: ', unknownErr: 'Unknown error', netRefresh: 'Network error, please refresh and retry',
      emptyList: 'No reports yet. Sign in to submit the first bug.', mine: 'Mine', noImage: 'No image',
      loadingShort: 'Loading…', screenshot: 'Screenshot', fixNote: '✓ Fix notes',
      submitted: 'submitted', updated: 'updated',
      imgReadFail: 'Failed to read image', imgParseFail: 'Failed to parse image, use JPG / PNG',
      uploadFail: 'Upload failed', netUploadFail: 'Network error, upload failed',
      submitTitle: 'Submit a bug report',
      submitSub: 'The clearer you describe it, the easier it is to locate. Status updates here after processing.',
      fTitle: 'Title *', fTitlePh: 'One line describing the issue', fType: 'Type *',
      fDesc: 'Description *', fDescPh: 'Describe: what you did, expected result, what actually happened, how often',
      fMaxChars: 'Up to 6000 characters', fImages: 'Screenshots (optional, up to 3)',
      cancel: 'Cancel', submitAction: 'Submit report', uploading: 'Uploading image…',
      titleShort: 'Title must be at least 4 characters', descShort: 'Please describe in detail (at least 5 characters)',
      submitting: 'Submitting…', submitFail: 'Submit failed', netSubmitFail: 'Network error, please retry',
      defaultTypes: ['Bug', 'UI / Display', 'Performance', 'Feature request', 'Other']
    }
  };
  var LANG_LABEL = { zh: '简', 'zh-hant': '繁', en: 'EN' };
  var lang = 'zh';
  function t(key) {
    var dict = I18N[lang] || I18N.zh;
    var v = dict[key];
    return v == null ? (I18N.zh[key] != null ? I18N.zh[key] : key) : v;
  }
  function applyStaticI18n() {
    qa('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (el.hasAttribute('content')) el.setAttribute('content', v);
      else el.textContent = v;
    });
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang === 'zh-hant' ? 'zh-TW' : 'en';
    var lb = q('#langBtn'); if (lb) lb.textContent = LANG_LABEL[lang] || '简';
    var tb = q('#themeBtn'); if (tb) tb.title = t('themeToggle');
  }
  function cycleLang() {
    var i = LANGS.indexOf(lang);
    lang = LANGS[(i + 1) % LANGS.length];
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    applyStaticI18n();
    renderAuth();
    loadBugs();
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function token() { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch (e) {} }
  function timeAgo(ts) {
    ts = Number(ts) || 0; if (!ts) return '';
    var d = Date.now() - ts; if (d < 0) d = 0;
    var m = Math.floor(d / 60000), h = Math.floor(m / 60), day = Math.floor(h / 24);
    if (m < 1) return t('justNow');
    if (lang === 'en') {
      if (m < 60) return m + ' ' + t('minAgo');
      if (h < 24) return h + ' ' + t('hourAgo');
      if (day < 30) return day + ' ' + t('dayAgo');
      return new Date(ts).toLocaleDateString('en-US');
    }
    if (m < 60) return m + ' ' + t('minAgo');
    if (h < 24) return h + ' ' + t('hourAgo');
    if (day < 30) return day + ' ' + t('dayAgo');
    return new Date(ts).toLocaleDateString(lang === 'zh-hant' ? 'zh-TW' : 'zh-CN');
  }
  function api(path, body, method) {
    var opt = { method: method || (body ? 'POST' : 'GET'), headers: {}, cache: 'no-store' };
    if (body) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch(API + path, opt).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: t('svcError') + r.status + '）' }; });
    });
  }
  function authBody(extra) { var b = extra || {}; b.token = token(); return b; }

  var state = { me: null, type: '', status: '', view: 'grid', bugs: [], types: [], mineOnly: false };

  /* ---------- 登录 ---------- */
  function refreshMe() {
    if (!token()) { state.me = null; renderAuth(); return Promise.resolve(null); }
    return api('/api/auth/me', authBody()).then(function (d) {
      state.me = (d && d.ok && d.user) ? d.user : null;
      if (!state.me) setToken('');
      renderAuth(); return state.me;
    }).catch(function () { renderAuth(); return null; });
  }
  function requireLogin(msg) {
    if (state.me) return true;
    openLogin();
    if (msg) { var m = q('#authMsg'); if (m) { m.className = 'msg err'; m.textContent = msg; } }
    return false;
  }
  function login(email, password) {
    return api('/api/auth/login', { email: email, password: password }).then(function (d) {
      if (d && d.ok && d.token) { setToken(d.token); state.me = d.user || null; }
      return d || { ok: false, error: t('netRetry') };
    });
  }
  function okStart() {
    try { sessionStorage.setItem('bug_return', location.pathname + location.search); } catch (e) {}
    location.href = API + '/api/auth/ok/start?next=' + encodeURIComponent(location.origin + '/');
  }
  function gsStart() {
    try { sessionStorage.setItem('bug_return', location.pathname + location.search); } catch (e) {}
    location.href = API + '/api/auth/gitsource/start?next=' + encodeURIComponent(location.origin + '/');
  }
  function xhsStart() {
    try { sessionStorage.setItem('bug_return', location.pathname + location.search); } catch (e) {}
    location.href = API + '/api/auth/xinghuan/start?next=' + encodeURIComponent(location.origin + '/');
  }
  function handleReturn() {
    var sp = new URLSearchParams(location.search);
    var code = sp.get('ok_code'), gscode = sp.get('gs_code'), xhscode = sp.get('xhs_code');
    var err = sp.get('ok_error') || sp.get('gs_error') || sp.get('xhs_error');
    function clean() {
      var u = new URL(location.href);
      ['ok_code', 'ok_error', 'ok_new', 'gs_code', 'gs_error', 'gs_new', 'xhs_code', 'xhs_error', 'xhs_new'].forEach(function (k) { u.searchParams.delete(k); });
      history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
    }
    if (err) { return Promise.resolve({ error: decodeURIComponent(err) }); }
    var path = null, body = null;
    if (code) { path = '/api/auth/ok/session'; body = { code: code }; }
    else if (gscode) { path = '/api/auth/gitsource/session'; body = { code: gscode }; }
    else if (xhscode) { path = '/api/auth/xinghuan/session'; body = { code: xhscode }; }
    if (!path) return Promise.resolve(null);
    return api(path, body).then(function (d) {
      if (d && d.ok && d.token) { setToken(d.token); state.me = d.user || null; }
      clean(); return d || { error: t('loginFailRetry') };
    }).catch(function () { clean(); return { error: t('netRetry') }; });
  }

  function openLogin() {
    qa('.modal').forEach(function (m) { m.remove(); });
    var wrap = document.createElement('div');
    wrap.className = 'modal'; wrap.id = 'loginModal';
    wrap.innerHTML = '<div class="modal-box">' +
      '<button class="modal-close" data-close>&times;</button>' +
      '<h3>' + esc(t('loginTitle')) + '</h3>' +
      '<p class="sub">' + esc(t('loginSub')) + '</p>' +
      '<div class="auth-tabs"><button class="active" data-tab="pw">' + esc(t('tabEmail')) + '</button></div>' +
      '<div data-panel="pw">' +
        '<div class="field"><label>' + esc(t('email')) + '</label><input id="lgEmail" type="email" placeholder="name@example.com" autocomplete="username"></div>' +
        '<div class="field"><label>' + esc(t('password')) + '</label><input id="lgPass" type="password" placeholder="' + esc(t('pwdPlaceholder')) + '" autocomplete="current-password"></div>' +
        '<div class="msg" id="authMsg"></div>' +
        '<div class="modal-actions"><button class="btn primary" id="lgSubmit">' + esc(t('loginAction')) + '</button></div>' +
      '</div>' +
      '<div class="social-row">' +
        '<button class="social-btn" id="okBtn"><span class="ok-ico">OK</span> ' + esc(t('okAccount')) + '</button>' +
        '<button class="social-btn" id="gsBtn"><img class="gslogo" src="assets/gitsource.svg?v=20261213b" alt=""> GitSource</button>' +
        '<button class="social-btn" id="xhsBtn"><svg class="xhs-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="8" ry="3.4" transform="rotate(-30 12 12)"/><circle cx="18.5" cy="7.5" r="1.6" fill="currentColor" stroke="none"/></svg> ' + esc(t('xinghuanAccount')) + '</button>' +
      '</div>' +
    '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.hasAttribute('data-close')) wrap.remove(); });
    function submit() {
      var email = q('#lgEmail').value.trim(), pw = q('#lgPass').value;
      var m = q('#authMsg');
      if (!email || !pw) { m.className = 'msg err'; m.textContent = t('fillEmailPwd'); return; }
      m.className = 'msg'; m.textContent = t('logging');
      login(email, pw).then(function (d) {
        if (d && d.ok) { wrap.remove(); renderAuth(); if (typeof onLogin === 'function') onLogin(); }
        else { m.className = 'msg err'; m.textContent = (d && d.error) || t('loginFail'); }
      });
    }
    q('#lgSubmit').addEventListener('click', submit);
    q('#lgPass').addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    q('#okBtn').addEventListener('click', okStart);
    q('#gsBtn').addEventListener('click', gsStart);
    q('#xhsBtn').addEventListener('click', xhsStart);
    setTimeout(function () { q('#lgEmail') && q('#lgEmail').focus(); }, 50);
  }
  function onLogin() { loadBugs(); }

  function logout() {
    var t = token();
    var done = function () { setToken(''); state.me = null; renderAuth(); location.reload(); };
    if (!t) return done();
    api('/api/auth/logout', { token: t }).then(done).catch(done);
  }

  /* ---------- 主题 ---------- */
  function applyFavicon(theme) {
    var d = q('#faviconDark'), l = q('#faviconLight');
    if (d) d.removeAttribute('media');
    if (l) l.removeAttribute('media');
    if (d) d.disabled = theme !== 'dark';
    if (l) l.disabled = theme === 'dark';
  }
  (function () {
    var th = localStorage.getItem(THEME_KEY) || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', th);
    applyFavicon(th);
    var savedLang = localStorage.getItem(LANG_KEY);
    if (LANGS.indexOf(savedLang) >= 0) lang = savedLang;
    applyStaticI18n();
  })();
  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
  function renderThemeIcon() {
    var btn = q('#themeBtn'); if (!btn) return;
    var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.innerHTML = isDark ? ICON_SUN : ICON_MOON;
    btn.title = t('themeToggle');
  }
  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    applyFavicon(next);
    renderThemeIcon();
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  }

  /* ---------- 圆形鼠标指针 ---------- */
  (function () {
    var cursor = q('#customCursor');
    if (!cursor || window.matchMedia('(pointer: coarse)').matches) return;
    document.addEventListener('mousemove', function (e) {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
      cursor.style.opacity = '1';
    });
    document.addEventListener('mousedown', function () { cursor.classList.add('clicked'); });
    document.addEventListener('mouseup', function () { cursor.classList.remove('clicked'); });
    document.addEventListener('mouseleave', function () { cursor.style.opacity = '0'; });
    document.addEventListener('mouseenter', function () { cursor.style.opacity = '1'; });
    document.addEventListener('mouseover', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('a, button, input, textarea, select, label, .card')) cursor.classList.add('hover');
    });
    document.addEventListener('mouseout', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('a, button, input, textarea, select, label, .card')) cursor.classList.remove('hover');
    });
  })();

  /* ---------- 渲染头部登录态 ---------- */
  function renderAuth() {
    var box = q('#authArea'); if (!box) return;
    if (state.me) {
      var av = state.me.avatar ? '<img class="avatar-sm" src="' + esc(state.me.avatar) + '" alt="">' : '';
      box.innerHTML =
        '<div class="user-menu" id="userMenu">' +
          '<button class="user-trigger" id="userTrigger" aria-haspopup="true" aria-expanded="false">' + av +
            '<span>' + esc(state.me.nickname || state.me.starId || t('myAccount')) + '</span>' +
            '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>' +
          '</button>' +
          '<div class="user-dropdown" id="userDropdown">' +
            '<button class="user-dropdown-item' + (state.mineOnly ? ' active' : '') + '" id="mineBtn">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>' +
              '<span>' + esc(t('myFeedback')) + '</span>' +
            '</button>' +
            '<a class="user-dropdown-item" href="https://www.caelus.top/account/" target="_blank" rel="noopener">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 14 0v1"/></svg>' +
              '<span>' + esc(t('accountCenter')) + '</span>' +
            '</a>' +
            '<button class="user-dropdown-item" id="logoutBtn">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/></svg>' +
              '<span>' + esc(t('logout')) + '</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<button class="header-btn primary" id="newBtnTop">+ ' + esc(t('submitFeedback')) + '</button>';
      q('#newBtnTop').addEventListener('click', openSubmit);
      q('#logoutBtn').addEventListener('click', logout);
      var trigger = q('#userTrigger');
      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = q('#userMenu').classList.toggle('open');
        trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      q('#mineBtn').addEventListener('click', function () {
        state.mineOnly = !state.mineOnly;
        q('#userMenu').classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        renderBugs();
        updateStats();
      });
    } else {
      box.innerHTML = '<button class="header-btn primary" id="loginBtn">' + esc(t('loginCta')) + '</button>';
      q('#loginBtn').addEventListener('click', function () { openLogin(); });
    }
    renderThemeIcon();
  }

  /* ---------- 列表 ---------- */
  function statusClass(s) { return 'status-' + (s === 'fixed' ? 'fixed' : s === 'wontfix' ? 'wontfix' : 'pending'); }
  // 后端返回中文类型/状态，按当前语言转换显示
  var TYPE_MAP = {
    zh: {}, 'zh-hant': { '功能异常': '功能異常', '界面显示': '介面顯示', '性能卡顿': '效能卡頓', '功能建议': '功能建議', '其他': '其他' },
    en: { '功能异常': 'Bug', '界面显示': 'UI / Display', '性能卡顿': 'Performance', '功能建议': 'Feature request', '其他': 'Other' }
  };
  function typeLabel(cn) { return (TYPE_MAP[lang] && TYPE_MAP[lang][cn]) || cn; }
  function statusLabel(s) { return s === 'fixed' ? t('stFixed') : s === 'wontfix' ? t('stWontfix') : t('stPending'); }
  function avatarHtml(b) {
    if (b.avatar) return '<img class="avatar-sm" src="' + esc(b.avatar) + '" alt="">';
    return '<span class="avatar-sm" style="display:grid;place-items:center;font-size:.7rem">' + esc((b.author || '?').slice(0, 1)) + '</span>';
  }
  function renderFilters() {
    var bar = q('#filters'); if (!bar) return;
    var types = state.types || [];
    var html = '<div class="filter-group"><button data-type="" class="' + (state.type ? '' : 'active') + '">' + esc(t('filterAll')) + '</button>';
    types.forEach(function (tp) {
      html += '<button data-type="' + esc(tp) + '" class="' + (state.type === tp ? 'active' : '') + '">' + esc(typeLabel(tp)) + '</button>';
    });
    html += '</div><div class="filter-group">' +
      '<button data-status="" class="' + (state.status ? '' : 'active') + '">' + esc(t('filterAllStatus')) + '</button>' +
      '<button data-status="pending" class="' + (state.status === 'pending' ? 'active' : '') + '">' + esc(t('stPending')) + '</button>' +
      '<button data-status="fixed" class="' + (state.status === 'fixed' ? 'active' : '') + '">' + esc(t('stFixed')) + '</button>' +
      '<button data-status="wontfix" class="' + (state.status === 'wontfix' ? 'active' : '') + '">' + esc(t('stWontfix')) + '</button>' +
      '</div><span class="spacer"></span>' +
      '<div class="view-toggle"><button data-view="grid" class="' + (state.view === 'grid' ? 'active' : '') + '">' + esc(t('viewGrid')) + '</button>' +
      '<button data-view="list" class="' + (state.view === 'list' ? 'active' : '') + '">' + esc(t('viewList')) + '</button></div>';
    bar.innerHTML = html;
    qa('[data-type]', bar).forEach(function (b) { b.addEventListener('click', function () { state.type = b.getAttribute('data-type'); loadBugs(); }); });
    qa('[data-status]', bar).forEach(function (b) { b.addEventListener('click', function () { state.status = b.getAttribute('data-status'); loadBugs(); }); });
    qa('[data-view]', bar).forEach(function (b) { b.addEventListener('click', function () { state.view = b.getAttribute('data-view'); renderBugs(); }); });
  }
  function loadBugs() {
    var grid = q('#grid'); if (grid) grid.innerHTML = '<div class="loading"><div class="spinner"></div>' + esc(t('loadingBugs')) + '</div>';
    var qs = '';
    if (state.type) qs += '?type=' + encodeURIComponent(state.type);
    if (state.status) qs += (qs ? '&' : '?') + 'status=' + encodeURIComponent(state.status);
    api('/api/bug/list' + qs).then(function (d) {
      if (!d || !d.ok) { if (grid) grid.innerHTML = '<div class="empty">' + esc(t('loadFail')) + esc((d && d.error) || t('unknownErr')) + '</div>'; return; }
      state.types = d.types || [];
      state.bugs = d.bugs || [];
      renderFilters();
      renderBugs();
      updateStats();
    }).catch(function () {
      if (grid) grid.innerHTML = '<div class="empty">' + esc(t('netRefresh')) + '</div>';
    });
  }
  function updateStats() {
    var list = state.bugs;
    if (state.mineOnly && state.me) {
      list = list.filter(function (b) { return b.starId && state.me.starId === b.starId; });
    }
    var s = q('#statTotal'); if (s) s.textContent = list.length;
    var fixed = list.filter(function (b) { return b.status === 'fixed'; }).length;
    var f = q('#statFixed'); if (f) f.textContent = fixed;
  }
  function renderBugs() {
    var grid = q('#grid'); if (!grid) return;
    var list = state.bugs;
    if (state.mineOnly && state.me) {
      list = list.filter(function (b) { return b.starId && state.me.starId && b.starId === state.me.starId; });
    }
    if (!list.length) { grid.className = 'grid'; grid.innerHTML = '<div class="empty">' + esc(state.mineOnly ? t('emptyMine') : t('emptyList')) + '</div>'; return; }
    grid.className = 'grid' + (state.view === 'list' ? ' list' : '');
    grid.innerHTML = list.map(function (b) {
      var thumb = b.firstImage ? '<img class="card-thumb" src="' + esc(b.firstImage) + '" alt="" loading="lazy">' : '';
      var mine = state.me && b.starId && state.me.starId === b.starId ? '<span class="card-mine">' + esc(t('mine')) + '</span>' : '';
      var body = '<div class="card-body"><div class="card-top">' +
        '<span class="type-tag">' + esc(typeLabel(b.type)) + '</span>' +
        '<span class="status-tag ' + statusClass(b.status) + '"><span class="dot"></span>' + esc(statusLabel(b.status)) + '</span></div>' +
        '<h3>' + esc(b.title) + '</h3>' +
        '<p class="excerpt">' + esc(b.excerpt) + '</p></div>';
      var foot = '<div class="card-foot">' + avatarHtml(b) + '<span>' + esc(b.author) + '</span>' +
        '<span class="time">' + timeAgo(b.createdAt) + '</span></div>';
      return '<div class="card" data-id="' + esc(b.id) + '">' + mine +
        (state.view === 'list' ? (thumb || '<div class="card-thumb" style="display:grid;place-items:center;color:var(--text-muted)">' + esc(t('noImage')) + '</div>') + body + foot
          : body + thumb + foot) + '</div>';
    }).join('');
    qa('.card', grid).forEach(function (c) {
      c.addEventListener('click', function () { openDetail(c.getAttribute('data-id')); });
    });
  }

  /* ---------- 详情 ---------- */
  function openDetail(id) {
    var wrap = document.createElement('div');
    wrap.className = 'modal'; wrap.id = 'detailModal';
    wrap.innerHTML = '<div class="modal-box wide"><div class="loading"><div class="spinner"></div>' + esc(t('loadingShort')) + '</div></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
    api('/api/bug/detail?id=' + encodeURIComponent(id)).then(function (d) {
      if (!d || !d.ok) { q('.modal-box', wrap).innerHTML = '<div class="empty">' + esc((d && d.error) || t('loadFail')) + '</div>'; return; }
      var b = d.bug;
      var imgs = (b.images || []).map(function (u) { return '<img src="' + esc(u) + '" alt="' + esc(t('screenshot')) + '">'; }).join('');
      var fix = b.fixDesc ? '<div class="fix-box"><h4>' + esc(t('fixNote')) + '</h4><p>' + esc(b.fixDesc) + '</p></div>' : '';
      q('.modal-box', wrap).innerHTML =
        '<button class="modal-close" data-close>&times;</button>' +
        '<div class="detail-status-row"><span class="type-tag">' + esc(typeLabel(b.type)) + '</span>' +
        '<span class="status-tag ' + statusClass(b.status) + '"><span class="dot"></span>' + esc(statusLabel(b.status)) + '</span></div>' +
        '<h3>' + esc(b.title) + '</h3>' +
        '<div class="detail-meta">' + avatarHtml(b) + '<span>' + esc(b.author) + '</span><span>·</span><span>' + timeAgo(b.createdAt) + ' ' + esc(t('submitted')) + '</span>' +
        (b.updatedAt && b.updatedAt !== b.createdAt ? '<span>·</span><span>' + timeAgo(b.updatedAt) + ' ' + esc(t('updated')) + '</span>' : '') + '</div>' +
        '<div class="detail-body">' + esc(b.description) + '</div>' +
        (imgs ? '<div class="detail-imgs">' + imgs + '</div>' : '') + fix;
      q('[data-close]', wrap).addEventListener('click', function () { wrap.remove(); });
      qa('.detail-imgs img', wrap).forEach(function (im) {
        im.classList.add('zoomable');
        im.addEventListener('click', function () { openLightbox(im.src); });
      });
    });
  }

  /* ---------- 截图灯箱 ---------- */
  var lightboxEl = null;
  function ensureLightbox() {
    if (lightboxEl) return lightboxEl;
    var lb = document.createElement('div');
    lb.className = 'lightbox'; lb.id = 'lightbox';
    lb.innerHTML =
      '<button class="lb-close" id="lbClose" aria-label="' + esc(t('close')) + '">&times;</button>' +
      '<img class="lb-img" id="lbImg" alt="">';
    document.body.appendChild(lb);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    q('#lbClose', lb).addEventListener('click', closeLightbox);
    lightboxEl = lb;
    return lb;
  }
  function openLightbox(src) {
    var lb = ensureLightbox();
    q('#lbImg', lb).src = src;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    if (!lightboxEl) return;
    lightboxEl.classList.remove('open');
    q('#lbImg', lightboxEl).src = '';
    document.body.style.overflow = '';
  }

  /* ---------- 提交 ---------- */
  var pendingImages = [];
  function compressImage(file, cb) {
    var reader = new FileReader();
    reader.onerror = function () { cb(null, t('imgReadFail')); };
    reader.onload = function (e) {
      var img = new Image();
      img.onerror = function () { cb(null, t('imgParseFail')); };
      img.onload = function () {
        var max = 1400;
        var w = img.width, h = img.height;
        if (w > max || h > max) { var r = Math.min(max / w, max / h); w = Math.round(w * r); h = Math.round(h * r); }
        var canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        var data = canvas.toDataURL('image/jpeg', 0.82);
        cb(data, null);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
  function uploadImage(file, cb) {
    compressImage(file, function (dataUrl, err) {
      if (err) { cb(null, err); return; }
      api('/api/forum/upload', authBody({ data: dataUrl })).then(function (d) {
        if (!d || !d.ok) { cb(null, (d && d.error) || t('uploadFail')); return; }
        cb(d.url, null);
      }).catch(function () { cb(null, t('netUploadFail')); });
    });
  }
  function openSubmit() {
    if (!requireLogin(t('fillMsg'))) return;
    qa('#submitModal').forEach(function (m) { m.remove(); });
    pendingImages = [];
    var wrap = document.createElement('div');
    wrap.className = 'modal'; wrap.id = 'submitModal';
    wrap.innerHTML = '<div class="modal-box">' +
      '<button class="modal-close" data-close>&times;</button>' +
      '<h3>' + esc(t('submitTitle')) + '</h3>' +
      '<p class="sub">' + esc(t('submitSub')) + '</p>' +
      '<div class="field"><label>' + esc(t('fTitle')) + '</label><input id="bugTitle" maxlength="120" placeholder="' + esc(t('fTitlePh')) + '"></div>' +
      '<div class="field"><label>' + esc(t('fType')) + '</label><div class="seg" id="bugType"></div></div>' +
      '<div class="field"><label>' + esc(t('fDesc')) + '</label><textarea id="bugDesc" maxlength="6000" placeholder="' + esc(t('fDescPh')) + '"></textarea><div class="hint">' + esc(t('fMaxChars')) + '</div></div>' +
      '<div class="field"><label>' + esc(t('fImages')) + '</label><div class="img-row" id="imgRow"></div></div>' +
      '<div class="msg" id="submitMsg"></div>' +
      '<div class="modal-actions"><button class="btn ghost" data-close>' + esc(t('cancel')) + '</button><button class="btn primary" id="bugSubmit">' + esc(t('submitAction')) + '</button></div>' +
    '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.hasAttribute('data-close')) wrap.remove(); });
    var types = state.types.length ? state.types : t('defaultTypes');
    var chosen = types[0];
    var typeBox = q('#bugType');
    typeBox.innerHTML = types.map(function (tp, i) { return '<button data-t="' + esc(tp) + '" class="' + (i === 0 ? 'active' : '') + '">' + esc(typeLabel(tp)) + '</button>'; }).join('');
    qa('button', typeBox).forEach(function (b) {
      b.addEventListener('click', function () { chosen = b.getAttribute('data-t'); qa('button', typeBox).forEach(function (x) { x.classList.remove('active'); }); b.classList.add('active'); });
    });
    var imgRow = q('#imgRow');
    function renderImgs() {
      var html = pendingImages.map(function (u, i) { return '<div class="img-thumb"><img src="' + esc(u) + '" style="width:100%;height:100%;object-fit:cover;border-radius:9px"><button class="rm" data-i="' + i + '">&times;</button></div>'; }).join('');
      if (pendingImages.length < 3) html += '<label class="add-img">+</label>';
      imgRow.innerHTML = html;
      qa('.rm', imgRow).forEach(function (rm) { rm.addEventListener('click', function () { pendingImages.splice(Number(rm.getAttribute('data-i')), 1); renderImgs(); }); });
      var add = q('.add-img', imgRow);
      if (add) add.addEventListener('click', function () { q('#imgFile') ? q('#imgFile').click() : (function () { var f = document.createElement('input'); f.type = 'file'; f.id = 'imgFile'; f.accept = 'image/png,image/jpeg,image/webp'; f.style.display = 'none'; f.onchange = function () { var file = f.files[0]; if (!file) return; var m = q('#submitMsg'); m.className = 'msg'; m.textContent = t('uploading'); uploadImage(file, function (url, err) { if (err) { m.className = 'msg err'; m.textContent = err; } else { pendingImages.push(url); renderImgs(); m.textContent = ''; } f.value = ''; }); }; document.body.appendChild(f); f.click(); })(); });
    }
    renderImgs();
    q('#bugSubmit').addEventListener('click', function () {
      var title = q('#bugTitle').value.trim(), desc = q('#bugDesc').value.trim();
      var m = q('#submitMsg');
      if (title.length < 4) { m.className = 'msg err'; m.textContent = t('titleShort'); return; }
      if (desc.length < 5) { m.className = 'msg err'; m.textContent = t('descShort'); return; }
      var btn = q('#bugSubmit'); btn.disabled = true; btn.textContent = t('submitting');
      api('/api/bug/submit', authBody({ title: title, description: desc, type: chosen, images: pendingImages })).then(function (d) {
        btn.disabled = false; btn.textContent = t('submitAction');
        if (d && d.ok) { wrap.remove(); loadBugs(); openDetail(d.bug.id); }
        else { m.className = 'msg err'; m.textContent = (d && d.error) || t('submitFail'); }
      }).catch(function () { btn.disabled = false; btn.textContent = t('submitAction'); m.className = 'msg err'; m.textContent = t('netSubmitFail'); });
    });
    setTimeout(function () { q('#bugTitle') && q('#bugTitle').focus(); }, 50);
  }

  /* ---------- 启动 ---------- */
  function init() {
    var tb = q('#themeBtn'), lb = q('#langBtn');
    if (tb) tb.addEventListener('click', toggleTheme);
    if (lb) lb.addEventListener('click', cycleLang);
    // ESC 关闭截图灯箱
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });
    // 点击页面其他区域关闭头像下拉菜单
    document.addEventListener('click', function (e) {
      var menu = q('#userMenu');
      if (menu && menu.classList.contains('open') && !menu.contains(e.target)) {
        menu.classList.remove('open');
        var tr = q('#userTrigger'); if (tr) tr.setAttribute('aria-expanded', 'false');
      }
    });
    renderThemeIcon();
    handleReturn().then(function () { return refreshMe(); }).then(function () { loadBugs(); });
  }
  init();
  window.BugCenter = { openSubmit: openSubmit, loadBugs: loadBugs };
})();
