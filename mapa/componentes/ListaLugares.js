/* =======================================================
   LISTA DE LUGARES
   Al lado del mapa en computadora, en la hoja deslizable en el celular.
   Funciona aunque el mapa no cargue (cada fila abre la tarjeta con
   los botones "Cómo llegar").
   HTML: <ul id="mapa-lista">
======================================================= */
(function (RM) {
    RM.crearLista = function (ul, app) {
        let activoId = null;

        function pintar(visibles) {
            ul.textContent = "";

            if (!visibles.length) {
                const vacio = document.createElement("li");
                vacio.className = "mapa-lista-vacia";
                vacio.textContent = "No collection points match. Clear the search or choose All.";
                ul.appendChild(vacio);
                return;
            }

            // Con la ubicación de la persona, los más cercanos primero
            const ordenados = app.usuario
                ? visibles.slice().sort((a, b) => distancia(a) - distancia(b))
                : visibles;

            ordenados.forEach(function (lugar) {
                const li = document.createElement("li");
                const boton = document.createElement("button");
                boton.type = "button";
                boton.className = "mapa-fila";
                boton.dataset.id = lugar.id;
                boton.dataset.categoria = lugar.categoria;
                if (lugar.id === activoId) boton.setAttribute("aria-current", "true");

                // Botón de costura de su color (decorativo: el nombre va al lado)
                const boton4 = document.createElement("span");
                boton4.className = "mapa-fila-boton";
                boton4.setAttribute("aria-hidden", "true");
                boton4.innerHTML = "<i></i><i></i><i></i><i></i>";

                const texto = document.createElement("span");
                texto.className = "mapa-fila-texto";

                const nombre = document.createElement("strong");
                nombre.textContent = lugar.nombre;

                const meta = document.createElement("span");
                meta.className = "mapa-fila-meta";
                meta.textContent = RM.nombreCategoria(lugar.categoria) + " · " + lugar.provincia;

                const extra = document.createElement("span");
                extra.className = "mapa-fila-extra";
                if (!RM.tieneCoordenadas(lugar)) extra.textContent = "Location to be confirmed";
                else if (app.usuario) extra.textContent = RM.formatoDistancia(distancia(lugar)) + " away";
                else extra.textContent = lugar.direccion;

                texto.append(nombre, meta, extra);
                boton.append(boton4, texto);
                boton.addEventListener("click", () => app.seleccionar(lugar));

                li.appendChild(boton);
                ul.appendChild(li);
            });
        }

        function distancia(lugar) {
            return RM.tieneCoordenadas(lugar) ? RM.distanciaKm(app.usuario, lugar) : Infinity;
        }

        function filaActiva() {
            return activoId ? ul.querySelector('[data-id="' + activoId + '"]') : null;
        }

        return {
            pintar: pintar,

            marcarActivo(id) {
                activoId = id;
                ul.querySelectorAll(".mapa-fila").forEach(function (fila) {
                    if (fila.dataset.id === id) fila.setAttribute("aria-current", "true");
                    else fila.removeAttribute("aria-current");
                });
                // Mover SOLO la lista (scrollIntoView también movería la página)
                const fila = filaActiva();
                if (fila) {
                    const caja = ul.getBoundingClientRect();
                    const r = fila.getBoundingClientRect();
                    if (r.top < caja.top) ul.scrollTop -= caja.top - r.top;
                    else if (r.bottom > caja.bottom) ul.scrollTop += r.bottom - caja.bottom;
                }
            },

            enfocarActivo() {
                const fila = filaActiva();
                if (fila) fila.focus();
            }
        };
    };
})(window.ReevaMapa = window.ReevaMapa || {});
