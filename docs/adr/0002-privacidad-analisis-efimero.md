# ADR-0002 · Análisis en memoria y token solo en el navegador

- **Estado:** Aceptada
- **Recoge las reglas:** 19, 30 (numeración anterior de AGENTS.md)

## Contexto

Code Repo analiza repositorios de terceros, algunos privados. Guardar su código o los tokens de acceso de GitHub supondría un riesgo de seguridad y de confianza que el producto no necesita asumir.

## Decisión

1. **Cero almacenamiento en servidor.** No se guarda código fuente, datos de repositorios ni tokens en bases de datos o servidores. El análisis se hace en memoria durante una única petición y se descarta al terminar.
2. **Primero, acceso público.** El analizador intenta leer el repositorio sin autenticación.
3. **Token solo si hace falta.** Si GitHub responde que el repositorio requiere autorización (`AUTH_REQUIRED`) o que se ha superado el límite de peticiones anónimas (`RATE_LIMITED`), la interfaz detiene la carga y abre el diálogo del token de acceso personal (PAT).
4. **El token se queda en el navegador.** Solo se guarda en `localStorage` si la persona marca "Guardar token en este navegador"; se envía únicamente para autenticar la llamada a GitHub y se puede eliminar desde el mismo diálogo.
5. **Icono de llave discreto.** El acceso al token (icono SVG de llave junto al buscador) solo aparece cuando hay un token guardado o el repositorio lo necesita.

## Alternativas descartadas

- **Caché de análisis en servidor:** aceleraría repeticiones, pero obligaría a almacenar datos de repositorios.
- **Login con GitHub (OAuth):** más cómodo, pero exige guardar sesiones en servidor.

## Consecuencias

- Cada análisis se recalcula desde cero; los repositorios grandes tardan más.
- El texto de privacidad del diálogo del token debe mantenerse fiel a esta decisión.
- Código implicado: `src/hooks/use-repo-analysis.js`, `src/features/token/TokenDialog.jsx`, `server/`, `api/analyze.js`.
