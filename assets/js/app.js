// ==========================================
// AULA - APLICACIÓN PRINCIPAL
// FASE 3: AUTENTICACIÓN DEL PROFESOR
// ==========================================

import { supabase, isSupabaseConfigured } from "./supabase.js";

const views = document.querySelectorAll(".view");
const footer = document.getElementById("auth-footer");
const message = document.getElementById("message");
const teacherForm = document.getElementById("teacher-form");
const teacherLogout = document.getElementById("teacher-logout");


// ==========================================
// CAMBIAR DE PANTALLA
// ==========================================

function showView(viewId) {
    views.forEach(view => view.classList.remove("active"));

    const selectedView = document.getElementById(viewId);
    if (!selectedView) return;

    selectedView.classList.add("active");

    footer.style.display = viewId === "login-view" ? "flex" : "none";
    hideMessage();

    document.querySelectorAll("form").forEach(form => form.reset());
}

document.querySelectorAll("[data-view]").forEach(button => {
    button.addEventListener("click", () => showView(button.dataset.view));
});


// ==========================================
// MENSAJES
// ==========================================

function showMessage(text, type = "info") {
    message.textContent = text;
    message.className = "message show " + type;
}

function hideMessage() {
    message.textContent = "";
    message.className = "message";
}


// ==========================================
// VISIBILIDAD DE CONTRASEÑAS
// ==========================================

document.querySelectorAll("[data-toggle]").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.toggle);
        if (!input) return;

        input.type = input.type === "password" ? "text" : "password";
    });
});


// ==========================================
// VALIDACIÓN DE PIN
// ==========================================

function validPin(pin) {
    return /^[0-9]{6,8}$/.test(pin);
}

["student-pin", "new-pin", "confirm-pin"].forEach(id => {
    const input = document.getElementById(id);

    input.addEventListener("input", () => {
        input.value = input.value.replace(/[^0-9]/g, "").slice(0, 8);
    });
});


// ==========================================
// LOGIN DEL ALUMNO (AÚN NO CONECTADO)
// ==========================================

document.getElementById("login-form").addEventListener("submit", event => {
    event.preventDefault();

    const pin = document.getElementById("student-pin").value;

    if (!validPin(pin)) {
        showMessage("La contraseña debe tener entre 6 y 8 cifras.", "error");
        return;
    }

    showMessage(
        "El acceso de alumnos todavía no está activado. Estamos preparando su autenticación segura.",
        "info"
    );
});


// ==========================================
// RECUPERACIÓN (AÚN NO CONECTADA)
// ==========================================

document.getElementById("recovery-form").addEventListener("submit", event => {
    event.preventDefault();

    const user = document.getElementById("recovery-user").value.trim();
    const code = document.getElementById("recovery-code").value.trim();
    const newPin = document.getElementById("new-pin").value;
    const confirmPin = document.getElementById("confirm-pin").value;

    if (!user || !code) {
        showMessage("Completa los datos de recuperación.", "error");
        return;
    }

    if (!validPin(newPin)) {
        showMessage("La nueva contraseña debe tener entre 6 y 8 cifras.", "error");
        return;
    }

    if (newPin !== confirmPin) {
        showMessage("Las contraseñas no coinciden.", "error");
        return;
    }

    showMessage(
        "La recuperación todavía no está activada. Primero debe autorizarla el profesor.",
        "info"
    );
});


// ==========================================
// COMPROBAR QUE EL USUARIO ES EL PROFESOR
// ==========================================

async function verifyTeacherSession() {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!sessionData.session) {
        teacherForm.hidden = false;
        teacherLogout.hidden = true;
        return false;
    }

    const { data, error } = await supabase.functions.invoke(
        "aula-teacher-check"
    );

    if (error || !data?.ok || !data?.teacher) {
        await supabase.auth.signOut();
        teacherForm.hidden = false;
        teacherLogout.hidden = true;
        return false;
    }

    showView("teacher-view");
    teacherForm.hidden = true;
    teacherLogout.hidden = false;

    showMessage(
        `Sesión verificada. Bienvenido, ${data.teacher.name}. El panel de administración se implementará en la siguiente fase.`,
        "success"
    );

    return true;
}


// ==========================================
// LOGIN REAL DEL PROFESOR
// ==========================================

teacherForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!isSupabaseConfigured || !supabase) {
        showMessage(
            "Falta configurar la URL y la Publishable key en assets/js/supabase.js.",
            "error"
        );
        return;
    }

    const email = document.getElementById("teacher-email").value.trim();
    const password = document.getElementById("teacher-password").value;
    const submitButton = teacherForm.querySelector('button[type="submit"]');

    if (!email || !password) {
        showMessage("Introduce tu correo y contraseña.", "error");
        return;
    }

    submitButton.disabled = true;
    showMessage("Comprobando credenciales...", "info");

    try {
        const { error: loginError } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (loginError) {
            showMessage("No se ha podido iniciar sesión. Comprueba el correo y la contraseña.", "error");
            return;
        }

        const { data, error: functionError } =
            await supabase.functions.invoke("aula-teacher-check");

        if (functionError || !data?.ok || !data?.teacher) {
            await supabase.auth.signOut();
            showMessage(
                "La cuenta ha iniciado sesión, pero no tiene permisos de profesor en AULA. Se ha cerrado la sesión.",
                "error"
            );
            return;
        }

        teacherForm.hidden = true;
        teacherLogout.hidden = false;

        showMessage(
            `Acceso verificado. Bienvenido, ${data.teacher.name}. El panel de administración se construirá en la siguiente fase.`,
            "success"
        );

    } catch (error) {
        console.error("AULA teacher login error:", error);
        showMessage(
            "No se ha podido conectar con Supabase. Comprueba tu conexión y la configuración.",
            "error"
        );
    } finally {
        submitButton.disabled = false;
    }
});


// ==========================================
// CERRAR SESIÓN DEL PROFESOR
// ==========================================

teacherLogout.addEventListener("click", async () => {
    if (!supabase) return;

    teacherLogout.disabled = true;

    const { error } = await supabase.auth.signOut();

    teacherLogout.disabled = false;

    if (error) {
        showMessage("No se ha podido cerrar la sesión. Inténtalo de nuevo.", "error");
        return;
    }

    teacherForm.hidden = false;
    teacherLogout.hidden = true;
    teacherForm.reset();
    showMessage("Sesión cerrada correctamente.", "success");
});


// ==========================================
// INICIALIZACIÓN
// ==========================================

showView("login-view");

if (!isSupabaseConfigured) {
    console.warn("AULA: falta configurar Supabase en assets/js/supabase.js.");
} else {
    verifyTeacherSession().catch(error => {
        console.error("AULA session check:", error);
        showMessage("No se ha podido comprobar la sesión de profesor.", "error");
    });
}

console.log("AULA: interfaz inicializada.");
