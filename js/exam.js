async function examPage(examId){
  const app = document.getElementById('app');
  app.innerHTML = `<div class="card login-box"><h2>Acceso al examen</h2>
    <input id="examCode" placeholder="Código de acceso (6-8 números)">
    <input id="examPass" type="password" placeholder="Tu contraseña de alumno">
    <button onclick="enterExam('${examId}')">Entrar</button>
    <p id="examStatus"></p></div>`;
}

async function enterExam(examId){
  const code = document.getElementById('examCode').value.trim();
  const pass = document.getElementById('examPass').value;
  const status = document.getElementById('examStatus');
  const {data:exam, error} = await sb.from('exams').select('*').eq('id',examId).single();
  if(error || !exam || exam.access_code !== code){ status.textContent='Código incorrecto'; return; }
  const h = await hashPassword(pass);
  const {data:students, error:sErr} = await sb.from('students').select('*');
  if(sErr){ status.textContent='Error al buscar alumnos'; return; }
  const student = (students||[]).find(x => x.password_hash === h && x.active);
  if(!student){ status.textContent='Contraseña incorrecta'; return; }
  saveSession({role:'student', id:student.id, code:student.code, name:student.name, course_id:student.course_id, avatar_url:student.avatar_url});
  let {data:session} = await sb.from('exam_sessions').select('*').eq('exam_id',examId).eq('student_id',student.id).maybeSingle();
  if(!session){
    const {data:created} = await sb.from('exam_sessions').insert({exam_id:examId, student_id:student.id, authorized:false}).select().single();
    session = created;
  }
  status.textContent = 'Esperando autorización del profesor...';
  const poll = setInterval(async ()=>{
    const {data:ses} = await sb.from('exam_sessions').select('*').eq('id',session.id).single();
    if(ses && ses.authorized){ clearInterval(poll); startExamCamera(examId, student); }
  }, 3000);
}

async function startExamCamera(examId, student){
  const app = document.getElementById('app');
  app.innerHTML = `<div class="card"><h2>Examen en curso</h2><video id="cam" autoplay muted></video><div id="examq"></div><button class="ok" onclick="submitExam('${examId}')">Entregar</button></div>`;
  try{
    const stream = await navigator.mediaDevices.getUserMedia({video:true});
    document.getElementById('cam').srcObject = stream;
    setInterval(async ()=>{
      const v = document.getElementById('cam');
      const c = document.createElement('canvas');
      c.width=320; c.height=240;
      c.getContext('2d').drawImage(v,0,0,320,240);
      const blob = await new Promise(r=>c.toBlob(r,'image/jpeg',0.6));
      const path = 'proctoring/'+examId+'/'+student.code+'.jpg';
      await sb.storage.from('archivos').upload(path, blob, {upsert:true});
    }, 20000);
  }catch(e){ toast('No se pudo acceder a la cámara','err'); }
  const {data:qs} = await sb.from('exam_questions').select('*').eq('exam_id',examId).order('created_at',{ascending:true});
  const qd = document.getElementById('examq');
  qs.forEach((q,i)=>{
    let html = `<div class="card"><b>${i+1}. ${q.prompt}</b><br>`;
    if(q.type==='test'){
      (q.options||[]).forEach((o,j)=>{ html += `<label><input type="radio" name="eq${i}" value="${j}"> ${o}</label><br>`; });
    } else {
      html += `<textarea id="eq${i}"></textarea>`;
    }
    html += `</div>`;
    qd.insertAdjacentHTML('beforeend', html);
  });
  renderLatex(qd);
  window._currentExam = {examId, qs};
}

async function submitExam(examId){
  const s = getSession();
  const {qs} = window._currentExam;
  const answers = qs.map((q,i)=>{
    if(q.type==='test'){
      const sel = document.querySelector(`input[name="eq${i}"]:checked`);
      return sel ? parseInt(sel.value) : null;
    }
    return document.getElementById('eq'+i).value;
  });
  let auto = 0;
  qs.forEach((q,i)=>{
    if(q.type==='test' && answers[i]===q.correct) auto += Number(q.points);
    if(q.type==='libre' && normalizeText(answers[i]) === normalizeText(q.correct_text)) auto += Number(q.points);
  });
  const {error} = await sb.from('exam_responses').insert({exam_id:examId, student_id:s.id, answers, auto_score:auto, final_score:auto, provisional:true});
  if(error) return toast('Error al entregar','err');
  await sb.from('notifications').insert({student_id:s.id, text:'Examen entregado. Nota provisional: '+auto});
  toast('Examen entregado. Nota provisional: '+auto,'ok');
  location.hash = '#/login';
}
