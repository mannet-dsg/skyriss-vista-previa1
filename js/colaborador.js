/* ==========================================
   SKYRISS - PANEL DE COLABORADORES
   Inicio de sesión, solicitudes y estadísticas
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // ELEMENTOS HTML
    // ======================================

    const loginSection = document.getElementById("login-section");
    const panelContenido = document.getElementById("panel-contenido");

    const loginForm = document.getElementById("login-form");
    const loginEmail = document.getElementById("login-email");
    const loginPassword = document.getElementById("login-password");
    const loginMessage = document.getElementById("login-message");

    const nombreColaborador = document.getElementById("nombre-colaborador");
    const btnLogout = document.getElementById("btn-logout");

    const solicitudesHoy = document.getElementById("solicitudes-hoy");
    const limiteDiario = document.getElementById("limite-diario");
    const solicitudesDisponibles = document.getElementById("solicitudes-disponibles");

    const totalSolicitudes = document.getElementById("total-solicitudes");
    const listaSolicitudes = document.getElementById("lista-solicitudes");


    // ======================================
    // VARIABLES DEL SISTEMA
    // ======================================

    let perfilActual = null;


    // ======================================
    // MENSAJES
    // ======================================

    function mostrarMensaje(mensaje, error = false) {

        loginMessage.textContent = mensaje;

        loginMessage.style.color = error
            ? "#ff6b6b"
            : "#a9ceff";
    }


    // ======================================
    // MOSTRAR LOGIN
    // ======================================

    function mostrarLogin() {

        loginSection.hidden = false;
        panelContenido.hidden = true;
        btnLogout.hidden = true;

    }


    // ======================================
    // MOSTRAR PANEL
    // ======================================

    function mostrarPanel() {

        loginSection.hidden = true;
        panelContenido.hidden = false;
        btnLogout.hidden = false;

    }


    // ======================================
    // VALIDAR PERFIL DEL COLABORADOR
    // ======================================

    async function verificarColaborador(usuario) {

        const { data: perfil, error } = await supabaseClient
            .from("perfiles")
            .select(`
                id,
                nombre,
                rol,
                activo,
                limite_diario,
                recibe_solicitudes
            `)
            .eq("id", usuario.id)
            .single();

        if (error || !perfil) {

            throw new Error(
                "No se pudo consultar tu perfil."
            );

        }

        if (!perfil.activo) {

            throw new Error(
                "Tu cuenta está desactivada."
            );

        }

        if (!perfil.recibe_solicitudes) {

            throw new Error(
                "Tu cuenta no está habilitada para recibir solicitudes."
            );

        }

        return perfil;

    }


    // ======================================
    // FECHA DE MÉXICO
    // ======================================

    function fechaMexico(fecha) {

        return new Intl.DateTimeFormat("en-CA", {
            timeZone: "America/Mexico_City",
            year: "numeric",
            month: "2-digit",
            day: "2-digit"
        }).format(fecha);

    }


    // ======================================
    // CARGAR ESTADÍSTICAS Y SOLICITUDES
    // ======================================

    async function cargarSolicitudes() {

        if (!perfilActual) {
            return;
        }

        listaSolicitudes.textContent =
            "Cargando solicitudes...";

        const { data: asignaciones, error } = await supabaseClient
            .from("asignaciones")
            .select(`
                id,
                solicitud_id,
                estado,
                fecha_asignacion,
                fecha_actualizacion,
                solicitudes (
                    id,
                    nombre,
                    correo,
                    telefono,
                    pais,
                    cuenta_interes,
                    comentarios,
                    fecha_registro
                )
            `)
            .eq("colaborador_id", perfilActual.id)
            .order("fecha_asignacion", {
                ascending: false
            });

        if (error) {

            console.error(
                "Error al cargar solicitudes:",
                error
            );

            listaSolicitudes.textContent =
                "No se pudieron cargar las solicitudes.";

            return;

        }

        const registros = asignaciones || [];


        // ======================================
        // CONTAR SOLICITUDES DEL DÍA
        // ======================================

        const hoyMexico = fechaMexico(new Date());

        const recibidasHoy = registros.filter(asignacion => {

            return fechaMexico(
                new Date(asignacion.fecha_asignacion)
            ) === hoyMexico;

        }).length;


        // ======================================
        // CALCULAR DISPONIBILIDAD
        // ======================================

        const limite = Number(perfilActual.limite_diario) || 0;

        const disponibles = Math.max(
            0,
            limite - recibidasHoy
        );

        solicitudesHoy.textContent = recibidasHoy;

        limiteDiario.textContent = limite;

        solicitudesDisponibles.textContent = disponibles;

        totalSolicitudes.textContent =
            `${registros.length} solicitudes`;


        // ======================================
        // MOSTRAR SOLICITUDES
        // ======================================

        mostrarSolicitudes(registros);

    }


    // ======================================
    // MOSTRAR SOLICITUDES
    // ======================================

    function mostrarSolicitudes(asignaciones) {

        listaSolicitudes.replaceChildren();

        if (asignaciones.length === 0) {

            listaSolicitudes.textContent =
                "Todavía no tienes solicitudes asignadas.";

            return;

        }

        asignaciones.forEach(asignacion => {

            const solicitud = asignacion.solicitudes;

            if (!solicitud) {
                return;
            }


            // ======================================
            // CREAR TARJETA
            // ======================================

            const tarjeta = document.createElement("article");

            tarjeta.className = "solicitud-card";


            // Nombre

            const titulo = document.createElement("h3");

            titulo.textContent = solicitud.nombre;


            // Correo

            const correo = document.createElement("p");

            correo.textContent =
                `Correo: ${solicitud.correo}`;


            // Teléfono

            const telefono = document.createElement("p");

            telefono.textContent =
                `Teléfono: ${solicitud.telefono}`;


            // País

            const pais = document.createElement("p");

            pais.textContent =
                `País: ${solicitud.pais}`;


            // Cuenta de interés

            const cuenta = document.createElement("p");

            cuenta.textContent =
                `Cuenta de interés: ${solicitud.cuenta_interes}`;


            // Estado

            const estado = document.createElement("p");

            estado.textContent =
                `Estado: ${asignacion.estado}`;

            estado.className =
                `estado estado-${asignacion.estado}`;


            // Fecha

            const fecha = document.createElement("p");

            fecha.textContent =
                `Recibida: ${new Date(
                    asignacion.fecha_asignacion
                ).toLocaleString("es-MX", {
                    timeZone: "America/Mexico_City"
                })}`;


            // Agregar información a la tarjeta

            tarjeta.append(
                titulo,
                correo,
                telefono,
                pais,
                cuenta,
                estado,
                fecha
            );


            // ======================================
            // COMENTARIOS DEL INTERESADO
            // ======================================

            if (solicitud.comentarios) {

                const comentarios = document.createElement("p");

                comentarios.textContent =
                    `Comentarios: ${solicitud.comentarios}`;

                tarjeta.append(comentarios);

            }


            // ======================================
            // BOTONES SEGÚN EL ESTADO
            // ======================================

            if (asignacion.estado === "pendiente") {

                const btnAceptar = document.createElement("button");

                btnAceptar.type = "button";

                btnAceptar.textContent = "Aceptar";

                btnAceptar.addEventListener("click", () => {

                    cambiarEstado(
                        asignacion.id,
                        "aceptada"
                    );

                });


                const btnRechazar = document.createElement("button");

                btnRechazar.type = "button";

                btnRechazar.textContent = "Rechazar";

                btnRechazar.addEventListener("click", () => {

                    cambiarEstado(
                        asignacion.id,
                        "rechazada"
                    );

                });


                tarjeta.append(
                    btnAceptar,
                    btnRechazar
                );

            }


            if (asignacion.estado === "aceptada") {

                const btnCompletar = document.createElement("button");

                btnCompletar.type = "button";

                btnCompletar.textContent =
                    "Marcar como completada";

                btnCompletar.addEventListener("click", () => {

                    cambiarEstado(
                        asignacion.id,
                        "completada"
                    );

                });

                tarjeta.append(btnCompletar);

            }


            // ======================================
            // AGREGAR TARJETA A LA PÁGINA
            // ======================================

            listaSolicitudes.append(tarjeta);

        });

    }


    // ======================================
    // CAMBIAR ESTADO MEDIANTE SUPABASE
    // ======================================

    async function cambiarEstado(asignacionId, nuevoEstado) {

        const confirmar = confirm(
            `¿Confirmas cambiar el estado a "${nuevoEstado}"?`
        );

        if (!confirmar) {
            return;
        }

        const { error } = await supabaseClient.rpc(
            "cambiar_estado_asignacion",
            {
                p_asignacion_id: asignacionId,
                p_nuevo_estado: nuevoEstado
            }
        );

        if (error) {

            console.error(
                "Error al cambiar estado:",
                error
            );

            alert(
                "No se pudo actualizar la asignación: " +
                error.message
            );

            return;

        }

        alert(
            "Estado actualizado correctamente."
        );

        await cargarSolicitudes();

    }


    // ======================================
    // INICIAR SESIÓN DEL COLABORADOR
    // ======================================

    async function iniciarSesion(usuario) {

        try {

            const perfil = await verificarColaborador(usuario);

            perfilActual = perfil;

            nombreColaborador.textContent =
                `Hola, ${perfil.nombre}`;

            mostrarPanel();

            await cargarSolicitudes();

            console.log(
                "Colaborador autenticado:",
                perfil.nombre
            );

        } catch (error) {

            console.error(
                "Error de acceso:",
                error
            );

            perfilActual = null;

            mostrarMensaje(
                error.message,
                true
            );

            await supabaseClient.auth.signOut();

            mostrarLogin();

        }

    }


    // ======================================
    // FORMULARIO DE INICIO DE SESIÓN
    // ======================================

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        mostrarMensaje(
            "Verificando acceso..."
        );

        const correo = loginEmail.value.trim();

        const contraseña = loginPassword.value;

        const { data, error } = await supabaseClient.auth
            .signInWithPassword({
                email: correo,
                password: contraseña
            });

        if (error) {

            mostrarMensaje(
                "Correo o contraseña incorrectos.",
                true
            );

            return;

        }

        mostrarMensaje("");

        await iniciarSesion(data.user);

    });


    // ======================================
    // CERRAR SESIÓN
    // ======================================

    btnLogout.addEventListener("click", async () => {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {

            console.error(
                "Error al cerrar sesión:",
                error
            );

            return;

        }

        perfilActual = null;

        loginForm.reset();

        mostrarMensaje(
            "Sesión cerrada correctamente."
        );

        listaSolicitudes.replaceChildren();

        solicitudesHoy.textContent = "0";

        limiteDiario.textContent = "0";

        solicitudesDisponibles.textContent = "0";

        totalSolicitudes.textContent = "0 solicitudes";

        mostrarLogin();

    });


    // ======================================
    // RECUPERAR SESIÓN EXISTENTE
    // ======================================

    async function comprobarSesion() {

        const { data, error } = await supabaseClient.auth.getSession();

        if (error) {

            console.error(
                "Error al recuperar sesión:",
                error
            );

            mostrarLogin();

            return;

        }

        if (data.session) {

            await iniciarSesion(
                data.session.user
            );

        } else {

            mostrarLogin();

        }

    }


    // ======================================
    // INICIAR PANEL
    // ======================================

    mostrarLogin();

    comprobarSesion();

});