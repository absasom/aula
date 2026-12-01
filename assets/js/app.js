
// ==========================================
// AULA - APLICACIÓN PRINCIPAL
// FASE 1: INTERFAZ
// ==========================================

const views = document.querySelectorAll(".view");
const footer = document.getElementById("auth-footer");
const message = document.getElementById("message");


// ==========================================
// CAMBIAR DE PANTALLA
// ==========================================

function showView(viewId) {

    views.forEach(view => {
        view.classList.remove("active");
    });

    const selectedView = document.getElementById(viewId);

    if (!selectedView) return;

    selectedView.classList.add("active");

    footer.style.display =
        viewId === "login-view" ? "flex" : "none";

    hideMessage();

    // Limpiar formularios al cambiar de pantalla
    document.querySelectorAll("form").forEach(form => {
        form.reset();
    });
}


// Botones de navegación

document.querySelectorAll("[data-view]").forEach(button => {

    button.addEventListener("click", () => {

        showView(button.dataset.view);

    });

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

        const input = document.getElementById(
            button.dataset.toggle
        );

        if (!input) return;

        input.type =
            input.type === "password" ? "text" : "password";

    });

});


// ==========================================
// VALIDACIÓN DE CONTRASEÑAS NUMÉRICAS
// ==========================================

function validPin(pin) {

    return /^[0-9]{6,8}$/.test(pin);

}


// Impedir caracteres que no sean números

[
    "student-pin",
    "new-pin",
    "confirm-pin"
].forEach(id => {

    const input = document.getElementById(id);

    input.addEventListener("input", () => {

        input.value = input.value
            .replace(/[^0-9]/g, "")
            .slice(0, 8);

    });

});


// ==========================================
// LOGIN DEL ALUMNO
// ==========================================

document.getElementById("login-form")
.addEventListener("submit", event => {

    event.preventDefault();

    const pin = document.getElementById(
        "student-pin"
    ).value;

    if (!validPin(pin)) {

        showMessage(
            "La contraseña debe tener entre 6 y 8 cifras.",
            "error"
        );

        return;

    }

    // La autenticación real se conectará a Supabase
    // en la fase correspondiente.

    showMessage(
        "La interfaz está preparada, pero el sistema de acceso todavía no está conectado a Supabase.",
        "info"
    );

});


// ==========================================
// RECUPERACIÓN DE CONTRASEÑA
// ==========================================

document.getElementById("recovery-form")
.addEventListener("submit", event => {

    event.preventDefault();

    const user = document.getElementById(
        "recovery-user"
    ).value.trim();

    const code = document.getElementById(
        "recovery-code"
    ).value.trim();

    const newPin = document.getElementById(
        "new-pin"
    ).value;

    const confirmPin = document.getElementById(
        "confirm-pin"
    ).value;


    if (!user || !code) {

        showMessage(
            "Completa los datos de recuperación.",
            "error"
        );

        return;

    }

    if (!validPin(newPin)) {

        showMessage(
            "La nueva contraseña debe tener entre 6 y 8 cifras.",
            "error"
        );

        return;

    }

    if (newPin !== confirmPin) {

        showMessage(
            "Las contraseñas no coinciden.",
            "error"
        );

        return;

    }

    // La autorización y el cambio real se harán
    // mediante una función segura de Supabase.

    showMessage(
        "La recuperación estará disponible cuando conectemos el sistema de autorizaciones del profesor.",
        "info"
    );

});


// ==========================================
// LOGIN DEL PROFESOR
// ==========================================

document.getElementById("teacher-form")
.addEventListener("submit", event => {

    event.preventDefault();

    const email = document.getElementById(
        "teacher-email"
    ).value.trim();

    const password = document.getElementById(
        "teacher-password"
    ).value;

    if (!email || !password) {

        showMessage(
            "Introduce tu correo y contraseña.",
            "error"
        );

        return;

    }

    // La autenticación real se hará con Supabase Auth.

    showMessage(
        "El acceso del profesor estará disponible después de configurar Supabase.",
        "info"
    );

});


// ==========================================
// INICIALIZACIÓN
// ==========================================

showView("login-view");

console.log("AULA: interfaz inicializada correctamente.");

