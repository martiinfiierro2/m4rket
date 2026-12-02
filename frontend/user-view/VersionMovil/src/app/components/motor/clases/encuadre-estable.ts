import { vec3 } from 'gl-matrix';

export const CAMPO_VISION = Math.PI / 4;
export const INCLINACION = 35 * Math.PI / 180;
const MARGEN = 1 / 1.08;

export interface VistaSupermercado {
    centro: vec3;
    posicion: vec3;
    desplazamientoX: number;
    desplazamientoY: number;
    distancia: number;
    lejano: number;
}

// Encuadra toda la órbita una vez por tamaño; el giro nunca modifica la cámara.
export function calcularVista(puntos: readonly vec3[], ancho: number, alto: number, reserva: readonly vec3[] = []): VistaSupermercado | null {
    if (!puntos.length || !Number.isFinite(ancho) || !Number.isFinite(alto) || ancho <= 0 || alto <= 0) return null;
    const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const p of puntos) for (let eje = 0; eje < 3; eje++) {
        if (!Number.isFinite(p[eje])) return null;
        min[eje] = Math.min(min[eje], p[eje]); max[eje] = Math.max(max[eje], p[eje]);
    }
    const centro = vec3.fromValues((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
    const relativos = puntos.map(p => vec3.subtract(vec3.create(), p, centro));
    // Los pines posibles reservan espacio sin alterar el centro de los muebles.
    const envolvente = [...relativos, ...reserva.map(p => vec3.subtract(vec3.create(), p, centro))];
    if (envolvente.some(p => !Array.from(p).every(Number.isFinite))) return null;
    const orbita = envolvente.map(p => ({ y: p[1], radio: Math.hypot(p[0], p[2]) }));
    const radio = Math.max(...orbita.map(p => p.radio));
    const seno = Math.sin(INCLINACION), coseno = Math.cos(INCLINACION);
    const ty = Math.tan(CAMPO_VISION / 2), tx = ty * ancho / alto;
    const distanciaOrbita = (sx: number, sy: number): number => {
        const horizontal = 1 / (tx * (MARGEN - Math.abs(sx)));
        const arriba = 1 / (ty * (MARGEN + sy)), abajo = 1 / (ty * (MARGEN - sy));
        let distancia = 1;
        for (const p of orbita) distancia = Math.max(distancia,
            seno * p.y + p.radio * Math.hypot(coseno, horizontal),
            (seno + coseno * arriba) * p.y + p.radio * Math.abs(-coseno + seno * arriba),
            (seno - coseno * abajo) * p.y + p.radio * Math.abs(-coseno - seno * abajo));
        return distancia;
    };
    let distancia = distanciaOrbita(0, 0), sx = 0, sy = 0;
    // Corrección óptica de la vista inicial, fija durante toda la rotación.
    for (let paso = 0; paso < 8; paso++) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const p of relativos) {
            const profundidad = distancia - seno * p[1] + coseno * p[2];
            const x = -p[0] / (tx * profundidad), y = (coseno * p[1] + seno * p[2]) / (ty * profundidad);
            minX = Math.min(minX, x); maxX = Math.max(maxX, x);
            minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        }
        sx = Math.max(-MARGEN / 2, Math.min(MARGEN / 2, (minX + maxX) / 2));
        sy = Math.max(-MARGEN / 2, Math.min(MARGEN / 2, (minY + maxY) / 2));
        distancia = distanciaOrbita(sx, sy);
    }
    return {
        centro, distancia,
        posicion: vec3.fromValues(centro[0], centro[1] + distancia * seno, centro[2] - distancia * coseno),
        desplazamientoX: sx, desplazamientoY: sy,
        lejano: Math.max(150, distancia + radio * 2 + max[1] - min[1] + 10)
    };
}
