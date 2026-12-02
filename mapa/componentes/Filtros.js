/* =======================================================
   FILTROS · Buscador + categoría + provincia
   HTML: collection-centers.html "FILTROS"
   Cada cambio llama alFiltrar(lugaresVisibles).
======================================================= */
(function (RM) {
    RM.crearFiltros = function (el, app, alFiltrar) {
        const buscador = el.querySelector("#mapa-buscar");
        const chips = Array.from(el.querySelectorAll("[data-categoria]"));
        const selectProvincia = el.querySelector("#mapa-provincia");
        let categoria = "todas";

        // Opciones de provincia: solo las que existen en los datos, en orden alfabético
        Array.from(new Set(app.lugares.map((l) => l.provincia))).sort().forEach(function (p) {
            const opcion = document.createElement("option");
            opcion.value = p;
            opcion.textContent = p;
            selectProvincia.appendChild(opcion);
        });

        chips.forEach(function (chip) {
            chip.addEventListener("click", function () {
                categoria = chip.dataset.categoria;
                chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
                aplicar();
            });
        });

        buscador.addEventListener("input", aplicar);
        selectProvincia.addEventListener("change", aplicar);

        // Enter en el buscador abre el primer resultado
        buscador.addEventListener("keydown", function (evento) {
            if (evento.key === "Enter" && app.visibles.length) {
                evento.preventDefault();
                app.seleccionar(app.visibles[0]);
            }
        });

        function aplicar() {
            const texto = RM.normalizar(buscador.value.trim());
            const provincia = selectProvincia.value;
            const visibles = app.lugares.filter(function (l) {
                if (categoria !== "todas" && l.categoria !== categoria) return false;
                if (provincia && l.provincia !== provincia) return false;
                if (!texto) return true;
                return RM.normalizar(l.nombre + " " + l.direccion).includes(texto);
            });
            alFiltrar(visibles);
        }

        aplicar();
        return { aplicar: aplicar };
    };
})(window.ReevaMapa = window.ReevaMapa || {});
