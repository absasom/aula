async function studentPanel(){
  const s = getSession();
  const app = document.getElementById('app');
  // Refrescar datos del alumno (incluida la foto) desde la BD
  const {data:fresh, error:fErr} = await sb.from('students').select('*').eq('id', s.id).single();
  if(!fErr && fresh){
    s.avatar_url = fresh.avatar_url;
    s.name = fresh.name;
    s.course_id = fresh.course_id;
    saveSession(s);
  }
  const nav = [
    {id:'inicio', icon:'🏠', label:'Inicio'},
    {id:'contenidos', icon:'📚', label:'Contenidos'},
    {id:'articulos', icon:'📝', label:'Artículos'},
    {id:'tests', icon:'🧪', label:'Tests'},
    {id:'olimpiadas', icon:'🏆', label:'Olimpiadas'},
    {id:'puntos', icon:'⭐', label:'Puntos y Canjes'},
    {id:'notas', icon:'📊', label:'Notas'},
    {id:'notif', icon:'🔔', label:'Notificaciones'}
  ];
  app.innerHTML = shell(nav, 'inicio', 'spanel', s.avatar_url, s.name, 'student');
  document.querySelectorAll('.sidebar button[data-t]').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('.sidebar button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    loadStudentTab(b.dataset.t);
  });
  document.getElementById('logout').onclick=()=>{clearSession();route();};
  document.getElementById('toggleSidebar').onclick=()=>document.getElementById('sidebar').classList.toggle('collapsed');
  document.getElementById('uname').textContent = s.name;
  document.getElementById('uinfo').textContent = 'Alumno';
  const {data:pts} = await sb.from('points_ledger').select('delta').eq('student_id', s.id);
  const total = (pts||[]).reduce((a,b)=>a+b.delta,0);
  document.getElementById('pointsPill').textContent = total + ' pts';
  loadStudentTab('inicio');
}

async function loadStudentTab(tab){
  const s = getSession();
  const p = document.getElementById('spanel');
  if(tab==='inicio'){
    const {data:course} = await sb.from('courses').select('*').eq('id', s.course_id).single();
    const {data:pts} = await sb.from('points_ledger').select('delta').eq('student_id', s.id);
    const total = (pts||[]).reduce((a,b)=>a+b.delta,0);
    const {data:notifs} = await sb.from('notifications').select('*').eq('student_id', s.id).order('created_at',{ascending:false}).limit(5);
    p.innerHTML = `<div class="card"><h2>Hola, ${s.name} 👋</h2><p>Curso: <b>${course?course.name:'—'}</b></p>
      <div class="grid"><div class="stat"><b>${total}</b><br>Puntos</div></div></div>
      <div class="card"><h3>Últimas notificaciones</h3>${(notifs||[]).map(n=>`<p>• ${n.text}</p>`).join('')||'<p>Sin notificaciones.</p>'}</div>`;
  }
  if(tab==='contenidos'){
    const {data} = await sb.from('contents').select('*').eq('course_id', s.course_id).eq('released', true).order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>📚 Contenidos del curso</h2>
      ${(data||[]).map(c=>`<div class="lms-item" onclick="this.classList.toggle('open')">
        <div class="title">📘 ${c.title}</div>
        <div class="body latex">${c.body}</div>
      </div>`).join('')||'<p>No hay contenidos aún.</p>'}</div>`;
    renderLatex(p);
  }
  if(tab==='articulos'){
    const {data} = await sb.from('articles').select('*').eq('released', true).order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>📝 Artículos</h2>${(data||[]).map(a=>`<div class="lms-item" onclick="this.classList.toggle('open')"><div class="title">📄 ${a.title}</div><div class="body latex">${a.body}</div></div>`).join('')||'<p>No hay artículos.</p>'}</div>`;
    renderLatex(p);
  }
  if(tab==='tests'){
    const {data} = await sb.from('tests').select('*').eq('type','normal').eq('published',true).order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>🧪 Tests (a tu ritmo)</h2><p>Puedes hacerlos cuando quieras, sin límite de tiempo.</p>${(data||[]).map(t=>`<div class="lms-item"><div class="title">🧪 ${t.title}</div><button onclick="startTest('${t.id}')">Hacer test</button></div>`).join('')||'<p>No hay tests.</p>'}</div>`;
  }
  if(tab==='olimpiadas'){
    const {data} = await sb.from('tests').select('*').eq('type','olimpiada').eq('published',true).order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>🏆 Tests de Olimpiada</h2><p>Solo los 5 primeros en completar obtienen puntos.</p>${(data||[]).map(t=>`<div class="lms-item"><div class="title">🏆 ${t.title}</div><p>Estado: ${t.authorized?'<span class="badge ok">Autorizado</span>':'<span class="badge warn">Pendiente de autorización</span>'}</p><button onclick="startTest('${t.id}')" ${t.authorized?'':'disabled'}>Entrar</button></div>`).join('')||'<p>No hay olimpiadas.</p>'}</div>`;
  }
  if(tab==='puntos'){
    const {data:ledger} = await sb.from('points_ledger').select('*').eq('student_id', s.id).order('created_at',{ascending:false});
    const {data:rewards} = await sb.from('rewards').select('*').eq('active',true);
    const {data:redemptions} = await sb.from('redemptions').select('*, rewards(name,type,image_url)').eq('student_id', s.id).order('created_at',{ascending:false});
    const total = (ledger||[]).reduce((a,b)=>a+b.delta,0);
    p.innerHTML = `<div class="card"><h2>⭐ Puntos: ${total}</h2><h3>Canjear</h3><div class="grid">${(rewards||[]).map(r=>`<div class="card">${r.image_url?`<img class="skin-img" src="${r.image_url}">`:''}<b>${r.name}</b><p>${r.type==='skin'?'Skin (se aplica como foto de perfil al canjear)':'Beneficio (requiere permiso)'}</p><p>Coste: ${r.cost} pts</p><button onclick="redeem('${r.id}')" ${total>=r.cost?'':'disabled'}>Canjear</button></div>`).join('')}</div></div>
    <div class="card"><h3>Mis canjes</h3>${(redemptions||[]).map(r=>`<p>${r.rewards?r.rewards.name:''} — <span class="badge ${r.status==='aprobado'?'ok':r.status==='rechazado'?'danger':'warn'}">${r.status}</span></p>`).join('')||'<p>Sin canjes.</p>'}</div>
    <div class="card"><h3>Historial de puntos</h3>${(ledger||[]).map(l=>`<p>${l.delta>0?'+':''}${l.delta} — ${l.reason}</p>`).join('')||'<p>Sin movimientos.</p>'}</div>`;
  }
  if(tab==='notas'){
    const {data:grades} = await sb.from('grades').select('*').eq('student_id', s.id);
    const {data:disc} = await sb.from('discipline').select('*').eq('student_id', s.id);
    const deduction = (disc||[]).reduce((a,b)=>a+Number(b.deduction),0);
    let weighted=0, wsum=0;
    (grades||[]).forEach(g=>{weighted += Number(g.score)*Number(g.weight); wsum += Number(g.weight);});
    const base = wsum? weighted/wsum : 0;
    const final = Math.max(0, base - deduction);
    p.innerHTML = `<div class="card"><h2>📊 Notas</h2><p>Nota base: <b>${fmt(base)}</b></p><p>Deducción por actitud: <b>-${fmt(deduction)}</b></p><p>Nota final: <b>${fmt(final)}</b></p>
    <h3>Criterios</h3><table><tr><th>Criterio</th><th>Nota</th><th>Peso</th></tr>${(grades||[]).map(g=>`<tr><td>${g.criterion}</td><td>${g.score}</td><td>${g.weight}</td></tr>`).join('')}</table>
    <h3>Actitud</h3>${(disc||[]).map(d=>`<p>${d.type} — deducción ${d.deduction} — ${d.reason||''}</p>`).join('')||'<p>Sin incidencias.</p>'}</div>`;
  }
  if(tab==='notif'){
    const {data} = await sb.from('notifications').select('*').eq('student_id', s.id).order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>🔔 Notificaciones</h2>${(data||[]).map(n=>`<div class="lms-item"><div class="title">🔔 ${n.text}</div><small>${new Date(n.created_at).toLocaleString()}</small></div>`).join('')||'<p>Sin notificaciones.</p>'}</div>`;
  }
}

async function redeem(rewardId){
  const s = getSession();
  const {data:reward} = await sb.from('rewards').select('*').eq('id', rewardId).single();
  const {data:ledger} = await sb.from('points_ledger').select('delta').eq('student_id', s.id);
  const total = (ledger||[]).reduce((a,b)=>a+b.delta,0);
  if(total < reward.cost) return toast('Puntos insuficientes','err');
  const {error} = await sb.from('redemptions').insert({student_id:s.id, reward_id:rewardId, status:'pendiente'});
  if(error) return toast('Error al canjear','err');
  await sb.from('points_ledger').insert({student_id:s.id, delta:-reward.cost, reason:'Canje: '+reward.name});
  await sb.from('notifications').insert({student_id:s.id, text:'Has canjeado: '+reward.name+(reward.type==='benefit'?' (pendiente de aprobación del profesor)':'')});
  toast('Canje realizado','ok');
  loadStudentTab('puntos');
}

async function startTest(testId){
  const s = getSession();
  const {data:test} = await sb.from('tests').select('*').eq('id', testId).single();
  const {data:qs} = await sb.from('test_questions').select('*').eq('test_id', testId).order('created_at',{ascending:true});
  const {data:existing} = await sb.from('test_attempts').select('*').eq('test_id', testId).eq('student_id', s.id).maybeSingle();
  if(existing) return toast('Ya has realizado este test','err');
  const p = document.getElementById('spanel');
  p.innerHTML = `<div class="card"><h2>${test.title}</h2><div id="tq"></div><button class="ok" onclick="submitTest('${testId}')">Enviar</button></div>`;
  const qd = document.getElementById('tq');
  qs.forEach((q,i)=>{
    let html = `<div class="card"><b>${i+1}. ${q.prompt}</b><br>`;
    if(q.type==='test'){
      (q.options||[]).forEach((o,j)=>{ html += `<label><input type="radio" name="q${i}" value="${j}"> ${o}</label><br>`; });
    } else {
      html += `<textarea id="q${i}"></textarea>`;
    }
    html += `</div>`;
    qd.insertAdjacentHTML('beforeend', html);
  });
  renderLatex(qd);
  window._currentTest = {testId, qs, type:test.type};
}

async function submitTest(testId){
  const s = getSession();
  const {qs, type} = window._currentTest;
  const answers = qs.map((q,i)=>{
    if(q.type==='test'){
      const sel = document.querySelector(`input[name="q${i}"]:checked`);
      return sel ? parseInt(sel.value) : null;
    }
    return document.getElementById('q'+i).value;
  });
  let score = 0;
  qs.forEach((q,i)=>{
    if(q.type==='test' && answers[i]===q.correct) score += Number(q.points);
    if(q.type==='libre' && normalizeText(answers[i]) === normalizeText(q.correct_text)) score += Number(q.points);
  });
  let bonus = 0;
  if(type==='olimpiada'){
    const {data:count} = await sb.from('test_attempts').select('id',{count:'exact'}).eq('test_id', testId);
    if((count||[]).length < 5) bonus = 10;
  }
  await sb.from('test_attempts').insert({test_id:testId, student_id:s.id, answers, score:score+bonus});
  if(bonus>0){
    await sb.from('points_ledger').insert({student_id:s.id, delta:bonus, reason:'Top 5 en olimpiada'});
    await sb.from('notifications').insert({student_id:s.id, text:'Has conseguido '+bonus+' puntos por estar entre los 5 primeros.'});
  }
  await sb.from('notifications').insert({student_id:s.id, text:'Has entregado el '+(type==='olimpiada'?'test de olimpiada':'test')+'.'});
  toast('Enviado. Puntuación: '+(score+bonus),'ok');
  studentPanel();
}
