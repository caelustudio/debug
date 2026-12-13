/* Caelus Studio · Bug 反馈中心逻辑
   约定：token 走请求体（网关剥离 Authorization 头），与论坛共用 starid_token */
(function () {
  'use strict';
  var API = 'https://terminal.caelus.top';
  var TOKEN_KEY = 'starid_token';
  var THEME_KEY = 'theme';
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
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
    if (m < 1) return '刚刚';
    if (m < 60) return m + ' 分钟前';
    if (h < 24) return h + ' 小时前';
    if (day < 30) return day + ' 天前';
    return new Date(ts).toLocaleDateString('zh-CN');
  }
  function api(path, body, method) {
    var opt = { method: method || (body ? 'POST' : 'GET'), headers: {}, cache: 'no-store' };
    if (body) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch(API + path, opt).then(function (r) {
      return r.json().catch(function () { return { ok: false, error: '服务返回异常（' + r.status + '）' }; });
    });
  }
  function authBody(extra) { var b = extra || {}; b.token = token(); return b; }

  var state = { me: null, type: '', status: '', view: 'grid', bugs: [], types: [] };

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
      return d || { ok: false, error: '网络异常，请稍后重试' };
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
  function handleReturn() {
    var sp = new URLSearchParams(location.search);
    var code = sp.get('ok_code'), gscode = sp.get('gs_code');
    var err = sp.get('ok_error') || sp.get('gs_error');
    function clean() {
      var u = new URL(location.href);
      ['ok_code', 'ok_error', 'ok_new', 'gs_code', 'gs_error', 'gs_new'].forEach(function (k) { u.searchParams.delete(k); });
      history.replaceState(null, '', u.pathname + (u.search ? u.search : '') + u.hash);
    }
    if (err) { return Promise.resolve({ error: decodeURIComponent(err) }); }
    var path = null, body = null;
    if (code) { path = '/api/auth/ok/session'; body = { code: code }; }
    else if (gscode) { path = '/api/auth/gitsource/session'; body = { code: gscode }; }
    if (!path) return Promise.resolve(null);
    return api(path, body).then(function (d) {
      if (d && d.ok && d.token) { setToken(d.token); state.me = d.user || null; }
      clean(); return d || { error: '登录失败，请重试' };
    }).catch(function () { clean(); return { error: '网络异常，请稍后重试' }; });
  }

  function openLogin() {
    qa('.modal').forEach(function (m) { m.remove(); });
    var wrap = document.createElement('div');
    wrap.className = 'modal'; wrap.id = 'loginModal';
    wrap.innerHTML = '<div class="modal-box">' +
      '<button class="modal-close" data-close>&times;</button>' +
      '<h3>登录 Star ID</h3>' +
      '<p class="sub">登录后即可提交 Bug 反馈、查看处理进度。没有 Star ID 也可用 OK / GitSource 账号直接登录或注册。</p>' +
      '<div class="auth-tabs"><button class="active" data-tab="pw">邮箱登录</button></div>' +
      '<div data-panel="pw">' +
        '<div class="field"><label>邮箱</label><input id="lgEmail" type="email" placeholder="name@example.com" autocomplete="username"></div>' +
        '<div class="field"><label>密码</label><input id="lgPass" type="password" placeholder="输入密码" autocomplete="current-password"></div>' +
        '<div class="msg" id="authMsg"></div>' +
        '<div class="modal-actions"><button class="btn primary" id="lgSubmit">登录</button></div>' +
      '</div>' +
      '<div class="social-row">' +
        '<button class="social-btn" id="okBtn"><img src="https://forum.caelus.top/assets/ok-logo.png" alt=""> OK 账号</button>' +
        '<button class="social-btn" id="gsBtn"><img src="https://forum.caelus.top/assets/gitsource.svg" alt=""> GitSource</button>' +
      '</div>' +
    '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.hasAttribute('data-close')) wrap.remove(); });
    function submit() {
      var email = q('#lgEmail').value.trim(), pw = q('#lgPass').value;
      var m = q('#authMsg');
      if (!email || !pw) { m.className = 'msg err'; m.textContent = '请填写邮箱和密码'; return; }
      m.className = 'msg'; m.textContent = '正在登录…';
      login(email, pw).then(function (d) {
        if (d && d.ok) { wrap.remove(); renderAuth(); if (typeof onLogin === 'function') onLogin(); }
        else { m.className = 'msg err'; m.textContent = (d && d.error) || '登录失败'; }
      });
    }
    q('#lgSubmit').addEventListener('click', submit);
    q('#lgPass').addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    q('#okBtn').addEventListener('click', okStart);
    q('#gsBtn').addEventListener('click', gsStart);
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
    var t = localStorage.getItem(THEME_KEY) || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', t);
    applyFavicon(t);
  })();
  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    applyFavicon(next);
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
      box.innerHTML = '<span style="display:inline-flex;align-items:center;gap:7px">' + av +
        '<span>' + esc(state.me.nickname || state.me.starId || '我的账号') + '</span></span>' +
        '<button class="header-btn primary" id="newBtnTop">+ 提交反馈</button>' +
        '<button class="header-btn" id="logoutBtn" title="退出登录">退出</button>';
      q('#newBtnTop').addEventListener('click', openSubmit);
      q('#logoutBtn').addEventListener('click', logout);
    } else {
      box.innerHTML = '<button class="header-btn" id="themeBtn">切换主题</button>' +
        '<button class="header-btn primary" id="loginBtn">Star ID 登录</button>';
      q('#loginBtn').addEventListener('click', function () { openLogin(); });
      q('#themeBtn').addEventListener('click', toggleTheme);
    }
  }

  /* ---------- 列表 ---------- */
  function statusClass(s) { return 'status-' + (s === 'fixed' ? 'fixed' : s === 'wontfix' ? 'wontfix' : 'pending'); }
  function avatarHtml(b) {
    if (b.avatar) return '<img class="avatar-sm" src="' + esc(b.avatar) + '" alt="">';
    return '<span class="avatar-sm" style="display:grid;place-items:center;font-size:.7rem">' + esc((b.author || '?').slice(0, 1)) + '</span>';
  }
  function renderFilters() {
    var bar = q('#filters'); if (!bar) return;
    var types = state.types || [];
    var html = '<div class="filter-group"><button data-type="" class="' + (state.type ? '' : 'active') + '">全部</button>';
    types.forEach(function (t) {
      html += '<button data-type="' + esc(t) + '" class="' + (state.type === t ? 'active' : '') + '">' + esc(t) + '</button>';
    });
    html += '</div><div class="filter-group">' +
      '<button data-status="" class="' + (state.status ? '' : 'active') + '">全部状态</button>' +
      '<button data-status="pending" class="' + (state.status === 'pending' ? 'active' : '') + '">未受理</button>' +
      '<button data-status="fixed" class="' + (state.status === 'fixed' ? 'active' : '') + '">已修复</button>' +
      '<button data-status="wontfix" class="' + (state.status === 'wontfix' ? 'active' : '') + '">不修复</button>' +
      '</div><span class="spacer"></span>' +
      '<div class="view-toggle"><button data-view="grid" class="' + (state.view === 'grid' ? 'active' : '') + '">卡片</button>' +
      '<button data-view="list" class="' + (state.view === 'list' ? 'active' : '') + '">列表</button></div>';
    bar.innerHTML = html;
    qa('[data-type]', bar).forEach(function (b) { b.addEventListener('click', function () { state.type = b.getAttribute('data-type'); loadBugs(); }); });
    qa('[data-status]', bar).forEach(function (b) { b.addEventListener('click', function () { state.status = b.getAttribute('data-status'); loadBugs(); }); });
    qa('[data-view]', bar).forEach(function (b) { b.addEventListener('click', function () { state.view = b.getAttribute('data-view'); renderBugs(); }); });
  }
  function loadBugs() {
    var grid = q('#grid'); if (grid) grid.innerHTML = '<div class="loading"><div class="spinner"></div>正在加载反馈…</div>';
    var qs = '';
    if (state.type) qs += '?type=' + encodeURIComponent(state.type);
    if (state.status) qs += (qs ? '&' : '?') + 'status=' + encodeURIComponent(state.status);
    api('/api/bug/list' + qs).then(function (d) {
      if (!d || !d.ok) { if (grid) grid.innerHTML = '<div class="empty">加载失败：' + esc((d && d.error) || '未知错误') + '</div>'; return; }
      state.types = d.types || [];
      state.bugs = d.bugs || [];
      renderFilters();
      renderBugs();
      updateStats();
    }).catch(function () {
      if (grid) grid.innerHTML = '<div class="empty">网络异常，请稍后刷新重试</div>';
    });
  }
  function updateStats() {
    var s = q('#statTotal'); if (s) s.textContent = state.bugs.length;
    var fixed = state.bugs.filter(function (b) { return b.status === 'fixed'; }).length;
    var f = q('#statFixed'); if (f) f.textContent = fixed;
  }
  function renderBugs() {
    var grid = q('#grid'); if (!grid) return;
    if (!state.bugs.length) { grid.className = 'grid'; grid.innerHTML = '<div class="empty">还没有反馈。登录后可提交第一条 Bug。</div>'; return; }
    grid.className = 'grid' + (state.view === 'list' ? ' list' : '');
    grid.innerHTML = state.bugs.map(function (b) {
      var thumb = b.firstImage ? '<img class="card-thumb" src="' + esc(b.firstImage) + '" alt="" loading="lazy">' : '';
      var mine = state.me && b.starId && state.me.starId === b.starId ? '<span class="card-mine">我提交的</span>' : '';
      var body = '<div class="card-body"><div class="card-top">' +
        '<span class="type-tag">' + esc(b.type) + '</span>' +
        '<span class="status-tag ' + statusClass(b.status) + '"><span class="dot"></span>' + esc(b.statusText) + '</span></div>' +
        '<h3>' + esc(b.title) + '</h3>' +
        '<p class="excerpt">' + esc(b.excerpt) + '</p></div>';
      var foot = '<div class="card-foot">' + avatarHtml(b) + '<span>' + esc(b.author) + '</span>' +
        '<span class="time">' + timeAgo(b.createdAt) + '</span></div>';
      return '<div class="card" data-id="' + esc(b.id) + '">' + mine +
        (state.view === 'list' ? (thumb || '<div class="card-thumb" style="display:grid;place-items:center;color:var(--text-muted)">无图</div>') + body + foot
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
    wrap.innerHTML = '<div class="modal-box wide"><div class="loading"><div class="spinner"></div>加载中…</div></div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) wrap.remove(); });
    api('/api/bug/detail?id=' + encodeURIComponent(id)).then(function (d) {
      if (!d || !d.ok) { q('.modal-box', wrap).innerHTML = '<div class="empty">' + esc((d && d.error) || '加载失败') + '</div>'; return; }
      var b = d.bug;
      var imgs = (b.images || []).map(function (u) { return '<img src="' + esc(u) + '" alt="截图">'; }).join('');
      var fix = b.fixDesc ? '<div class="fix-box"><h4>✓ 修复说明</h4><p>' + esc(b.fixDesc) + '</p></div>' : '';
      q('.modal-box', wrap).innerHTML =
        '<button class="modal-close" data-close>&times;</button>' +
        '<div class="detail-status-row"><span class="type-tag">' + esc(b.type) + '</span>' +
        '<span class="status-tag ' + statusClass(b.status) + '"><span class="dot"></span>' + esc(b.statusText) + '</span></div>' +
        '<h3>' + esc(b.title) + '</h3>' +
        '<div class="detail-meta">' + avatarHtml(b) + '<span>' + esc(b.author) + '</span><span>·</span><span>' + timeAgo(b.createdAt) + '提交</span>' +
        (b.updatedAt && b.updatedAt !== b.createdAt ? '<span>·</span><span>' + timeAgo(b.updatedAt) + '更新</span>' : '') + '</div>' +
        '<div class="detail-body">' + esc(b.description) + '</div>' +
        (imgs ? '<div class="detail-imgs">' + imgs + '</div>' : '') + fix;
      q('[data-close]', wrap).addEventListener('click', function () { wrap.remove(); });
      qa('.detail-imgs img', wrap).forEach(function (im) {
        im.addEventListener('click', function () { window.open(im.src, '_blank'); });
      });
    });
  }

  /* ---------- 提交 ---------- */
  var pendingImages = [];
  function compressImage(file, cb) {
    var reader = new FileReader();
    reader.onerror = function () { cb(null, '图片读取失败'); };
    reader.onload = function (e) {
      var img = new Image();
      img.onerror = function () { cb(null, '图片解析失败，请用 JPG / PNG'); };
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
        if (!d || !d.ok) { cb(null, (d && d.error) || '上传失败'); return; }
        cb(d.url, null);
      }).catch(function () { cb(null, '网络异常，上传失败'); });
    });
  }
  function openSubmit() {
    if (!requireLogin('请先登录 Star ID 再提交反馈')) return;
    qa('#submitModal').forEach(function (m) { m.remove(); });
    pendingImages = [];
    var wrap = document.createElement('div');
    wrap.className = 'modal'; wrap.id = 'submitModal';
    wrap.innerHTML = '<div class="modal-box">' +
      '<button class="modal-close" data-close>&times;</button>' +
      '<h3>提交 Bug 反馈</h3>' +
      '<p class="sub">描述得越清楚，越容易定位问题。状态会在处理后在列表中更新。</p>' +
      '<div class="field"><label>主题 *</label><input id="bugTitle" maxlength="120" placeholder="一句话说明遇到的问题"></div>' +
      '<div class="field"><label>类型 *</label><div class="seg" id="bugType"></div></div>' +
      '<div class="field"><label>问题描述 *</label><textarea id="bugDesc" maxlength="6000" placeholder="请描述：做了什么操作、期望的结果、实际发生的情况、发生频率等"></textarea><div class="hint">最多 6000 字</div></div>' +
      '<div class="field"><label>截图（可选，最多 3 张）</label><div class="img-row" id="imgRow"></div></div>' +
      '<div class="msg" id="submitMsg"></div>' +
      '<div class="modal-actions"><button class="btn ghost" data-close>取消</button><button class="btn primary" id="bugSubmit">提交反馈</button></div>' +
    '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener('click', function (e) { if (e.target === wrap || e.target.hasAttribute('data-close')) wrap.remove(); });
    var types = state.types.length ? state.types : ['功能异常', '界面显示', '性能卡顿', '功能建议', '其他'];
    var chosen = types[0];
    var typeBox = q('#bugType');
    typeBox.innerHTML = types.map(function (t, i) { return '<button data-t="' + esc(t) + '" class="' + (i === 0 ? 'active' : '') + '">' + esc(t) + '</button>'; }).join('');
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
      if (add) add.addEventListener('click', function () { q('#imgFile') ? q('#imgFile').click() : (function () { var f = document.createElement('input'); f.type = 'file'; f.id = 'imgFile'; f.accept = 'image/png,image/jpeg,image/webp'; f.style.display = 'none'; f.onchange = function () { var file = f.files[0]; if (!file) return; var m = q('#submitMsg'); m.className = 'msg'; m.textContent = '正在上传图片…'; uploadImage(file, function (url, err) { if (err) { m.className = 'msg err'; m.textContent = err; } else { pendingImages.push(url); renderImgs(); m.textContent = ''; } f.value = ''; }); }; document.body.appendChild(f); f.click(); })(); });
    }
    renderImgs();
    q('#bugSubmit').addEventListener('click', function () {
      var title = q('#bugTitle').value.trim(), desc = q('#bugDesc').value.trim();
      var m = q('#submitMsg');
      if (title.length < 4) { m.className = 'msg err'; m.textContent = '主题至少写 4 个字'; return; }
      if (desc.length < 5) { m.className = 'msg err'; m.textContent = '请详细描述问题（至少 5 个字）'; return; }
      var btn = q('#bugSubmit'); btn.disabled = true; btn.textContent = '提交中…';
      api('/api/bug/submit', authBody({ title: title, description: desc, type: chosen, images: pendingImages })).then(function (d) {
        btn.disabled = false; btn.textContent = '提交反馈';
        if (d && d.ok) { wrap.remove(); loadBugs(); openDetail(d.bug.id); }
        else { m.className = 'msg err'; m.textContent = (d && d.error) || '提交失败'; }
      }).catch(function () { btn.disabled = false; btn.textContent = '提交反馈'; m.className = 'msg err'; m.textContent = '网络异常，请重试'; });
    });
    setTimeout(function () { q('#bugTitle') && q('#bugTitle').focus(); }, 50);
  }

  /* ---------- 启动 ---------- */
  function init() {
    handleReturn().then(function () { return refreshMe(); }).then(function () { loadBugs(); });
  }
  init();
  window.BugCenter = { openSubmit: openSubmit, loadBugs: loadBugs };
})();
