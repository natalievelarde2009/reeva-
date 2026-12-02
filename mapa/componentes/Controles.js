/* =======================================================
   CONTROLES PROPIOS · zoom, girar, 2D/3D, ver todos, tema y "Cerca de mí"
   HTML: collection-centers.html "CONTROLES" (cada botón tiene data-control)
======================================================= */
(function (RM) {
    RM.crearControles = function (el, app) {
        const mapa = app.mapa;
        const boton = (nombre) => el.querySelector('[data-control="' + nombre + '"]');
        const duracion = (ms) => (app.reducir ? 0 : ms);
        let marcadorUsuario = null;

        boton("acercar").addEventListener("click", () => mapa.zoomIn({ duration: duracion(300) }));
        boton("alejar").addEventListener("click", () => mapa.zoomOut({ duration: duracion(300) }));
        boton("girar").addEventListener("click", () => mapa.easeTo({ bearing: mapa.getBearing() - 45, duration: duracion(600) }));

        const boton3d = boton("modo3d");
        boton3d.setAttribute("aria-pressed", String(app.modo3d));
        boton3d.addEventListener("click", function () {
            app.cambiarModo3d(!app.modo3d);
            boton3d.setAttribute("aria-pressed", String(app.modo3d));
            boton3d.querySelector(".control-texto").textContent = app.modo3d ? "3D" : "2D";
        });

        boton("todos").addEventListener("click", () => app.verTodos());

        const botonTema = boton("tema");
        botonTema.setAttribute("aria-pressed", String(app.tema === "noche"));
        botonTema.addEventListener("click", function () {
            app.cambiarTema(app.tema === "dia" ? "noche" : "dia");
            botonTema.setAttribute("aria-pressed", String(app.tema === "noche"));
        });

        /* ---------- Cerca de mí (pide permiso de ubicación) ---------- */
        const botonCerca = boton("cerca");
        botonCerca.addEventListener("click", function () {
            if (!navigator.geolocation) {
                app.avisar("Your browser can't share your location. Search by name instead.");
                return;
            }
            botonCerca.setAttribute("aria-busy", "true");
            app.avisar("Waiting for location permission...");

            navigator.geolocation.getCurrentPosition(function (posicion) {
                botonCerca.removeAttribute("aria-busy");
                app.usuario = { lat: posicion.coords.latitude, lng: posicion.coords.longitude };

                if (!marcadorUsuario) {
                    const punto = document.createElement("span");
                    punto.className = "mapa-usuario";
                    punto.setAttribute("role", "img");
                    punto.setAttribute("aria-label", "Your location");
                    marcadorUsuario = new window.maplibregl.Marker({ element: punto });
                }
                marcadorUsuario.setLngLat([app.usuario.lng, app.usuario.lat]).addTo(mapa);

                app.refrescarLista(); // ahora la lista muestra distancias y ordena por cercanía

                const cercano = RM.masCercano(app.usuario, app.visibles);
                if (!cercano) {
                    app.avisar("No collection points match your filters.");
                    return;
                }
                app.seleccionar(cercano.lugar);
                app.avisar("Nearest: " + cercano.lugar.nombre + ", " + RM.formatoDistancia(cercano.km) + " away (straight line).");
            }, function () {
                botonCerca.removeAttribute("aria-busy");
                app.avisar("Location not available or permission denied. You can still search by name.");
            }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
        });

        return {};
    };
})(window.ReevaMapa = window.ReevaMapa || {});
