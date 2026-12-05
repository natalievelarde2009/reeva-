/* =======================================================
   UTILIDADES · Distancias
   Distancia en línea recta entre dos puntos (fórmula de Haversine).
   Es "a vuelo de pájaro", no la distancia por carretera.
======================================================= */
(function (RM) {
    const RADIO_TIERRA_KM = 6371;
    const aRadianes = (g) => g * Math.PI / 180;

    /** Distancia en km entre {lat, lng} y {lat, lng}. */
    RM.distanciaKm = function (a, b) {
        const dLat = aRadianes(b.lat - a.lat);
        const dLng = aRadianes(b.lng - a.lng);
        const h = Math.sin(dLat / 2) ** 2 +
            Math.cos(aRadianes(a.lat)) * Math.cos(aRadianes(b.lat)) * Math.sin(dLng / 2) ** 2;
        return 2 * RADIO_TIERRA_KM * Math.asin(Math.sqrt(h));
    };

    RM.tieneCoordenadas = function (lugar) {
        return typeof lugar.lat === "number" && typeof lugar.lng === "number";
    };

    /** El lugar con coordenadas más cercano a un punto, con su distancia. */
    RM.masCercano = function (punto, lugares) {
        let mejor = null;
        lugares.forEach(function (lugar) {
            if (!RM.tieneCoordenadas(lugar)) return;
            const km = RM.distanciaKm(punto, lugar);
            if (!mejor || km < mejor.km) mejor = { lugar: lugar, km: km };
        });
        return mejor;
    };

    // Autocomprobación (solo se ve en la consola si falla):
    // de La Chorrera a Ciudad de Panamá hay ~31 km en línea recta.
    console.assert(
        Math.abs(RM.distanciaKm({ lat: 8.88, lng: -79.783 }, { lat: 8.983, lng: -79.52 }) - 31) < 1.5,
        "distanciaKm: resultado fuera de rango"
    );
})(window.ReevaMapa = window.ReevaMapa || {});
