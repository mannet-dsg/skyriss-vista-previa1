/* =====================================
   SKYRISS - PANEL DE ADMINISTRACIÓN
   Acceso y moderación de comentarios
   Versión mejorada
===================================== */

document.addEventListener("DOMContentLoaded", async () => {

    const loginSection = document.getElementById("admin-login");
    const dashboardSection = document.getElementById("admin-dashboard");

    const loginForm = document.getElementById("login-form");
    const emailInput = document.getElementById("admin-email");
    const passwordInput = document.getElementById("admin-password");
    const loginButton = document.getElementById("login-button");
    const loginMessage = document.getElementById("login-message");

    const logoutButton = document.getElementById("logout-button");
    const adminUser = document.getElementById("admin-user");
    const commentsContainer = document.getElementById("admin-comments");
    const adminFeedback = document.getElementById("admin-feedback");

    const filterButtons = document.querySelectorAll("[data-filter]");

    let comentarios = [];
    let filtroActual = "todos";
    let verificandoSesion = false;
    let operacionEnCurso = false;

    /* =====================================
       COMPROBAR ELEMENTOS Y CONEXIÓN
    ===================================== */

    const elementos = [
        loginSection,
        dashboardSection,
        loginForm,
        emailInput,
        passwordInput,
        loginButton,
        loginMessage,
        logoutButton,
        adminUser,
        commentsContainer,
        adminFeedback
    ];

    if (elementos.some(elemento => !elemento)) {
        console.error("Faltan elementos necesarios en admin.html");
        return;
    }

    if (
        typeof supabaseClient === "undefined" ||
        !supabaseClient
    ) {
        mostrarMensaje(
            loginMessage,
            "No se pudo conectar con el servicio de administración.",
            "error"
        );

        loginButton.disabled = true;
        return;
    }

    /* =====================================
       MENSAJES
    ===================================== */

    function mostrarMensaje(elemento, texto, tipo = "") {

        elemento.textContent = texto;
        elemento.className = "admin-message " + tipo;

    }

    /* =====================================
       VERIFICAR AUTORIZACIÓN
    ===================================== */

    async function verificarAdministrador(usuario) {

        if (!usuario || !usuario.id) {
            throw new Error("No se pudo identificar al usuario.");
        }

        verificandoSesion = true;

        try {

            const { data, error } = await supabaseClient
                .rpc("es_admin_comentarios");

            if (error) {
                console.error("Error de autorización:", error);

                throw new Error(
                    "No fue posible verificar los permisos."
                );
            }

            if (data !== true) {

                await supabaseClient.auth.signOut();

                throw new Error(
                    "Esta cuenta no está autorizada para administrar comentarios."
                );

            }

            loginSection.hidden = true;
            dashboardSection.hidden = false;

            adminUser.textContent =
                "Sesión iniciada: " + usuario.email;

            await cargarComentarios();

        } catch (error) {

            loginSection.hidden = false;
            dashboardSection.hidden = true;

            throw error;

        } finally {

            verificandoSesion = false;

        }

    }

    /* =====================================
       INICIAR SESIÓN
    ===================================== */

    loginForm.addEventListener("submit", async event => {

        event.preventDefault();

        if (verificandoSesion) return;

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        loginButton.disabled = true;
        loginButton.textContent = "Verificando...";

        mostrarMensaje(loginMessage, "");

        try {

            const { data, error } = await supabaseClient.auth
                .signInWithPassword({
                    email,
                    password
                });

            if (error) {
                throw error;
            }

            await verificarAdministrador(data.user);

        } catch (error) {

            console.error("Error de acceso:", error);

            mostrarMensaje(
                loginMessage,
                error.message || "No fue posible iniciar sesión.",
                "error"
            );

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "Iniciar sesión";

        }

    });

    /* =====================================
       CERRAR SESIÓN
    ===================================== */

    logoutButton.addEventListener("click", async () => {

        logoutButton.disabled = true;

        try {

            const { error } = await supabaseClient.auth.signOut();

            if (error) {
                throw error;
            }

            comentarios = [];

            dashboardSection.hidden = true;
            loginSection.hidden = false;

            adminUser.textContent = "";
            loginForm.reset();

            mostrarMensaje(loginMessage, "");
            mostrarMensaje(adminFeedback, "");

            commentsContainer.innerHTML = "";

        } catch (error) {

            console.error("Error al cerrar sesión:", error);

            mostrarMensaje(
                adminFeedback,
                "No fue posible cerrar la sesión. Intenta nuevamente.",
                "error"
            );

        } finally {

            logoutButton.disabled = false;

        }

    });

    /* =====================================
       CARGAR COMENTARIOS
    ===================================== */

    async function cargarComentarios() {

        commentsContainer.textContent =
            "Cargando comentarios...";

        try {

            const { data, error } = await supabaseClient
                .from("comentarios")
                .select("id, nombre, comentario, estado, creado_en")
                .order("creado_en", { ascending: false });

            if (error) {
                throw error;
            }

            comentarios = data || [];

            mostrarComentarios();

        } catch (error) {

            console.error("Error al cargar comentarios:", error);

            commentsContainer.textContent =
                "No fue posible cargar los comentarios. Comprueba tus permisos y conexión.";

        }

    }

    /* =====================================
       MOSTRAR COMENTARIOS
    ===================================== */

    function mostrarComentarios() {

        commentsContainer.innerHTML = "";

        const filtrados = comentarios.filter(comentario => {

            return filtroActual === "todos" ||
                comentario.estado === filtroActual;

        });

        if (filtrados.length === 0) {

            const vacio = document.createElement("p");

            vacio.className = "admin-empty";

            vacio.textContent =
                "No hay comentarios en esta categoría.";

            commentsContainer.appendChild(vacio);

            return;
        }

        filtrados.forEach(comentario => {

            const tarjeta = document.createElement("article");

            tarjeta.className = "admin-comment-card";

            const encabezado = document.createElement("div");

            encabezado.className = "admin-comment-header";

            const nombre = document.createElement("h3");

            nombre.textContent = comentario.nombre;

            const estado = document.createElement("span");

            estado.className = "admin-status";

            const estadosPermitidos = [
                "pendiente",
                "aprobado",
                "rechazado"
            ];

            if (estadosPermitidos.includes(comentario.estado)) {
                estado.classList.add(
                    "status-" + comentario.estado
                );
            }

            estado.textContent = comentario.estado;

            encabezado.appendChild(nombre);
            encabezado.appendChild(estado);

            const texto = document.createElement("p");

            texto.className = "admin-comment-text";
            texto.textContent = comentario.comentario;

            const fecha = document.createElement("small");

            const fechaComentario = new Date(comentario.creado_en);

            fecha.textContent =
                Number.isNaN(fechaComentario.getTime())
                    ? ""
                    : fechaComentario.toLocaleString("es-MX");

            tarjeta.appendChild(encabezado);
            tarjeta.appendChild(texto);
            tarjeta.appendChild(fecha);

            if (comentario.estado === "pendiente") {

                const acciones = document.createElement("div");

                acciones.className = "admin-comment-actions";

                const aprobar = document.createElement("button");

                aprobar.type = "button";
                aprobar.textContent = "Aprobar";
                aprobar.className = "admin-approve";

                aprobar.addEventListener("click", () => {
                    cambiarEstado(
                        comentario.id,
                        "aprobado",
                        aprobar
                    );
                });

                const rechazar = document.createElement("button");

                rechazar.type = "button";
                rechazar.textContent = "Rechazar";
                rechazar.className = "admin-reject";

                rechazar.addEventListener("click", () => {
                    cambiarEstado(
                        comentario.id,
                        "rechazado",
                        rechazar
                    );
                });

                acciones.appendChild(aprobar);
                acciones.appendChild(rechazar);

                tarjeta.appendChild(acciones);

            }

            commentsContainer.appendChild(tarjeta);

        });

    }

    /* =====================================
       FILTRAR COMENTARIOS
    ===================================== */

    filterButtons.forEach(boton => {

        boton.addEventListener("click", () => {

            const filtro = boton.dataset.filter;

            const filtrosPermitidos = [
                "todos",
                "pendiente",
                "aprobado",
                "rechazado"
            ];

            if (!filtrosPermitidos.includes(filtro)) {
                return;
            }

            filtroActual = filtro;

            filterButtons.forEach(elemento => {

                elemento.classList.toggle(
                    "active",
                    elemento === boton
                );

            });

            mostrarComentarios();

        });

    });

    /* =====================================
       APROBAR O RECHAZAR
    ===================================== */

    async function cambiarEstado(id, nuevoEstado, boton) {

        if (operacionEnCurso) return;

        if (!["aprobado", "rechazado"].includes(nuevoEstado)) {
            return;
        }

        const confirmar = window.confirm(
            nuevoEstado === "aprobado"
                ? "¿Quieres aprobar y publicar este comentario?"
                : "¿Quieres rechazar este comentario?"
        );

        if (!confirmar) return;

        operacionEnCurso = true;
        boton.disabled = true;

        mostrarMensaje(
            adminFeedback,
            "Guardando cambios..."
        );

        try {

            const { data, error } = await supabaseClient
                .from("comentarios")
                .update({ estado: nuevoEstado })
                .eq("id", id)
                .eq("estado", "pendiente")
                .select("id")
                .maybeSingle();

            if (error) {
                throw error;
            }

            if (!data) {

                mostrarMensaje(
                    adminFeedback,
                    "El comentario ya no está pendiente o no tienes permisos para modificarlo.",
                    "error"
                );

                await cargarComentarios();
                return;

            }

            mostrarMensaje(
                adminFeedback,
                nuevoEstado === "aprobado"
                    ? "Comentario aprobado y publicado."
                    : "Comentario rechazado correctamente.",
                "success"
            );

            await cargarComentarios();

        } catch (error) {

            console.error("Error al cambiar estado:", error);

            mostrarMensaje(
                adminFeedback,
                "No fue posible actualizar el comentario. Comprueba tus permisos y conexión.",
                "error"
            );

        } finally {

            operacionEnCurso = false;

            if (boton.isConnected) {
                boton.disabled = false;
            }

        }

    }

    /* =====================================
       RESTAURAR SESIÓN EXISTENTE
    ===================================== */

    try {

        const { data, error } = await supabaseClient.auth.getSession();

        if (error) {
            throw error;
        }

        if (data.session) {

            await verificarAdministrador(data.session.user);

        } else {

            loginSection.hidden = false;
            dashboardSection.hidden = true;

        }

    } catch (error) {

        console.error("Error al restaurar sesión:", error);

        mostrarMensaje(
            loginMessage,
            error.message || "No fue posible verificar la sesión.",
            "error"
        );

    }

});