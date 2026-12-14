export type TipoEvento = 'buscado' | 'anadido' | 'eliminado' | 'comprado' | 'activo' | 'localizado' | 'qr' | 'secciones';
export type TipoProducto = Exclude<TipoEvento, 'activo' | 'secciones'>;
export interface Comparacion { actual: number; anterior: number; cambioPorcentaje: number | null; }
export interface DiaEstadisticas extends Record<TipoEvento, number> { fecha: string; usuarios: number; }
export interface UsoEstadisticas { tramos: number; tramosConDuracion: number; segundosTotales: number; usuarioDias: number; mediaTramo: number | null; mediaUsuarioDia: number | null; }
export interface ProductoEstadisticas { id: number; nombre: string; foto: string | null; categoria: string; conteos: Record<TipoProducto, number>; }
export interface PanelEstadisticas {
  periodo: { inicio: string; fin: string; dias: number; anterior: { inicio: string; fin: string } };
  indicadores: Record<TipoEvento, Comparacion>;
  usuarios: Comparacion;
  uso: { actual: UsoEstadisticas; anterior: UsoEstadisticas };
  relacionComprasAltas: number | null;
  diario: DiaEstadisticas[];
  productos: ProductoEstadisticas[];
  zonas: { filas: Array<{ referencia: string; consultas: number; porcentaje: number }>; asociaciones: number; consultas: number; consultasSinUbicacion: number; consultasConUbicacion: number };
}
