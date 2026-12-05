/* =======================================================
   DATOS · Puntos de colección REEVA
   Es un .js (no .json) para que el mapa funcione también abriendo
   el HTML con doble clic (file://), donde fetch() no funciona.

   IMPORTANTE: las coordenadas son APROXIMADAS (centro de cada ciudad)
   y por eso cada punto tiene estado "POR CONFIRMAR".
   Para corregir uno: clic derecho sobre el lugar real en Google Maps,
   copiar lat/lng, pegar aquí y cambiar estado a "CONFIRMADO".
   Un lugar con lat/lng null aparece en la lista pero sin pin.
======================================================= */
(function (RM) {
    const HORARIO = "Mon-Fri 9:00 AM - 6:00 PM · Sat 9:00 AM - 1:00 PM";
    const ACEPTA = "Clothes in good condition, occasional-use clothing and textile accessories.";
    const TEXTO = {
        inadeh: "Drop your clothes at the INADEH training center. Our designers learn and sew here.",
        universidad: "Collection box on campus, open to students, staff and neighbors.",
        municipio: "Collection point at the municipal office, easy to reach by public transport."
    };

    // [id, categoría, nombre, provincia, dirección, lat, lng]
    const FILAS = [
        ["inadeh-panama", "inadeh", "INADEH Panamá (main office)", "Panamá", "Panama City", 9.0040, -79.5260],
        ["inadeh-san-miguelito", "inadeh", "INADEH San Miguelito", "Panamá", "San Miguelito", 9.0370, -79.5030],
        ["inadeh-chepo", "inadeh", "INADEH Chepo", "Panamá", "Chepo", 9.1700, -79.1000],
        ["inadeh-chorrera", "inadeh", "INADEH La Chorrera", "Panamá Oeste", "La Chorrera", 8.8830, -79.7800],
        ["inadeh-colon", "inadeh", "INADEH Colón", "Colón", "Colón", 9.3560, -79.8980],
        ["inadeh-penonome", "inadeh", "INADEH Penonomé", "Coclé", "Penonomé", 8.5220, -80.3540],
        ["inadeh-santiago", "inadeh", "INADEH Santiago", "Veraguas", "Santiago", 8.1030, -80.9800],
        ["inadeh-chitre", "inadeh", "INADEH Chitré", "Herrera", "Chitré", 7.9640, -80.4270],
        ["inadeh-las-tablas", "inadeh", "INADEH Las Tablas", "Los Santos", "Las Tablas", 7.7680, -80.2710],
        ["inadeh-david", "inadeh", "INADEH David", "Chiriquí", "David", 8.4300, -82.4280],
        ["inadeh-changuinola", "inadeh", "INADEH Changuinola", "Bocas del Toro", "Changuinola", 9.4330, -82.5140],
        ["inadeh-darien", "inadeh", "INADEH Darién", "Darién", "Metetí", 8.5000, -77.9800],

        ["up-campus", "universidad", "Universidad de Panamá · Main campus", "Panamá", "Ciudad Universitaria, Panama City", 8.9850, -79.5330],
        ["up-san-miguelito", "universidad", "UP · Centro Regional San Miguelito", "Panamá", "San Miguelito", 9.0320, -79.4980],
        ["up-panama-oeste", "universidad", "UP · Centro Regional Panamá Oeste", "Panamá Oeste", "La Chorrera", 8.8780, -79.7860],
        ["up-colon", "universidad", "UP · Centro Regional Colón", "Colón", "Colón", 9.3600, -79.9050],
        ["up-cocle", "universidad", "UP · Centro Regional Coclé", "Coclé", "Penonomé", 8.5160, -80.3600],
        ["up-veraguas", "universidad", "UP · Centro Regional Veraguas", "Veraguas", "Santiago", 8.0970, -80.9860],
        ["up-azuero", "universidad", "UP · Centro Regional Azuero", "Herrera", "Chitré", 7.9580, -80.4330],
        ["up-los-santos", "universidad", "UP · Centro Regional Los Santos", "Los Santos", "Las Tablas", 7.7620, -80.2770],
        ["up-chiriqui", "universidad", "UP · Centro Regional Chiriquí", "Chiriquí", "David", 8.4240, -82.4340],
        ["up-bocas", "universidad", "UP · Centro Regional Bocas del Toro", "Bocas del Toro", "Changuinola", 9.4270, -82.5200],
        ["up-darien", "universidad", "UP · Centro Regional Darién", "Darién", "Darién", 8.4940, -77.9860],

        ["muni-panama", "municipio", "Municipio de Panamá", "Panamá", "Casco Antiguo, Panama City", 8.9530, -79.5350],
        ["muni-san-miguelito", "municipio", "Municipio de San Miguelito", "Panamá", "San Miguelito", 9.0420, -79.5080],
        ["muni-arraijan", "municipio", "Municipio de Arraiján", "Panamá Oeste", "Arraiján", 8.9510, -79.6600],
        ["muni-chorrera", "municipio", "Municipio de La Chorrera", "Panamá Oeste", "La Chorrera", 8.8800, -79.7740],
        ["muni-colon", "municipio", "Municipio de Colón", "Colón", "Colón", 9.3520, -79.8930],
        ["muni-penonome", "municipio", "Municipio de Penonomé", "Coclé", "Penonomé", 8.5190, -80.3500],
        ["muni-aguadulce", "municipio", "Municipio de Aguadulce", "Coclé", "Aguadulce", 8.2430, -80.5450],
        ["muni-santiago", "municipio", "Municipio de Santiago", "Veraguas", "Santiago", 8.1000, -80.9750],
        ["muni-chitre", "municipio", "Municipio de Chitré", "Herrera", "Chitré", 7.9610, -80.4220],
        ["muni-las-tablas", "municipio", "Municipio de Las Tablas", "Los Santos", "Las Tablas", 7.7650, -80.2650],
        ["muni-david", "municipio", "Municipio de David", "Chiriquí", "David", 8.4270, -82.4250],
        ["muni-changuinola", "municipio", "Municipio de Changuinola", "Bocas del Toro", "Changuinola", 9.4300, -82.5100],
        ["muni-bocas", "municipio", "Municipio de Bocas del Toro", "Bocas del Toro", "Isla Colón", 9.3400, -82.2410]
    ];

    RM.DATOS = {
        centro: { lat: 8.55, lng: -80.1, nombre: "Panamá" },
        lugares: FILAS.map(function (f) {
            return {
                id: f[0], categoria: f[1], nombre: f[2], provincia: f[3],
                direccion: f[4] + ", " + f[3], lat: f[5], lng: f[6],
                horario: HORARIO, acepta: ACEPTA, descripcion: TEXTO[f[1]],
                estado: "POR CONFIRMAR"
            };
        })
    };
})(window.ReevaMapa = window.ReevaMapa || {});
