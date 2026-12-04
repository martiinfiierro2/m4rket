# Vista inicial frontal y zoom hacia el cursor — 04/12/2026

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026). Continúa el [ajuste de muebles y fotos](./proporciones-motor-20261204.md).

El relleno se amplía y la navegación combinada se comprueba posteriormente en [Alimentos y navegación](./alimentos-navegacion-20261204.md).

## Qué cambia

La captura del usuario se toma como referencia para una vista más frontal. La escena comienza con giro horizontal 0°, inclinación 25° y zoom 0.58; antes usaba inclinación 45° y zoom 0.62. Mantiene el encuadre adaptable, la distribución, las proporciones, los frigoríficos orientados al interior y los límites de inclinación existentes.

La rueda acerca o aleja hacia el punto bajo el ratón, tanto sobre el suelo como sobre objetos elevados y fotos. Conserva el paso de 0.01 por evento y los límites 0.2–1.5. Al alcanzar un límite, la rueda adicional no desplaza el mapa.

## Por qué el cambio es acotado

El motor aplica el zoom en la matriz de proyección: las posiciones de pantalla cambian con la relación zoom anterior / zoom nuevo. Para fijar el punto bajo el ratón basta compensar el centro de esa proyección, sin trasladar muebles, lanzar rayos sobre miles de triángulos o introducir otra cámara.

El ancla se convierte desde coordenadas CSS del canvas a NDC: X de -1 a 1 y Y invertida de -1 a 1. Para cada eje:

```text
cambio = zoomAnterior / zoomNuevo - 1
desplazamientoNuevo = desplazamientoActual
  + cambio * (ancla + centroOptico + desplazamientoActual)
```

La compensación conserva el mismo punto proyectado para distintas alturas. Se añade al mismo lugar de la proyección en el pase visible y en el pase de selección por color, para que tocar una foto siga abriendo el producto correcto.

## Archivos y código

| Archivo | Cambio |
| --- | --- |
| [MotorComponent](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/motor/motor.component.ts) | Nueva configuración inicial. La rueda mide el cursor respecto al rectángulo real del canvas, limita el zoom y envía el ancla al método existente. |
| [TMotorTAG](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/scene/TMotorTAG.ts) | Dos desplazamientos de proyección por escena y ancla opcional en setZoom. Sin ancla conserva el comportamiento anterior del pellizco. |
| [Malla](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/rendering/Malla.ts) | Suma los dos desplazamientos a la proyección antes de aplicar el zoom. Ambos pases usan el mismo cálculo. |

La escena inicial usa:

```ts
this.zoomFactor = 0.58;
contexto.setRotacion(0, 25 * Math.PI / 180);
contexto.setZoom(this.zoomFactor);
```

La rueda queda así:

```ts
    registrar('wheel', ((event: WheelEvent) => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height || !this.escenaLista) return;
      const factor = Math.max(0.2, Math.min(1.5,
        this.zoomFactor + (event.deltaY > 0 ? 0.01 : event.deltaY < 0 ? -0.01 : 0)));
      if (factor === this.zoomFactor) return;
      this.zoomFactor = factor;
      contexto.setZoom(factor, {
        x: (event.clientX - rect.left) * 2 / rect.width - 1,
        y: 1 - (event.clientY - rect.top) * 2 / rect.height
      });
    }) as EventListener);
```

El método de zoom existente queda así:

```ts
    async setZoom(zoom: number, ancla?: { x: number; y: number }){
        if (!Number.isFinite(zoom) || zoom <= 0) return;
        if (ancla && Number.isFinite(ancla.x) && Number.isFinite(ancla.y)) {
            // Coordenadas NDC. Compensa el cambio de escala alrededor del punto señalado.
            const cambio = this.zoomFactor / zoom - 1;
            const centroX = this.vistaSupermercado?.desplazamientoX || 0;
            const centroY = this.vistaSupermercado?.desplazamientoY || 0;
            this.desplazamientoZoomX += cambio * (ancla.x + centroX + this.desplazamientoZoomX);
            this.desplazamientoZoomY += cambio * (ancla.y + centroY + this.desplazamientoZoomY);
        }
        this.zoomFactor = zoom;
        this.limpiarVista();
    }
```

En Malla se añaden estas dos líneas después de la corrección óptica y antes de escalar la proyección:

```ts
this.projectionMatrix[8] += this.contexto.desplazamientoZoomX ?? 0;
this.projectionMatrix[9] += this.contexto.desplazamientoZoomY ?? 0;
```

Los dos desplazamientos comienzan en cero en cada nuevo TMotorTAG. Al salir se libera la escena como antes; al entrar de nuevo se recuperan los valores iniciales. La transformación de las fotos, la carga de atlas y la geometría se han comparado con el estado anterior y se conservan. No se añaden dependencias, mallas, polígonos, texturas o llamadas de dibujo.

## Verificación

Compilación móvil de producción y lint de los tres TypeScript modificados correctos. Las 22 comprobaciones del navegador cubren la configuración inicial; rueda real de acercar/alejar en tres alturas; giros 90°, 180° y -135° con inclinaciones 25°, 45° y 70°; canvas en viewports 390/768/1440 px, incluido el marco centrado con margen lateral; límites; pellizco; salida/reentrada; y selección real de un producto después de acercar hacia el cursor.

La deriva máxima observada del punto anclado fue 0.01725 píxeles CSS, con umbral de prueba 0.25 píxeles. Sin errores JavaScript ni WebGL. Se usan productos y fotos reales locales con escrituras de API bloqueadas, incluidos los registros de uso. Sin cambios en la base de datos o archivos de test permanentes.

Las pruebas se realizaron en este ordenador. El aspecto final responde al tamaño del canvas; la comprobación física en el teléfono y con el trackpad del usuario queda pendiente.

## Para probarlo

Recarga http://localhost:4201 y abre el supermercado. Sitúa el ratón sobre una estantería o foto y mueve la rueda. Acerca, aleja y gira: el punto señalado debe mantenerse bajo el cursor durante el zoom. Comprueba también el pellizco y tocar las fotos. Salir y entrar recupera el encuadre inicial.

[Vista inicial](./bocetos-redisenio/42-vista-inicial-frontal.png) · [Acercamiento hacia el cursor](./bocetos-redisenio/43-zoom-hacia-cursor.png) · [Evidencia](./vista-zoom-cursor-20261204.json).
