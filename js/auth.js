const SESSION_KEY = 'curso_session';
function saveSession(s){ localStorage.setItem(SESSION_KEY, JSON.stringify(s)); }
function getSession(){ try{return JSON.parse(localStorage.getItem(SESSION_KEY));}catch(e){return null;} }
function clearSession(){ localStorage.removeItem(SESSION_KEY); }

async function studentLogin(password){
  const h = await hashPassword(password);
  const {data, error} = await sb.from('students').select('*');
  if(error) throw new Error('Error al buscar alumnos');
  const match = (data||[]).find(s => s.password_hash === h && s.active);
  if(!match){
    const unregistered = (data||[]).some(s => !s.password_hash && s.active);
    if(unregistered) throw new Error('Contraseña incorrecta. Si es tu primer acceso, pulsa REGISTRO.');
    throw new Error('Contraseña incorrecta');
  }
  saveSession({role:'student', id:match.id, code:match.code, name:match.name, course_id:match.course_id, avatar_url:match.avatar_url});
  return match;
}

async function registerStudent(code, password){
  if(password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres');
  const {data, error} = await sb.from('students').select('*').eq('code', code.trim()).single();
  if(error || !data) throw new Error('Código de alumno no encontrado');
  if(data.password_hash) throw new Error('Este alumno ya tiene contraseña. Usa RECUPERAR si la olvidaste.');
  const h = await hashPassword(password);
  const {error: upErr} = await sb.from('students').update({password_hash:h, must_change_password:false}).eq('id', data.id);
  if(upErr) throw new Error('Error al registrar la contraseña');
  saveSession({role:'student', id:data.id, code:data.code, name:data.name, course_id:data.course_id, avatar_url:data.avatar_url});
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
