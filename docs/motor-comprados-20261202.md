# Máscara verde de productos comprados — 02/12/2026

El aspecto claro aprobado se publicó primero en origin/local, commit `b11102d9`. La máscara está aprobada por el usuario, con commit y push autorizados. La orientación de las imágenes se conserva; el usuario la revisará por su cuenta.

El recuadro completo del producto comprado lleva una capa verde #429c62 al 55 %, incluido el fondo blanco. Las zonas transparentes del PNG se componen sobre blanco antes de aplicar el filtro. Desmarcarlo recupera exactamente la imagen y la transparencia originales. Se añade un contorno verde pino #214b42 y una insignia circular con verificación blanca en una esquina. Solo se aplica a los pines del supermercado; conserva las fotos de la ficha y los materiales del mobiliario.

## Código y motivo

En TNodo.ts, el estado ya existía pero no llegaba al dibujo. Se propaga a sus mallas y se vuelve a aplicar al asignar la entidad, porque al recuperar la escena el estado se asigna antes que la entidad:

```ts
async setComprado(comprado: boolean | null) {
    this.comprado = comprado;
    const recurso = this.entidad?.getRecursoMalla?.();
    for (const malla of recurso?.mallas || []) malla.comprado = comprado === true;
}

async setEntidad(entidadAnyadir: any) {
    this.entidad = entidadAnyadir;
    await this.setComprado(this.comprado);
}
```

En Malla.ts, cada instancia conserva el estado y lo envía al programa visual en cada dibujo. Se envían true y false para que el estado de un pin no se arrastre al siguiente:

```ts
public comprado = false;

// Dentro del dibujo con el programa principal:
this.gl.uniform1i(this.gl.getUniformLocation(infoPrgram, 'uComprado'), this.comprado ? 1 : 0);
```

En fragmentShader.glsl, el nuevo uniform activa la mezcla solo sobre las fotografías. La iluminación del mobiliario y el shader de selección se conservan:

```glsl
uniform bool uComprado;

float distanciaSegmento(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
    return length(p - (a + t * ab));
}

if (uEsFotografia) {
        if (!uComprado) {
            gl_FragColor = texel;
            return;
        }
        // El filtro cubre también el fondo blanco o transparente del recuadro.
        vec3 base = mix(vec3(1.0), texel.rgb, texel.a);
        vec3 foto = mix(base, vec3(0.258824, 0.611765, 0.384314), 0.55);
        vec3 pino = vec3(0.129412, 0.294118, 0.258824);
        vec2 uv = clamp(TextureCoord, vec2(0.0), vec2(1.0));
        float distanciaBorde = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
        float borde = 1.0 - smoothstep(0.045, 0.065, distanciaBorde);
        foto = mix(foto, pino, borde);

        // Insignia y verificación dibujadas sobre la foto, sin otra textura ni geometría.
        float insignia = 1.0 - smoothstep(0.17, 0.19, length(uv - vec2(0.77, 0.23)));
        foto = mix(foto, pino, insignia);
        float trazo = min(
            distanciaSegmento(uv, vec2(0.68, 0.23), vec2(0.75, 0.30)),
            distanciaSegmento(uv, vec2(0.75, 0.30), vec2(0.86, 0.15))
        );
        float marca = 1.0 - smoothstep(0.02, 0.035, trazo);
        foto = mix(foto, vec3(1.0), marca);
        gl_FragColor = vec4(foto, 1.0);
        return;
    }
```

El filtro cubre el rectángulo completo, no solo la silueta de la fotografía. El contorno sigue los límites UV de la imagen; la verificación se dibuja con dos segmentos blancos dentro de una insignia circular. Sus bordes se suavizan con smoothstep. Al estar comprado, el fondo del recuadro es opaco y verde claro; lo semitransparente es la capa verde sobre la foto. Sin comprar se conserva el alfa original. No necesita otra imagen, una descarga, otro objeto ni un pase adicional de dibujo.

## Verificación

Build móvil de producción correcto y 17 comprobaciones repetidas por Playwright CLI con API simulada, sin acceder a MariaDB. Este refuerzo visual cambia únicamente el shader; TNodo y Malla conservan el código ya verificado con lint y 28 pruebas existentes de mallas/estructuras.

Comprobados dos productos con estados diferentes, marcado confirmado, desmarcado, persistencia al recargar la lista, fallo de escritura, contador, 41 ubicaciones, selección táctil y conservación de recursos/cámara. Un fallo del servidor no aplica una máscara a una compra que no se ha guardado.

En la vista inicial de 390 × 844 se inspeccionan 115 píxeles interiores del pin: 99 coinciden con la mezcla verde al 55 %, 13 muestran el verde pino del contorno/insignia y 3 muestran la marca blanca. La muestra incluye 68 píxeles de fondo blanco o transparente. Son recuentos de esa captura, no una garantía de legibilidad con cualquier zoom. El recuadro comprado tiene alfa 1; al desmarcar se restaura el alfa original. Solo cambian el pin y 38 píxeles de su borde suavizado; fuera de ese contorno no cambian el mobiliario ni el otro producto. Desmarcar restaura el fotograma original exactamente. El pase de selección queda idéntico antes y después y el toque táctil emulado sigue abriendo el producto correcto. No se recrean texturas ni buffers al cambiar el estado.

El detector de diseño se ejecuta una vez y no devuelve avisos. Prueba en un teléfono físico pendiente. Los scripts temporales de comprobación se eliminan al terminar; no se añaden tests ni dependencias al proyecto.

## Capturas y prueba manual

[Antes](./bocetos-mapa/comprados-antes.png), [después](./bocetos-mapa/comprados-verde.png) y [detalle con zoom](./bocetos-mapa/comprados-detalle.png). Las patatas ya estaban compradas al iniciar la prueba; al marcar el chocolate el contador pasa de 1 de 2 a 2 de 2. El detalle usa zoom y desplazamiento solo en el navegador de pruebas; conserva la cámara inicial del código.

[Evidencia completa](./motor-comprados-20261202.json).

En http://127.0.0.1:4201/home abre un producto de tu lista, pulsa «Marcar como comprado» y cierra su ficha: su pin debe tener la máscara verde. Si pulsas «Comprado» para desmarcarlo, recupera sus colores. Si recargas con la compra guardada, conserva la máscara.

Se mantienen cámara, tamaño estable frente al drawer, apariencia clara, modelos, texturas originales, iluminación, selección y peticiones. Se conserva la edición previa del usuario en README_LOCAL.md.
