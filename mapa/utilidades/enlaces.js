/* =======================================================
   UTILIDADES · Enlaces "Cómo llegar"
   Enlaces normales a Google Maps o Waze. No usan API ni clave.
======================================================= */
(function (RM) {
    /** Ruta en Google Maps (o búsqueda por nombre si no hay coordenadas). */
    RM.enlaceGoogleMaps = function (lugar) {
        if (RM.tieneCoordenadas(lugar)) {
            return "https://www.google.com/maps/dir/?api=1&destination=" + lugar.lat + "," + lugar.lng;
        }
        return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(lugar.nombre + ", " + lugar.direccion);
    };

    /** Navegación en Waze (o búsqueda por nombre si no hay coordenadas). */
    RM.enlaceWaze = function (lugar) {
        if (RM.tieneCoordenadas(lugar)) {
            return "https://waze.com/ul?ll=" + lugar.lat + "," + lugar.lng + "&navigate=yes";
        }
        return "https://waze.com/ul?q=" + encodeURIComponent(lugar.nombre + " " + lugar.direccion) + "&navigate=yes";
    };

    console.assert(
        RM.enlaceWaze({ lat: 8.88, lng: -79.78 }) === "https://waze.com/ul?ll=8.88,-79.78&navigate=yes",
        "enlaceWaze"
    );
})(window.ReevaMapa = window.ReevaMapa || {});
