/* =======================================================
   MAPA 3D DE REEVA · Componente principal
   (Basado en el mapa 3D de mapa.zip, adaptado a REEVA.)

   Se carga con scripts normales (no módulos) para que funcione también
   abriendo el HTML con doble clic. Orden en collection-centers.html:
     utilidades/*.js -> data/lugares.js -> componentes/*.js -> componentes/Mapa.js

   Qué hace, en orden:
   1. Lee data/lugares.js y pinta la lista y los filtros (funciona aunque el mapa falle).
   2. Cuando la sección del mapa entra en pantalla, carga MapLibre y Motion y crea el mapa.
   3. Lo pinta con los colores de REEVA, levanta el relieve 3D de Panamá y los edificios 3D.
   4. Intro de cámara, pines-botón, tarjeta-etiqueta, recorrido, controles y tema día/noche.

   Tecnología gratis y sin claves: MapLibre GL JS + teselas de OpenFreeMap (OpenStreetMap)
   + relieve de "Terrain Tiles" (datos abiertos en AWS).
======================================================= */
(function (RM) {
    /* ---------- Librerías (versiones fijas + integridad SRI) ---------- */
    const CDN = {
        maplibreCss: { href: "https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.css", integrity: "sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK" },
        maplibreJs: { src: "https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js", integrity: "sha384-nXMl9YiLoSG5KBPTFgvxVuIqQQcqIvo0bFrvoEaGJC6r7IibIzF1S36Zbf/sKBtL" },
        motionJs: { src: "https://cdn.jsdelivr.net/npm/motion@14.14.0/dist/motion.js", integrity: "sha384-h780inJe2b0CurpoaBazVbWeqDdoRKVyEJr6FKch+CK4v6XkrP0WzW/FINvvvUKw" }
    };

    /* ---------- Estilos base (OpenFreeMap) que luego pintamos con colores REEVA ---------- */
    const ESTILOS = {
        dia: "https://tiles.openfreemap.org/styles/positron",
        noche: "https://tiles.openfreemap.org/styles/dark"
    };

    /* Paleta REEVA para cada tema (ver CSS/global.css) */
    const PALETA = {
        dia: {
            tierra: "#f7e6cb", agua: "#a2c5d8", verde: "#ecd6ad", uso: "#f2dcb9",
            calle: "#fffaf0", edificio: "#e9cfa6", frontera: "#cb1b03",
            texto: "#2a1610", halo: "#f7e6cb",
            sombra: "#a87a4f", luz: "#fffaf0", acento: "#cb1b03",
            cielo: "#a2c5d8", horizonte: "#f7e6cb"
        },
        noche: {
            tierra: "#163c4c", agua: "#0d2530", verde: "#1b4557", uso: "#1a4254",
            calle: "#2f6177", edificio: "#24526a", frontera: "#ff7a5c",
            texto: "#f7e6cb", halo: "#163c4c",
            sombra: "#05131a", luz: "#3a7590", acento: "#25799b",
            cielo: "#0d2530", horizonte: "#1a5a74"
        }
    };

    /* Relieve: Terrain Tiles (Mapzen/AWS Open Data), formato "terrarium" */
    const RELIEVE = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";
    const EXAGERACION = 1.8;   // Panamá tiene montañas de hasta 3.474 m (Volcán Barú)
    const PITCH_3D = 58;

    const RAIZ = document.getElementById("mapa-seccion");
    if (!RAIZ) return;
    const REDUCIR = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const CLAVE_TEMA = "reeva-mapa-tema";

    /* Curva para la cámara: se mueve en pantalla, así que ease-in-out */
    const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    /* =======================================================
       ESTADO COMPARTIDO entre componentes
    ======================================================= */
    const app = {
        lugares: [],
        visibles: [],
        activo: null,
        usuario: null,          // {lat, lng} si la persona compartió su ubicación
        mapa: null,
        motion: null,
        tema: leerTema(),
        modo3d: true,
        reducir: REDUCIR,
        introTerminada: false,

        /* Mensaje corto para lectores de pantalla y para la vista */
        avisar(texto) {
            const aviso = RAIZ.querySelector(".mapa-aviso");
            aviso.textContent = texto;
            aviso.hidden = !texto;
        },

        /* Seleccionar un punto desde la lista, un pin o el recorrido */
        seleccionar(lugar, opciones) {
            const origen = (opciones && opciones.origen) || "usuario";
            if (origen === "usuario" && recorrido) recorrido.detener();

            app.activo = lugar;
            lista.marcarActivo(lugar.id);
            tarjeta.mostrar(lugar, app.usuario ? RM.distanciaKm(app.usuario, lugar) : null);
            if (marcadores) marcadores.marcarActivo(lugar.id);
            actualizarHalo();

            if (app.mapa && RM.tieneCoordenadas(lugar)) {
                const camara = {
                    center: [lugar.lng, lugar.lat],
                    zoom: 15.8,
                    pitch: app.modo3d ? 62 : 0,
                    bearing: app.mapa.getBearing() + (app.modo3d ? 22 : 0),
                    padding: relleno()
                };
                if (REDUCIR) app.mapa.jumpTo(camara);
                else app.mapa.flyTo(Object.assign(camara, { duration: 2000, curve: 1.4, easing: easeInOutCubic }));
            }
            cerrarHoja();
        },

        deseleccionar() {
            app.activo = null;
            lista.marcarActivo(null);
            if (marcadores) marcadores.marcarActivo(null);
            actualizarHalo();
        },

        /* Encuadrar todos los puntos visibles */
        verTodos(animar) {
            if (!app.mapa) return;
            const camara = camaraTodos();
            if (!camara) return;
            if (animar === false || REDUCIR) app.mapa.jumpTo(camara);
            else app.mapa.easeTo(Object.assign(camara, { duration: 1600, easing: easeInOutCubic }));
        },

        cambiarTema(tema) {
            app.tema = tema;
            RAIZ.dataset.tema = tema;
            try { localStorage.setItem(CLAVE_TEMA, tema); } catch (e) { /* modo privado: no pasa nada */ }
            if (app.mapa) app.mapa.setStyle(ESTILOS[tema], { diff: false });
        },

        cambiarModo3d(activo) {
            app.modo3d = activo;
            if (!app.mapa) return;
            aplicar3d();
            const destino = { pitch: activo ? PITCH_3D : 0, bearing: activo ? app.mapa.getBearing() : 0 };
            if (REDUCIR) app.mapa.jumpTo(destino);
            else app.mapa.easeTo(Object.assign(destino, { duration: 800, easing: easeInOutCubic }));
        }
    };

    let lista, tarjeta, filtros, marcadores = null, recorrido = null;

    /* =======================================================
       1. DATOS + LISTA + FILTROS (no dependen del mapa)
    ======================================================= */
    function iniciar() {
        RAIZ.dataset.tema = app.tema;

        if (!RM.DATOS) {
            app.avisar("The collection points could not be loaded.");
            return;
        }
        app.lugares = RM.DATOS.lugares;
        app.centro = RM.DATOS.centro;
        pintarResumen();

        tarjeta = RM.crearTarjeta(RAIZ.querySelector(".mapa-tarjeta"), app, function alCerrar() {
            app.deseleccionar();
            lista.enfocarActivo();
        });
        lista = RM.crearLista(RAIZ.querySelector("#mapa-lista"), app);
        filtros = RM.crearFiltros(RAIZ.querySelector(".mapa-filtros"), app, function alFiltrar(visibles) {
            app.visibles = visibles;
            lista.pintar(visibles);
            RAIZ.querySelector("#mapa-conteo").textContent =
                visibles.length + (visibles.length === 1 ? " point" : " points");
            if (marcadores) marcadores.actualizar(visibles);
            if (app.activo && visibles.indexOf(app.activo) === -1) {
                tarjeta.cerrar();
                app.deseleccionar();
            }
            if (app.activo) lista.marcarActivo(app.activo.id);
        });
        app.refrescarLista = () => filtros.aplicar();

        iniciarHoja();

        // 2. El mapa solo se carga cuando su sección entra en pantalla
        const observador = new IntersectionObserver(function (entradas) {
            if (entradas.some((e) => e.isIntersecting)) {
                observador.disconnect();
                cargarMapa();
            }
        }, { rootMargin: "200px" });
        observador.observe(RAIZ);
    }

    /* Las cifras del encabezado salen de los datos, no se escriben a mano */
    function pintarResumen() {
        document.querySelectorAll("[data-cuenta]").forEach(function (el) {
            const cat = el.dataset.cuenta;
            el.textContent = cat === "todas" ? app.lugares.length : app.lugares.filter((l) => l.categoria === cat).length;
        });
    }

    /* =======================================================
       2. CARGAR EL MAPA
    ======================================================= */
    async function cargarMapa() {
        RAIZ.classList.add("cargando");

        if (!soportaWebGL()) return modoSinMapa("Your browser can't show the 3D map. Here is the list with directions.");

        try {
            await Promise.all([cargarCss(CDN.maplibreCss), cargarScript(CDN.maplibreJs)]);
        } catch (error) {
            return modoSinMapa("The map could not load. Here is the list with directions.");
        }

        // Motion es opcional: sin él todo funciona, solo que sin animaciones de la interfaz
        try {
            await cargarScript(CDN.motionJs);
            app.motion = window.Motion || null;
        } catch (error) {
            app.motion = null;
        }

        const mapa = new window.maplibregl.Map({
            container: "mapa-lienzo",
            style: ESTILOS[app.tema],
            center: [app.centro.lng, app.centro.lat],
            // Intro: empieza alto, plano y girado; con "reducir movimiento" empieza ya en su sitio
            zoom: REDUCIR ? 7 : 5.4,
            pitch: REDUCIR ? PITCH_3D : 0,
            bearing: REDUCIR ? -18 : -90,
            maxPitch: 75,
            attributionControl: false
        });
        app.mapa = mapa;

        // Créditos obligatorios (OpenFreeMap, OpenMapTiles, OpenStreetMap y el relieve)
        mapa.addControl(new window.maplibregl.AttributionControl({
            compact: true,
            customAttribution: 'Terrain: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a>'
        }), "bottom-right");

        let cargado = false;
        mapa.on("error", function (evento) {
            // Un error antes de cargar el estilo significa que no hay mapa: mostrar la lista
            if (!cargado) modoSinMapa("The map tiles could not load. Here is the list with directions.");
            else if (evento && evento.error) console.warn("Mapa:", evento.error.message);
        });

        // Cada vez que cambia el estilo (tema día/noche) hay que volver a pintar y poner nuestras capas
        mapa.on("style.load", function () {
            teñirEstilo();
            agregarCapas();
            if (marcadores) marcadores.reconectarFuente();
        });

        mapa.once("load", function () {
            cargado = true;
            RAIZ.classList.remove("cargando");
            RAIZ.classList.add("listo");

            marcadores = RM.crearMarcadores(mapa, app);
            marcadores.actualizar(app.visibles);

            RM.crearControles(RAIZ.querySelector(".mapa-controles"), app);
            recorrido = RM.crearRecorrido(RAIZ.querySelector(".mapa-recorrido"), app);

            intro();
        });
    }

    /* =======================================================
       INTRO DE CÁMARA: baja girando sobre Panamá hasta verlo en 3D (3,2 s, se puede saltar)
    ======================================================= */
    function intro() {
        const mapa = app.mapa;
        const final = camaraTodos();
        const saltar = RAIZ.querySelector(".mapa-saltar");

        function terminar() {
            if (app.introTerminada) return;
            app.introTerminada = true;
            saltar.hidden = true;
            mapa.getCanvas().removeEventListener("pointerdown", saltarIntro);
            marcadores.revelar();
        }

        function saltarIntro() {
            if (app.introTerminada) return;
            mapa.jumpTo(final);
            terminar();
        }

        if (REDUCIR || !final) {
            if (final) mapa.jumpTo(final);
            terminar();
            return;
        }

        saltar.hidden = false;
        saltar.onclick = saltarIntro;
        // Si la persona toca el mapa durante la intro, se le devuelve el control
        mapa.getCanvas().addEventListener("pointerdown", saltarIntro, { once: true });

        mapa.easeTo(Object.assign({}, final, { duration: 3200, easing: easeInOutCubic }));
        mapa.once("moveend", terminar);
    }

    /* Cámara que encuadra todos los puntos visibles, inclinada para ver el relieve */
    function camaraTodos() {
        const conCoords = app.visibles.filter(RM.tieneCoordenadas);
        if (!conCoords.length) return null;
        const limites = new window.maplibregl.LngLatBounds();
        conCoords.forEach((l) => limites.extend([l.lng, l.lat]));
        const camara = app.mapa.cameraForBounds(limites, { padding: relleno(), maxZoom: 15, bearing: -18 });
        if (!camara) return null;
        return {
            center: camara.center,
            zoom: Math.min(camara.zoom, 15),
            bearing: -18,
            pitch: app.modo3d ? PITCH_3D : 0,
            padding: relleno()
        };
    }

    /* Espacio que ocupan el panel y la tarjeta, para que los puntos no queden debajo */
    function relleno() {
        const ancho = RAIZ.clientWidth;
        const tarjetaEl = RAIZ.querySelector(".mapa-tarjeta");
        const tarjetaAbierta = tarjetaEl && !tarjetaEl.hidden;
        if (ancho >= 900) {
            return { top: 80, bottom: 70, left: 410, right: tarjetaAbierta ? 440 : 90 };
        }
        // Celular: la hoja (152px) y, si está abierta, la tarjeta ocupan la parte de abajo
        const abajo = tarjetaAbierta ? 152 + 24 + tarjetaEl.offsetHeight : 190;
        return { top: 70, bottom: Math.min(abajo, RAIZ.clientHeight - 140), left: 30, right: 76 };
    }

    /* =======================================================
       COLORES REEVA: repinta el estilo base con la paleta del tema
       (cada cambio va en try: si una capa no tiene esa propiedad, se salta)
    ======================================================= */
    function teñirEstilo() {
        const mapa = app.mapa;
        const c = PALETA[app.tema];
        const pintar = (id, prop, valor) => { try { mapa.setPaintProperty(id, prop, valor); } catch (e) { /* capa sin esa propiedad */ } };

        mapa.getStyle().layers.forEach(function (capa) {
            const id = capa.id;
            if (capa.type === "background") return pintar(id, "background-color", c.tierra);
            if (capa.type === "fill") {
                if (/water|ocean|lake/.test(id)) return pintar(id, "fill-color", c.agua);
                if (/park|wood|forest|grass|landcover|wetland/.test(id)) return pintar(id, "fill-color", c.verde);
                if (/landuse|residential|aeroway|building/.test(id)) return pintar(id, "fill-color", c.uso);
                return;
            }
            if (capa.type === "line") {
                if (/water|river|stream/.test(id)) return pintar(id, "line-color", c.agua);
                if (/boundary|admin/.test(id)) return pintar(id, "line-color", c.frontera);
                if (/highway|road|street|transportation|tunnel|bridge|path/.test(id) && !/casing/.test(id)) {
                    return pintar(id, "line-color", c.calle);
                }
                return;
            }
            if (capa.type === "symbol") {
                pintar(id, "text-color", c.texto);
                pintar(id, "text-halo-color", c.halo);
            }
        });
    }

    /* =======================================================
       CAPAS PROPIAS: relieve 3D, sombras del relieve, edificios 3D y el resalte del punto activo
    ======================================================= */
    function agregarCapas() {
        const mapa = app.mapa;
        const c = PALETA[app.tema];
        const estilo = mapa.getStyle();
        const primeraEtiqueta = (estilo.layers.find((capa) => capa.type === "symbol") || {}).id;
        // Las sombras van debajo del agua: así el fondo del mar no se ve rayado
        const primeraAgua = (estilo.layers.find((capa) => capa.type === "fill" && /water|ocean/.test(capa.id)) || {}).id || primeraEtiqueta;

        // Relieve 3D: las montañas de Panamá se levantan con la cámara inclinada
        if (!mapa.getSource("reeva-relieve")) {
            mapa.addSource("reeva-relieve", {
                type: "raster-dem", tiles: [RELIEVE], encoding: "terrarium", tileSize: 256, maxzoom: 14
            });
        }
        if (!mapa.getSource("reeva-sombras")) {
            mapa.addSource("reeva-sombras", {
                type: "raster-dem", tiles: [RELIEVE], encoding: "terrarium", tileSize: 256, maxzoom: 14
            });
        }
        if (!mapa.getLayer("reeva-sombras")) {
            mapa.addLayer({
                id: "reeva-sombras",
                type: "hillshade",
                source: "reeva-sombras",
                paint: {
                    "hillshade-shadow-color": c.sombra,
                    "hillshade-highlight-color": c.luz,
                    "hillshade-accent-color": c.sombra,
                    "hillshade-exaggeration": 0.45
                }
            }, primeraAgua);
        }

        // Cielo detrás del horizonte cuando la cámara se inclina
        try {
            mapa.setSky({
                "sky-color": c.cielo, "horizon-color": c.horizonte, "fog-color": c.horizonte,
                "sky-horizon-blend": 0.6, "horizon-fog-blend": 0.6, "fog-ground-blend": 0.2
            });
        } catch (e) { /* versión sin cielo: no pasa nada */ }

        // Edificios 3D (la fuente "openmaptiles" ya viene en los estilos de OpenFreeMap)
        if (estilo.sources.openmaptiles && !mapa.getLayer("reeva-edificios")) {
            mapa.addLayer({
                id: "reeva-edificios",
                type: "fill-extrusion",
                source: "openmaptiles",
                "source-layer": "building",
                minzoom: 13.5,
                filter: ["!", ["has", "hide_3d"]],
                paint: {
                    "fill-extrusion-color": c.edificio,
                    "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
                    "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
                    "fill-extrusion-opacity": 0.9
                }
            }, primeraEtiqueta);
        }

        // Resalte del punto activo: un disco rojo que se levanta del suelo
        if (!mapa.getSource("reeva-activo")) mapa.addSource("reeva-activo", { type: "geojson", data: geojsonHalo() });
        if (!mapa.getLayer("reeva-activo-halo")) {
            mapa.addLayer({
                id: "reeva-activo-halo",
                type: "fill-extrusion",
                source: "reeva-activo",
                paint: {
                    "fill-extrusion-color": c.acento,
                    "fill-extrusion-height": 6,
                    "fill-extrusion-opacity": 0.5
                }
            }, primeraEtiqueta);
        }

        aplicar3d();
    }

    /* 3D encendido: relieve + edificios. 2D: mapa plano. */
    function aplicar3d() {
        const mapa = app.mapa;
        if (!mapa) return;
        try {
            mapa.setTerrain(app.modo3d ? { source: "reeva-relieve", exaggeration: EXAGERACION } : null);
        } catch (e) { /* sin relieve: queda el mapa con edificios */ }
        if (mapa.getLayer("reeva-edificios")) {
            mapa.setLayoutProperty("reeva-edificios", "visibility", app.modo3d ? "visible" : "none");
        }
    }

    function actualizarHalo() {
        const fuente = app.mapa && app.mapa.getSource("reeva-activo");
        if (fuente) fuente.setData(geojsonHalo());
    }

    /* Círculo de ~60 m alrededor del punto activo, como polígono */
    function geojsonHalo() {
        const lugar = app.activo;
        if (!lugar || !RM.tieneCoordenadas(lugar)) return { type: "FeatureCollection", features: [] };
        const radio = 60, pasos = 48, puntos = [];
        const dLat = radio / 111320;
        const dLng = radio / (111320 * Math.cos(lugar.lat * Math.PI / 180));
        for (let i = 0; i <= pasos; i++) {
            const a = (i / pasos) * Math.PI * 2;
            puntos.push([lugar.lng + dLng * Math.cos(a), lugar.lat + dLat * Math.sin(a)]);
        }
        return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [puntos] } };
    }

    /* =======================================================
       HOJA DESLIZABLE (celular): la lista sube y baja desde abajo
    ======================================================= */
    function iniciarHoja() {
        const asa = RAIZ.querySelector(".mapa-panel-asa");
        asa.addEventListener("click", () => ponerHoja(asa.getAttribute("aria-expanded") !== "true"));
    }

    function cerrarHoja() {
        ponerHoja(false);
    }

    function ponerHoja(abierta) {
        const asa = RAIZ.querySelector(".mapa-panel-asa");
        asa.setAttribute("aria-expanded", String(abierta));
        asa.querySelector("span:last-child").textContent = abierta ? "Hide list" : "Show list";
        RAIZ.querySelector(".mapa-panel").classList.toggle("abierta", abierta);
    }

    /* =======================================================
       SI EL MAPA FALLA: queda la lista con direcciones y enlaces
    ======================================================= */
    function modoSinMapa(mensaje) {
        RAIZ.classList.remove("cargando");
        RAIZ.classList.add("sin-mapa");
        app.avisar(mensaje);
    }

    /* =======================================================
       AYUDANTES
    ======================================================= */
    function leerTema() {
        try {
            const guardado = localStorage.getItem(CLAVE_TEMA);
            if (guardado === "dia" || guardado === "noche") return guardado;
        } catch (e) { /* sin localStorage */ }
        return "dia"; // REEVA es crema por defecto
    }

    function soportaWebGL() {
        try {
            const lienzo = document.createElement("canvas");
            return !!(lienzo.getContext("webgl2") || lienzo.getContext("webgl"));
        } catch (e) {
            return false;
        }
    }

    function cargarScript(recurso) {
        return new Promise(function (resolver, rechazar) {
            const script = document.createElement("script");
            script.src = recurso.src;
            script.integrity = recurso.integrity;
            script.crossOrigin = "anonymous";
            script.onload = resolver;
            script.onerror = rechazar;
            document.head.appendChild(script);
        });
    }

    function cargarCss(recurso) {
        return new Promise(function (resolver, rechazar) {
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = recurso.href;
            link.integrity = recurso.integrity;
            link.crossOrigin = "anonymous";
            link.onload = resolver;
            link.onerror = rechazar;
            document.head.appendChild(link);
        });
    }

    iniciar();
})(window.ReevaMapa = window.ReevaMapa || {});
