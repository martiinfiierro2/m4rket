export interface ProductoDelGrupo { idProducto: number; nombre: string; foto: string; comprado: boolean; }
export type ObjetivoPicking = { tipo: 'producto'; idProducto: number; idUbicacion: number } |
  { tipo: 'grupo' | 'cerrar'; idUbicacion: number };
export interface AreaPines { izquierda: number; derecha: number; arriba: number; abajo: number; }
export interface AnclaFoto { x: number; y: number; ancho: number; alto: number; }
export interface AjusteFoto { x: number; y: number; tamano?: number; profundidad?: number; giro?: number; }
export interface TexturaGenerada { clave: string; lienzo: HTMLCanvasElement; revision: number; }

// Distribuye todos los productos: elige las columnas que permiten las fotos más grandes.
export function distribucion(total: number, area: AreaPines) {
  const cantidad = Math.max(1, total);
  const ancho = Math.max(1, area.derecha - area.izquierda - 40);
  const alto = Math.max(1, area.abajo - area.arriba - 64);
  const preferidas = cantidad <= 3 ? cantidad : Math.ceil(Math.sqrt(cantidad));
  let columnas = 1, filas = cantidad, lado = 0;
  for (let cols = 1; cols <= cantidad; cols++) {
    const rows = Math.ceil(cantidad / cols);
    const size = Math.min(74, (ancho - (cols - 1) * 10) / cols, (alto - (rows - 1) * 10) / rows);
    if (size > lado + .01 || size > 0 && Math.abs(size - lado) <= .01 && Math.abs(cols - preferidas) < Math.abs(columnas - preferidas)) {
      columnas = cols; filas = rows; lado = size;
    }
  }
  lado = Math.max(1, lado);
  return { columnas, filas, lado, ancho: columnas * lado + (columnas - 1) * 10,
    alto: filas * lado + (filas - 1) * 10 };
}

export function colocarEnGrupo(total: number, abierto: boolean, rol: string, indice: number, ancla: AnclaFoto, area: AreaPines): AjusteFoto {
  if (!abierto) {
    const paso = 4, capasDetras = Math.min(2, total - 1);
    if (rol === 'contador') return { x: ancla.ancho * .45 + paso * capasDetras + 4,
      y: -ancla.alto * .45 - paso * capasDetras - 8, tamano: 28, profundidad: .18 };
    return { x: indice * paso, y: -indice * paso, profundidad: -.05 * indice };
  }
  const d = distribucion(total, area);
  const limitar = (n: number, min: number, max: number) => max < min ? (min + max) / 2 : Math.max(min, Math.min(max, n));
  const centroX = limitar(ancla.x, area.izquierda + d.ancho / 2 + 20, area.derecha - d.ancho / 2 - 20);
  const centroY = limitar(ancla.y, area.arriba + d.alto / 2 + 52, area.abajo - d.alto / 2 - 12);
  const x = centroX - ancla.x, y = centroY - ancla.y;
  if (rol === 'contador') return { x: x + d.ancho / 2 - 4, y: y - d.alto / 2 - 28, tamano: 44, profundidad: .18 };
  const col = indice % d.columnas, fila = Math.floor(indice / d.columnas);
  const columnasFila = Math.min(d.columnas, total - fila * d.columnas);
  return { x: x + (col - (columnasFila - 1) / 2) * (d.lado + 10),
    y: y + (fila - (d.filas - 1) / 2) * (d.lado + 10), tamano: d.lado, profundidad: .12 };
}

export function rotular(textura: TexturaGenerada, texto: string, cerrar = false): void {
  const ctx = textura.lienzo.getContext('2d');
  if (!ctx) throw new Error('No se pudo preparar el contador del supermercado.');
  const lado = textura.lienzo.width;
  ctx.clearRect(0, 0, lado, lado); ctx.fillStyle = '#214b42';
  ctx.beginPath(); ctx.arc(lado / 2, lado / 2, lado / 2 - 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fcfbf7'; ctx.lineWidth = 6; ctx.stroke();
  if (cerrar) {
    ctx.beginPath(); ctx.moveTo(lado * .33, lado * .33); ctx.lineTo(lado * .67, lado * .67);
    ctx.moveTo(lado * .67, lado * .33); ctx.lineTo(lado * .33, lado * .67);
    ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  } else {
    ctx.fillStyle = '#fff'; ctx.font = '600 ' + (texto.length > 3 ? 36 : 52) + 'px Roboto, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(texto, lado / 2, lado / 2 + 2);
  }
  textura.revision++;
}
