# 09 · App: carga minimalista con estantería

30/11/2026 · **Boceto llevado a código y revisado por el usuario; commit/push autorizados.**

![Carga minimalista de M4RKET con estantería](./09-app-carga-estanteria.png)

La propuesta mantiene el fondo marfil, la marca pequeña y **«Cargando supermercado…»**. Sustituye la barra por una estantería de dos baldas y trazo fino, relacionada con el propósito de M4RKET.

En la animación propuesta, los pequeños productos aparecerían suavemente por turnos y el ciclo se repetiría. El boceto representa un fotograma de esa idea, con un producto más tenue. Es un indicador de actividad, sin porcentaje ni correspondencia con compras realizadas.

Se conservan las alternativas anteriores:

- [Minimalista con barra](./09-app-carga-minimal.png).
- [Primera propuesta con ilustración del supermercado](./09-app-carga.png).

El teléfono y sus indicadores pertenecen a la presentación del boceto. No son elementos que se añadirían dentro de la app.

## Estado del trabajo

El usuario ha solicitado implementar este boceto. La pantalla ya está en el código local de Ionic y conserva los estados reales del motor. [Implementación, cambios y pasos de prueba](../pantalla-carga-20261130.md). No se ha hecho otro commit/push; quedan pendientes la prueba del usuario y su autorización.

El commit anterior del motor, `78afcc6c`, ya está publicado en `origin/local`.

## Generación

Herramienta de imágenes integrada, modo built-in, con criterios de `imagegen` e `imagegen-frontend-mobile`. Referencia: la variante minimalista con barra. Guardado como PNG nuevo, conservando todas las propuestas anteriores.

Prompt utilizado:

```text
Edit this existing minimalist M4RKET mobile loading mockup. Preserve the entire refined phone framing, warm ivory app background, very generous empty space, small centered M4RKET brand lockup and the single readable Spanish caption. Make ONE focused change: replace the thin horizontal loading bar with a tiny minimal supermarket SHELF loading glyph.
The glyph sits in the same compact centered group, BETWEEN the M4RKET brand and the caption. It is approximately 50 logical pixels wide and 40 logical pixels high: two straight thin horizontal shelves, two delicate vertical supports, and just a few simple upright grocery-package rectangles. Clean monoline/vector-like geometry in the same deep pine green, about 1.5-pixel strokes. Two or three packages are solid, one is a much paler sage to imply the frame of an appearance/fade animation. The idea is that packages appear softly one after another to fill the shelves, then the cycle repeats; this output is a single still frame of that idea. No arrows, numbers, motion trails or written animation annotations.
The glyph is an understated loading symbol, NOT a miniature supermarket scene. NO 3D diorama, no furniture rendering, no fruit, no product photos, no branded packages, no floor or aisles, no large illustration. Absolutely remove the original horizontal bar. Do not add a spinner.
Below the small shelf glyph retain exactly the text "Cargando supermercado…" in muted dark gray, regular readable sans serif, about 15-16 logical pixels. Keep the existing M4RKET wordmark and small hexagonal pin mark above it, about 26-28 logical pixels for the wordmark. No extra heading or explanatory copy.
Maintain three elements only: modest brand lockup, small shelf loader, short loading caption. The entire central group should stay compact, around 18 percent of the screen height, with calm spacing and abundant blank ivory space above and below. Same pine/ivory/sage palette as the reference, flat and restrained, no gradients or cards inside the app. Keep the complete front-facing phone, its safe areas, status bar and home indicator, evenly framed. One portrait screen only; no collage, no multiple states, no external labels. This is a static design sketch, not application code.
```
