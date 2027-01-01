/* =====================================
   SKYRISS - CENTRO DE ADMINISTRACIÓN
   Acceso, navegación y gestión general
===================================== */

document.addEventListener("DOMContentLoaded", async () => {

    /* =====================================
       ELEMENTOS PRINCIPALES
    ===================================== */

    const loginSection = document.getElementById("admin-login");
    const dashboardSection = document.getElementById("admin-dashboard");

    const loginForm = document.getElementById("login-form");
    const emailInput = document.getElementById("admin-email");
    const passwordInput = document.getElementById("admin-password");
    const loginButton = document.getElementById("login-button");
    const loginMessage = document.getElementById("login-message");

    const logoutButton = document.getElementById("logout-button");
    const adminUser = document.getElementById("admin-user");

    const navButtons = document.querySelectorAll(".admin-nav-button");
    const sections = document.querySelectorAll("[data-admin-section]");

    const commentsContainer = document.getElementById("admin-comments");
    const adminFeedback = document.getElementById("admin-feedback");

    const filterButtons = document.querySelectorAll("[data-filter]");

    const solicitudesContainer = document.getElementById("admin-solicitudes");
    const misSolicitudesContainer = document.getElementById("admin-mis-solicitudes");
    const colaboradoresContainer = document.getElementById("admin-colaboradores");
    const asignacionesContainer = document.getElementById("admin-asignaciones");

    const activityContainer = document.getElementById("admin-recent-activity");

    const refreshSolicitudesButton = document.getElementById("refresh-solicitudes");
    const refreshColaboradoresButton = document.getElementById("refresh-colaboradores");

    const globalFeedback = document.getElementById("admin-global-feedback");

    let comentarios = [];
    let solicitudes = [];
    let asignaciones = [];
    let colaboradores = [];

    let filtroActual = "todos";
    let operacionEnCurso = false;
    let usuarioActual = null;
    let perfilActual = null;

    /* =====================================
       COMPROBAR ELEMENTOS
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
        adminFeedback,
        solicitudesContainer,
        misSolicitudesContainer,
        colaboradoresContainer,
        asignacionesContainer,
        activityContainer
    ];

    if (elementos.some(elemento => !elemento)) {
        console.error("Faltan elementos necesarios en admin.html");
        return;
    }

    if (typeof supabaseClient === "undefined" || !supabaseClient) {

        mostrarMensaje(
            loginMessage,
            "No se pudo conectar con Supabase.",
            "error"
        );

        loginButton.disabled = true;
        return;
    }

    /* =====================================
       UTILIDADES
    ===================================== */

    function mostrarMensaje(elemento, texto, tipo = "") {

        if (!elemento) return;

        elemento.textContent = texto;
        elemento.className = "admin-message " + tipo;
    }


    function crearElemento(etiqueta, clase, texto) {

        const elemento = document.createElement(etiqueta);

        if (clase) elemento.className = clase;

        if (texto !== undefined && texto !== null) {
            elemento.textContent = String(texto);
        }

        return elemento;
    }


    function formatearFecha(fecha) {

        if (!fecha) return "Sin fecha";

        const valor = new Date(fecha);

        if (Number.isNaN(valor.getTime())) {
            return "Fecha no disponible";
        }

        return valor.toLocaleString("es-MX");
    }


    function mostrarErrorContenedor(contenedor, mensaje) {

        contenedor.innerHTML = "";

        contenedor.appendChild(
            crearElemento("p", "admin-empty", mensaje)
        );
    }


    function mostrarVacio(contenedor, mensaje) {

        contenedor.innerHTML = "";

        contenedor.appendChild(
            crearElemento("p", "admin-empty", mensaje)
        );
    }


    function mostrarAvisoGeneral(texto, tipo = "") {

        mostrarMensaje(globalFeedback, texto, tipo);
    }


    /* =====================================
       NAVEGACIÓN
    ===================================== */

    function cambiarSeccion(nombre) {

        const permitidas = [
            "inicio",
            "solicitudes",
            "mis-solicitudes",
            "colaboradores",
            "comentarios",
            "asignaciones",
            "configuracion"
        ];

        if (!permitidas.includes(nombre)) return;

        sections.forEach(seccion => {

            seccion.hidden =
                seccion.dataset.adminSection !== nombre;
        });

        navButtons.forEach(boton => {

            boton.classList.toggle(
                "active",
                boton.dataset.section === nombre
            );
        });

        if (nombre === "solicitudes") cargarSolicitudes();
        if (nombre === "mis-solicitudes") cargarMisSolicitudes();
        if (nombre === "colaboradores") cargarColaboradores();
        if (nombre === "asignaciones") cargarAsignaciones();
        if (nombre === "comentarios") cargarComentarios();
    }


    navButtons.forEach(boton => {

        boton.addEventListener("click", () => {
            cambiarSeccion(boton.dataset.section);
        });
    });


    /* =====================================
       VERIFICAR ADMINISTRADOR
    ===================================== */

    async function verificarAdministrador(usuario) {

        if (!usuario || !usuario.id) {
            throw new Error("No se pudo identificar al usuario.");
        }

        usuarioActual = usuario;

        const { data, error } =
            await supabaseClient.rpc("es_administrador");

        if (error) {
            console.error("Error de autorización:", error);
            throw new Error(
                "No fue posible verificar los permisos administrativos."
            );
        }

        if (data !== true) {

            await supabaseClient.auth.signOut();

            throw new Error(
                "Esta cuenta no tiene permisos de administrador."
            );
        }

        const { data: perfil, error: errorPerfil } =
            await supabaseClient
                .from("perfiles")
                .select("*")
                .eq("id", usuario.id)
                .maybeSingle();

        if (errorPerfil) {
            console.error(errorPerfil);
            throw new Error(
                "No fue posible cargar el perfil administrativo."
            );
        }

        if (
            !perfil ||
            perfil.rol !== "administrador" ||
            perfil.activo !== true
        ) {

            await supabaseClient.auth.signOut();

            throw new Error(
                "El perfil administrativo no está activo."
            );
        }

        perfilActual = perfil;

        loginSection.hidden = true;
        dashboardSection.hidden = false;

        adminUser.textContent =
            "Sesión iniciada: " +
            (perfil.nombre || usuario.email);

        cambiarSeccion("inicio");

        await cargarResumen();
    }


    /* =====================================
       INICIAR SESIÓN
    ===================================== */

    loginForm.addEventListener("submit", async event => {

        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        loginButton.disabled = true;
        loginButton.textContent = "Verificando...";

        mostrarMensaje(loginMessage, "");

        try {

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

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

            const { error } =
                await supabaseClient.auth.signOut();

            if (error) throw error;

            usuarioActual = null;
            perfilActual = null;

            comentarios = [];
            solicitudes = [];
            asignaciones = [];
            colaboradores = [];

            dashboardSection.hidden = true;
            loginSection.hidden = false;

            adminUser.textContent = "";

            loginForm.reset();

            mostrarMensaje(loginMessage, "");
            mostrarMensaje(adminFeedback, "");
            mostrarAvisoGeneral("");

            mostrarVacio(
                commentsContainer,
                "Inicia sesión para consultar comentarios."
            );

        } catch (error) {

            console.error(error);

            mostrarMensaje(
                adminFeedback,
                "No fue posible cerrar la sesión.",
                "error"
            );

        } finally {

            logoutButton.disabled = false;
        }
    });


    /* =====================================
       RESUMEN GENERAL
    ===================================== */

    async function cargarResumen() {

        const solicitudesResultado = await supabaseClient
            .from("solicitudes")
            .select("id, estado");

        const colaboradoresResultado = await supabaseClient
            .from("perfiles")
            .select("id");

        const comentariosResultado = await supabaseClient
            .from("comentarios")
            .select("id, estado");

        if (solicitudesResultado.error) {
            console.error(solicitudesResultado.error);
        }

        if (colaboradoresResultado.error) {
            console.error(colaboradoresResultado.error);
        }

        if (comentariosResultado.error) {
            console.error(comentariosResultado.error);
        }

        const totalSolicitudes =
            solicitudesResultado.data?.length ?? "--";

        const totalColaboradores =
            colaboradoresResultado.data?.length ?? "--";

        const totalComentarios =
            comentariosResultado.data?.length ?? "--";

        const pendientes = solicitudesResultado.data
            ? solicitudesResultado.data.filter(
                solicitud => solicitud.estado === "pendiente"
            ).length
            : "--";

        document.getElementById("overview-solicitudes").textContent =
            totalSolicitudes;

        document.getElementById("overview-colaboradores").textContent =
            totalColaboradores;

        document.getElementById("overview-pendientes").textContent =
            pendientes;

        document.getElementById("overview-comentarios").textContent =
            totalComentarios;

        activityContainer.textContent =
            "Última actualización: " +
            new Date().toLocaleString("es-MX");
    }


    /* =====================================
       SOLICITUDES
    ===================================== */

    async function cargarSolicitudes() {

        solicitudesContainer.textContent =
            "Cargando solicitudes...";

        const { data, error } = await supabaseClient
            .from("solicitudes")
            .select("*")
            .order("fecha_registro", { ascending: false });

        if (error) {

            console.error(error);

            mostrarErrorContenedor(
                solicitudesContainer,
                "No fue posible consultar las solicitudes."
            );

            return;
        }

        solicitudes = data || [];

        mostrarSolicitudes();
    }


    function mostrarSolicitudes() {

        solicitudesContainer.innerHTML = "";

        if (solicitudes.length === 0) {

            mostrarVacio(
                solicitudesContainer,
                "Todavía no hay solicitudes registradas."
            );

            return;
        }

        solicitudes.forEach(solicitud => {

            const tarjeta = crearElemento(
                "article",
                "admin-comment-card"
            );

            const encabezado = crearElemento(
                "div",
                "admin-comment-header"
            );

            encabezado.appendChild(
                crearElemento("h3", "", solicitud.nombre)
            );

            encabezado.appendChild(
                crearElemento(
                    "span",
                    "admin-status",
                    solicitud.estado || "Sin estado"
                )
            );

            tarjeta.appendChild(encabezado);

            tarjeta.appendChild(
                crearElemento(
                    "p",
                    "admin-comment-text",
                    "Correo: " + (solicitud.correo || "No disponible")
                )
            );

            tarjeta.appendChild(
                crearElemento(
                    "p",
                    "",
                    "Teléfono: " + (solicitud.telefono || "No disponible")
                )
            );

            tarjeta.appendChild(
                crearElemento(
                    "p",
                    "",
                    "Interés: " + (solicitud.cuenta_interes || "No especificado")
                )
            );

            tarjeta.appendChild(
                crearElemento(
                    "small",
                    "",
                    "Registro: " + formatearFecha(solicitud.fecha_registro)
                )
            );

            solicitudesContainer.appendChild(tarjeta);
        });
    }


    /* =====================================
       MIS SOLICITUDES
    ===================================== */

    async function cargarMisSolicitudes() {

        misSolicitudesContainer.textContent =
            "Consultando tus solicitudes...";

        const { data, error } = await supabaseClient
            .from("asignaciones")
            .select("solicitud_id, estado, fecha_asignacion")
            .eq("colaborador_id", usuarioActual.id)
            .order("fecha_asignacion", { ascending: false });

        if (error) {

            console.error(error);

            mostrarErrorContenedor(
                misSolicitudesContainer,
                "No fue posible consultar tus asignaciones."
            );

            return;
        }

        if (!data || data.length === 0) {

            mostrarVacio(
                misSolicitudesContainer,
                "Todavía no tienes solicitudes asignadas."
            );

            return;
        }

        const ids = data.map(item => item.solicitud_id);

        const { data: solicitudesPersonales, error: errorSolicitudes } =
            await supabaseClient
                .from("solicitudes")
                .select("*")
                .in("id", ids);

        if (errorSolicitudes) {

            console.error(errorSolicitudes);

            mostrarErrorContenedor(
                misSolicitudesContainer,
                "No fue posible consultar los detalles de tus solicitudes."
            );

            return;
        }

        misSolicitudesContainer.innerHTML = "";

        solicitudesPersonales.forEach(solicitud => {

            const tarjeta = crearElemento(
                "article",
                "admin-comment-card"
            );

            tarjeta.appendChild(
                crearElemento("h3", "", solicitud.nombre)
            );

            tarjeta.appendChild(
                crearElemento("p", "", "Estado: " + solicitud.estado)
            );

            tarjeta.appendChild(
                crearElemento(
                    "p",
                    "",
                    "Cuenta de interés: " +
                    (solicitud.cuenta_interes || "No especificada")
                )
            );

            misSolicitudesContainer.appendChild(tarjeta);
        });
    }


    /* =====================================
       COLABORADORES
    ===================================== */

    async function cargarColaboradores() {

        colaboradoresContainer.textContent =
            "Cargando colaboradores...";

        const { data, error } = await supabaseClient
            .from("perfiles")
            .select("*")
            .order("fecha_registro", { ascending: false });

        if (error) {

            console.error(error);

            mostrarErrorContenedor(
                colaboradoresContainer,
                "No fue posible consultar los colaboradores."
            );

            return;
        }

        colaboradores = data || [];

        mostrarColaboradores();
    }


    function mostrarColaboradores() {

        colaboradoresContainer.innerHTML = "";

        if (colaboradores.length === 0) {

            mostrarVacio(
                colaboradoresContainer,
                "No hay colaboradores registrados."
            );

            return;
        }

        colaboradores.forEach(perfil => {

            const tarjeta = crearElemento(
                "article",
                "admin-comment-card"
            );

            const encabezado = crearElemento(
                "div",
                "admin-comment-header"
            );

            encabezado.appendChild(
                crearElemento(
                    "h3",
                    "",
                    perfil.nombre || "Sin nombre"
                )
            );

            const esAdministrador =
                perfil.rol === "administrador";

            encabezado.appendChild(
                crearElemento(
                    "span",
                    "admin-status " +
                    (perfil.activo ? "status-aprobado" : "status-pendiente"),
                    perfil.activo ? "Activo" : "Inactivo"
                )
            );

            tarjeta.appendChild(encabezado);

            tarjeta.appendChild(
                crearElemento("p", "", "Rol: " + perfil.rol)
            );

            tarjeta.appendChild(
                crearElemento(
                    "p",
                    "",
                    "Teléfono: " + (perfil.telefono || "No disponible")
                )
            );

            tarjeta.appendChild(
                crearElemento(
                    "small",
                    "",
                    "Registro: " + formatearFecha(perfil.fecha_registro)
                )
            );

            if (esAdministrador) {

                tarjeta.appendChild(
                    crearElemento(
                        "p",
                        "admin-message",
                        "Cuenta administrativa protegida desde este módulo."
                    )
                );

                colaboradoresContainer.appendChild(tarjeta);
                return;
            }

            /* Límite diario */

            const limiteLabel = crearElemento(
                "label",
                "",
                "Límite diario de solicitudes"
            );

            limiteLabel.style.display = "block";
            limiteLabel.style.marginTop = "12px";

            const limiteInput = crearElemento(
                "input",
                "admin-input"
            );

            limiteInput.type = "number";
            limiteInput.min = "1";
            limiteInput.max = "100";
            limiteInput.step = "1";
            limiteInput.value = perfil.limite_diario ?? 5;
            limiteInput.style.maxWidth = "120px";

            limiteLabel.appendChild(limiteInput);
            tarjeta.appendChild(limiteLabel);

            /* Activación */

            const activoLabel = crearElemento(
                "label",
                "",
                "Colaborador activo "
            );

            activoLabel.style.display = "block";
            activoLabel.style.marginTop = "12px";

            const activoInput = crearElemento("input");

            activoInput.type = "checkbox";
            activoInput.checked = perfil.activo === true;

            activoLabel.appendChild(activoInput);
            tarjeta.appendChild(activoLabel);

            /* Recepción de solicitudes */

            const recibeLabel = crearElemento(
                "label",
                "",
                "Puede recibir solicitudes "
            );

            recibeLabel.style.display = "block";
            recibeLabel.style.marginTop = "8px";

            const recibeInput = crearElemento("input");

            recibeInput.type = "checkbox";
            recibeInput.checked =
                perfil.recibe_solicitudes === true;

            recibeInput.disabled = !activoInput.checked;

            activoInput.addEventListener("change", () => {

                recibeInput.disabled = !activoInput.checked;

                if (!activoInput.checked) {
                    recibeInput.checked = false;
                }
            });

            recibeLabel.appendChild(recibeInput);
            tarjeta.appendChild(recibeLabel);

            /* Botón guardar */

            const guardarButton = crearElemento(
                "button",
                "admin-approve",
                "Guardar cambios"
            );

            guardarButton.type = "button";
            guardarButton.style.marginTop = "14px";

            guardarButton.addEventListener("click", () => {

                guardarCambiosColaborador(
                    perfil,
                    limiteInput,
                    activoInput,
                    recibeInput,
                    guardarButton
                );
            });

            tarjeta.appendChild(guardarButton);

            colaboradoresContainer.appendChild(tarjeta);
        });
    }


    /* =====================================
       GUARDAR CAMBIOS DE COLABORADORES
    ===================================== */

    async function guardarCambiosColaborador(
        perfil,
        limiteInput,
        activoInput,
        recibeInput,
        boton
    ) {

        if (operacionEnCurso) return;

        if (perfil.rol !== "colaborador") {

            mostrarAvisoGeneral(
                "Solo se pueden modificar perfiles de colaboradores.",
                "error"
            );

            return;
        }

        const limite = Number(limiteInput.value);

        if (
            !Number.isInteger(limite) ||
            limite < 1 ||
            limite > 100
        ) {

            mostrarAvisoGeneral(
                "El límite debe ser un número entero entre 1 y 100.",
                "error"
            );

            limiteInput.focus();
            return;
        }

        const activo = activoInput.checked;

        const recibeSolicitudes =
            activo && recibeInput.checked;

        const confirmar = window.confirm(
            "¿Guardar los cambios de " +
            (perfil.nombre || "este colaborador") +
            "?"
        );

        if (!confirmar) return;

        operacionEnCurso = true;
        boton.disabled = true;
        boton.textContent = "Guardando...";

        try {

            const { data, error } = await supabaseClient
                .from("perfiles")
                .update({
                    activo: activo,
                    recibe_solicitudes: recibeSolicitudes,
                    limite_diario: limite
                })
                .eq("id", perfil.id)
                .eq("rol", "colaborador")
                .select("id")
                .maybeSingle();

            if (error) throw error;

            if (!data) {

                throw new Error(
                    "No se pudo actualizar el perfil. Comprueba los permisos."
                );
            }

            mostrarAvisoGeneral(
                "Los cambios de " +
                (perfil.nombre || "el colaborador") +
                " se guardaron correctamente.",
                "success"
            );

            await cargarColaboradores();
            await cargarResumen();

        } catch (error) {

            console.error(
                "Error al actualizar colaborador:",
                error
            );

            mostrarAvisoGeneral(
                error.message ||
                "No fue posible guardar los cambios.",
                "error"
            );

        } finally {

            operacionEnCurso = false;
            boton.disabled = false;
            boton.textContent = "Guardar cambios";
        }
    }


    /* =====================================
       ASIGNACIONES
    ===================================== */

    async function cargarAsignaciones() {

        asignacionesContainer.textContent =
            "Cargando asignaciones...";

        const { data, error } = await supabaseClient
            .from("asignaciones")
            .select("*")
            .order("fecha_asignacion", { ascending: false });

        if (error) {

            console.error(error);

            mostrarErrorContenedor(
                asignacionesContainer,
                "No fue posible consultar las asignaciones."
            );

            return;
        }

        asignaciones = data || [];

        mostrarAsignaciones();
    }


    function mostrarAsignaciones() {

        asignacionesContainer.innerHTML = "";

        if (asignaciones.length === 0) {

            mostrarVacio(
                asignacionesContainer,
                "Todavía no existen asignaciones."
            );

            return;
        }

        asignaciones.forEach(asignacion => {

            const tarjeta = crearElemento(
                "article",
                "admin-comment-card"
            );

            tarjeta.appendChild(
                crearElemento(
                    "h3",
                    "",
                    "Solicitud #" + asignacion.solicitud_id
                )
            );

            tarjeta.appendChild(
                crearElemento(
                    "p",
                    "",
                    "Colaborador UID: " + asignacion.colaborador_id
                )
            );

            tarjeta.appendChild(
                crearElemento(
                    "p",
                    "",
                    "Estado: " + asignacion.estado
                )
            );

            tarjeta.appendChild(
                crearElemento(
                    "small",
                    "",
                    "Asignada: " +
                    formatearFecha(asignacion.fecha_asignacion)
                )
            );

            asignacionesContainer.appendChild(tarjeta);
        });
    }


    /* =====================================
       COMENTARIOS
    ===================================== */

    async function cargarComentarios() {

        commentsContainer.textContent =
            "Cargando comentarios...";

        const { data, error } = await supabaseClient
            .from("comentarios")
            .select("id, nombre, comentario, estado, creado_en")
            .order("creado_en", { ascending: false });

        if (error) {

            console.error(error);

            commentsContainer.textContent =
                "No fue posible cargar los comentarios.";

            return;
        }

        comentarios = data || [];

        mostrarComentarios();
    }


    function mostrarComentarios() {

        commentsContainer.innerHTML = "";

        const filtrados = comentarios.filter(comentario => {

            return filtroActual === "todos" ||
                comentario.estado === filtroActual;
        });

        if (filtrados.length === 0) {

            mostrarVacio(
                commentsContainer,
                "No hay comentarios en esta categoría."
            );

            return;
        }

        filtrados.forEach(comentario => {

            const tarjeta = crearElemento(
                "article",
                "admin-comment-card"
            );

            const encabezado = crearElemento(
                "div",
                "admin-comment-header"
            );

            const nombre = crearElemento(
                "h3",
                "",
                comentario.nombre
            );

            const estado = crearElemento(
                "span",
                "admin-status",
                comentario.estado
            );

            if (
                ["pendiente", "aprobado", "rechazado"]
                    .includes(comentario.estado)
            ) {

                estado.classList.add(
                    "status-" + comentario.estado
                );
            }

            encabezado.appendChild(nombre);
            encabezado.appendChild(estado);

            tarjeta.appendChild(encabezado);

            tarjeta.appendChild(
                crearElemento(
                    "p",
                    "admin-comment-text",
                    comentario.comentario
                )
            );

            tarjeta.appendChild(
                crearElemento(
                    "small",
                    "",
                    formatearFecha(comentario.creado_en)
                )
            );

            if (comentario.estado === "pendiente") {

                const acciones = crearElemento(
                    "div",
                    "admin-comment-actions"
                );

                const aprobar = crearElemento(
                    "button",
                    "admin-approve",
                    "Aprobar"
                );

                aprobar.type = "button";

                aprobar.addEventListener("click", () => {
                    cambiarEstado(comentario.id, "aprobado", aprobar);
                });

                const rechazar = crearElemento(
                    "button",
                    "admin-reject",
                    "Rechazar"
                );

                rechazar.type = "button";

                rechazar.addEventListener("click", () => {
                    cambiarEstado(comentario.id, "rechazado", rechazar);
                });

                acciones.appendChild(aprobar);
                acciones.appendChild(rechazar);

                tarjeta.appendChild(acciones);
            }

            commentsContainer.appendChild(tarjeta);
        });
    }


    /* =====================================
       FILTROS DE COMENTARIOS
    ===================================== */

    filterButtons.forEach(boton => {

        boton.addEventListener("click", () => {

            const filtro = boton.dataset.filter;

            const permitidos = [
                "todos",
                "pendiente",
                "aprobado",
                "rechazado"
            ];

            if (!permitidos.includes(filtro)) return;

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
       MODERAR COMENTARIOS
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

        mostrarMensaje(adminFeedback, "Guardando cambios...");

        try {

            const { data: permiso, error: errorPermiso } =
                await supabaseClient.rpc("es_admin_comentarios");

            if (errorPermiso || permiso !== true) {

                throw new Error(
                    "No tienes autorización para moderar comentarios."
                );
            }

            const { data, error } = await supabaseClient
                .from("comentarios")
                .update({ estado: nuevoEstado })
                .eq("id", id)
                .eq("estado", "pendiente")
                .select("id")
                .maybeSingle();

            if (error) throw error;

            if (!data) {

                mostrarMensaje(
                    adminFeedback,
                    "El comentario ya no está pendiente o no tienes permisos.",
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
            await cargarResumen();

        } catch (error) {

            console.error(error);

            mostrarMensaje(
                adminFeedback,
                error.message ||
                "No fue posible actualizar el comentario.",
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
       BOTONES DE ACTUALIZACIÓN
    ===================================== */

    refreshSolicitudesButton.addEventListener("click", () => {
        cargarSolicitudes();
    });


    refreshColaboradoresButton.addEventListener("click", () => {
        cargarColaboradores();
    });


    /* =====================================
       RESTAURAR SESIÓN
    ===================================== */

    try {

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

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
            error.message ||
            "No fue posible verificar la sesión.",
            "error"
        );
    }

});