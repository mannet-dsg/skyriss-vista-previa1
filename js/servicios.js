const cuentas = [
    {
        id: "cent",
        nombre: "Cuenta Cent",
        descripcion: "Ideal para el aprendizaje. Ya sea que estés comenzando o probando nuevas estrategias, la cuenta cent reduce el riesgo permitiéndote operar con volúmenes más pequeños."
    },
    {
        id: "standard",
        nombre: "Cuenta Standard",
        descripcion: "Esta cuenta es para traders que prefieren estabilidad sobre complejidad: spreads equilibrados, costos simples y condiciones claras que les permiten enfocarse únicamente en su estrategia."
    },
    {
        id: "plus",
        nombre: "Cuenta Plus",
        descripcion: "Para traders que no aceptan límites. más flexibilidad, mayor cobertura de mercado y condiciones de cuenta que amplían tus oportiunidades."
    },
    {
        id: "pro",
        nombre: "Cuenta Pro",
        descripcion: "Diseñada para traders que buscan comiciones bajas, precios más ajustados y herramientas que les permitan escalar su estilo con confianza."
    },
    {
        id: "institucional",
        nombre: "Cuenta Institucional",
        descripcion: "Diseñada para fondos, firmas propietarias y traders de alto volumen. ofrece profunda liquidez, ejecución limitada y estructuras competitivas para capital serio."
    },
    {
        id: "raw",
        nombre: "Cuenta Raw",
        descripcion: "Esta cuenta está diseñada para traders que buscan spreads brutos y la conexión más rápida con la liquidez. ideal para scalpers, traders algorítmicos y quienes persiguen cada pip sin interferencias. "
    }
];

const contenedorCuentas = document.getElementById("accounts-grid");

function mostrarCuentas() {

    if (!contenedorCuentas) return;

    contenedorCuentas.innerHTML = cuentas.map(cuenta => `
        <article class="account-card" id="${cuenta.id}">

            <div class="account-icon">
                <span>◆</span>
            </div>

            <h3>${cuenta.nombre}</h3>

            <p>${cuenta.descripcion}</p>

            <a href="#contacto"
               class="account-button"
               data-account="${cuenta.nombre}">
                Solicitar información
            </a>

        </article>
    `).join("");

}

mostrarCuentas();