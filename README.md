# La Navidad Se Ve en Bucaramanga — página de donaciones

Página web sencilla (sin servidor ni base de datos) donde cualquier persona ve qué necesitamos para las 5 cenas de Navidad y elige cómo ayudar. Al tocar **Quiero ayudar** se abre WhatsApp con un mensaje ya escrito.

## Qué hay en esta carpeta

| Archivo | Para qué sirve | ¿Lo edito? |
|---|---|---|
| `data.js` | **Todos los datos**: evento, cenas, ítems, precios, estados, WhatsApp | **Sí, aquí se hace casi todo** |
| `index.html` | Estructura de la página | Casi nunca |
| `styles.css` | Colores y diseño | Solo si quieres cambiar el look |
| `app.js` | Lógica (contador, filtros, WhatsApp) | No |
| `assets/logo.png` | Logo de Se Ve en Bucaramanga | Si cambia el logo |
| `assets/img/` | Fotos de los ítems | Sí, para agregar fotos |

---

## 1. Antes de empezar: cómo editar `data.js`

1. Abre `data.js` con un editor de texto. Recomendado: [Visual Studio Code](https://code.visualstudio.com/) (gratis). También sirve el editor de GitHub (botón del lápiz ✏️).
2. Cambia solo lo que está **entre comillas** o los números.
3. Guarda y recarga la página en el navegador.

Reglas para no dañar nada:

- Los textos van entre comillas: `"así"`.
- Cada elemento de una lista termina en coma: `{ ... },`
- No borres llaves `{ }`, corchetes `[ ]` ni comas.
- Lo que va después de `//` es un comentario: la página lo ignora.
- Si la página queda en blanco después de un cambio, casi siempre es una coma o una comilla que falta. Deshaz el último cambio (Ctrl+Z / Cmd+Z) y vuelve a intentarlo.

> **Privacidad:** nunca escribas nombres, fotos, direcciones ni nada que identifique a los niños o a las familias. Usa solo códigos (R-01, P-01) y datos generales (edad, talla).

---

## 2. Configuración general

Al inicio de `data.js`, en el bloque `CONFIG`:

```js
nombreEvento: "POR DEFINIR",               // ej. "Noche de Navidad Se Ve"
fechasCenas: "Cena 1 · viernes 11 de diciembre, 7:00 p. m.",
fechaLimiteDonaciones: "2026-12-10",       // AAAA-MM-DD
lugar: "Parques de Bucaramanga",
numeroWhatsApp: "POR DEFINIR",             // ej. "573001234567"
instagram: "",                             // ej. "seveenbucaramanga"
correo: ""
```

- Mientras `nombreEvento` diga `"POR DEFINIR"`, la página muestra "La Navidad Se Ve en Bucaramanga".
- El reloj de cuenta regresiva (días, horas, minutos y segundos) se calcula solo con `fechaLimiteDonaciones` y llega a cero a las 11:59 p. m. de ese día. Al terminar ese día, la página dice **"Donaciones cerradas, ¡gracias!"** y los botones se desactivan.

### Cambiar el número de WhatsApp

Escribe el número con el código de país (57 para Colombia) **y sin `+`, espacios ni guiones**:

```js
numeroWhatsApp: "573001234567",
```

Mientras no esté configurado, la página muestra un aviso amarillo: "Falta configurar el número de WhatsApp". **No publiques la página sin cambiarlo.**

---

## 3. Llenar fechas, horas y parques de las cenas

En el bloque `CENAS`:

```js
{ numero: 1, fecha: "2026-12-11", hora: "6:00 p. m.", parque: "Parque San Pío" },
{ numero: 2, fecha: "2026-12-11", hora: "8:00 p. m.", parque: "Parque San Pío" },
```

- `fecha`: siempre en formato `AAAA-MM-DD`. La página escribe sola el día ("Viernes 11 dic").
- `hora`: escríbela como quieres que se lea, por ejemplo `"6:00 p. m."`.
- Si dos cenas tienen la misma fecha, aparecen juntas en la sección **Las cenas**.
- Lo que siga en `"POR DEFINIR"` aparece como "por definir".

### Abrir una cena para donaciones

Cada cena tiene `abierta: true` o `abierta: false`:

- `true`: la cena recibe donaciones, aparece en las tarjetas y cuenta en el progreso.
- `false`: aparece en **Próximas cenas** con un candado y todavía no se puede elegir.

- `"privada"`: solo la ves tú, agregando `?vista=privada` al final de la dirección (por ejemplo `https://elkillerbarrios.github.io/navidad-se-ve/?vista=privada`). Sirve para revisar una cena antes de mostrarla. Ojo: no es una contraseña; quien conozca ese enlace también la ve.

Los regalos y la ropa de la Familia N solo aparecen cuando la Cena N está abierta.

Para abrir la siguiente cena, llena su fecha, hora y parque y cambia `abierta: false` (o `"privada"`) por `abierta: true`. Si solo hay una cena abierta, la página no pregunta "¿Para qué cena?": usa esa cena directamente.

---

## 4. Cambiar ítems, cantidades y precios

Cada ítem del bloque `ITEMS` se ve así:

```js
{ id: "mantel", categoria: "logistica", nombre: "Mantel blanco", cantidad: 1,
  tipo: "reutilizable", precioAprox: 45000, formasDeAyuda: ["donar", "prestar"],
  estado: "disponible", imagen: "assets/img/mantel.jpg", icono: "🧺" },
```

| Campo | Qué poner |
|---|---|
| `id` | Palabra única, sin espacios ni tildes. No la repitas. |
| `categoria` | `"logistica"`, `"comida"`, `"bebidas"`, `"regalos"` o `"ropa"` |
| `nombre` | Lo que se ve en la tarjeta |
| `detalle` | (Opcional) texto pequeño debajo del nombre |
| `cantidad` | Un número (`2`) o un texto (`"por definir"`) |
| `tipo` | `"reutilizable"` (sirve para las 5 cenas) o `"porCena"` (uno por cena) |
| `precioAprox` | Número **sin puntos** (`25000` se muestra como $25.000) o `null` si no aplica |
| `formasDeAyuda` | Una o varias: `"donar"`, `"prestar"`, `"preparar"` (Lo preparo yo), `"hacer"` (Lo hago yo), `"apadrinar"` |
| `imagen` | Ruta de la foto (ver sección 7) |
| `icono` | Emoji que se muestra si no hay foto |

⚠️ **Los precios que vienen en el archivo son ejemplos aproximados.** Revísalos con precios reales antes de publicar.

- **Agregar un ítem:** copia un ítem completo (desde `{` hasta `},`), pégalo debajo y cambia el `id` y los datos.
- **Quitar un ítem:** borra el bloque completo desde `{` hasta `},`.
- **Regalos y ropa:** cada uno lleva un código (`nombre: "R-04"` o `"P-06"`), `familia`, `persona` (`"Niño"`, `"Niña"`, `"Joven"`, `"Mamá"` o `"Papá"`) y `edad`. Los regalos llevan `regalo: "Balón"`; la ropa lleva `tallas: { camisa: "M", pantalon: "30", zapatos: "38" }` (zapatos es opcional). La página arma sola el título ("Para un niño de 9 años"), las etiquetas y el mensaje de WhatsApp. Copia uno de los que ya están y cambia los datos.

---

## 5. Marcar un ítem como comprometido

Hay tres estados:

- `"disponible"` — nadie lo ha tomado.
- `"parcial"` — ya hay una parte (cuenta como la mitad en el progreso).
- `"comprometido"` — alguien ya se comprometió. La tarjeta se ve atenuada con la etiqueta **"¡Ya tiene padrino!"** y el botón se desactiva.

### Ítems reutilizables, regalos y ropa

Cambia el `estado`:

```js
estado: "comprometido",
```

### Ítems por cena (una cena específica)

Los ítems `"porCena"` tienen un estado para **cada cena**. Por ejemplo, si alguien va a llevar la natilla de las cenas 1 y 3:

```js
estado: { 1: "comprometido", 2: "disponible", 3: "comprometido", 4: "disponible", 5: "disponible" },
```

- Las cenas comprometidas aparecen con ✓ "cubierta" y ya no se pueden elegir en el botón.
- Cuando las 5 están comprometidas, la tarjeta completa pasa a "¡Ya tiene padrino!".

### Cómo se calcula el progreso

Cada combinación ítem + cena cuenta por separado. Por ejemplo, la natilla tiene 5 espacios (uno por cena); las mesas tienen 1. "Comprometido" cuenta completo y "parcial" cuenta la mitad.

---

## 6. Cambiar el logo

Reemplaza `assets/logo.png` por el nuevo logo **con el mismo nombre**. Ideal: PNG con fondo transparente, unos 600 px de ancho.

---

## 7. Agregar fotos de los ítems

1. Guarda la foto en `assets/img/` con el nombre que aparece en `data.js` (por ejemplo `natilla.jpg`, `mesa.jpg`, `silla.jpg`).
2. Si quieres otro nombre, cámbialo también en el campo `imagen` del ítem.
3. Usa fotos propias o libres de derechos, horizontales y livianas (menos de 300 KB). Puedes reducirlas gratis en [squoosh.app](https://squoosh.app/).
4. No enlaces fotos de otras páginas web.

Si una foto no existe, la tarjeta muestra el emoji del campo `icono`; nunca aparece una imagen rota.

Nombres que ya espera la página: `mesa.jpg`, `silla.jpg`, `mantel.jpg`, `camino-mesa.jpg`, `candelabro.jpg`, `jarron.jpg`, `transporte.jpg`, `platos.jpg`, `servilletas.jpg`, `flores.jpg`, `natilla.jpg`, `bunuelos.jpg`, `pure.jpg`, `ensalada.jpg`, `rollo-carne.jpg`, `kola-hipinto.jpg`, `hielo.jpg`, `limon.jpg`, `regalo.jpg`, `ropa.jpg`.

> No uses fotos de las familias ni de los niños.

---

## 8. Ver la página en tu computador

- **Lo más fácil:** haz doble clic en `index.html`; se abre en el navegador.
- Si algo no carga, abre una terminal en esta carpeta y ejecuta:

  ```bash
  python3 -m http.server 8000
  ```

  y entra a <http://localhost:8000>.

**Probar el contador con otra fecha:** agrega `?simularFecha=AAAA-MM-DD` al final de la dirección. Ejemplo: `http://localhost:8000/?simularFecha=2026-12-11` muestra "Donaciones cerradas".

---

## 9. Publicar gratis

### Opción A: Netlify (la más fácil, sin cuenta de GitHub)

1. Entra a <https://app.netlify.com/drop> y crea una cuenta gratis.
2. Arrastra **la carpeta completa** (la que contiene `index.html`) a la página.
3. En segundos te da un enlace como `https://nombre-raro.netlify.app`. Puedes cambiar el nombre en *Site configuration → Change site name*.
4. **Para actualizar:** entra al sitio en Netlify → pestaña *Deploys* → arrastra otra vez la carpeta.

### Opción B: GitHub Pages

1. Crea una cuenta en <https://github.com> y un repositorio **público** nuevo (por ejemplo `navidad-se-ve`). GitHub Pages gratis requiere que el repositorio sea público.
2. En el repositorio: *Add file → Upload files*. Sube **el contenido** de esta carpeta (`index.html`, `styles.css`, `app.js`, `data.js` y la carpeta `assets`), de modo que `index.html` quede en la raíz. Toca *Commit changes*.
3. Ve a *Settings → Pages*. En *Source* elige **Deploy from a branch**, rama `main`, carpeta `/ (root)` y guarda.
4. En 1 o 2 minutos la página queda en `https://TU-USUARIO.github.io/navidad-se-ve/`.
5. **Para actualizar:** edita `data.js` directamente en GitHub (abre el archivo → lápiz ✏️ → *Commit changes*).

> Después de actualizar, la página puede tardar unos minutos en mostrar los cambios. Si no los ves, recarga con Ctrl+Shift+R (Cmd+Shift+R en Mac).

### Compartir por WhatsApp

Pega el enlace en el chat. Para que la vista previa muestre el logo, en `index.html` cambia la línea `og:image` por la dirección completa del logo publicado, por ejemplo:

```html
<meta property="og:image" content="https://TU-USUARIO.github.io/navidad-se-ve/assets/logo.png">
```

---

## Lista antes de publicar

- [ ] `numeroWhatsApp` configurado (ya no aparece el aviso amarillo).
- [ ] Nombre del evento, fechas, horas y parques de las cenas completos.
- [ ] Precios revisados.
- [ ] Regalos y ropa de ejemplo reemplazados por los reales (solo códigos, edades y tallas).
- [ ] Probé un botón "Quiero ayudar" desde el celular y llegó el mensaje.
