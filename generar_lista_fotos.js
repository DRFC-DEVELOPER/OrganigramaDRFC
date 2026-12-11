// Genera fotos_disponibles.js con la lista de fotos que existen en assets/img.
// El organigrama usa esta lista para pedir cada foto una sola vez, en lugar de
// probar muchas rutas posibles (lo que provoca "Rate limit exceeded" en GitHub Pages).
//
// Ejecutar después de agregar, quitar o renombrar fotos:
//   node generar_lista_fotos.js
// y subir el archivo fotos_disponibles.js junto con las fotos.

const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const raiz = __dirname;
const extensiones = /\.(jpe?g|png|webp)$/i;

// Se usan los nombres tal como están guardados en git (son los que publica GitHub Pages).
// También se incluyen las fotos nuevas que todavía no se han subido.
const salida = execFileSync(
  "git",
  ["-c", "core.quotepath=off", "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "assets/img"],
  { cwd: raiz, encoding: "utf8" }
);

const fotos = [...new Set(salida.split("\0").filter((ruta) => extensiones.test(ruta)))]
  .filter((ruta) => fs.existsSync(path.join(raiz, ruta)))
  .sort((a, b) => a.localeCompare(b, "es"));

const contenido = `// Archivo generado por generar_lista_fotos.js. No editar a mano.\nwindow.FOTOS_DISPONIBLES = ${JSON.stringify(fotos, null, 2)};\n`;
fs.writeFileSync(path.join(raiz, "fotos_disponibles.js"), contenido, "utf8");
console.log(`fotos_disponibles.js actualizado con ${fotos.length} fotos.`);
