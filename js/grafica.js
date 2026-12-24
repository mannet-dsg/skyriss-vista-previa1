/* =====================================
   SKYRISS - GRÁFICA ILUSTRATIVA
   Velas japonesas sin cotizaciones reales
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    const grafica = document.querySelector(".candlestick-chart");

    if (!grafica) {
        console.warn("No se encontró .candlestick-chart en index.html");
        return;
    }

    const contenedor = grafica.closest(".chart-container");

    if (!contenedor) {
        console.warn("No se encontró .chart-container");
        return;
    }

    // Valores visuales ficticios, únicamente para dibujar las velas.
    const velas = [
        [42, 55, 35, 62],
        [55, 48, 42, 60],
        [48, 58, 40, 65],
        [58, 64, 51, 72],
        [64, 57, 52, 69],
        [57, 68, 49, 75],
        [68, 73, 62, 81],
        [73, 66, 60, 78],
        [66, 61, 55, 71],
        [61, 70, 57, 77],
        [70, 76, 65, 83],
        [76, 71, 66, 81],
        [71, 79, 68, 86],
        [79, 74, 69, 84],
        [74, 65, 59, 79],
        [65, 70, 61, 76],
        [70, 82, 66, 88],
        [82, 77, 71, 86],
        [77, 85, 72, 92],
        [85, 79, 74, 89],
        [79, 72, 67, 83],
        [72, 81, 68, 87],
        [81, 88, 76, 94],
        [88, 82, 77, 92],
        [82, 90, 78, 97],
        [90, 84, 79, 94],
        [84, 91, 80, 98],
        [91, 86, 81, 96]
    ];

    // Crear encabezado si todavía no existe.
    if (!contenedor.querySelector(".chart-heading")) {

        const encabezado = document.createElement("div");

        encabezado.className = "chart-heading";

        encabezado.innerHTML = `
            <h3>Mercado financiero</h3>
            <span class="chart-label">Gráfica ilustrativa</span>
        `;

        contenedor.insertBefore(encabezado, grafica);

    }

    // Dibujar las velas.
    grafica.innerHTML = "";

    grafica.setAttribute(
        "role",
        "img"
    );

    grafica.setAttribute(
        "aria-label",
        "Gráfica ilustrativa de velas japonesas verdes y rojas."
    );

    velas.forEach((valores, indice) => {

        const [apertura, cierre, minimo, maximo] = valores;

        const vela = document.createElement("div");

        const alcista = cierre >= apertura;

        vela.className = alcista
            ? "candle green"
            : "candle red";

        const parteSuperior = 100 - maximo;
        const alturaMecha = maximo - minimo;

        const parteSuperiorCuerpo =
            100 - Math.max(apertura, cierre);

        const alturaCuerpo =
            Math.abs(cierre - apertura);

        const mecha = document.createElement("span");

        mecha.className = "candle-wick";

        mecha.style.top = parteSuperior + "%";
        mecha.style.height = alturaMecha + "%";

        const cuerpo = document.createElement("span");

        cuerpo.className = "candle-body";

        cuerpo.style.top = parteSuperiorCuerpo + "%";
        cuerpo.style.height = Math.max(alturaCuerpo, 2) + "%";
        cuerpo.style.animationDelay = (indice * 0.025) + "s";

        vela.appendChild(mecha);
        vela.appendChild(cuerpo);

        grafica.appendChild(vela);

    });

    // Añadir aclaración si todavía no existe.
    if (!contenedor.querySelector(".chart-disclaimer")) {

        const aclaracion = document.createElement("p");

        aclaracion.className = "chart-disclaimer";

        aclaracion.textContent =
            "Representación visual ilustrativa. No muestra cotizaciones ni datos de mercado en tiempo real.";

        contenedor.appendChild(aclaracion);

    }

});