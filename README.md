<div align="center">

<img src="public/assets/public/icono_app.png" alt="Logo de KUBO" width="96" height="96">

# KUBO

**Plataforma de estudio colaborativo.** Crea una sala, invita a tu grupo y estudien juntos con chat, archivos compartidos y una IA que responde citando sus propios apuntes.

[**Ver demo en vivo**](https://gaelfdzz.github.io/kubo-platform/) · [Arquitectura](ARCHITECTURE.md)

![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?logo=javascript&logoColor=black)
![CSS](https://img.shields.io/badge/CSS-design%20tokens-1572B6?logo=css3&logoColor=white)
![Estado](https://img.shields.io/badge/estado-demo%20sin%20backend-0052CC)

</div>

---

## Qué es

KUBO no es una plataforma de reservas: es un espacio para estudiar en grupo. Cada **sala** reúne a sus miembros alrededor de tres cosas:

| | |
|---|---|
| **Chat global** | Conversación del grupo con menciones, respuestas, reacciones, mensajes fijados y encuestas rápidas. |
| **Archivos compartidos** | Solo los miembros suben; todos los ven. Vista previa en la sala y cada quien borra los suyos. |
| **IA privada por miembro** | Responde con fragmentos de los archivos de la sala y **cita la fuente**. Puede resumir y generar tarjetas de estudio. |

Además: roles (creador, administrador, miembro), invitación por enlace con aprobación de ingreso, búsqueda `Ctrl+K`, tema claro y oscuro, y diseño adaptable a móvil.

## Qué hay detrás

- **Frontend sin framework**: JavaScript con módulos ES, empaquetado con Vite. Una página de sala dividida en 15 módulos por función (`src/pages/sala/`).
- **Sistema de diseño propio** en tres capas de tokens (base, proyecto y semánticos). La hoja de estilos usa solo tokens semánticos, sin valores sueltos, y soporta modo claro y oscuro.
- **Landing animada** con GSAP y una simulación en vivo de la sala dentro de la portada.
- **Accesibilidad**: controles con nombre, foco visible, tooltips en iconos, `prefers-reduced-motion` respetado.
- **Datos de demostración** en `localStorage`; la capa de datos (`src/data/`) está aislada para sustituirla por una API sin tocar la interfaz.

> Esto es una **demo de frontend**: no hay servidor ni cuentas reales. El plan para llevarla a producción está en [ARCHITECTURE.md](ARCHITECTURE.md).

## Probar en local

Requiere Node 22 o superior.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga en vivo |
| `npm run build` | Genera `dist/`, un sitio estático listo para publicar |
| `npm run preview` | Sirve `dist/` para probar el build |
| `npm run lint` | Detecta nombres sin definir y código sin uso |

## Estructura

```
index.html  salas.html  sala.html   Páginas (puntos de entrada de Vite)
src/
  entries/     Un arranque por página
  core/        Compartido: DOM, tema, perfil, avisos, diálogos, tooltips
  data/        Almacenamiento, datos de demo y reglas de salas
  features/    Funciones con pantalla propia (puerta de invitación)
  pages/       Lógica de cada página (sala/ = un módulo por función)
  styles/      tokens.css · project.tokens.css · styles.css
public/assets/ GSAP, animaciones de la portada, imágenes y vídeos
```

## Despliegue

Cada push a `main` ejecuta [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): instala, pasa el lint, compila y publica `dist/` en GitHub Pages. Como el build usa rutas relativas, el mismo `dist/` funciona también en Netlify, Vercel o Cloudflare Pages.

## Hoja de ruta

- [x] Interfaz completa en modo demo (landing, salas, sala de estudio)
- [x] Arquitectura modular y build de producción
- [ ] API y base de datos reales
- [ ] Chat en tiempo real y subida de archivos
- [ ] IA con búsqueda sobre los archivos de cada sala

---

<div align="center">

Hecho por [Gael](https://github.com/GaelFdzz)

</div>
