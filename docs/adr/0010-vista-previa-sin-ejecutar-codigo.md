# ADR-0010 · Vista previa de PDF y componentes sin ejecutar código del repositorio

- **Estado:** Aceptada
- **Fecha:** 2026-12-05

## Contexto

El inspector previsualizaba imágenes y SVG, pero los PDF y los componentes solo mostraban su código, o nada. Quien diseña necesita ver cómo es un componente (qué variantes tiene, qué se puede configurar) y abrir los PDF de marca o de guías sin salir de Code Repo.

Renderizar de verdad un componente de un repositorio ajeno obligaría a instalar sus dependencias, compilarlo y ejecutar su código, en el servidor o en el navegador. Es lento, falla con facilidad y supone ejecutar código de terceros.

## Decisión

1. **El código del repositorio nunca se ejecuta.** La vista previa de un componente combina dos fuentes:
   - **Storybook publicado:** si el README enlaza un Storybook y el componente tiene un archivo de stories con `title`, el inspector incrusta su primera story (`iframe.html?id=…`). Es el propio equipo quien la ha compilado y publicado.
   - **Anatomía leída del código:** variantes (de `cva` o de uniones de texto de TypeScript, también a través de un `type` del mismo archivo) y props (de la interfaz `…Props` o de la firma del componente), con sus valores por defecto. La variante por defecto se resalta.
2. **Los PDF se muestran con el visor del navegador.** El navegador pide el archivo directamente a GitHub y lo abre en un `iframe` desde un `blob:` local.
3. **Archivos que el análisis no trajo.** En repositorios grandes el análisis no guarda el contenido de todos los archivos; el inspector lo pide a GitHub al seleccionar el archivo.
4. **Mismas reglas de privacidad que [ADR-0002](0002-privacidad-analisis-efimero.md).** Estas peticiones salen del navegador hacia GitHub, sin pasar por nuestro servidor. Sin token se usa `raw.githubusercontent.com` (no gasta el límite de la API); con token, la API de GitHub, para que funcione en repositorios privados.

## Alternativas descartadas

- **Compilar el componente en el servidor o en un sandbox:** lento, frágil con monorepos y ejecuta código ajeno.
- **Pasar los PDF por nuestro servidor:** rompería la regla de no guardar ni intermediar datos del repositorio.

## Consecuencias

- Un componente sin Storybook publicado se ve solo como anatomía, no como imagen.
- Algunos Storybook prohíben incrustarse (cabeceras `X-Frame-Options`); siempre queda el enlace "Abrir en Storybook".
- Código implicado: `src/lib/component-anatomy.js` (protegido por `component-anatomy.test.js`), `src/hooks/use-repo-file.js`, `src/features/inspector/ComponentPreview.jsx` y `PdfPreview.jsx`.
