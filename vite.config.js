import { defineConfig } from "vite";
import { resolve } from "node:path";

/* Sitio multipágina: cada HTML de la raíz es un punto de entrada.
   Los archivos de `public/` se copian tal cual (GSAP, animaciones de la portada, imágenes y vídeos). */
export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    rollupOptions: {
      input: {
        index: resolve(__dirname, "index.html"),
        salas: resolve(__dirname, "salas.html"),
        sala: resolve(__dirname, "sala.html")
      }
    }
  },
  server: { port: 5173 }
});
