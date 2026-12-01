function route(){
  const hash = location.hash || '#/login';
  const app = document.getElementById('app');
  if(hash.startsWith('#/examen/')){
    const examId = hash.split('/')[2];
    examPage(examId);
    return;
  }
  if(hash==='#/recuperar'){
    app.innerHTML = `<div class="card login-box"><h2>Recuperar contraseña</h2>
      <input id="rcode" placeholder="Código de alumno">
      <input id="rpass" type="password" placeholder="Nueva contraseña (mín 6)">
      <button onclick="doRecovery()">Cambiar contraseña</button>
      <button onclick="location.hash='#/login'">Volver</button></div>`;
    return;
  }
  if(hash==='#/profesor'){
    app.innerHTML = `<div class="card login-box"><h2>Acceso del profesor</h2>
      <input id="tpass" type="password" placeholder="Contraseña de profesor">
      <button onclick="doTeacherLogin()">Entrar</button>
      <button onclick="location.hash='#/login'">Volver</button></div>`;
    return;
  }
  if(hash==='#/alumno' && getSession() && getSession().role==='student'){ studentPanel(); return; }
  if(hash==='#/profesor-panel' && getSession() && getSession().role==='teacher'){ teacherPanel(); return; }
  // login principal
  app.innerHTML = `<div class="card login-box center"><h1>Plataforma del Curso</h1>
    <input id="lcode" placeholder="Código de alumno">
    <input id="lpass" type="password" placeholder="Contraseña">
    <button onclick="doStudentLogin()">Entrar</button>
    <br><br>
    <button class="warn" onclick="location.hash='#/recuperar'">RECUPERAR</button>
    <button class="danger" onclick="location.hash='#/profesor'">ACCESO DEL PROFESOR</button>
  </div>`;
}

async function doStudentLogin(){
  try{
    const code = document.getElementById('lcode').value;
    const pass = document.getElementById('lpass').value;
    const st = await studentLogin(code, pass);
    if(st.must_change_password){
      location.hash = '#/recuperar';
      toast('Debes cambiar la contraseña inicial. Pide autorización al profesor si no puedes.','warn');
      return;
    }
    location.hash = '#/alumno';
  }catch(e){ toast(e.message,'err'); }
}
async function doTeacherLogin(){
  try{
    await teacherLogin(document.getElementById('tpass').value);
    location.hash = '#/profesor-panel';
  }catch(e){ toast(e.message,'err'); }
}
async function doRecovery(){
  try{
    await recoveryReset(document.getElementById('rcode').value, document.getElementById('rpass').value);
    toast('Contraseña actualizada. Ya puedes iniciar sesión.','ok');
    location.hash = '#/login';
  }catch(e){ toast(e.message,'err'); }
}
window.addEventListener('hashchange', route);
route();
