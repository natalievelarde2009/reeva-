/* =======================================================
   UTILIDADES · Formato
   Nombres visibles de las categorías, distancias y búsqueda.
   Si agregas una categoría nueva en data/lugares.js, agrégala aquí
   y dale color en estilos/mapa.css (--c-<categoria>).
======================================================= */
(function (RM) {
    RM.CATEGORIAS = {
        inadeh: { singular: "INADEH", plural: "INADEH" },
        universidad: { singular: "Universidad de Panamá", plural: "Universidad de Panamá" },
        municipio: { singular: "Municipality", plural: "Municipalities" }
    };

    RM.nombreCategoria = function (id) {
        return (RM.CATEGORIAS[id] || { singular: id }).singular;
    };

    /** 0.4 -> "400 m", 2.345 -> "2.3 km" */
    RM.formatoDistancia = function (km) {
        if (km < 1) return Math.round(km * 1000 / 10) * 10 + " m";
        return km.toFixed(1) + " km";
    };

    /** Minúsculas y sin tildes, para que "Panamá" encuentre "panama". */
    RM.normalizar = function (texto) {
        return String(texto || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    };

    console.assert(RM.formatoDistancia(0.4) === "400 m", "formatoDistancia m");
    console.assert(RM.formatoDistancia(2.345) === "2.3 km", "formatoDistancia km");
    console.assert(RM.normalizar("Panamá Oeste") === "panama oeste", "normalizar");
})(window.ReevaMapa = window.ReevaMapa || {});
