# KUBO

Plataforma de estudio colaborativo: salas con chat global, archivos que solo suben los miembros y una IA privada por miembro que cita los archivos.

Estado actual: **frontend completo con datos de demostración en `localStorage`** (sin backend). La arquitectura está preparada para sustituir los datos de demo por una API; ver [ARCHITECTURE.md](ARCHITECTURE.md).

## Comandos

```powershell
npm install        # una vez
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run build      # genera dist/ listo para publicar
npm run preview    # sirve dist/ para probar el build
npm run lint       # detecta nombres sin definir y código sin uso en src/
```

## Estructura

```
index.html  salas.html  sala.html   Páginas (puntos de entrada de Vite)
src/
  entries/     Un archivo por página: arranca lo común y lo de esa página
  core/        Lo compartido por todas: DOM, tema, perfil, avisos, diálogos, tooltips
  data/        Datos: almacenamiento, semillas de demo y reglas de salas
  features/    Funciones con pantalla propia (puerta de invitación)
  pages/       Lógica de cada página (sala/ = un módulo por función, salas.js)
  styles/      tokens.css (base) + project.tokens.css (proyecto) + styles.css
public/assets/ Archivos que se copian tal cual: GSAP, animaciones de la portada, imágenes y vídeos
```

## Reglas de diseño

- `tokens.css` es el sistema base y no se modifica. Lo propio del proyecto va en `project.tokens.css`.
- `styles.css` solo usa tokens semánticos: sin valores sueltos ni `var(--p-*)`. Lo que depende del ancho va en `@media` de `project.tokens.css`.
- Iconos: solo Phosphor. Paleta cobalto/blanco, claro y oscuro.

## Publicar

`npm run build` produce `dist/`: HTML, un CSS y un JS por página, más `assets/`. Es un sitio estático: sirve en Netlify, Vercel, Cloudflare Pages o cualquier hosting estático. `vite.config.js` usa rutas relativas (`base: "./"`), así que funciona también en una subcarpeta.
