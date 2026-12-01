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
