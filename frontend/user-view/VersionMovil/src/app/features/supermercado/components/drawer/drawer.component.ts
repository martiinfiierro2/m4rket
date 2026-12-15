import { Component, ElementRef, ViewChild, AfterViewInit, OnInit, OnDestroy, Inject, NgZone } from '@angular/core';
import type { Gesture } from '@ionic/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject, Subscription, firstValueFrom, takeUntil } from 'rxjs';
import { GestureController, Platform } from '@ionic/angular';
import { ProductosService } from 'src/app/core/services/productos.service';
import { EstadisticasService } from 'src/app/core/services/estadisticas.service';
import { ModeloService } from '../../services/modelo.service';
import { MotorComponent } from '../motor/motor.component';
import { TRecursoMalla } from '../../engine/resources/TRecursoMalla';

import { trigger, transition, style, animate } from '@angular/animations';
import { environment } from 'src/environments/environment';
import * as echarts from 'echarts';
import { HomePage } from '../../pages/home/home.page';
import { Malla } from '../../engine/rendering/Malla';
import { RotacionService } from '../../services/rotacion.service';
import { MotorService } from '../../services/motor.service';

export interface En_ubicacion {
  id: number;
  idProd: number;
  idUbi: number;
  fecha_ini: Date;
  fecha_fin: Date;
}

export interface Ubicaciones {
  id: number;
  referencia: string;
  posicion: number;
  en_ubicacion: En_ubicacion;
}

export interface Promociones {
  id: number;
  nombre: string;
  fecha_ini: Date;
  fecha_fin: Date;
  id_tipoPromo: number;
  en_promocion: en_Promocion;
}

export interface en_Promocion {
  id: string;
  fecha: string;
  precio: Float32Array;
  idPromo: number;
  idProd: number;
}

interface lista {
  id: string;
  estado: boolean;
}

interface Stats {
  nombre: string;
  idProd: number;
  fecha: Date;
  id_usuario: string;
  tiempo_uso: number;
}

export interface Producto {
  id: string;
  nombre: string;
  marca: string;
  categoria: string;
  stock: number;
  valor_energetico: Float32Array;
  grasas: Float32Array;
  grasas_saturadas: Float32Array;
  hidratos_carbono: Float32Array;
  azucares: Float32Array;
  fibra: Float32Array;
  proteina: Float32Array;
  sal: Float32Array;
  precio_kg: Float32Array;
  ingredientes: string;
  foto: string;
  precio: Float32Array;
  enListaCompra: boolean;
  idLista: string;
  cantidad: number;
  comprado: boolean;
  //Ubicacions: Ubicaciones[]
  Promocions: Promociones[];
}

export interface ListaCompra {
  id: string;
  idUsu: string;
  idProd: string;
  fecha: string | null;
  cantidad: number;
  comprado: boolean;
}

export class DatosContadores {
  nombre: string = "";
  precio: number = 0;
  id: string = "";
  foto: string = "";
}

@Component({
  selector: 'app-drawer',
  templateUrl: './drawer.component.html',
  styleUrls: ['./drawer.component.scss'],
  animations: [
    trigger('fadeAnimation', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('0.3s', style({ opacity: 1 })),
      ]),
    ]),
  ],
})
export class DrawerComponent implements AfterViewInit, OnInit, OnDestroy {
  @ViewChild('drawer', { read: ElementRef }) drawer!: ElementRef;
  @ViewChild('buscadorSuperior', { read: ElementRef }) buscadorSuperior!: ElementRef<HTMLElement>;
  @ViewChild('tirador', { read: ElementRef }) tirador!: ElementRef<HTMLButtonElement>;
  // @Output('openStateChanged') openState: EventEmitter<boolean> = new EventEmitter();
  @ViewChild('lista', { read: ElementRef }) lista!: ElementRef;
  // La lista y la ficha comparten esta zona con scroll: la ficha empieza arriba y, al cerrarla, la lista vuelve a donde estaba.
  @ViewChild('contenidoDrawer', { read: ElementRef }) contenidoDrawer?: ElementRef<HTMLElement>;
  private scrollLista = 0;
  // Altura del panel antes de abrir la ficha: al cerrarla con la X se vuelve a ella.
  private posicionAntesFicha?: number;

  isOpen = false;
  openHeight = 0;
  isMiddle = false;
  position = 3;

  public avisoError = '';
  public buscando = false;
  private destruido = false;
  private readonly destruir$ = new Subject<void>();
  private gesto?: Gesture;
  private animacionDrawer?: Animation;
  private inicioArrastre = 0;
  private bloquearClickHasta = 0;
  private posicionY = 0;
  private readonly limpiarEventos: Array<() => void> = [];
  private busquedaPendiente?: Subscription;
  private fichaPendiente?: Subscription;
  private versionFavoritos = 0;
  private versionLista = 0;
  private grafico?: echarts.ECharts;
  private frameGrafico: number | null = null;
  private colaCambios: Promise<void> = Promise.resolve();
  private cerrandoSesion = false;

  private readonly moneda = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

  formatearPrecio(valor: unknown): string {
    const numero = valor == null || valor === '' ? NaN : Number(valor);
    return Number.isFinite(numero) ? this.moneda.format(numero) : 'Precio no disponible';
  }

  //PRODUCTO SELECCIONADO
  productoSelect: Producto | null = null;
  dispo: string = '';
  seleccionado: boolean = false;
  listaCompra: ListaCompra[] = [];
  productosLista: Producto[] = [];

  totalProductos: number = 0;
  totalComprados: number = 0;
  //MODELO
  modeloService = new ModeloService();

  //Para crearPines
  nuevoPin!: lista[];

  //Más buscados
  masBuscados: DatosContadores[] = [];
  buscados: DatosContadores[] = [];
  favoritos: Producto[] = [];

  fechaInicio: string = "";
  fechaFin: string = "";

  async fechasDefecto() {
    const hoy = new Date();
    const fechaInicio = new Date(hoy);
    const fechaFin = new Date(hoy);

    fechaInicio.setDate(fechaInicio.getDate() - 29);

    this.fechaInicio = fechaInicio.toISOString().split('T')[0];
    this.fechaFin = fechaFin.toISOString().split('T')[0];

    await this.getContadoresMasBuscados();
  }

  async getContadoresMasBuscados() {
    if (!this.fechaInicio || !this.fechaFin || this.destruido) return;
    const version = ++this.versionFavoritos;
    try {
      const res = await this.leer(this.estadisticasService.getCountBuscadosFecha(this.fechaInicio, this.fechaFin, this.idUsu));
      const ids = [...new Set((res.datosContadores || []).map((item: any) => String(item.idProd)))];
      const productos = await Promise.all(ids.map(id => this.leer(this.productosService.getProductoId(String(id)))));
      if (this.destruido || version !== this.versionFavoritos) return;
      this.favoritos = productos.map(respuesta => respuesta.productos).filter(Boolean);
      this.buscados = this.favoritos.map(producto => Object.assign(new DatosContadores(), {
        id: producto.id, nombre: producto.nombre, precio: Number(producto.precio), foto: producto.foto
      }));
      this.compararListaFavoritos();
    } catch {
      if (!this.destruido && version === this.versionFavoritos) this.avisoError = 'No se han podido cargar tus productos favoritos.';
    }
  }

  compararListaFavoritos() {
    this.aplicarLista(this.favoritos);
  }

  //VARIABLES FOTO
  urlFotoProducto = environment.base_url + '/uploads/fotoproducto/';

  @ViewChild(Malla) malla!: Malla;

  constructor(
    private plt: Platform,
    private gestureCtrl: GestureController,
    private productosService: ProductosService,
    private estadisticasService: EstadisticasService,
    private rotacionService: RotacionService,
    private homeService: HomePage,
    @Inject(MotorService) private motorServicio: MotorService,
    private zona: NgZone
  ) {}

  private leer<T>(peticion: Observable<T>): Promise<T> {
    return firstValueFrom(peticion.pipe(takeUntil(this.destruir$)));
  }

  private aplicarLista(productos: Producto[]) {
    const porProducto = new Map(this.listaCompra.map(item => [Number(item.idProd), item]));
    for (const producto of productos) {
      const linea = porProducto.get(Number(producto.id));
      producto.enListaCompra = !!linea;
      producto.cantidad = linea?.cantidad ?? 0;
      producto.idLista = linea?.id ?? '';
      producto.comprado = !!linea?.comprado;
    }
  }

  private ejecutarCambio(cambio: () => Promise<void>): Promise<void> {
    this.colaCambios = this.colaCambios.then(async () => {
      if (this.destruido) return;
      this.avisoError = '';
      try {
        await cambio();
      } catch (error) {
        if (!this.destruido) {
          // 429: la API indica cuánto hay que esperar.
          this.avisoError = error instanceof HttpErrorResponse && error.status === 429
            ? error.error.msg
            : 'No se ha podido actualizar tu lista. Inténtalo de nuevo.';
          try { await this.getListaCompraUsu(); } catch { /* Se conserva el aviso. */ }
        }
      }
    });
    return this.colaCambios;
  }

  borrarProductosCompradosEnServidor(): Promise<void> {
    return this.ejecutarCambio(async () => {
      await this.getListaCompraUsu();
      for (const producto of this.listaCompra.filter(item => item.comprado)) {
        await this.leer(this.productosService.deleteListaCompra(producto.id));
        this.motorServicio.getMotor()?.eliminarPin(Number(producto.idProd));
      }
      await this.getListaCompraUsu();
      await this.getContadoresMasBuscados();
      if (this.productoSelect && !this.productoSelect.enListaCompra) this.EliminarProductoSelect();
    });
  }

  borrarTodaLaLista(): Promise<void> {
    return this.ejecutarCambio(async () => {
      await this.getListaCompraUsu();
      for (const producto of this.listaCompra) {
        await this.leer(this.productosService.deleteListaCompra(producto.id));
        this.motorServicio.getMotor()?.eliminarPin(Number(producto.idProd));
      }
      await this.getListaCompraUsu();
      await this.getContadoresMasBuscados();
      if (this.productoSelect) this.EliminarProductoSelect();
    });
  }

  ngAfterViewInit(): void {
    this.actualizarAlturas();
    this.gesto = this.gestureCtrl.create({
      el: this.tirador.nativeElement,
      gestureName: 'drawer-supermercado', direction: 'y', threshold: 8,
      onStart: () => {
        this.inicioArrastre = this.leerPosicion();
        this.posicionY = this.inicioArrastre;
        this.animacionDrawer?.cancel();
        this.animacionDrawer = undefined;
        this.drawer.nativeElement.style.transform = this.transformacion(this.inicioArrastre);
      },
      onMove: ev => {
        const y = Math.max(this.alturaPosicion(1), Math.min(this.alturaPosicion(3), this.inicioArrastre + ev.deltaY));
        this.posicionY = y;
        this.drawer.nativeElement.style.height = this.openHeight * 100 - y + 'px';
        this.drawer.nativeElement.style.transform = this.transformacion(y);
      },
      onEnd: ev => {
        this.bloquearClickHasta = performance.now() + 200;
        const proyectada = this.inicioArrastre + ev.deltaY + ev.velocityY * 120;
        const posiciones = [1, 2, 3];
        const destino = posiciones.reduce((mejor, posicion) =>
          Math.abs(this.alturaPosicion(posicion) - proyectada) < Math.abs(this.alturaPosicion(mejor) - proyectada) ? posicion : mejor);
        this.zona.run(() => this.toggleDrawer2(destino));
      }
    });
    this.gesto.enable(true);
    const cabecera = new ResizeObserver(() => this.zona.run(() => this.actualizarAlturas()));
    cabecera.observe(this.buscadorSuperior.nativeElement);
    this.limpiarEventos.push(() => cabecera.disconnect());
    const redimensionar = () => this.zona.run(() => this.actualizarAlturas());
    window.addEventListener('resize', redimensionar);
    window.visualViewport?.addEventListener('resize', redimensionar);
    this.limpiarEventos.push(() => window.removeEventListener('resize', redimensionar),
      () => window.visualViewport?.removeEventListener('resize', redimensionar));
  }

  private transformacion(y: number): string {
    return 'translate3d(0, ' + y + 'px, 0)';
  }

  private alturaPosicion(posicion: number): number {
    const alto = this.openHeight * 100;
    const marco = this.drawer.nativeElement.closest('ion-app')?.getBoundingClientRect();
    const buscador = this.buscadorSuperior.nativeElement.getBoundingClientRect();
    const superior = Math.max(0, Math.min(buscador.bottom - (marco?.top || 0) + 6, alto - 72));
    const inferior = Math.max(superior, alto - Math.min(212, alto * 0.3));
    return posicion === 1 ? superior : posicion === 2 ? Math.max(superior, Math.min(inferior, alto * 0.52)) : inferior;
  }

  private leerPosicion(): number {
    const transform = getComputedStyle(this.drawer.nativeElement).transform;
    return transform && transform !== 'none' ? new DOMMatrixReadOnly(transform).m42 : this.posicionY;
  }

  private actualizarAlturas(): void {
    if (this.destruido || !this.drawer) return;
    const marco = this.drawer.nativeElement.closest('ion-app') as HTMLElement | null;
    const alto = marco?.clientHeight || this.plt.height();
    this.openHeight = Math.min(alto, window.visualViewport?.height || alto) / 100;
    this.toggleDrawer2(this.position, false);
    this.grafico?.resize();
  }

  toggleDrawer2(position: number, animar = true): void {
    if (this.destruido || !this.drawer || ![1, 2, 3].includes(position)) return;
    const drawer = this.drawer.nativeElement as HTMLElement;
    const desde = this.leerPosicion();
    this.animacionDrawer?.cancel();
    this.animacionDrawer = undefined;
    this.position = position;
    this.isOpen = position !== 3;
    this.isMiddle = position === 2;
    this.posicionY = this.alturaPosicion(position);
    drawer.style.height = this.openHeight * 100 - this.posicionY + 'px';
    // El panel se superpone: el canvas conserva siempre el área de la posición recogida.
    const contenido = drawer.closest('ion-content');
    contenido?.style.setProperty('--mapa-fin', this.alturaPosicion(3) + 'px');
    const destino = this.transformacion(this.posicionY);
    drawer.style.transform = destino;
    if (animar && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && desde !== this.posicionY) {
      const animacion = drawer.animate([{ transform: this.transformacion(desde) }, { transform: destino }], { duration: 400, easing: 'ease-out' });
      this.animacionDrawer = animacion;
      animacion.onfinish = () => { if (this.animacionDrawer === animacion) this.animacionDrawer = undefined; };
    }
  }

  ngOnDestroy(): void {
    this.destruido = true;
    this.gesto?.destroy();
    this.animacionDrawer?.cancel();
    for (const limpiar of this.limpiarEventos) limpiar();
    this.limpiarEventos.length = 0;
    this.destruir$.next();
    this.destruir$.complete();
    this.busquedaPendiente?.unsubscribe();
    this.fichaPendiente?.unsubscribe();
    if (this.frameGrafico !== null) cancelAnimationFrame(this.frameGrafico);
    this.frameGrafico = null;
    this.grafico?.dispose();
    this.grafico = undefined;
  }

  Recarguita() {
    const buttonElement = document.getElementById('Recargar');
    if (buttonElement) {
      buttonElement.dispatchEvent(new Event('click'));
    }
  }

  toggleDrawer() {
    if (performance.now() < this.bloquearClickHasta) return;
    this.toggleDrawer2(this.position === 2 ? 1 : this.position === 1 ? 3 : 2);
  }

  //PRODUCTO SELECCIONADO
  async getProductosLista(version = this.versionLista): Promise<void> {
    if (this.destruido) return;
    if (!this.listaCompra.length) {
      this.productosLista = [];
      return;
    }

    const respuestas = await Promise.all(
      this.listaCompra.map(item => this.leer(this.productosService.getProductoId(String(item.idProd))))
    );
    if (this.destruido || version !== this.versionLista) return;

    this.productosLista = respuestas.map(res => res.productos).filter(Boolean);
    this.aplicarLista(this.productosLista);
    // Orden visual: pendientes primero; se conserva el orden dentro de cada grupo.
    this.productosLista.sort((a, b) => Number(a.comprado) - Number(b.comprado));
  }

  getProducto(idProd: string) {
    this.buscadorSuperior.nativeElement.querySelector('input')?.blur();
    this.fichaPendiente?.unsubscribe();
    if (this.frameGrafico !== null) cancelAnimationFrame(this.frameGrafico);
    const zona = this.contenidoDrawer?.nativeElement;
    if (!this.productoSelect) {
      if (zona) this.scrollLista = zona.scrollTop;
      this.posicionAntesFicha = this.position;
    }
    this.seleccionado = true;
    this.toggleDrawer2(1);
    this.fichaPendiente = this.productosService.getProductoId(idProd).pipe(takeUntil(this.destruir$)).subscribe({
      next: result => {
        if (!result.productos) return;
        this.grafico?.dispose();
        this.grafico = undefined;
        this.productoSelect = result.productos;
        this.getDetalle(idProd);
        this.irAlScroll(0);
        this.frameGrafico = requestAnimationFrame(() => {
          this.frameGrafico = null;
          if (!this.destruido && this.productoSelect?.id === result.productos.id) this.actualizarGraficoPie();
        });
      },
      error: () => { this.avisoError = 'No se ha podido cargar el producto. Inténtalo de nuevo.'; }
    });
  }

  getDetalle(idProd: string) {
    if (this.productoSelect && Number(this.productoSelect.id) === Number(idProd)) this.aplicarLista([this.productoSelect]);
  }

  actualizarGraficoPie() {
    const valoresNutricionales = this.drawer.nativeElement.querySelector('#valores-nutricionales') as HTMLElement | null;
    if (this.destruido || !valoresNutricionales || !this.productoSelect) return;
    if (!this.grafico || this.grafico.isDisposed() || this.grafico.getDom() !== valoresNutricionales) {
      this.grafico?.dispose();
      this.grafico = echarts.getInstanceByDom(valoresNutricionales) || echarts.init(valoresNutricionales);
    }

    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'item',
        formatter: '{a} <br/>{b}: {c} ({d}%)'
      },
      color: ['#BC4749', '#F2E8CF', '#A7C957', '#6A994E', '#386641'],
      series: [
        {
          name: 'Nutrientes',
          type: 'pie',
          radius: ['40%', '80%'],
          avoidLabelOverlap: false,
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: '20',
              fontWeight: 'bold'
            }
          },
          labelLine: {
            show: false
          },
          data: [
            { value: Number(this.productoSelect!.grasas) || 0, name: 'Grasas' },
            { value: Number(this.productoSelect!.hidratos_carbono) || 0, name: 'Hidratos de carbono' },
            { value: Number(this.productoSelect!.fibra) || 0, name: 'Fibra' },
            { value: Number(this.productoSelect!.proteina) || 0, name: 'Proteina' },
            { value: Number(this.productoSelect!.sal) || 0, name: 'Sal' }
          ]
        }
      ]
    };

    this.grafico.setOption(option, true);
  }

  colorStock(disponibilidad: number): any {
    if (disponibilidad <= 0) {
      this.dispo = 'Agotado';
      return { color: 'red' };
    } else {
      this.dispo = 'Disponible';
      return { color: 'green' };
    }
  }

  EliminarProductoSelect() {
    this.fichaPendiente?.unsubscribe();
    if (this.frameGrafico !== null) cancelAnimationFrame(this.frameGrafico);
    this.frameGrafico = null;
    this.grafico?.dispose();
    this.grafico = undefined;
    this.productoSelect = null;
    this.seleccionado = false;
    this.toggleDrawer2(this.mostrarBusqueda ? 1 : this.posicionAntesFicha ?? 3);
    this.posicionAntesFicha = undefined;
    this.irAlScroll(this.scrollLista);
  }

  // Tras pintar la vista nueva: antes, la altura todavía es la del contenido anterior.
  private irAlScroll(posicion: number) {
    const zona = this.contenidoDrawer?.nativeElement;
    if (!zona) return;
    zona.scrollTop = posicion;
    requestAnimationFrame(() => { if (!this.destruido) zona.scrollTop = posicion; });
  }

  //FUNCIONES BUSCADOR
  productos: Producto[] = [];
  buscadosP: Producto[] = [];
  valueBusquedaInput = '';
  private idUsu: string = '';

  async ngOnInit(): Promise<void> {
    this.getUsuarioLog();
    try {
      await Promise.all([this.getListaCompraUsu(), this.fechasDefecto()]);
    } catch {
      if (!this.destruido) this.avisoError = 'No se ha podido cargar tu lista. Inténtalo de nuevo.';
    }
  }

  getUsuarioLog() {
    const idUsuario = localStorage.getItem('idUsuario');

    if (idUsuario !== null) {
      this.idUsu = idUsuario;
    } else {
      console.error('El valor de idUsuario en localStorage es nulo.');
    }
  }

  cantidadProducto: number = 1;

  incrementar(producto: Producto): Promise<void> {
    return this.ejecutarCambio(async () => {
      const linea = this.listaCompra.find(item => Number(item.idProd) === Number(producto.id));
      if (!linea) return;
      await this.actualizarCantidad(producto.id, linea.cantidad + 1, linea.id, linea.comprado);
      this.estadistica(producto.id, 'anadido', new Date(), 0);
    });
  }

  //Estadisticas
  estadistica(id: any, tipo: any, fecha: any, tiempo: any) {
    const post: Stats = {
      nombre: tipo,
      idProd: id,
      fecha: fecha,
      id_usuario: this.idUsu,
      tiempo_uso: tiempo,
    };
    this.estadisticasService.postContador(post);
  }

  decrementar(producto: Producto): Promise<void> {
    return this.ejecutarCambio(async () => {
      const linea = this.listaCompra.find(item => Number(item.idProd) === Number(producto.id));
      if (!linea) return;
      if (linea.cantidad > 1) {
        await this.actualizarCantidad(producto.id, linea.cantidad - 1, linea.id, linea.comprado);
      } else {
        await this.borrarProd(linea.id);
        this.motorServicio.getMotor()?.eliminarPin(Number(producto.id));
      }
      this.estadistica(producto.id, 'eliminado', new Date(), 0);
    });
  }

  eliminar(producto: Producto): Promise<void> {
    return this.ejecutarCambio(async () => {
      const linea = this.listaCompra.find(item => Number(item.idProd) === Number(producto.id));
      if (!linea) return;
      await this.borrarProd(linea.id);
      this.estadistica(producto.id, 'eliminado', new Date(), 0);
      this.motorServicio.getMotor()?.eliminarPin(Number(producto.id));
    });
  }

  anadirProducto(producto: Producto): Promise<void> {
    return this.ejecutarCambio(async () => {
      if (this.listaCompra.some(item => Number(item.idProd) === Number(producto.id))) return;
      await this.leer(this.productosService.postListaCompra({
        idUsu: this.idUsu,
        idProd: producto.id,
        fecha: new Date().toISOString().split('T')[0],
        cantidad: 1,
        comprado: false
      }));
      await this.getListaCompraUsu();
      this.estadistica(producto.id, 'anadido', new Date(), 0);
      await this.motorServicio.getMotor()?.crearPines([{ id: producto.id, estado: false }], 0);
      await this.getContadoresMasBuscados();
      this.EliminarProductoSelect();
    });
  }

  getBusquedaProducto(event: any) {
    // Ignorar eventos con debounce que lleguen después de cerrar la búsqueda.
    if (!this.mostrarBusqueda) return;
    this.busquedaPendiente?.unsubscribe();
    this.valueBusquedaInput = String(event || '');
    const query = this.valueBusquedaInput.trim().toLowerCase();
    this.avisoError = '';
    if (!query) { this.buscando = false; this.productos = []; return; }
    this.buscando = true;
    this.busquedaPendiente = this.productosService.getBusquedaProducto(query).pipe(takeUntil(this.destruir$)).subscribe({
      next: res => { this.buscando = false; this.productos = res.productos || []; this.compararListaBusqueda(); },
      error: () => { this.buscando = false; this.productos = []; this.avisoError = 'No se ha podido completar la búsqueda. Inténtalo de nuevo.'; }
    });
  }

  mostrarBusqueda = false;
  borrarBusqueda() {
    this.busquedaPendiente?.unsubscribe();
    this.valueBusquedaInput = '';
    this.mostrarBusqueda = false;
    this.buscando = false;
    this.productos = [];
    this.avisoError = '';
    this.EliminarProductoSelect();
  }

  async getListaCompraUsu() {
    if (this.destruido) return;

    const version = ++this.versionLista;
    const result = await this.leer(this.productosService.getListaCompra(this.idUsu));
    if (this.destruido || version !== this.versionLista) return;

    this.listaCompra = (result.listacompra || []).map((item: ListaCompra) => ({
      ...item,
      id: String(item.id),
      idUsu: String(item.idUsu),
      idProd: String(item.idProd),
      cantidad: Number(item.cantidad),
      comprado: !!item.comprado
    }));

    this.totalProductos = this.listaCompra.length;
    this.totalComprados = this.listaCompra.filter(item => item.comprado).length;

    await this.getProductosLista(version);
    if (this.destruido || version !== this.versionLista) return;

    this.compararListaBusqueda();
    this.compararListaFavoritos();
    if (this.productoSelect) this.aplicarLista([this.productoSelect]);
    this.RecargarValoresLista();
  }

  compararListaBusqueda() {
    this.aplicarLista(this.productos);
  }

  async borrarProd(idLista: string) {
    const linea = this.listaCompra.find(item => String(item.id) === String(idLista));
    await this.leer(this.productosService.deleteListaCompra(idLista));
    if (this.productoSelect && Number(this.productoSelect.id) === Number(linea?.idProd)) this.EliminarProductoSelect();
    await this.getListaCompraUsu();
  }

  async actualizarCantidad(idProd: string, nuevaCantidad: number, idLista: string, comprado: boolean) {
    await this.leer(this.productosService.putListaCompra(idLista, {
      idUsu: this.idUsu,
      idProd,
      fecha: new Date().toISOString().split('T')[0],
      cantidad: nuevaCantidad,
      comprado
    }));
    await this.getListaCompraUsu();
  }

  sendRotacion(event: any) {
    this.rotacionService.setRotacion(event.target.value);
  }

  //MARCAR COMO COMPRADO
  marcarComprado(producto: Producto): Promise<void> {
    return this.ejecutarCambio(async () => {
      const linea = this.listaCompra.find(item => Number(item.idProd) === Number(producto.id));
      if (!linea) return;
      await this.actualizarCantidad(producto.id, linea.cantidad, linea.id, true);
      this.estadistica(producto.id, 'comprado', new Date(), 0);
      this.motorServicio.getMotor()?.marcarComoComprado(Number(producto.id));
    });
  }

  eliminarComprado(producto: Producto): Promise<void> {
    return this.ejecutarCambio(async () => {
      const linea = this.listaCompra.find(item => Number(item.idProd) === Number(producto.id));
      if (!linea) return;
      await this.actualizarCantidad(producto.id, linea.cantidad, linea.id, false);
      this.motorServicio.getMotor()?.marcarComoComprado(Number(producto.id), false);
    });
  }

  RecargarValoresLista() {
    this.homeService.listaCompra = this.listaCompra.map(item => ({ ...item, idProd: String(item.idProd) }));
    this.homeService.totalProductos = this.totalProductos;
    this.homeService.totalComprados = this.totalComprados;
  }

  //Lista
  abrirLista() {
    const lista = this.lista.nativeElement;
    lista.style.display = 'block';
    setTimeout(() => {
      lista.style.opacity = '1';
      lista.style.transform = 'translateY(25px)';
    }, 50);
  }

  cerrarLista() {
    const lista = this.lista.nativeElement;
    lista.style.opacity = '0';
    lista.style.transform = 'translateY(700px)';
    setTimeout(() => {
      lista.style.display = 'none';
    }, 500);
  }

  //PROFILE
  abrirPerfil() {}

  async logoutAndRedirectToLogin(): Promise<void> {
    if (this.cerrandoSesion) return;
    this.cerrandoSesion = true;
    try {
      await this.homeService.stopTimer();
    } catch {
      console.warn('No se pudo completar el envío del tiempo de uso.');
    } finally {
      sessionStorage.removeItem('tokenUsuario');
      sessionStorage.removeItem('idUsuario');
      localStorage.removeItem('tokenUsuario');
      localStorage.removeItem('idUsuario');
      window.location.href = '/login';
    }
  }

  buscado(producto: any) {
    let tipo = 'buscado';
    let fecha = new Date();
    let tiempo = 0;
    this.estadistica(producto.id, tipo, fecha, tiempo);
  }

  refrescarDrawer() {
    return this.getContadoresMasBuscados();
  }
}