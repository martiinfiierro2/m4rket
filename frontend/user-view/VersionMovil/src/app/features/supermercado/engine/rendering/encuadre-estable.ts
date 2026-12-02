import { vec3 } from 'gl-matrix';

export const CAMPO_VISION = Math.PI / 4;
export const INCLINACION = 35 * Math.PI / 180;
export const INCLINACION_MINIMA = 25 * Math.PI / 180;
export const INCLINACION_MAXIMA = 70 * Math.PI / 180;
const MARGEN = 1 / 1.08;

export interface VistaSupermercado {
    centro: vec3;
    posicion: vec3;
    desplazamientoX: number;
    desplazamientoY: number;
    distancia: number;
    lejano: number;
}

// Encuadra toda la órbita y el rango de inclinación una vez por tamaño.
export function calcularVista(puntos: readonly vec3[], ancho: number, alto: number, reserva: readonly vec3[] = [],
    rango: readonly [number, number] = [INCLINACION, INCLINACION]): VistaSupermercado | null {
    if (!puntos.length || !Number.isFinite(ancho) || !Number.isFinite(alto) || ancho <= 0 || alto <= 0) return null;
    const [minimo, maximo] = rango;
    if (!Number.isFinite(minimo) || !Number.isFinite(maximo) || minimo < 0 || maximo >= Math.PI / 2 || minimo > maximo) return null;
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
    // Solo la envolvente superior (altura, radio) puede limitar la proyección.
    const alturas = new Map<number, number>();
    for (const p of envolvente) alturas.set(p[1], Math.max(alturas.get(p[1]) || 0, Math.hypot(p[0], p[2])));
    const perfil = Array.from(alturas, ([y, radio]) => ({ y, radio })).sort((a, b) => a.y - b.y);
    const orbita: Array<{ y: number; radio: number }> = [];
    for (const p of perfil) {
        while (orbita.length >= 2) {
            const a = orbita[orbita.length - 2], b = orbita[orbita.length - 1];
            if ((b.y - a.y) * (p.radio - a.radio) - (b.radio - a.radio) * (p.y - a.y) < 0) break;
            orbita.pop();
        }
        orbita.push(p);
    }
    const radio = Math.max(...orbita.map(p => p.radio));
    const seno = Math.sin(INCLINACION), coseno = Math.cos(INCLINACION);
    const ty = Math.tan(CAMPO_VISION / 2), tx = ty * ancho / alto;
    const maximoAngular = (a: number, b: number): number => {
        const valor = (angulo: number) => a * Math.sin(angulo) + b * Math.cos(angulo);
        const critico = Math.atan2(a, b);
        return Math.max(valor(minimo), valor(maximo), critico >= minimo && critico <= maximo ? valor(critico) : -Infinity);
    };
    const distanciaOrbita = (sx: number, sy: number): number => {
        const horizontal = 1 / (tx * (MARGEN - Math.abs(sx)));
        const arriba = 1 / (ty * (MARGEN + sy)), abajo = 1 / (ty * (MARGEN - sy));
        let distancia = 1;
        for (const p of orbita) {
            const lateral = (angulo: number) => Math.sin(angulo) * p.y + p.radio * Math.hypot(Math.cos(angulo), horizontal);
            let extremo = Math.max(lateral(minimo), lateral(maximo));
            const argumento = p.y * Math.hypot(1, horizontal) / Math.hypot(p.radio, p.y);
            if (argumento >= 0 && argumento <= 1) {
                const critico = Math.asin(argumento);
                if (critico >= minimo && critico <= maximo) extremo = Math.max(extremo, lateral(critico));
            }
            distancia = Math.max(distancia, extremo,
                maximoAngular(p.y + p.radio * arriba, p.y * arriba - p.radio),
                maximoAngular(p.y - p.radio * arriba, p.y * arriba + p.radio),
                maximoAngular(p.y + p.radio * abajo, p.radio - p.y * abajo));
        }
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
