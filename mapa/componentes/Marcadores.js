/* =======================================================
   MARCADORES · Pines con forma de botón de costura + grupos con número
   - Cada punto es un <button> (se puede usar con teclado).
   - El color sale de la categoría (--c-inadeh, --c-universidad, --c-municipio en mapa.css).
   - Los pines cercanos se agrupan en un círculo con el número (cluster de MapLibre).
   - Al terminar la intro, los botones caen con rebote uno tras otro (Motion).
   - El pin activo se "cose": aparece una X de hilo y un anillo punteado que late.
======================================================= */
(function (RM) {
    const FUENTE = "reeva-lugares";
    const SEPARACION_PX = 30; // separa puntos que comparten la misma coordenada

    RM.crearMarcadores = function (mapa, app) {
        const desplazamientos = calcularDesplazamientos(app.lugares.filter(RM.tieneCoordenadas));
        const marcadores = new Map(); // id -> { marker, el }
        let datos = coleccion([]);
        let revelado = false;
        let primeraCaida = true;
        let activoId = null;

        crearFuente();

        /* ---------- Grupos (clusters): al tocarlos se acerca el mapa ---------- */
        mapa.on("click", "reeva-grupos", async function (evento) {
            const grupo = evento.features[0];
            const zoom = await mapa.getSource(FUENTE).getClusterExpansionZoom(grupo.properties.cluster_id);
            mapa.easeTo({ center: grupo.geometry.coordinates, zoom: zoom + 0.4, duration: app.reducir ? 0 : 700 });
        });
        mapa.on("mouseenter", "reeva-grupos", () => { mapa.getCanvas().style.cursor = "pointer"; });
        mapa.on("mouseleave", "reeva-grupos", () => { mapa.getCanvas().style.cursor = ""; });

        /* Mostrar solo los pines que no están dentro de un grupo */
        mapa.on("render", sincronizar);
        mapa.on("idle", sincronizar); // red de seguridad: cuando todo terminó de cargar

        function crearFuente() {
            if (mapa.getSource(FUENTE)) return;
            mapa.addSource(FUENTE, {
                type: "geojson", data: datos,
                cluster: true, clusterRadius: 44, clusterMaxZoom: 13
            });
            // Grupo = un botón grande rojo con costura crema
            mapa.addLayer({
                id: "reeva-grupos", type: "circle", source: FUENTE,
                filter: ["has", "point_count"],
                paint: {
                    "circle-color": "#cb1b03",
                    "circle-radius": ["step", ["get", "point_count"], 19, 4, 23, 8, 27],
                    "circle-stroke-width": 3,
                    "circle-stroke-color": "#f7e6cb"
                }
            });
            mapa.addLayer({
                id: "reeva-grupos-numero", type: "symbol", source: FUENTE,
                filter: ["has", "point_count"],
                layout: {
                    "text-field": ["get", "point_count_abbreviated"],
                    "text-font": ["Noto Sans Bold"],
                    "text-size": 15,
                    "text-allow-overlap": true
                },
                paint: { "text-color": "#f7e6cb" }
            });
        }

        function sincronizar() {
            if (!revelado || !mapa.getSource(FUENTE) || !mapa.isSourceLoaded(FUENTE)) return;

            const ids = new Set();
            mapa.querySourceFeatures(FUENTE).forEach(function (f) {
                if (!f.properties.cluster) ids.add(f.properties.id);
            });

            let orden = 0;
            ids.forEach(function (id) {
                if (marcadores.has(id)) return;
                const lugar = app.lugares.find((l) => l.id === id);
                if (!lugar) return;
                const nuevo = crearMarcador(lugar);
                marcadores.set(id, nuevo);
                animarEntrada(nuevo.el, orden++);
            });

            marcadores.forEach(function (m, id) {
                if (!ids.has(id)) {
                    m.marker.remove();
                    marcadores.delete(id);
                }
            });

            if (orden > 0) primeraCaida = false;
        }

        function crearMarcador(lugar) {
            const el = document.createElement("button");
            el.type = "button";
            el.className = "pin" + (lugar.id === activoId ? " activo" : "");
            el.dataset.categoria = lugar.categoria;
            el.setAttribute("aria-label", lugar.nombre + ", " + RM.nombreCategoria(lugar.categoria) + ", " + lugar.provincia);
            el.innerHTML = '<span class="pin-cuerpo"><i></i><i></i><i></i><i></i></span>';
            el.addEventListener("click", function (evento) {
                evento.stopPropagation();
                app.seleccionar(lugar);
            });

            const marker = new window.maplibregl.Marker({
                element: el,
                anchor: "bottom",
                offset: desplazamientos[lugar.id] || [0, 0]
            }).setLngLat([lugar.lng, lugar.lat]).addTo(mapa);

            return { marker: marker, el: el };
        }

        /* Primera vez: caen con rebote uno tras otro, girando como un botón. Después: aparecen suave. */
        function animarEntrada(el, orden) {
            const cuerpo = el.querySelector(".pin-cuerpo");
            const motion = app.motion;
            if (!motion || app.reducir) return;

            if (primeraCaida) {
                motion.animate(cuerpo,
                    { transform: ["translateY(-60px) rotate(-120deg)", "translateY(0px) rotate(0deg)"], opacity: [0, 1] },
                    { type: "spring", bounce: 0.4, duration: 0.75, delay: 0.05 * orden });
            } else {
                motion.animate(cuerpo, { opacity: [0, 1] }, { duration: 0.18, ease: [0.23, 1, 0.32, 1] });
            }
        }

        return {
            /* Nuevos lugares visibles (por filtros o búsqueda) */
            actualizar(visibles) {
                datos = coleccion(visibles.filter(RM.tieneCoordenadas));
                const fuente = mapa.getSource(FUENTE);
                if (fuente) fuente.setData(datos);
                const ids = new Set(visibles.map((l) => l.id));
                marcadores.forEach(function (m, id) {
                    if (!ids.has(id)) { m.marker.remove(); marcadores.delete(id); }
                });
                mapa.triggerRepaint();
            },

            /* Después de cambiar de tema el estilo se recarga: volver a crear la fuente */
            reconectarFuente() {
                crearFuente();
                const fuente = mapa.getSource(FUENTE);
                if (fuente) fuente.setData(datos);
            },

            /* Se llama al terminar la intro */
            revelar() {
                revelado = true;
                mapa.triggerRepaint();
            },

            marcarActivo(id) {
                activoId = id;
                marcadores.forEach((m, mid) => m.el.classList.toggle("activo", mid === id));
            }
        };
    };

    function coleccion(lugares) {
        return {
            type: "FeatureCollection",
            features: lugares.map(function (l) {
                return { type: "Feature", properties: { id: l.id }, geometry: { type: "Point", coordinates: [l.lng, l.lat] } };
            })
        };
    }

    /* Lugares con la misma coordenada se separan unos px */
    function calcularDesplazamientos(lugares) {
        const grupos = {};
        lugares.forEach(function (l) {
            const clave = l.lat + "," + l.lng;
            (grupos[clave] = grupos[clave] || []).push(l.id);
        });
        const resultado = {};
        Object.keys(grupos).forEach(function (clave) {
            const ids = grupos[clave];
            ids.forEach(function (id, i) {
                resultado[id] = [(i - (ids.length - 1) / 2) * SEPARACION_PX, 0];
            });
        });
        return resultado;
    }
})(window.ReevaMapa = window.ReevaMapa || {});
