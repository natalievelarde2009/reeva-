/* =======================================================
   TARJETA · Detalle del punto seleccionado, como una etiqueta de ropa
   Categoría, nombre, dirección, horario, qué se acepta y botones
   "Cómo llegar" (Google Maps / Waze).
   HTML: collection-centers.html "TARJETA DEL LUGAR"
======================================================= */
(function (RM) {
    const CURVA_SALIDA = [0.23, 1, 0.32, 1]; // ease-out fuerte para entrar/salir

    RM.crearTarjeta = function (el, app, alCerrar) {
        const campo = (nombre) => el.querySelector('[data-campo="' + nombre + '"]');
        const accion = (nombre) => el.querySelector('[data-accion="' + nombre + '"]');
        let animacion = null;

        el.querySelector(".mapa-tarjeta-cerrar").addEventListener("click", function () {
            cerrar();
            alCerrar();
        });

        el.addEventListener("keydown", function (evento) {
            if (evento.key === "Escape") {
                cerrar();
                alCerrar();
            }
        });

        function mostrar(lugar, km) {
            el.dataset.categoria = lugar.categoria;
            campo("categoria").textContent = RM.nombreCategoria(lugar.categoria);
            campo("provincia").textContent = lugar.provincia;
            campo("distancia").textContent = km == null ? "" : " · " + RM.formatoDistancia(km) + " away";
            campo("nombre").textContent = lugar.nombre;
            campo("descripcion").textContent = lugar.descripcion;
            campo("direccion").textContent = lugar.direccion;
            campo("horario").textContent = lugar.horario;
            campo("acepta").textContent = lugar.acepta;

            // Aviso honesto: las coordenadas todavía no están verificadas
            const aviso = campo("aviso");
            aviso.hidden = lugar.estado !== "POR CONFIRMAR";
            aviso.textContent = RM.tieneCoordenadas(lugar)
                ? "Approximate location: confirm before visiting."
                : "Exact location to be confirmed. Directions search by name.";

            accion("google").href = RM.enlaceGoogleMaps(lugar);
            accion("waze").href = RM.enlaceWaze(lugar);

            const yaAbierta = !el.hidden;
            el.hidden = false;
            if (animacion) animacion.stop();

            // Entra como una etiqueta que cuelga: baja un poco y se endereza
            const motion = app.motion;
            if (motion && !yaAbierta) {
                animacion = motion.animate(el,
                    app.reducir
                        ? { opacity: [0, 1] }
                        : { opacity: [0, 1], transform: ["translateY(-12px) rotate(-2deg)", "translateY(0px) rotate(0deg)"] },
                    { duration: 0.32, ease: CURVA_SALIDA });
            } else if (motion) {
                // Cambio de lugar con la tarjeta abierta: solo el contenido parpadea suave
                animacion = motion.animate(el.querySelector(".mapa-tarjeta-cuerpo"), { opacity: [0.4, 1] }, { duration: 0.2 });
            }
        }

        function cerrar() {
            if (el.hidden) return;
            const motion = app.motion;
            if (animacion) animacion.stop();
            if (!motion) {
                el.hidden = true;
                return;
            }
            animacion = motion.animate(el,
                app.reducir ? { opacity: 0 } : { opacity: 0, transform: "translateY(8px)" },
                { duration: 0.16, ease: CURVA_SALIDA });
            animacion.then(function () {
                el.hidden = true;
                el.style.opacity = "";
                el.style.transform = "";
            });
        }

        return { mostrar: mostrar, cerrar: cerrar };
    };
})(window.ReevaMapa = window.ReevaMapa || {});
