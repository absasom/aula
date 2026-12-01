function toast(msg, type=''){
  const t = document.getElementById('toast');
  const d = document.createElement('div');
  d.className = 'toast-msg ' + type;
  d.textContent = msg;
  t.appendChild(d);
  setTimeout(()=>d.remove(), 3500);
}
function el(html){ const d=document.createElement('div'); d.innerHTML=html; return d.firstElementChild; }
function renderLatex(container){
  if(window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([container]);
}
function fmt(n){ return Number(n||0).toFixed(2); }
function shell(navItems, active, contentId, avatarUrl, name, role){
  const avatarHtml = avatarUrl ? `<img src="${avatarUrl}" alt="foto">` : name.charAt(0).toUpperCase();
  return `
  <aside class="sidebar" id="sidebar">
    <h2><span class="icon">🎓</span> Curso</h2>
    ${navItems.map(n=>`<button data-t="${n.id}" class="${n.id===active?'active':''}"><span class="icon">${n.icon}</span><span class="label">${n.label}</span></button>`).join('')}
    <button id="logout"><span class="icon">🚪</span><span class="label">Salir</span></button>
  </aside>
  <div class="main">
    <div class="topbar">
      <button class="small" id="toggleSidebar">☰</button>
      <div class="profile">
        <div class="avatar" id="avatar">${avatarHtml}</div>
        <div><b id="uname"></b><br><small id="uinfo" style="color:var(--muted)"></small></div>
        <div class="points-pill" id="pointsPill">0 pts</div>
      </div>
    </div>
    <div id="${contentId}"></div>
  </div>`;
}
