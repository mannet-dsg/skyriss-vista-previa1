/* =====================================
   SKYRISS - COMENTARIOS
   Sistema conectado a Supabase
   Moderación mediante estados
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    const contenedor = document.querySelector(".comments-area");

    if (!contenedor) {
        console.warn("No se encontró .comments-area en index.html");
        return;
    }

    /* =====================================
       ESTRUCTURA DEL FORMULARIO
    ===================================== */

    contenedor.innerHTML = `

        <div class="comments-intro">

            <h3>Comparte tu opinión</h3>

            <p>
                Tu experiencia y tus comentarios nos ayudan
                a mejorar la atención que ofrecemos.
            </p>

            <div class="comments-note">
                Todos los comentarios pasan por una revisión
                antes de considerar su publicación.
            </div>

        </div>

        <div class="comments-form-container">

            <h3>Escribe un comentario</h3>

            <form class="comments-form" id="comments-form">

                <div>
                    <label for="comment-name">Tu nombre</label>

                    <input
                        type="text"
                        id="comment-name"
                        name="name"
                        maxlength="60"
                        minlength="2"
                        placeholder="Escribe tu nombre"
                        autocomplete="name"
                        required
                    >
                </div>

                <div>
                    <label for="comment-text">Tu comentario</label>

                    <textarea
                        id="comment-text"
                        name="comment"
                        minlength="10"
                        maxlength="500"
                        placeholder="Escribe aquí tu opinión..."
                        required
                    ></textarea>

                    <span
                        class="comments-counter"
                        id="comments-counter"
                    >
                        0 / 500 caracteres
                    </span>
                </div>

                <div class="comments-consent">

                    <label for="comment-consent">

                        <input
                            type="checkbox"
                            id="comment-consent"
                            required
                        >

                        Autorizo la revisión de mi comentario
                        para considerar su publicación.

                    </label>

                </div>

                <p class="comments-privacy">
                    No incluyas teléfonos, correos, datos financieros
                    ni información personal. Enviar este formulario
                    no garantiza que el comentario sea publicado.
                </p>

                <button
                    type="submit"
                    class="comments-submit"
                >
                    Enviar comentario
                </button>

                <div
                    class="comments-feedback"
                    id="comments-feedback"
                    role="status"
                    aria-live="polite"
                ></div>

            </form>

        </div>

        <div class="comments-published">

            <h3>Opiniones publicadas</h3>

            <div
                class="comments-list"
                id="comments-list"
            >
                <p class="comments-empty">
                    Cargando comentarios...
                </p>
            </div>

        </div>

    `;


    /* =====================================
       ELEMENTOS DEL FORMULARIO
    ===================================== */

    const formulario = document.getElementById("comments-form");

    const campoNombre = document.getElementById("comment-name");

    const campoComentario = document.getElementById("comment-text");

    const consentimiento = document.getElementById("comment-consent");

    const contador = document.getElementById("comments-counter");

    const mensaje = document.getElementById("comments-feedback");

    const listaComentarios = document.getElementById("comments-list");


    /* =====================================
       COMPROBAR CONEXIÓN
    ===================================== */

    if (
        typeof supabaseClient === "undefined" ||
        !supabaseClient
    ) {

        mostrarMensaje(
            "No fue posible conectar con el servicio de comentarios.",
            "error"
        );

        console.error("Supabase no está disponible.");

        listaComentarios.textContent =
            "No fue posible cargar los comentarios.";

        return;
    }


    /* =====================================
       CONTADOR DE CARACTERES
    ===================================== */

    campoComentario.addEventListener("input", () => {

        contador.textContent =
            `${campoComentario.value.length} / 500 caracteres`;

    });


    /* =====================================
       MOSTRAR MENSAJES
    ===================================== */

    function mostrarMensaje(texto, tipo) {

        mensaje.textContent = texto;

        mensaje.className =
            `comments-feedback visible ${tipo}`;

    }


    /* =====================================
       CARGAR COMENTARIOS APROBADOS
    ===================================== */

    async function cargarComentarios() {

        listaComentarios.textContent =
            "Cargando comentarios...";

        try {

            const { data, error } = await supabaseClient
                .from("comentarios")
                .select("nombre, comentario, creado_en")
                .eq("estado", "aprobado")
                .order("creado_en", { ascending: false });

            if (error) {
                throw error;
            }

            listaComentarios.innerHTML = "";

            if (!data || data.length === 0) {

                const vacio = document.createElement("p");

                vacio.className = "comments-empty";

                vacio.textContent =
                    "Todavía no hay comentarios publicados.";

                listaComentarios.appendChild(vacio);

                return;
            }

            data.forEach(comentario => {

                const tarjeta = document.createElement("article");

                tarjeta.className = "comment-card";

                const nombre = document.createElement("h4");

                nombre.textContent = comentario.nombre;

                const texto = document.createElement("p");

                texto.textContent = comentario.comentario;

                const fecha = document.createElement("small");

                fecha.className = "comment-date";

                const fechaComentario =
                    new Date(comentario.creado_en);

                fecha.textContent =
                    Number.isNaN(fechaComentario.getTime())
                        ? ""
                        : fechaComentario.toLocaleDateString("es-MX", {
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                        });

                tarjeta.appendChild(nombre);
                tarjeta.appendChild(texto);
                tarjeta.appendChild(fecha);

                listaComentarios.appendChild(tarjeta);

            });

        } catch (error) {

            console.error(
                "Error al cargar comentarios:",
                error
            );

            listaComentarios.textContent =
                "No fue posible cargar los comentarios. Inténtalo más tarde.";

        }

    }


    /* =====================================
       ENVIAR COMENTARIO A SUPABASE
    ===================================== */

    formulario.addEventListener("submit", async event => {

        event.preventDefault();

        if (!formulario.reportValidity()) {
            return;
        }

        const nombre = campoNombre.value.trim();

        const comentario = campoComentario.value.trim();

        if (nombre.length < 2 || nombre.length > 60) {

            mostrarMensaje(
                "Escribe un nombre válido.",
                "error"
            );

            return;
        }

        if (comentario.length < 10 || comentario.length > 500) {

            mostrarMensaje(
                "Tu comentario debe tener entre 10 y 500 caracteres.",
                "error"
            );

            return;
        }

        if (!consentimiento.checked) {

            mostrarMensaje(
                "Necesitas autorizar la revisión del comentario.",
                "error"
            );

            return;
        }

        const botonEnviar =
            formulario.querySelector('button[type="submit"]');

        botonEnviar.disabled = true;

        botonEnviar.textContent = "Enviando...";

        try {

            const { error } = await supabaseClient
                .from("comentarios")
                .insert([
                    {
                        nombre: nombre,
                        comentario: comentario,
                        estado: "pendiente"
                    }
                ]);

            if (error) {
                throw error;
            }

            formulario.reset();

            contador.textContent = "0 / 500 caracteres";

            mostrarMensaje(
                "Tu comentario fue recibido y quedó pendiente de revisión. Gracias por compartir tu opinión.",
                "success"
            );

        } catch (error) {

            console.error(
                "Error al enviar comentario:",
                error
            );

            mostrarMensaje(
                "No fue posible enviar tu comentario. Inténtalo nuevamente.",
                "error"
            );

        } finally {

            botonEnviar.disabled = false;

            botonEnviar.textContent = "Enviar comentario";

        }

    });


    /* =====================================
       INICIAR SISTEMA
    ===================================== */

    cargarComentarios();

});