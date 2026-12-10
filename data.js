/* ==========================================================================
   DATOS DE LA PÁGINA — este es el ÚNICO archivo que necesitas editar.
   --------------------------------------------------------------------------
   Reglas básicas para no dañar nada:
   • Los textos van entre comillas: "así".
   • Cada elemento de una lista termina en coma: { ... },
   • No borres las llaves { } ni los corchetes [ ].
   • Lo que va después de // es un comentario: la página lo ignora.
   • Guarda el archivo y recarga la página para ver los cambios.

   PRIVACIDAD: nunca escribas aquí nombres, fotos, direcciones ni datos que
   identifiquen a los niños o a las familias. Usa solo códigos (R-01, P-01).
   ========================================================================== */


/* --------------------------------------------------------------------------
   1. CONFIGURACIÓN GENERAL
   -------------------------------------------------------------------------- */
const CONFIG = {
  // Nombre del evento. Mientras diga "POR DEFINIR", la página muestra
  // "La Navidad Se Ve en Bucaramanga".
  nombreEvento: "La Navidad Se Ve en Bucaramanga",

  organizacion: "Se Ve en Bucaramanga",
  frase: "5 familias, 5 cenas",

  // Texto que se muestra en el encabezado
  fechasCenas: "Cena 1 · viernes 11 de diciembre, 7:00 p. m.",

  // Último día para recibir donaciones, en formato AAAA-MM-DD.
  // Al terminar ese día, los botones "Quiero ayudar" se desactivan solos.
  fechaLimiteDonaciones: "2026-12-10",

  lugar: "Parque San Pío, Bucaramanga",

  // Número de WhatsApp que recibe los mensajes: código de país + número,
  // SOLO dígitos, sin +, espacios ni guiones. Ejemplo: "573001234567"
  numeroWhatsApp: "573128038959",

  // Redes y correo para el pie de página (déjalos en "" si no aplican)
  instagram: "",   // ejemplo: "seveenbucaramanga" (sin @)
  correo: ""       // ejemplo: "hola@ejemplo.com"
};


/* --------------------------------------------------------------------------
   2. LAS CENAS (una por familia)
   --------------------------------------------------------------------------
   • fecha: formato AAAA-MM-DD, por ejemplo "2026-12-11".
   • hora:  como quieras que se lea, por ejemplo "6:00 p. m."
   • parque: nombre del parque, por ejemplo "Parque San Pío".
   • abierta: true  → la cena recibe donaciones (sale en tarjetas y progreso).
              false → aparece en "Próximas cenas" y aún no se puede elegir.
              "privada" → solo se ve con ?vista=privada al final de la dirección
                          (para revisarla antes de mostrarla al público).
     Para abrir la siguiente cena, cambia su false por true.
   Puede haber hasta 2 cenas el mismo día (usan el mismo juego de mesa).
   Las cenas del mismo día se agrupan solas en la sección "Las cenas".
   -------------------------------------------------------------------------- */
const CENAS = [
  { numero: 1, fecha: "2026-12-11", hora: "7:00 p. m.", parque: "Parque San Pío", abierta: true },
  { numero: 2, fecha: "POR DEFINIR", hora: "POR DEFINIR", parque: "POR DEFINIR", abierta: "privada" },
  { numero: 3, fecha: "POR DEFINIR", hora: "POR DEFINIR", parque: "POR DEFINIR", abierta: "privada" },
  { numero: 4, fecha: "POR DEFINIR", hora: "POR DEFINIR", parque: "POR DEFINIR", abierta: false },
  { numero: 5, fecha: "POR DEFINIR", hora: "POR DEFINIR", parque: "POR DEFINIR", abierta: false }
];


/* --------------------------------------------------------------------------
   3. CATEGORÍAS (el orden aquí es el orden de las pestañas)
   -------------------------------------------------------------------------- */
const CATEGORIAS = [
  { id: "logistica", nombre: "Logística",          icono: "🪑" },
  { id: "comida",    nombre: "Comida",             icono: "🍽️" },
  { id: "bebidas",   nombre: "Bebidas",            icono: "🥤" },
  { id: "regalos",   nombre: "Regalos de Navidad", icono: "🎁" },
  { id: "ropa",      nombre: "Ropa",               icono: "👕" }
];


/* --------------------------------------------------------------------------
   4. ÍTEMS
   --------------------------------------------------------------------------
   Campos de cada ítem:
   • id:          palabra única, sin espacios ni tildes (no la repitas).
   • categoria:   "logistica", "comida", "bebidas", "regalos" o "ropa".
   • nombre:      lo que se ve en la tarjeta.
   • detalle:     (opcional) texto pequeño debajo del nombre.
   • cantidad:    número o texto, por ejemplo 2 o "por definir".
   • tipo:        "reutilizable" → se consigue una vez y sirve para las 5 cenas.
                  "porCena"      → se necesita uno para cada cena.
   • precioAprox: número SIN puntos (25000) o null si no aplica.
                  En "porCena" es el precio para UNA cena.
   • formasDeAyuda: una o varias de estas, entre comillas:
                  "donar", "prestar", "preparar" (Lo preparo yo),
                  "hacer" (Lo hago yo), "apadrinar".
   • estado:
       - En "reutilizable", regalos y ropa: "disponible", "parcial" o "comprometido".
       - En "porCena": el estado de CADA cena, así:
         estado: { 1: "comprometido", 2: "disponible", 3: "parcial", 4: "disponible", 5: "disponible" }
   • imagen:      ruta de la foto dentro de assets/img/. Si la foto no existe,
                  se muestra el icono.
   • icono:       emoji de respaldo cuando no hay foto.

   ⚠️ Los precios son APROXIMADOS y de ejemplo: revísalos antes de publicar.
   -------------------------------------------------------------------------- */
const ITEMS = [

  /* ---------- LOGÍSTICA · se usa en las 5 cenas ---------- */
  { id: "mesas", categoria: "logistica", nombre: "Mesas", cantidad: 2,
    tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["donar", "prestar"],
    estado: "comprometido", imagen: "assets/img/mesa.jpg", icono: "🪵" },

  { id: "sillas", categoria: "logistica", nombre: "Sillas", cantidad: 6,
    tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["donar", "prestar"],
    estado: "comprometido", imagen: "assets/img/silla.jpg", icono: "🪑" },

  { id: "mantel", categoria: "logistica", nombre: "Mantel blanco", cantidad: 1,
    tipo: "reutilizable", precioAprox: 45000, formasDeAyuda: ["donar", "prestar"],
    estado: "comprometido", imagen: "assets/img/mantel.jpg", icono: "🧺" },

  { id: "camino-mesa", categoria: "logistica", nombre: "Camino de mesa rojo", cantidad: 1,
    tipo: "reutilizable", precioAprox: 25000, formasDeAyuda: ["donar", "prestar"],
    estado: "comprometido", imagen: "assets/img/camino-mesa.jpg", icono: "🎀" },

  { id: "candelabro", categoria: "logistica", nombre: "Candelabro", cantidad: 1,
    tipo: "reutilizable", precioAprox: 40000, formasDeAyuda: ["donar", "prestar"],
    estado: "comprometido", imagen: "assets/img/candelabro.jpg", icono: "🕯️" },

  { id: "jarron", categoria: "logistica", nombre: "Jarrón", cantidad: 1,
    tipo: "reutilizable", precioAprox: 30000, formasDeAyuda: ["donar", "prestar"],
    estado: "comprometido", imagen: "assets/img/jarron.jpg", icono: "🏺" },

  { id: "transporte", categoria: "logistica", nombre: "Transporte de mesas y sillas entre parques",
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["prestar", "hacer"],
    detalle: "Un carro o camioneta para llevar el juego de mesa de un parque a otro.",
    estado: "comprometido", imagenCompleta: true, imagen: "assets/img/transporte.jpg", icono: "🚚" },

  /* ---------- LOGÍSTICA · una por cena ---------- */
  { id: "platos-servilletas", categoria: "logistica",
    nombre: "Paquete de Platos y Servilletas Desechables con Diseños Navideños 200 Piezas",
    // Un solo paquete alcanza para las 5 cenas
    cantidad: 1, tipo: "reutilizable", precioAprox: 20000, formasDeAyuda: ["donar"],
    estado: "disponible",
    imagenCompleta: true, imagen: "assets/img/platos-servilletas.jpg", icono: "🍽️" },

  { id: "flores", categoria: "logistica", nombre: "Flores (arreglo pequeño)", cantidad: 1,
    tipo: "porCena", precioAprox: 25000, formasDeAyuda: ["donar"],
    estado: { 1: "comprometido", 2: "disponible", 3: "disponible", 4: "disponible", 5: "disponible" },
    imagen: "assets/img/flores.jpg", icono: "💐" },

  /* ---------- COMIDA · una por cena ---------- */
  { id: "natilla", categoria: "comida", nombre: "Natilla", cantidad: "por definir",
    tipo: "porCena", precioAprox: 30000, formasDeAyuda: ["donar", "preparar"],
    estado: { 1: "comprometido", 2: "disponible", 3: "disponible", 4: "disponible", 5: "disponible" },
    imagen: "assets/img/natilla.jpg", icono: "🍮" },

  { id: "bunuelos", categoria: "comida", nombre: "Buñuelos", cantidad: "por definir",
    tipo: "porCena", precioAprox: 25000, formasDeAyuda: ["donar", "preparar"],
    estado: { 1: "comprometido", 2: "disponible", 3: "disponible", 4: "disponible", 5: "disponible" },
    imagen: "assets/img/bunuelos.jpg", icono: "🧆" },

  { id: "pure", categoria: "comida", nombre: "Puré de papa", cantidad: "por definir",
    tipo: "porCena", precioAprox: 20000, formasDeAyuda: ["donar", "preparar"],
    estado: { 1: "comprometido", 2: "disponible", 3: "disponible", 4: "disponible", 5: "disponible" },
    imagen: "assets/img/pure.jpg", icono: "🥔" },

  { id: "ensalada", categoria: "comida", nombre: "Ensalada agridulce", cantidad: "por definir",
    tipo: "porCena", precioAprox: 20000, formasDeAyuda: ["donar", "preparar"],
    estado: { 1: "comprometido", 2: "disponible", 3: "disponible", 4: "disponible", 5: "disponible" },
    imagen: "assets/img/ensalada.jpg", icono: "🥗" },

  { id: "rollo-carne", categoria: "comida", nombre: "Rollo de carne", cantidad: "por definir",
    tipo: "porCena", precioAprox: 60000, formasDeAyuda: ["donar", "preparar"],
    estado: { 1: "comprometido", 2: "disponible", 3: "disponible", 4: "disponible", 5: "disponible" },
    imagen: "assets/img/rollo-carne.jpg", icono: "🍖" },

  /* ---------- BEBIDAS · una por cena ---------- */
  { id: "kola-hipinto", categoria: "bebidas", nombre: "Kola Hipinto con hielo y limón",
    detalle: "La gaseosa típica de Santander, con su hielo y sus limones.", cantidad: 1,
    tipo: "porCena", precioAprox: 17000, formasDeAyuda: ["donar"],
    estado: { 1: "comprometido", 2: "disponible", 3: "disponible", 4: "disponible", 5: "disponible" },
    imagen: "assets/img/kola-hipinto.jpg", icono: "🥤" },

  /* ---------- REGALOS DE NAVIDAD · Familia 1 (Cena 1) ----------
     ¡Nunca el nombre del niño o la niña! Solo código, persona y edad.
     • nombre:  código del regalo (R-01, R-02...)
     • familia: número de la familia
     • persona: "Niño", "Niña", "Mamá" o "Papá"
     • edad:    años (puedes quitarla en los adultos)
     • regalo:  lo que le gustaría recibir */
  { id: "regalo-r01", categoria: "regalos", nombre: "R-01",
    familia: 1, persona: "Niño", edad: 12, regalo: "Muñeco de Spider-Man con luces y sonido",
    cantidad: 1, tipo: "reutilizable", precioAprox: 25000, formasDeAyuda: ["apadrinar"],
    estado: "comprometido", imagen: "assets/img/regalo-spiderman.jpg", icono: "🕷️" },

  { id: "regalo-r02", categoria: "regalos", nombre: "R-02",
    familia: 1, persona: "Niña", edad: 10, regalo: "Computador educativo de juguete (español / inglés)",
    cantidad: 1, tipo: "reutilizable", precioAprox: 30000, formasDeAyuda: ["apadrinar"],
    estado: "comprometido", imagen: "assets/img/regalo-computador.jpg", icono: "💻" },

  { id: "regalo-r03", categoria: "regalos", nombre: "R-03",
    familia: 1, persona: "Niño", edad: 8, regalo: "Muñeco robot",
    cantidad: 1, tipo: "reutilizable", precioAprox: 30000, formasDeAyuda: ["apadrinar"],
    estado: "comprometido", imagen: "assets/img/regalo-robot.jpg", icono: "🤖" },

  /* ---------- ROPA · Familia 1 (Cena 1) ----------
     Un paquete por persona. Mismos campos que los regalos, pero en vez de
     "regalo" lleva "tallas": { camisa: "M", pantalon: "30", zapatos: "38" }
     (zapatos es opcional: si no se necesitan, no lo escribas). */
  { id: "ropa-p01", categoria: "ropa", nombre: "P-01",
    familia: 1, persona: "Niño", edad: 12, tallas: { camisa: "16", pantalon: "16" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "disponible", imagen: "assets/img/ropa.jpg", icono: "👕" },

  { id: "ropa-p02", categoria: "ropa", nombre: "P-02",
    familia: 1, persona: "Niña", edad: 10, tallas: { camisa: "12", pantalon: "12" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "parcial", cubierto: ["pantalon"], imagen: "assets/img/ropa.jpg", icono: "👚" },

  { id: "ropa-p03", categoria: "ropa", nombre: "P-03",
    familia: 1, persona: "Niño", edad: 8, tallas: { camisa: "10", pantalon: "10" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "disponible", imagen: "assets/img/ropa.jpg", icono: "👕" },

  { id: "ropa-p04", categoria: "ropa", nombre: "P-04",
    familia: 1, persona: "Mamá", tallas: { camisa: "M", pantalon: "30" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "comprometido", imagen: "assets/img/ropa.jpg", icono: "👚" },

  { id: "ropa-p05", categoria: "ropa", nombre: "P-05",
    familia: 1, persona: "Papá", tallas: { camisa: "L", pantalon: "34" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "comprometido", imagen: "assets/img/ropa.jpg", icono: "👔" },

  /* ---------- ROPA · Familia 2 (Cena 2, vista privada) ---------- */
  { id: "ropa-p06", categoria: "ropa", nombre: "P-06",
    familia: 2, persona: "Mamá", tallas: { camisa: "S", pantalon: "12-14" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "comprometido", imagen: "assets/img/ropa.jpg", icono: "👚" },

  { id: "ropa-p07", categoria: "ropa", nombre: "P-07",
    familia: 2, persona: "Niña", edad: 3, tallas: { camisa: "4", pantalon: "4" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "disponible", imagen: "assets/img/ropa.jpg", icono: "👚" },

  { id: "ropa-p08", categoria: "ropa", nombre: "P-08",
    familia: 2, persona: "Niña", edad: 3, tallas: { camisa: "4", pantalon: "4" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "disponible", imagen: "assets/img/ropa.jpg", icono: "👚" },

  { id: "ropa-p09", categoria: "ropa", nombre: "P-09",
    familia: 2, persona: "Niño", edad: 9, tallas: { camisa: "16", pantalon: "12" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "disponible", imagen: "assets/img/ropa.jpg", icono: "👕" },

  /* ---------- ROPA · Familia 3 (Cena 3, vista privada) ---------- */
  { id: "ropa-p10", categoria: "ropa", nombre: "P-10",
    familia: 3, persona: "Mamá", tallas: { camisa: "L", pantalon: "16" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "disponible", imagen: "assets/img/ropa.jpg", icono: "👚" },

  { id: "ropa-p11", categoria: "ropa", nombre: "P-11",
    familia: 3, persona: "Joven", edad: 17, tallas: { camisa: "M", pantalon: "30" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "disponible", imagen: "assets/img/ropa.jpg", icono: "👕" },

  { id: "ropa-p12", categoria: "ropa", nombre: "P-12",
    familia: 3, persona: "Niña", edad: 12, tallas: { camisa: "16", pantalon: "16" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "parcial", cubierto: ["pantalon"], imagen: "assets/img/ropa.jpg", icono: "👚" },

  { id: "ropa-p13", categoria: "ropa", nombre: "P-13",
    familia: 3, persona: "Niño", edad: 3, tallas: { camisa: "4", pantalon: "4" },
    cantidad: 1, tipo: "reutilizable", precioAprox: null, formasDeAyuda: ["apadrinar"],
    estado: "disponible", imagen: "assets/img/ropa.jpg", icono: "👕" }
];
