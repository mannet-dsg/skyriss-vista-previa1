/* =====================================
   SKYRISS - FUNCIONES PRINCIPALES
===================================== */


/* 1. MENÚ MÓVIL */

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {

        const abierto = navigation.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", String(abierto));
        menuToggle.textContent = abierto ? "✕" : "☰";

    });

}


/* 2. DESPLEGABLE DE CUENTAS */

const dropdown = document.querySelector(".dropdown");
const dropdownLink = document.querySelector(".dropdown > .nav-link");

if (dropdown && dropdownLink) {

    dropdownLink.addEventListener("click", (event) => {

        if (window.innerWidth <= 650) {

            event.preventDefault();

            const abierto = dropdown.classList.toggle("active");

            dropdownLink.setAttribute("aria-expanded", String(abierto));

        }

    });

}


/* 3. CERRAR MENÚ AL SELECCIONAR UNA OPCIÓN */

document.querySelectorAll(".nav-list a").forEach(enlace => {

    enlace.addEventListener("click", () => {

        if (window.innerWidth <= 650) {

            // Mantener abierto el menú al desplegar las cuentas.
            if (enlace === dropdownLink) {
                return;
            }

            // Cerrar el menú al seleccionar una cuenta.
            navigation?.classList.remove("active");
            dropdown?.classList.remove("active");

            menuToggle?.setAttribute("aria-expanded", "false");

            if (menuToggle) {
                menuToggle.textContent = "☰";
            }

        }

    });

});


/* 4. PREGUNTAS FRECUENTES */

const preguntas = document.querySelectorAll(".faq-question");

preguntas.forEach(pregunta => {

    pregunta.addEventListener("click", () => {

        const elemento = pregunta.closest(".faq-item");

        if (!elemento) return;

        const estabaAbierto = elemento.classList.contains("active");

        // Cerrar todas las preguntas.
        document.querySelectorAll(".faq-item").forEach(item => {

            item.classList.remove("active");

            const boton = item.querySelector(".faq-question");
            const icono = boton?.querySelector("span");

            if (boton) {
                boton.setAttribute("aria-expanded", "false");
            }

            if (icono) {
                icono.textContent = "+";
            }

        });

        // Abrir únicamente la pregunta seleccionada.
        if (!estabaAbierto) {

            elemento.classList.add("active");

            pregunta.setAttribute("aria-expanded", "true");

            const icono = pregunta.querySelector("span");

            if (icono) {
                icono.textContent = "−";
            }

        }

    });

});


/* 5. SELECCIONAR CUENTA DESDE SU TARJETA */

document.addEventListener("click", event => {

    const botonCuenta = event.target.closest(".account-button");

    if (!botonCuenta) return;

    const nombreCuenta = botonCuenta.dataset.account;
    const selector = document.getElementById("account");

    if (selector && nombreCuenta) {

        selector.value = nombreCuenta.replace("Cuenta ", "");

    }

});


/* =====================================
   6. FORMULARIO: ENVÍO POR WHATSAPP
===================================== */

const formulario = document.getElementById("contact-form");
const mensajeFormulario = document.getElementById("form-message");

if (formulario) {

    formulario.addEventListener("submit", (event) => {

        event.preventDefault();

        // Validar los campos obligatorios.
        if (!formulario.reportValidity()) {
            return;
        }

        // Obtener los datos del formulario.
        const nombre = document.getElementById("name").value.trim();
        const pais = document.getElementById("country").value;
        const correo = document.getElementById("email").value.trim();
        const telefono = document.getElementById("phone").value.trim();
        const cuenta = document.getElementById("account").value;
        const comentario = document.getElementById("message").value.trim();

        // Número oficial de WhatsApp de Susana.
        const numeroWhatsApp = "525634837859";

        // Preparar el mensaje.
        const textoMensaje = `
SOLICITUD DE INFORMACIÓN - SKYRISS

Nombre: ${nombre}
País: ${pais}
Correo electrónico: ${correo}
WhatsApp del interesado: ${telefono}
Cuenta de interés: ${cuenta}

Comentarios:
${comentario || "Sin comentarios adicionales."}
        `.trim();

        // Crear el enlace de WhatsApp.
        const enlaceWhatsApp =
            "https://wa.me/" +
            numeroWhatsApp +
            "?text=" +
            encodeURIComponent(textoMensaje);

        // Abrir WhatsApp en otra pestaña.
        window.open(
            enlaceWhatsApp,
            "_blank",
            "noopener,noreferrer"
        );

        // Informar al visitante.
        if (mensajeFormulario) {

            mensajeFormulario.textContent =
                "Se ha preparado tu solicitud. Completa el envío desde WhatsApp para que Susana pueda recibirla.";

        }

    });

}

/* 7. AÑO AUTOMÁTICO */

const fechaActual = new Date();

const textoFooter = document.querySelector(".footer-bottom p");

if (textoFooter) {
    textoFooter.textContent ="© " + fechaActual.getFullYear() + " Skyriss. Infirmacion sujeta a aprobacion de la empresa.";
}

/* 8. CERRAR DESPLEGABLE AL CAMBIAR A COMPUTADORA */

window.addEventListener("resize", () => {

    if (window.innerWidth > 650) {

        navigation?.classList.remove("active");
        dropdown?.classList.remove("active");

        menuToggle?.setAttribute("aria-expanded", "false");

        if (menuToggle) {
            menuToggle.textContent = "☰";
        }

        dropdownLink?.setAttribute("aria-expanded", "false");

    }

});