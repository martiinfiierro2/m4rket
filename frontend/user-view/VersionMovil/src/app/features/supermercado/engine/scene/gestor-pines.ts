import { mat4, vec3 } from 'gl-matrix';
import { TNodo } from './TNodo';
import { TMotorTAG } from './TMotorTAG';
import { AnclaFoto, AreaPines, colocarEnGrupo, ObjetivoPicking, ProductoDelGrupo, rotular, TexturaGenerada } from './grupos-pines';

interface ModeloPin { nodo: TNodo; picking: number; rotulo?: TexturaGenerada; texto?: string; }
export interface GrupoPines {
  idUbicacion: number; indiceMueble: number; productos: Map<number, ProductoDelGrupo>;
  fotos: Map<number, ModeloPin>; rotulos: Map<string, ModeloPin>;
}

export class GestorPinesAgrupados {
  readonly grupos = new Map<number, GrupoPines>();
  readonly objetivosPicking = new Map<number, ObjetivoPicking>();
  readonly nodosPorProducto = new Map<number, Set<TNodo>>();
  grupoAbierto: number | null = null;
  private productoUbicacion = new Map<number, number>();
  private versiones = new Map<number, number>();
  private ordenProductos = new Map<number, number>();
  private siguienteOrden = 0;
  private siguientePicking = 1;
  private secuencia = 0;
  private trabajo: Promise<void> = Promise.resolve();
  private cerrado = false;

  constructor(private contexto: TMotorTAG, private muebles: TNodo[], private matriz: (indice: number) => mat4,
    private leerProducto: (id: string) => Promise<any>, private area: () => AreaPines) {}

  private vigente(): boolean { return !this.cerrado && !this.contexto.destruido; }
  private encolar(tarea: () => Promise<void>): Promise<void> {
    this.trabajo = this.trabajo.then(async () => { if (this.vigente()) await tarea(); }, async () => { if (this.vigente()) await tarea(); });
    return this.trabajo;
  }
  async crear(lista: Array<{ id: string; estado: boolean }>): Promise<void> {
    const afectados = new Set<number>();
    await Promise.all(lista.map(async item => {
      const id = Number(item.id), version = (this.versiones.get(id) || 0) + 1;
      this.versiones.set(id, version);
      // Reservar el orden antes de esperar a la API, que puede responder desordenada.
      if (!this.ordenProductos.has(id)) this.ordenProductos.set(id, this.siguienteOrden++);
      const respuesta = await this.leerProducto(String(id));
      if (!this.vigente() || this.versiones.get(id) !== version) return;
      const producto = respuesta?.productos, ubicacion = producto?.Ubicacions?.[0];
      const indice = ubicacion && /^[A-E]$/.test(ubicacion.referencia) && Number.isInteger(ubicacion.posicion) && ubicacion.posicion >= 0 && ubicacion.posicion <= 9 && (ubicacion.referencia !== 'E' || ubicacion.posicion === 0) ?
        (ubicacion.referencia.charCodeAt(0) - 65) * 10 + ubicacion.posicion : -1;
      const anterior = this.productoUbicacion.get(id);
      if (anterior !== undefined && anterior !== ubicacion?.id) { this.quitarProducto(id); afectados.add(anterior); }
      if (!producto || !ubicacion || !this.muebles[indice]) return;
      let grupo = this.grupos.get(ubicacion.id);
      if (!grupo) {
        grupo = { idUbicacion: ubicacion.id, indiceMueble: indice, productos: new Map(), fotos: new Map(), rotulos: new Map() };
        this.grupos.set(ubicacion.id, grupo);
      }
      grupo.productos.set(id, { idProducto: id, nombre: producto.nombre || 'Producto', foto: producto.foto || 'no-imagen.png', comprado: !!item.estado });
      this.productoUbicacion.set(id, grupo.idUbicacion); afectados.add(grupo.idUbicacion);
    }));
    await this.encolar(async () => { for (const id of afectados) await this.actualizar(id); });
  }
  private quitarProducto(id: number): number | undefined {
    const ubicacion = this.productoUbicacion.get(id), grupo = this.grupos.get(ubicacion!);
    this.productoUbicacion.delete(id); this.nodosPorProducto.delete(id);
    if (grupo) { grupo.productos.delete(id); const foto = grupo.fotos.get(id); if (foto) this.destruirModelo(foto); grupo.fotos.delete(id); }
    return ubicacion;
  }
  eliminar(id: number): Promise<void> {
    this.versiones.set(id, (this.versiones.get(id) || 0) + 1);
    const ubicacion = this.quitarProducto(id);
    this.ordenProductos.delete(id);
    return this.encolar(async () => { if (ubicacion !== undefined) await this.actualizar(ubicacion); });
  }
  comprado(id: number, estado: boolean): Promise<void> {
    const grupo = this.grupos.get(this.productoUbicacion.get(id)!); const producto = grupo?.productos.get(id);
    if (producto) producto.comprado = estado;
    return this.encolar(async () => { if (grupo) await this.actualizar(grupo.idUbicacion); });
  }
  async eliminarComprados(): Promise<void> {
    await Promise.all([...this.grupos.values()].flatMap(g => [...g.productos.values()].filter(p => p.comprado).map(p => this.eliminar(p.idProducto))));
  }
  vaciar(): void {
    for (const id of this.versiones.keys()) this.versiones.set(id, this.versiones.get(id)! + 1);
    for (const g of this.grupos.values()) for (const m of [...g.fotos.values(), ...g.rotulos.values()]) this.destruirModelo(m);
    this.ordenProductos.clear(); this.siguienteOrden = 0;
    this.grupos.clear(); this.objetivosPicking.clear(); this.nodosPorProducto.clear(); this.productoUbicacion.clear(); this.grupoAbierto = null; this.limpiarImagen();
  }
  liberar(): void { this.cerrado = true; this.vaciar(); }
  async cerrar(): Promise<void> {
    const anterior = this.grupoAbierto; this.grupoAbierto = null;
    await this.encolar(async () => { if (anterior !== null) await this.actualizar(anterior); });
  }
  async interactuar(id: number): Promise<number | null> {
    const objetivo = this.objetivosPicking.get(id);
    if (!objetivo) { await this.cerrar(); return null; }
    if (objetivo.tipo === 'cerrar') { await this.cerrar(); return null; }
    if (objetivo.tipo === 'producto') { await this.cerrar(); return objetivo.idProducto; }
    const anterior = this.grupoAbierto, grupo = this.grupos.get(objetivo.idUbicacion);
    if (!grupo) return null;
    this.grupoAbierto = anterior === grupo.idUbicacion ? null : grupo.idUbicacion;
    await this.encolar(async () => {
      if (anterior !== null && anterior !== this.grupoAbierto) await this.actualizar(anterior);
      await this.actualizar(grupo.idUbicacion);
    });
    return null;
  }
  nombre(id: number): string {
    const o = this.objetivosPicking.get(id), g = o && this.grupos.get(o.idUbicacion);
    if (!o || !g) return '';
    return o.tipo === 'producto' ? g.productos.get(o.idProducto)?.nombre || '' :
      o.tipo === 'cerrar' ? 'Cerrar productos' : g.productos.size + ' productos';
  }
  redimensionar(): Promise<void> { return this.encolar(async () => { if (this.grupoAbierto !== null) await this.actualizar(this.grupoAbierto); }); }

  private limpiarImagen(): void {
    const gl = this.contexto.gl; if (gl && !this.contexto.destruido) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  }
  private destruirModelo(modelo: ModeloPin): void {
    this.objetivosPicking.delete(modelo.picking);
    const recurso = modelo.nodo.getEntidad().getRecursoMalla(); recurso.liberar();
    void this.contexto.gestorRecursos.borrarRecursos(recurso, null, recurso.getNombre(), '');
    void modelo.nodo.getPadre()?.eliminarHijo(modelo.nodo);
    this.limpiarImagen();
    const indice = this.contexto.nodos.indexOf(modelo.nodo); if (indice >= 0) this.contexto.nodos.splice(indice, 1);
  }
  private async modelo(grupo: GrupoPines, clave: string | number, foto?: string): Promise<ModeloPin | null> {
    const mapa = typeof clave === 'number' ? grupo.fotos : grupo.rotulos;
    const existente = (mapa as Map<any, ModeloPin>).get(clave); if (existente) return existente;
    const picking = this.siguientePicking++;
    let rotulo: TexturaGenerada | undefined;
    if (!foto) { const lienzo = document.createElement('canvas'); lienzo.width = lienzo.height = 128; rotulo = { clave: 'grupo-' + grupo.idUbicacion + '-' + clave, lienzo, revision: 0 }; }
    const nodo = await this.contexto.crearModelo(this.muebles[grupo.indiceMueble], vec3.create(), vec3.create(), vec3.fromValues(1,1,1),
      'pin-grupo-' + this.secuencia++ + '.obj', 'malla', rotulo || foto, picking, false);
    const modelo = { nodo, picking, rotulo };
    if (!this.vigente() || this.grupos.get(grupo.idUbicacion) !== grupo || typeof clave === 'number' && !grupo.productos.has(clave)) { this.destruirModelo(modelo); return null; }
    await nodo.setMatrizTransf(this.matriz(grupo.indiceMueble));
    (mapa as Map<any, ModeloPin>).set(clave, modelo);
    if (typeof clave === 'number') this.nodosPorProducto.set(clave, new Set([nodo]));
    return modelo;
  }
  private mostrar(modelo: ModeloPin, objetivo: ObjetivoPicking, grupo: GrupoPines, rol: string, indice: number, comprado = false): void {
    this.objetivosPicking.set(modelo.picking, objetivo);
    void modelo.nodo.setComprado(comprado); void modelo.nodo.setDibujar(true);
    for (const malla of modelo.nodo.getEntidad().getRecursoMalla().mallas) {
      malla.pinEnPrimerPlano = this.grupoAbierto === grupo.idUbicacion;
      malla.capaPila = !malla.pinEnPrimerPlano && rol === 'portada' && grupo.productos.size > 1;
      malla.disposicionPin = (ancla: AnclaFoto) => colocarEnGrupo(grupo.productos.size, this.grupoAbierto === grupo.idUbicacion, rol, indice, ancla, this.area());
    }
  }
  private async rotulo(grupo: GrupoPines, rol: string, texto: string, tipo: 'grupo' | 'cerrar' = 'grupo'): Promise<void> {
    const m = await this.modelo(grupo, rol); if (!m) return;
    if (m.texto !== texto) { rotular(m.rotulo!, texto, tipo === 'cerrar'); m.texto = texto; }
    this.mostrar(m, { tipo, idUbicacion: grupo.idUbicacion }, grupo, rol, 0);
  }
  private async actualizar(id: number): Promise<void> {
    const g = this.grupos.get(id); if (!g || !this.vigente()) return;
    for (const m of [...g.fotos.values(), ...g.rotulos.values()]) { void m.nodo.setDibujar(false); this.objetivosPicking.delete(m.picking); }
    const productos = [...g.productos.values()].sort((a,b) => this.ordenProductos.get(a.idProducto)! - this.ordenProductos.get(b.idProducto)!);
    if (!productos.length) { for (const m of g.rotulos.values()) this.destruirModelo(m); this.grupos.delete(id); if (this.grupoAbierto === id) this.grupoAbierto = null; return; }
    if (productos.length === 1 && this.grupoAbierto === id) this.grupoAbierto = null;
    const abierto = this.grupoAbierto === id;
    // Cerrada, la pila pone delante los pendientes y detrás los comprados, cada tarjeta con su propio estado:
    // así se ve en verde lo ya comprado sin abrirla, y la portada solo queda en verde cuando está todo.
    const visibles = abierto ? productos : [...productos].sort((a, b) => Number(a.comprado) - Number(b.comprado)).slice(0, 3);
    // Dibujar del fondo hacia la portada; el primero añadido queda delante.
    for (let i = visibles.length - 1; i >= 0; i--) {
      const p = visibles[i], m = await this.modelo(g, p.idProducto, p.foto); if (!m) continue;
      const objetivo: ObjetivoPicking = abierto || productos.length === 1 ? { tipo:'producto', idProducto:p.idProducto, idUbicacion:id } : { tipo:'grupo', idUbicacion:id };
      this.mostrar(m, objetivo, g, abierto ? 'producto' : 'portada', i, p.comprado);
    }
    if (productos.length > 1) await this.rotulo(g, 'contador', abierto ? 'cerrar' : String(productos.length), abierto ? 'cerrar' : 'grupo');
    if (this.vigente() && this.grupos.get(id) === g) {
      await this.muebles[g.indiceMueble].recorrer(this.muebles[g.indiceMueble].getPadre()?.getMatrizTransf() || mat4.create());
      this.limpiarImagen();
    }
  }
}
