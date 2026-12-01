const SESSION_KEY = 'curso_session';

function saveSession(s){ localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
function getSession(){ try{return JSON.parse(localStorage.getItem(SESSION_KEY));}catch(e){return null;} }
function clearSession(){ localStorage.removeItem(SESSION_KEY); }

async function studentLogin(code, password){
  const {data, error} = await sb.from('students').select('*').eq('code', code.trim()).single();
  if(error || !data) throw new Error('Código de alumno no encontrado');
  if(!data.active) throw new Error('Cuenta desactivada');
  const h = await hashPassword(password);
  if(h !== data.password_hash) throw new Error('Contraseña incorrecta');
  saveSession({role:'student', id:data.id, code:data.code, name:data.name, course_id:data.course_id});
  return data;
}

async function teacherLogin(passcode){
  const {data, error} = await sb.from('app_config').select('value').eq('key','teacher_passcode').single();
  if(error || !data) throw new Error('Configuración del profesor no encontrada');
  if(passcode !== data.value) throw new Error('Contraseña de profesor incorrecta');
  saveSession({role:'teacher'});
}

async function recoveryReset(code, newPassword){
  if(newPassword.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres');
  const {data: req, error} = await sb.from('recovery_requests').select('*').eq('student_code', code.trim()).eq('authorized', true).eq('used', false).single();
  if(error || !req) throw new Error('No hay una recuperación autorizada para este código');
  const h = await hashPassword(newPassword);
  const {error: upErr} = await sb.from('students').update({password_hash:h, must_change_password:false}).eq('code', code.trim());
  if(upErr) throw new Error('Error al actualizar la contraseña');
  await sb.from('recovery_requests').update({used:true}).eq('id', req.id);
}
