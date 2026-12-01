async function teacherPanel(){
  const app = document.getElementById('app');
  const nav = [
    {id:'alumnos', icon:'👥', label:'Alumnos'},
    {id:'cursos', icon:'🏫', label:'Cursos'},
    {id:'contenidos', icon:'📚', label:'Contenidos'},
    {id:'articulos', icon:'📝', label:'Artículos'},
    {id:'tests', icon:'🧪', label:'Tests'},
    {id:'olimpiadas', icon:'🏆', label:'Olimpiadas'},
    {id:'exams', icon:'📄', label:'Exámenes'},
    {id:'puntos', icon:'⭐', label:'Puntos'},
    {id:'notas', icon:'📊', label:'Notas'},
    {id:'actitud', icon:'⚠️', label:'Actitud'},
    {id:'canjes', icon:'🎁', label:'Canjes'},
    {id:'recuperacion', icon:'🔑', label:'Recuperación'}
  ];
  app.innerHTML = shell(nav, 'alumnos', 'tpanel', '', 'Profesor', 'teacher');
  document.querySelectorAll('.sidebar button[data-t]').forEach(b=>b.onclick=()=>{
    document.querySelectorAll('.sidebar button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    loadTeacherTab(b.dataset.t);
  });
  document.getElementById('logout').onclick=()=>{clearSession();route();};
  document.getElementById('toggleSidebar').onclick=()=>document.getElementById('sidebar').classList.toggle('collapsed');
  document.getElementById('uname').textContent = 'Profesor';
  document.getElementById('uinfo').textContent = 'Panel docente';
  document.getElementById('pointsPill').style.display='none';
  loadTeacherTab('alumnos');
}

async function loadTeacherTab(tab){
  const p = document.getElementById('tpanel');
  if(tab==='cursos'){
    const {data} = await sb.from('courses').select('*');
    p.innerHTML = `<div class="card"><h2>🏫 Cursos</h2><input id="cname" placeholder="Nombre del curso"><button onclick="addCourse()">Crear curso</button><table><tr><th>Nombre</th></tr>${(data||[]).map(c=>`<tr><td>${c.name}</td></tr>`).join('')}</table></div>`;
  }
  if(tab==='alumnos'){
    const {data:students} = await sb.from('students').select('*').order('created_at',{ascending:false});
    const {data:courses} = await sb.from('courses').select('*');
    p.innerHTML = `<div class="card"><h2>👥 Crear alumno</h2>
      <input id="sname" placeholder="Nombre"><input id="scode" placeholder="Código (ej. A001)">
      <select id="scourse">${(courses||[]).map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select>
      <input type="file" id="savatar" accept="image/*">
      <button onclick="addStudent()">Crear alumno</button>
      <p>El alumno se registrará él mismo con su código y elegirá su contraseña en REGISTRO.</p></div>
    <div class="card"><h2>Alumnos</h2><table><tr><th>Foto</th><th>Nombre</th><th>Código</th><th>Curso</th><th>Activo</th><th>Acciones</th></tr>
    ${(students||[]).map(s=>`<tr>
      <td>${s.avatar_url?`<img src="${s.avatar_url}" style="width:36px;height:36px;border-radius:50%;object-fit:cover">`:'—'}</td>
      <td>${s.name}</td><td>${s.code}</td>
      <td>${(courses||[]).find(c=>c.id===s.course_id)?(courses.find(c=>c.id===s.course_id).name):'—'}</td>
      <td>${s.active?'Sí':'No'}</td>
      <td>
        <input type="file" id="av${s.id}" accept="image/*" style="width:140px;display:inline-block">
        <button class="small" onclick="uploadAvatar('${s.id}')">Subir foto</button>
        <button class="small danger" onclick="toggleStudent('${s.id}',${s.active})">${s.active?'Desactivar':'Activar'}</button>
        <button class="small warn" onclick="authorizeRecovery('${s.code}')">Autorizar recuperación</button>
      </td></tr>`).join('')}</table></div>`;
  }
  if(tab==='contenidos'){
    const {data:courses} = await sb.from('courses').select('*');
    const {data:contents} = await sb.from('contents').select('*').order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>📚 Nuevo contenido</h2>
      <input id="ctitle" placeholder="Título">
      <select id="ccourse">${(courses||[]).map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select>
      <textarea id="cbody" placeholder="Contenido (soporta LaTeX con $...$)"></textarea>
      <label><input type="checkbox" id="creleased"> Liberado</label>
      <input type="file" id="cfile">
      <button onclick="addContent()">Guardar</button></div>
    <div class="card"><h2>Contenidos</h2>${(contents||[]).map(c=>`<div class="lms-item" onclick="this.classList.toggle('open')"><div class="title">📘 ${c.title}</div>
      <span class="badge ${c.released?'ok':'warn'}">${c.released?'Liberado':'Oculto'}</span>
      <button class="small" onclick="event.stopPropagation();toggleContent('${c.id}',${c.released})">${c.released?'Ocultar':'Liberar'}</button>
      <button class="small danger" onclick="event.stopPropagation();delContent('${c.id}')">Borrar</button>
      <div class="body latex">${c.body}</div></div>`).join('')}</div>`;
    renderLatex(p);
  }
  if(tab==='articulos'){
    const {data:articles} = await sb.from('articles').select('*').order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>📝 Nuevo artículo</h2><input id="atitle" placeholder="Título"><textarea id="abody" placeholder="Contenido LaTeX"></textarea><label><input type="checkbox" id="areleased"> Liberado</label><button onclick="addArticle()">Guardar</button></div>
    <div class="card"><h2>Artículos</h2>${(articles||[]).map(a=>`<div class="lms-item" onclick="this.classList.toggle('open')"><div class="title">📄 ${a.title}</div> <span class="badge ${a.released?'ok':'warn'}">${a.released?'Liberado':'Oculto'}</span><button class="small" onclick="event.stopPropagation();toggleArticle('${a.id}',${a.released})">${a.released?'Ocultar':'Liberar'}</button><button class="small danger" onclick="event.stopPropagation();delArticle('${a.id}')">Borrar</button><div class="body latex">${a.body}</div></div>`).join('')}</div>`;
    renderLatex(p);
  }
  if(tab==='tests'){
    const {data:tests} = await sb.from('tests').select('*').eq('type','normal').order('created_at',{ascending:false});
    const {data:courses} = await sb.from('courses').select('*');
    p.innerHTML = `<div class="card"><h2>🧪 Nuevo test normal</h2>
      <input id="ttitle" placeholder="Título">
      <select id="tcourse">${(courses||[]).map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select>
      <button onclick="addTest('normal')">Crear test</button></div>
    <div class="card"><h2>Tests normales (a tiempo libre)</h2>${(tests||[]).map(t=>`<div class="lms-item"><div class="title">🧪 ${t.title}</div>
      <span class="badge ${t.published?'ok':'warn'}">${t.published?'Publicado':'Borrador'}</span>
      <span class="badge ${t.authorized?'ok':'danger'}">${t.authorized?'Autorizado':'Sin autorizar'}</span>
      <button class="small" onclick="toggleTest('${t.id}','published',${t.published})">${t.published?'Despublicar':'Publicar'}</button>
      <button class="small ok" onclick="toggleTest('${t.id}','authorized',${t.authorized})">${t.authorized?'Quitar autorización':'Autorizar acceso'}</button>
      <button class="small" onclick="manageTest('${t.id}')">Preguntas</button>
      <button class="small danger" onclick="delTest('${t.id}')">Borrar</button></div>`).join('')}</div>`;
  }
  if(tab==='olimpiadas'){
    const {data:tests} = await sb.from('tests').select('*').eq('type','olimpiada').order('created_at',{ascending:false});
    const {data:courses} = await sb.from('courses').select('*');
    p.innerHTML = `<div class="card"><h2>🏆 Nueva olimpiada</h2>
      <input id="otitle" placeholder="Título de la olimpiada">
      <select id="ocourse">${(courses||[]).map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select>
      <button class="ok" onclick="addTest('olimpiada')">Crear olimpiada</button>
      <p>Solo los 5 primeros en completar obtienen puntos.</p></div>
    <div class="card"><h2>Olimpiadas</h2>${(tests||[]).map(t=>`<div class="lms-item"><div class="title">🏆 ${t.title}</div>
      <span class="badge ${t.published?'ok':'warn'}">${t.published?'Publicado':'Borrador'}</span>
      <span class="badge ${t.authorized?'ok':'danger'}">${t.authorized?'Autorizado':'Sin autorizar'}</span>
      <button class="small" onclick="toggleTest('${t.id}','published',${t.published})">${t.published?'Despublicar':'Publicar'}</button>
      <button class="small ok" onclick="toggleTest('${t.id}','authorized',${t.authorized})">${t.authorized?'Quitar autorización':'Autorizar acceso'}</button>
      <button class="small" onclick="manageTest('${t.id}')">Preguntas</button>
      <button class="small danger" onclick="delTest('${t.id}')">Borrar</button></div>`).join('')||'<p>No hay olimpiadas.</p>'}</div>`;
  }
  if(tab==='exams'){
    const {data:exams} = await sb.from('exams').select('*').order('created_at',{ascending:false});
    const {data:courses} = await sb.from('courses').select('*');
    p.innerHTML = `<div class="card"><h2>📄 Nuevo examen</h2><input id="etitle" placeholder="Título">
      <select id="ecourse">${(courses||[]).map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select>
      <input id="ecode" placeholder="Código de acceso (6-8 números)">
      <button onclick="addExam()">Crear examen</button></div>
    <div class="card"><h2>Exámenes</h2>${(exams||[]).map(e=>`<div class="lms-item"><div class="title">📄 ${e.title}</div> <span class="badge">Código: ${e.access_code}</span>
      <button class="small" onclick="manageExam('${e.id}')">Gestionar</button>
      <button class="small danger" onclick="delExam('${e.id}')">Borrar</button></div>`).join('')}</div>`;
  }
  if(tab==='puntos'){
    const {data:students} = await sb.from('students').select('*').order('created_at',{ascending:false});
    const {data:ledger} = await sb.from('points_ledger').select('*, students(name,code)').order('created_at',{ascending:false}).limit(50);
    p.innerHTML = `<div class="card"><h2>⭐ Dar o quitar puntos</h2>
      <select id="pstudent">${(students||[]).map(s=>`<option value="${s.id}">${s.name} (${s.code})</option>`).join('')}</select>
      <input id="pdelta" type="number" placeholder="Puntos (positivo para dar, negativo para quitar)">
      <input id="preason" placeholder="Motivo">
      <button class="ok" onclick="addPoints()">Aplicar</button></div>
    <div class="card"><h2>Últimos movimientos</h2><table><tr><th>Alumno</th><th>Puntos</th><th>Motivo</th><th>Fecha</th></tr>
    ${(ledger||[]).map(l=>`<tr><td>${l.students?l.students.name:''}</td><td>${l.delta>0?'+':''}${l.delta}</td><td>${l.reason||''}</td><td>${new Date(l.created_at).toLocaleString()}</td></tr>`).join('')}</table></div>`;
  }
  if(tab==='notas'){
    const {data:courses} = await sb.from('courses').select('*');
    const {data:students} = await sb.from('students').select('*');
    const {data:grades} = await sb.from('grades').select('*');
    p.innerHTML = `<div class="card"><h2>📊 Notas por alumno</h2>
      <select id="ncourse" onchange="loadNotasAlumno()"><option value="">Selecciona curso</option>${(courses||[]).map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select>
      <select id="nstudent" onchange="loadNotasAlumno()"><option value="">Selecciona alumno</option></select>
      <div id="notasAlumno"></div></div>`;
    window._grades = grades;
    window._students = students;
  }
  if(tab==='actitud'){
    const {data:students} = await sb.from('students').select('*');
    const {data:disc} = await sb.from('discipline').select('*').order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>⚠️ Registrar incidencia</h2>
      <select id="dstudent">${(students||[]).map(s=>`<option value="${s.id}">${s.name} (${s.code})</option>`).join('')}</select>
      <select id="dtype"><option value="falta">Falta de respeto</option><option value="expulsion">Expulsión</option></select>
      <select id="dded"><option value="0.1">-0.1</option><option value="0.2">-0.2</option><option value="0.3">-0.3</option></select>
      <input id="dreason" placeholder="Motivo"><button onclick="addDiscipline()">Registrar</button></div>
    <div class="card"><h2>Incidencias</h2><table><tr><th>Alumno</th><th>Tipo</th><th>Deducción</th><th>Motivo</th><th></th></tr>
    ${(disc||[]).map(d=>{const st=(students||[]).find(s=>s.id===d.student_id);return `<tr><td>${st?st.name:''}</td><td>${d.type}</td><td>${d.deduction}</td><td>${d.reason||''}</td><td><button class="small danger" onclick="delDiscipline('${d.id}')">Borrar</button></td></tr>`;}).join('')}</table></div>`;
  }
  if(tab==='canjes'){
    const {data:rewards} = await sb.from('rewards').select('*').order('created_at',{ascending:false});
    const {data:redemptions} = await sb.from('redemptions').select('*, students(name), rewards(name,type,image_url)').eq('status','pendiente').order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>🎁 Crear canje (skin o beneficio)</h2>
      <input id="rwname" placeholder="Nombre del canje">
      <select id="rwtype" onchange="toggleRwFields()"><option value="skin">Skin</option><option value="benefit">Beneficio</option></select>
      <div id="rwskinfields">
        <input type="file" id="rwimage" accept="image/*">
        <p>Esta foto se usará como foto de perfil del alumno al canjear la skin.</p>
      </div>
      <input id="rwcost" type="number" placeholder="Coste en puntos">
      <button onclick="addReward()">Crear canje</button></div>
    <div class="card"><h2>Canjes disponibles</h2>${(rewards||[]).map(r=>`<div class="lms-item">${r.image_url?`<img class="skin-img" src="${r.image_url}">`:''}<div class="title">🎁 ${r.name}</div> — ${r.type} — ${r.cost} pts
      <button class="small danger" onclick="delReward('${r.id}')">Borrar</button></div>`).join('')||'<p>No hay canjes creados.</p>'}</div>
    <div class="card"><h2>Canjes pendientes</h2>${(redemptions||[]).map(r=>`<div class="lms-item">${r.rewards&&r.rewards.image_url?`<img class="skin-img" src="${r.rewards.image_url}">`:''}<div class="title">⏳ ${r.students?r.students.name:''}</div> — ${r.rewards?r.rewards.name:''} (${r.rewards?r.rewards.type:''})
      <button class="small ok" onclick="resolveRedemption('${r.id}','aprobado')">Aprobar</button>
      <button class="small danger" onclick="resolveRedemption('${r.id}','rechazado')">Rechazar</button></div>`).join('')||'<p>No hay canjes pendientes.</p>'}</div>`;
  }
  if(tab==='recuperacion'){
    const {data:reqs} = await sb.from('recovery_requests').select('*').order('created_at',{ascending:false});
    p.innerHTML = `<div class="card"><h2>🔑 Autorizar recuperación de contraseña</h2>
      <input id="rcode" placeholder="Código del alumno"><button class="warn" onclick="createRecovery()">Autorizar recuperación</button>
      <p>El alumno deberá ir a RECUPERAR en la pantalla inicial, poner su código y una nueva contraseña.</p></div>
    <div class="card"><h2>Solicitudes</h2><table><tr><th>Código</th><th>Autorizada</th><th>Usada</th><th></th></tr>
    ${(reqs||[]).map(r=>`<tr><td>${r.student_code}</td><td>${r.authorized?'Sí':'No'}</td><td>${r.used?'Sí':'No'}</td><td><button class="small danger" onclick="delRecovery('${r.id}')">Borrar</button></td></tr>`).join('')}</table></div>`;
  }
}

async function loadNotasAlumno(){
  const courseId = document.getElementById('ncourse').value;
  const sel = document.getElementById('nstudent');
  const students = (window._students||[]).filter(s=>s.course_id===courseId);
  sel.innerHTML = `<option value="">Selecciona alumno</option>` + students.map(s=>`<option value="${s.id}">${s.name} (${s.code})</option>`).join('');
  const div = document.getElementById('notasAlumno');
  div.innerHTML = '';
  const studentId = sel.value;
  if(!studentId) return;
  const grades = (window._grades||[]).filter(g=>g.student_id===studentId);
  const criteria = [...new Set(grades.map(g=>g.criterion))];
  const totalWeight = grades.reduce((a,b)=>a+Number(b.weight),0);
  let html = `<div class="card"><h3>${(window._students||[]).find(s=>s.id===studentId).name}</h3>`;
  html += `<table><tr><th>Criterio</th><th>Peso %</th><th>Nota</th><th></th></tr>`;
  grades.forEach(g=>{
    const pct = totalWeight? (Number(g.weight)/totalWeight*100).toFixed(1) : 0;
    html += `<tr><td>${g.criterion}</td><td>${pct}%</td><td><input id="g${g.id}" type="number" step="0.1" value="${g.score}" style="width:80px"></td><td><button class="small danger" onclick="delGrade('${g.id}')">Borrar</button></td></tr>`;
  });
  html += `</table>`;
  html += `<h4>Añadir criterio</h4><input id="newcrit" placeholder="Criterio"><input id="newweight" type="number" step="0.1" placeholder="Peso"><input id="newscore" type="number" step="0.1" placeholder="Nota"><button onclick="addGradeTo('${studentId}')">Añadir</button>`;
  html += `<button class="ok" onclick="saveGrades('${studentId}')">Guardar cambios</button></div>`;
  div.innerHTML = html;
}
async function saveGrades(studentId){
  const grades = (window._grades||[]).filter(g=>g.student_id===studentId);
  for(const g of grades){
    const v = parseFloat(document.getElementById('g'+g.id).value);
    if(!isNaN(v)){
      await sb.from('grades').update({score:v}).eq('id', g.id);
      await sb.from('notifications').insert({student_id:studentId, text:'Tu nota de '+g.criterion+' ha cambiado a '+v});
    }
  }
  toast('Notas guardadas','ok');
  loadTeacherTab('notas');
  // recargar filtro
  setTimeout(()=>{ document.getElementById('ncourse').value = (window._students||[]).find(s=>s.id===studentId).course_id; loadNotasAlumno(); document.getElementById('nstudent').value = studentId; loadNotasAlumno(); }, 100);
}
async function addGradeTo(studentId){
  const criterion=document.getElementById('newcrit').value, weight=parseFloat(document.getElementById('newweight').value)||1, score=parseFloat(document.getElementById('newscore').value)||0;
  if(!criterion) return toast('Pon un criterio','err');
  await sb.from('grades').insert({student_id:studentId, criterion, score, weight});
  await sb.from('notifications').insert({student_id:studentId, text:'Nueva nota: '+criterion+' = '+score});
  toast('Criterio añadido','ok');
  loadTeacherTab('notas');
  setTimeout(()=>{ document.getElementById('ncourse').value = (window._students||[]).find(s=>s.id===studentId).course_id; loadNotasAlumno(); document.getElementById('nstudent').value = studentId; loadNotasAlumno(); }, 100);
}
async function addPoints(){
  const student=document.getElementById('pstudent').value, delta=parseInt(document.getElementById('pdelta').value), reason=document.getElementById('preason').value;
  if(isNaN(delta)||delta===0) return toast('Pon puntos (positivos o negativos)','err');
  await sb.from('points_ledger').insert({student_id:student, delta, reason:reason||'Ajuste manual'});
  await sb.from('notifications').insert({student_id:student, text:(delta>0?'Has ganado ':'Has perdido ')+Math.abs(delta)+' puntos. Motivo: '+(reason||'Ajuste manual')});
  toast('Puntos actualizados','ok');
  loadTeacherTab('puntos');
}
async function addCourse(){ const n=document.getElementById('cname').value; if(!n) return; await sb.from('courses').insert({name:n}); toast('Curso creado','ok'); loadTeacherTab('cursos'); }
async function addStudent(){
  const name=document.getElementById('sname').value, code=document.getElementById('scode').value, course=document.getElementById('scourse').value;
  const file=document.getElementById('savatar').files[0];
  if(!name||!code) return toast('Rellena nombre y código','err');
  const {data, error} = await sb.from('students').insert({name, code, course_id:course, must_change_password:true}).select().single();
  if(error) return toast('Error: posible código duplicado','err');
  if(file){
    const path = 'avatars/'+code+'.jpg';
    const {error:upErr} = await sb.storage.from('archivos').upload(path, file, {upsert:true});
    if(upErr){ toast('Error al subir foto: '+upErr.message,'err'); }
    else{
      const {data:url} = sb.storage.from('archivos').getPublicUrl(path);
      await sb.from('students').update({avatar_url:url.publicUrl}).eq('id', data.id);
    }
  }
  toast('Alumno creado','ok'); loadTeacherTab('alumnos');
}
async function uploadAvatar(id){
  const file = document.getElementById('av'+id).files[0];
  if(!file) return toast('Elige una foto','err');
  const {data:s} = await sb.from('students').select('code').eq('id',id).single();
  const path = 'avatars/'+s.code+'.jpg';
  const {error:upErr} = await sb.storage.from('archivos').upload(path, file, {upsert:true});
  if(upErr){ toast('Error al subir foto: '+upErr.message,'err'); return; }
  const {data:url} = sb.storage.from('archivos').getPublicUrl(path);
  const {error:dbErr} = await sb.from('students').update({avatar_url:url.publicUrl}).eq('id',id);
  if(dbErr){ toast('Error al guardar foto: '+dbErr.message,'err'); return; }
  toast('Foto actualizada','ok'); loadTeacherTab('alumnos');
}
async function toggleStudent(id, active){ await sb.from('students').update({active:!active}).eq('id',id); loadTeacherTab('alumnos'); }
async function authorizeRecovery(code){ await sb.from('recovery_requests').insert({student_code:code, authorized:true}); toast('Recuperación autorizada','ok'); loadTeacherTab('alumnos'); }
async function createRecovery(){ const c=document.getElementById('rcode').value; if(!c) return; await sb.from('recovery_requests').insert({student_code:c, authorized:true}); toast('Autorizada','ok'); loadTeacherTab('recuperacion'); }
async function delRecovery(id){ await sb.from('recovery_requests').delete().eq('id',id); loadTeacherTab('recuperacion'); }
async function addContent(){
  const title=document.getElementById('ctitle').value, course=document.getElementById('ccourse').value, body=document.getElementById('cbody').value, released=document.getElementById('creleased').checked;
  const file=document.getElementById('cfile').files[0];
  const {data, error} = await sb.from('contents').insert({title, course_id:course, body, released}).select().single();
  if(error) return toast('Error al guardar','err');
  if(file){
    const path = 'contents/'+data.id+'/'+file.name;
    await sb.storage.from('archivos').upload(path, file);
    const {data:url} = sb.storage.from('archivos').getPublicUrl(path);
    await sb.from('attachments').insert({content_id:data.id, name:file.name, url:url.publicUrl});
  }
  toast('Contenido guardado','ok'); loadTeacherTab('contenidos');
}
async function toggleContent(id, released){ await sb.from('contents').update({released:!released}).eq('id',id); loadTeacherTab('contenidos'); }
async function delContent(id){ await sb.from('contents').delete().eq('id',id); loadTeacherTab('contenidos'); }
async function addArticle(){
  const title=document.getElementById('atitle').value, body=document.getElementById('abody').value, released=document.getElementById('areleased').checked;
  await sb.from('articles').insert({title, body, released}); toast('Artículo guardado','ok'); loadTeacherTab('articulos');
}
async function toggleArticle(id, released){ await sb.from('articles').update({released:!released}).eq('id',id); loadTeacherTab('articulos'); }
async function delArticle(id){ await sb.from('articles').delete().eq('id',id); loadTeacherTab('articulos'); }
async function addTest(type){
  const title=document.getElementById(type==='olimpiada'?'otitle':'ttitle').value;
  const course=document.getElementById(type==='olimpiada'?'ocourse':'tcourse').value;
  if(!title) return toast('Pon un título','err');
  const {data, error} = await sb.from('tests').insert({title, type, course_id:course}).select().single();
  if(error) return toast('Error','err');
  manageTest(data.id);
}
async function toggleTest(id, field, val){ const u={}; u[field]=!val; await sb.from('tests').update(u).eq('id',id); loadTeacherTab('olimpiadas'); }
async function delTest(id){ await sb.from('tests').delete().eq('id',id); loadTeacherTab('olimpiadas'); }
async function manageTest(id){
  const p = document.getElementById('tpanel');
  const {data:test} = await sb.from('tests').select('*').eq('id',id).single();
  const {data:qs, error:qErr} = await sb.from('test_questions').select('*').eq('test_id',id).order('created_at',{ascending:true});
  if(qErr) toast('Error al cargar preguntas: '+qErr.message,'err');
  p.innerHTML = `<div class="card"><h2>Preguntas de: ${test.title}</h2>
    <textarea id="qprompt" placeholder="Enunciado (LaTeX ok)"></textarea>
    <select id="qtype" onchange="toggleQFields()"><option value="test">Tipo test</option><option value="libre">Campo libre</option></select>
    <div id="qtestfields">
      <input id="qopts" placeholder="Opciones separadas por | (solo tipo test)">
      <input id="qcorrect" type="number" placeholder="Índice correcta (0,1,2...)">
    </div>
    <div id="qfreefields" class="hidden">
      <input id="qvalid" placeholder="Respuesta válida (no se muestra al alumno)">
    </div>
    <input id="qpoints" type="number" placeholder="Puntos">
    <button onclick="addQuestion('${id}')">Añadir pregunta</button></div>
  <div class="card"><h2>Preguntas</h2>${(qs||[]).map((q,i)=>`<div class="lms-item"><div class="title">${i+1}. ${q.prompt}</div><p>${q.type} — ${q.points} pts</p><button class="small danger" onclick="delQuestion('${q.id}','${id}')">Borrar</button></div>`).join('')||'<p>No hay preguntas.</p>'}</div>
  <button onclick="loadTeacherTab('${test.type==='olimpiada'?'olimpiadas':'tests'}')">Volver</button>`;
  renderLatex(p);
}
function toggleQFields(){
  const t=document.getElementById('qtype').value;
  document.getElementById('qtestfields').classList.toggle('hidden', t!=='test');
  document.getElementById('qfreefields').classList.toggle('hidden', t!=='libre');
}
async function addQuestion(testId){
  const prompt=document.getElementById('qprompt').value, type=document.getElementById('qtype').value;
  const points=parseFloat(document.getElementById('qpoints').value)||1;
  let opts=[], correct=0, correctText=null;
  if(type==='test'){
    opts=document.getElementById('qopts').value.split('|').map(x=>x.trim()).filter(Boolean);
    correct=parseInt(document.getElementById('qcorrect').value)||0;
  } else {
    correctText=document.getElementById('qvalid').value;
  }
  const {error} = await sb.from('test_questions').insert({test_id:testId, prompt, type, options:opts, correct, correct_text:correctText, points});
  if(error){ toast('Error al guardar la pregunta: '+error.message,'err'); return; }
  toast('Pregunta añadida','ok');
  manageTest(testId);
}
async function delQuestion(qid, testId){ await sb.from('test_questions').delete().eq('id',qid); manageTest(testId); }
async function addExam(){
  const title=document.getElementById('etitle').value, course=document.getElementById('ecourse').value, code=document.getElementById('ecode').value;
  if(!/^\d{6,8}$/.test(code)) return toast('El código debe tener 6 a 8 números','err');
  const {data, error} = await sb.from('exams').insert({title, course_id:course, access_code:code}).select().single();
  if(error) return toast('Error: código duplicado','err');
  manageExam(data.id);
}
async function delExam(id){ await sb.from('exams').delete().eq('id',id); loadTeacherTab('exams'); }
async function manageExam(id){
  const p = document.getElementById('tpanel');
  const {data:exam} = await sb.from('exams').select('*').eq('id',id).single();
  const {data:qs, error:qErr} = await sb.from('exam_questions').select('*').eq('exam_id',id).order('created_at',{ascending:true});
  if(qErr) toast('Error al cargar preguntas: '+qErr.message,'err');
  const {data:sessions} = await sb.from('exam_sessions').select('*, students(name,code)').eq('exam_id',id).order('created_at',{ascending:false});
  const {data:responses} = await sb.from('exam_responses').select('*, students(name,code)').eq('exam_id',id).order('created_at',{ascending:false});
  const connected = (sessions||[]).filter(s=>s.authorized).length;
  p.innerHTML = `<div class="card"><h2>Examen: ${exam.title}</h2>
    <p>Código: <b>${exam.access_code}</b></p>
    <p>Conectados y autorizados: <b>${connected}</b></p>
    <button class="ok" onclick="authorizeAll('${id}')">Autorizar acceso a todos</button>
    <button class="warn" onclick="copyExamLink('${id}')">Copiar enlace del examen</button>
    <button onclick="loadTeacherTab('exams')">Volver</button></div>
  <div class="card"><h2>Añadir pregunta</h2><textarea id="eprompt" placeholder="Enunciado"></textarea>
    <select id="etype" onchange="toggleEFields()"><option value="test">Tipo test</option><option value="libre">Campo libre</option></select>
    <div id="etestfields">
      <input id="eopts" placeholder="Opciones separadas por |">
      <input id="ecorrect" type="number" placeholder="Índice correcta">
    </div>
    <div id="efreefields" class="hidden">
      <input id="evalid" placeholder="Respuesta válida (no se muestra al alumno)">
    </div>
    <input id="epoints" type="number" placeholder="Puntos">
    <button onclick="addExamQuestion('${id}')">Añadir</button></div>
  <div class="card"><h2>Preguntas</h2>${(qs||[]).map((q,i)=>`<div class="lms-item"><div class="title">${i+1}. ${q.prompt}</div><p>${q.type} — ${q.points} pts</p><button class="small danger" onclick="delExamQuestion('${q.id}','${id}')">Borrar</button></div>`).join('')||'<p>No hay preguntas.</p>'}</div>
  <div class="card"><h2>Conectados</h2><div class="grid">${(sessions||[]).map(s=>`<div class="card"><b>${s.students?s.students.name:''}</b><p>${s.students?s.students.code:''}</p><p>${s.authorized?'Autorizado':'Pendiente'}</p></div>`).join('')}</div></div>
  <div class="card"><h2>Respuestas y notas</h2><table><tr><th>Alumno</th><th>Auto</th><th>Final</th><th>Provisional</th><th>Acciones</th></tr>
  ${(responses||[]).map(r=>`<tr><td>${r.students?r.students.name:''}</td><td>${r.auto_score}</td><td><input id="fs${r.id}" type="number" value="${r.final_score??''}" style="width:70px"></td><td>${r.provisional?'Sí':'No'}</td>
  <td><button class="small ok" onclick="setFinalScore('${r.id}')">Fijar nota</button><button class="small danger" onclick="delResponse('${r.id}','${id}')">Borrar respuesta</button></td></tr>`).join('')}</table></div>`;
}
function toggleEFields(){
  const t=document.getElementById('etype').value;
  document.getElementById('etestfields').classList.toggle('hidden', t!=='test');
  document.getElementById('efreefields').classList.toggle('hidden', t!=='libre');
}
async function addExamQuestion(examId){
  const prompt=document.getElementById('eprompt').value, type=document.getElementById('etype').value;
  const points=parseFloat(document.getElementById('epoints').value)||1;
  let opts=[], correct=0, correctText=null;
  if(type==='test'){
    opts=document.getElementById('eopts').value.split('|').map(x=>x.trim()).filter(Boolean);
    correct=parseInt(document.getElementById('ecorrect').value)||0;
  } else {
    correctText=document.getElementById('evalid').value;
  }
  const {error} = await sb.from('exam_questions').insert({exam_id:examId, prompt, type, options:opts, correct, correct_text:correctText, points});
  if(error){ toast('Error al guardar la pregunta: '+error.message,'err'); return; }
  toast('Pregunta añadida','ok');
  manageExam(examId);
}
async function delExamQuestion(qid, examId){ await sb.from('exam_questions').delete().eq('id',qid); manageExam(examId); }
async function authorizeAll(examId){ await sb.from('exam_sessions').update({authorized:true}).eq('exam_id',examId); toast('Acceso autorizado a todos','ok'); manageExam(examId); }
function copyExamLink(examId){
  const url = location.origin + location.pathname + '#/examen/' + examId;
  navigator.clipboard.writeText(url); toast('Enlace copiado','ok');
}
async function setFinalScore(rid){
  const v = parseFloat(document.getElementById('fs'+rid).value);
  await sb.from('exam_responses').update({final_score:v, provisional:false}).eq('id',rid);
  const {data:r} = await sb.from('exam_responses').select('student_id').eq('id',rid).single();
  await sb.from('notifications').insert({student_id:r.student_id, text:'Tu nota del examen ha cambiado a '+v+' (revisada por el profesor).'});
  toast('Nota actualizada','ok');
}
async function delResponse(rid, examId){ await sb.from('exam_responses').delete().eq('id',rid); manageExam(examId); }
async function delGrade(id){ await sb.from('grades').delete().eq('id',id); loadTeacherTab('notas'); }
async function addDiscipline(){
  const student=document.getElementById('dstudent').value, type=document.getElementById('dtype').value, deduction=parseFloat(document.getElementById('dded').value), reason=document.getElementById('dreason').value;
  await sb.from('discipline').insert({student_id:student, type, deduction, reason});
  await sb.from('notifications').insert({student_id:student, text:'Incidencia registrada: '+type+' (-'+deduction+' en actitud)'});
  loadTeacherTab('actitud');
}
async function delDiscipline(id){ await sb.from('discipline').delete().eq('id',id); loadTeacherTab('actitud'); }
async function resolveRedemption(id, status){
  const {data:r} = await sb.from('redemptions').select('student_id, reward_id, rewards(name,type,image_url)').eq('id',id).single();
  await sb.from('redemptions').update({status}).eq('id',id);
  if(status==='aprobado' && r.rewards && r.rewards.type==='skin' && r.rewards.image_url){
    await sb.from('students').update({avatar_url:r.rewards.image_url}).eq('id', r.student_id);
    await sb.from('notifications').insert({student_id:r.student_id, text:'Tu skin "'+r.rewards.name+'" se ha aplicado como foto de perfil.'});
  } else {
    await sb.from('notifications').insert({student_id:r.student_id, text:'Canje '+r.rewards.name+': '+status});
  }
  loadTeacherTab('canjes');
}
async function addReward(){
  const name=document.getElementById('rwname').value, type=document.getElementById('rwtype').value, cost=parseInt(document.getElementById('rwcost').value)||0;
  const file=document.getElementById('rwimage').files[0];
  if(!name) return toast('Pon un nombre','err');
  const {data, error} = await sb.from('rewards').insert({name, type, cost}).select().single();
  if(error) return toast('Error al crear canje','err');
  if(type==='skin' && file){
    const path = 'skins/'+data.id+'/'+file.name;
    const {error:upErr} = await sb.storage.from('archivos').upload(path, file, {upsert:true});
    if(upErr){ toast('Error al subir foto de skin: '+upErr.message,'err'); }
    else{
      const {data:url} = sb.storage.from('archivos').getPublicUrl(path);
      await sb.from('rewards').update({image_url:url.publicUrl}).eq('id', data.id);
    }
  }
  toast('Canje creado','ok'); loadTeacherTab('canjes');
}
async function delReward(id){ await sb.from('rewards').delete().eq('id',id); loadTeacherTab('canjes'); }
