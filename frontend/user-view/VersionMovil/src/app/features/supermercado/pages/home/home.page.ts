import { AfterViewInit, Component, ElementRef, Inject, NgZone, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { ProductosService } from 'src/app/core/services/productos.service';
import { DrawerComponent } from '../../components/drawer/drawer.component';
import { environment } from 'src/environments/environment';
import { getLocaleFirstDayOfWeek } from '@angular/common';
import { EstadisticasService } from 'src/app/core/services/estadisticas.service';
import { UbicacionesService } from 'src/app/core/services/ubicaciones.service';
import { json } from 'express';
import { Subscription } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';


//modelo todo
import * as THREE from 'three'; // we need @types/three for this to work (next to three package)
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DomElementSchemaRegistry } from '@angular/compiler';
import { ModeloService } from '../../services/modelo.service';



//Vainas de martin
import { MotorComponent } from '../../components/motor/motor.component';
import { MotorService } from '../../services/motor.service';


//Imports para tiempo de uso:
import { Platform } from '@ionic/angular';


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
  ingerdientes: string;
  foto: string;
  precio: Float32Array;
  Ubicacions: Ubicacion[]
  //Promocions: Promociones[]

  cantidad: number;
}

export interface ListaCompra {
  id: string;
  idUsu: string;
  idProd: string;
  fecha: string | null;
  cantidad: number;
  comprado: boolean;
}
interface ProductoDetalle {
  nombre: string;
  precio: number;
  foto: string;
  cantidad: number;
  idProducto: string;
  idLista: string;
  contador: boolean;
}

interface Stats {
  nombre: string;
  idProd: number;
  fecha: Date;
  id_usuario: string;
  tiempo_uso: number;
}

export interface Ubicacion {
  id: number;
  referencia: string;
  posicion: number;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements AfterViewInit, OnInit, OnDestroy {
  //VERSION ANTIGUA
  productos: Producto[] = [];
  ubicaciones: Ubicacion[] = [];
  private idUsu: string = '';
  listaCompra: ListaCompra[] = [];

  private idListaUsu: string = '';
  detallesProductos: ProductoDetalle[] = [];
  ProductoUbiListaCompra: Producto[] = [];
  ref: string[] = [];
  pos: number[] = [];
  idsauxiliares: number[] = [];
  fotosdecarrito: string[] = [];
  imagenescarrito: Producto[] = [];

  //PRODUCTO SELECCIONADO
  productoSelect: any;
  dispo: string = '';
  seleccionado: boolean = false;
  productoInfo: any;
  modeloService = new ModeloService();
  totalProductos: number = 0;
  totalComprados: number = 0;

  //USO DEL DRAWER Y PASO DE INFORMACION
  @ViewChild(MotorComponent) motorComponent!: MotorComponent;
  @ViewChild(DrawerComponent) drawerComponent!: DrawerComponent;

  // MENÚ: se cierra con la X o tocando fuera, no al elegir una opción (así se pueden encadenar varias).
  @ViewChild('interruptorMenu') interruptorMenu?: ElementRef<HTMLInputElement>;
  @ViewChild('zonaMenu') zonaMenu?: ElementRef<HTMLElement>;
  private cerrarMenuFuera = (evento: Event) => {
    const interruptor = this.interruptorMenu?.nativeElement;
    if (interruptor?.checked && !this.zonaMenu?.nativeElement.contains(evento.target as Node)) interruptor.checked = false;
  };
  private cerrarMenuConEscape = (evento: KeyboardEvent) => {
    const interruptor = this.interruptorMenu?.nativeElement;
    if (evento.key !== 'Escape' || !interruptor?.checked) return;
    interruptor.checked = false;
    interruptor.focus();
  };


  startTime = 0;
  private readonly eventosPlataforma = new Subscription();
  private inicializacion: Promise<void> | null = null;
  private vistaActiva = false;
  private appEnPausa = false;
  private destruido = false;
  private temporizadorActivo = false;
  private guardandoUso: Promise<void> | null = null;

  llamarFuncionDrawer(idProd: string) {
    // Llama a la función del componente Drawer
    //this.drawerComponent.getProducto(producto);
    this.drawerComponent.getProducto(idProd);
  }
  
  
  scene: THREE.Scene;


  //Vainas de Martin
  //@ViewChild(MotorComponent) motorComponent!: MotorComponent;


  //variables para mostrar foto
  urlFotoProducto = environment.base_url + '/uploads/fotoproducto/';

  constructor(
    private productosService: ProductosService,
    private estadisticasService: EstadisticasService,
    private ubicacionesService: UbicacionesService,
    @Inject(MotorService) private motorServicio: MotorService,

    //TIempo de uso
    private platform: Platform,
    private zona: NgZone,
  ) {
    this.scene = new THREE.Scene();
    this.primeravez = true;
  }

  ngAfterViewInit(): void {
    this.motorServicio.setMotor(this.motorComponent);
    this.motorServicio.setDrawer(this.drawerComponent);
    // Fuera de Angular: solo cambia el interruptor, no hace falta revisar la vista en cada toque del mapa.
    // En captura, para enterarse también de los toques que el mapa no deja pasar.
    this.zona.runOutsideAngular(() => {
      document.addEventListener('pointerdown', this.cerrarMenuFuera, true);
      document.addEventListener('keydown', this.cerrarMenuConEscape);
    });
  }

  async ionViewDidEnter(): Promise<void> {
    this.vistaActiva = true;
    this.getUsuarioLog();
    await this.initializeApp();
    if (this.destruido || !this.vistaActiva) return;
    this.startTimer();
    try {
      await this.motorComponent.crearEscena();
    } catch (error) {
      // El componente muestra la causa y libera la escena que no pudo arrancar.
      console.warn('No se pudo iniciar el motor:', error);
    }
  }

  ionViewWillLeave(): void {
    this.vistaActiva = false;
    void this.stopTimer().catch(() => console.warn('No se pudo guardar el tiempo de uso al salir.'));
    this.motorComponent.liberarEscena();
  }

  ngOnDestroy(): void {
    document.removeEventListener('pointerdown', this.cerrarMenuFuera, true);
    document.removeEventListener('keydown', this.cerrarMenuConEscape);
    this.destruido = true;
    this.vistaActiva = false;
    this.eventosPlataforma.unsubscribe();
    void this.stopTimer().catch(() => console.warn('No se pudo guardar el tiempo de uso al cerrar.'));
  }

  //VERSION ANTIGUA
  ngOnInit(): void {
    this.getUsuarioLog();
    void this.initializeApp();
    //this.CargarModelo();
    //this.RecargarModelo();
  }

  borrarProductosCompradosEnServidorHome(){
    return this.drawerComponent.borrarProductosCompradosEnServidor();
  }

  BorrarListaCompraCompleta() {
    return this.drawerComponent.borrarTodaLaLista();
  }
  //ESTADISTICAS
  //ABRE LA APP
  /*
 async ionViewDidEnter() {
    console.log('HOLA HE ABIERTO LA APP');
    let tipo = 'activo';
    let fecha = new Date();
    let producto = 0;
    this.estadistica(producto, tipo, fecha);
    }
    */
  initializeApp(): Promise<void> {
    if (this.inicializacion) return this.inicializacion;
    this.inicializacion = this.platform.ready().then(() => {
      if (this.destruido) return;
      this.eventosPlataforma.add(this.platform.resume.subscribe(() => {
        this.appEnPausa = false;
        if (this.vistaActiva) this.startTimer();
      }));
      this.eventosPlataforma.add(this.platform.pause.subscribe(() => {
        this.appEnPausa = true;
        void this.stopTimer().catch(() => console.warn('No se pudo guardar el tiempo de uso al pausar.'));
      }));
      if (this.vistaActiva) this.startTimer();
    }).catch(() => console.warn('No se pudo preparar el seguimiento del tiempo de uso.'));
    return this.inicializacion;
  }

  startTimer(): void {
    if (this.destruido || !this.vistaActiva || this.appEnPausa || this.temporizadorActivo || !this.idUsu) return;
    this.startTime = Date.now();
    this.temporizadorActivo = true;
  }

  stopTimer(): Promise<void> {
    if (!this.temporizadorActivo) return this.guardandoUso || Promise.resolve();
    this.temporizadorActivo = false;
    const timeSpent = Math.max(0, Math.floor((Date.now() - this.startTime) / 1000));
    const idUsuario = this.idUsu;
    const fecha = new Date();
    this.startTime = 0;
    const envio = (this.guardandoUso || Promise.resolve()).then(() => this.tiempoDeUso(timeSpent, idUsuario, fecha));
    const pendiente = envio.finally(() => {
      if (this.guardandoUso === pendiente) this.guardandoUso = null;
    });
    this.guardandoUso = pendiente;
    return pendiente;
  }

  async tiempoDeUso(time: number, idUsuario = this.idUsu, fecha = new Date()): Promise<void> {
    if (!idUsuario) return;
    const post: Stats = {
      nombre: 'activo', idProd: 66, fecha, id_usuario: idUsuario, tiempo_uso: time
    };
    await this.estadisticasService.postContador(post);
  }

  //Funciones para sacar el valor de los productos a partit de la ubicacion del motor gráfico
  getIdUbicacion(referencia: any, posicion: any) {
    for (let index = 0; index < this.listaCompra.length; index++) {
      this.productosService
        .getProductoId(this.listaCompra[index].idProd)
        .subscribe((res) => {
          for (let j = 0; j < res.productos.Ubicacions.length; j++) {
            if (
              res.productos.Ubicacions[j].referencia == referencia &&
              res.productos.Ubicacions[j].posicion == posicion
            ) {
              this.llamarFuncionDrawer(res.productos.id);
            }
          }
        });
    }
  }

  // FUNCIONES YA CREADAS DE LA ANTIGUA VERSION LISTA DE LA COMPRA
  incrementar(productoDetalle: any) {
    productoDetalle.cantidad++;
    this.actualizarCantidad(
      productoDetalle.idProducto,
      productoDetalle.cantidad,
      productoDetalle.idLista
    );
    let tipo = 'anadido';
    let fecha = new Date();
    this.estadistica(productoDetalle.idProducto, tipo, fecha);
  }

  // Estadisticas
  estadistica(id: any, tipo: any, fecha: any) {
    const post: Stats = {
      nombre: tipo,
      idProd: id,
      fecha: fecha,
      id_usuario: this.idUsu,
      tiempo_uso: 0,
    };
    this.estadisticasService.postContador(post);
  }
  decrementar(productoDetalle: any) {
    productoDetalle.cantidad--;
    this.actualizarCantidad(
      productoDetalle.idProducto,
      productoDetalle.cantidad,
      productoDetalle.idLista
    );
    let tipo = 'eliminado';
    let fecha = new Date();
    this.estadistica(productoDetalle.idProducto, tipo, fecha);
  }

  eliminar(productoDetalle: any) {
    this.borrarProd(productoDetalle.idLista);
  }

  getUsuarioLog() {
    const idUsuario = localStorage.getItem('idUsuario');

    if (idUsuario !== null) {
      this.idUsu = idUsuario;
    } else {
      console.error('El valor de idUsuario en localStorage es nulo.');
    }
  }

  //Funciones CRUD LISTA COMPRA

  getDetalleProducto(
    idProd: string,
    detallesProductos: ProductoDetalle[],
    cantidadProd: number,
    idLista: string
  ) {
    const quantity = cantidadProd;
    const idP = idProd;
    const idL = idLista;
    let mostrarContador = false;
    if (quantity > 0) {
      mostrarContador = true;
    } else {
      mostrarContador = false;
    }
    this.productosService.getProductoId(idProd).subscribe((producto) => {
      const productoDetalle: ProductoDetalle = {
        nombre: producto.productos.nombre,
        precio: producto.productos.precio,
        foto: producto.productos.foto,
        cantidad: quantity,
        idProducto: idP,
        idLista: idL,
        contador: mostrarContador,
      };
      detallesProductos.push(productoDetalle);
      this.detallesProductos = detallesProductos;
    });
  }
  //Borrar de la lista de la compra
  borrarProd(idLista: string) {
    this.productosService.deleteListaCompra(idLista).subscribe((result) => {
      this.getListaCompraUsu();
    });
  }

  //Actualizar cantidad de producto en la lista

  actualizarCantidad(idProd: string, nuevaCantidad: number, idLista: string) {
    const fechaActual = new Date().toISOString().split('T')[0];
    const body = {
      idUsu: this.idUsu,
      idProd: idProd,
      fecha: fechaActual,
      cantidad: nuevaCantidad,
    };

    this.productosService.putListaCompra(idLista, body).subscribe(
      (res) => {},
      (error) => {
        console.error('Error en la solicitud PUT: again', error);
      }
    );
  }

  //! MODELO
  container: any;
  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  A1: THREE.Object3D[] = []; // Frutas 1
  A2: THREE.Object3D[] = []; // Frutas 2
  A3: THREE.Object3D[] = []; // Pasillo1.1
  A4: THREE.Object3D[] = []; // Pasillo1.2
  A5: THREE.Object3D[] = []; // Pasillo 2.1
  A6: THREE.Object3D[] = []; // Pasillo 2.2
  A7: THREE.Object3D[] = []; // Pasillo 3.1
  A8: THREE.Object3D[] = []; // Pasillo 3.2
  A9: THREE.Object3D[] = []; // Pasillos pegados 1.1
  A10: THREE.Object3D[] = []; // Pasillos pegados 1.2
  A11: THREE.Object3D[] = []; //Pasillos pegados 2.1
  A12: THREE.Object3D[] = []; // Pasillos pegados 2.2
  B1: THREE.Object3D[] = []; // Estanterías finas altas
  B2: THREE.Object3D[] = []; // Estanterías grandes
  B3: THREE.Object3D[] = []; // Estantería Frío
  A1c: THREE.Object3D[] = []; // Estanter
  A2c: THREE.Object3D[] = []; // Frutas 2
  A3c: THREE.Object3D[] = []; // Pasillo1.1
  A4c: THREE.Object3D[] = []; // Pasillo1.2
  A5c: THREE.Object3D[] = []; // Pasillo 2.1
  A6c: THREE.Object3D[] = []; // Pasillo 2.2
  A7c: THREE.Object3D[] = []; // Pasillo 3.1
  A8c: THREE.Object3D[] = []; // Pasillo 3.2
  A9c: THREE.Object3D[] = []; // Pasillos pegados 1.1
  A10c: THREE.Object3D[] = []; // Pasillos pegados 1.2
  A11c: THREE.Object3D[] = []; //Pasillos pegados 2.1
  A12c: THREE.Object3D[] = []; // Pasillos pegados 2.2
  B1c: THREE.Object3D[] = []; // Estanterías finas altas
  B2c: THREE.Object3D[] = []; // Estanterías grandes
  B3c: THREE.Object3D[] = []; // Estantería Frío
  primeravez: boolean;


  

  CargarModelo() {
    this.primeravez = false;
    this.container = document.getElementById('canvas');
    this.container.style.width = '100%';
    this.container.style.height = '100%';

    const renderer = new THREE.WebGLRenderer({ alpha: true });
    this.camera.position.set(-40.36, 28.89, 54.87);
    const controls = new OrbitControls(this.camera, renderer.domElement);
    const prefersDarkMode = window.matchMedia(
      '(prefers-color-scheme: dark)'
    ).matches;
    let objToRender;
    if (prefersDarkMode) {
      objToRender = 'marketoscuro';
    } else {
      objToRender = 'market';
    }

    renderer.setSize(window.innerWidth, window.innerHeight);
    this.container.appendChild(renderer.domElement);
    //MODELO SUPERMERCADO
    this.modeloService.cargarMercado(this.scene, objToRender);
    //LUCES
    this.modeloService.setupLights(this.scene, prefersDarkMode);
    //CONTROLES
    this.modeloService.configurarControles(controls);

    //Pointers //Indicadores
    let pointerrender = 'pointer';

    const self = this;

    renderer.setSize(window.innerWidth, window.innerHeight);
    this.container.appendChild(renderer.domElement);

    this.idsauxiliares = this.idsauxiliares;
    this.ref = this.ref;
    this.pos = this.pos;

    //cargarPointers
    this.modeloService.cargarPointers(
      this.scene,
      pointerrender,
      this.A1c,
      this.A2c,
      this.A3c,
      this.A4c,
      this.A5c,
      this.A6c,
      this.A7c,
      this.A8c,
      this.A9c,
      this.A10c,
      this.A11c,
      this.A12c,
      this.B1c,
      this.B2c,
      this.B3c,
      self,
      this.camera,
      this.imagenescarrito,
      true,
      this.idsauxiliares,
      this.ref,
      this.pos
    );

    this.modeloService.cargarCasters(
      this.scene,
      pointerrender,
      this.A1,
      this.A2,
      this.A3,
      this.A4,
      this.A5,
      this.A6,
      this.A7,
      this.A8,
      this.A9,
      this.A10,
      this.A11,
      this.A12,
      this.B1,
      this.B2,
      this.B3,
      self,
      this.camera,
      this.imagenescarrito
    );
    let intersectedObjectsMap = new Map<THREE.Object3D, THREE.Object3D>();

    if (this.container) {
      this.container.addEventListener('touchstart', onTouchStart, false);
      const self = this;

      function onTouchStart(event: TouchEvent) {
        if (event.touches.length !== 1) {
          return;
        }
        const touch = event.touches[0];
        const rect = self.container!.getBoundingClientRect();
        const mouse = new THREE.Vector2(
          ((touch.clientX - rect.left) / self.container!.clientWidth) * 2 - 1,
          -((touch.clientY - rect.top) / self.container!.clientHeight) * 2 + 1
        );

        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(mouse, self.camera);
        let objectFound = false;

        const objectArrays: THREE.Object3D[][] = [
          self.A1,
          self.A2,
          self.A3,
          self.A4,
          self.A5,
          self.A6,
          self.A7,
          self.A8,
          self.A9,
          self.A10,
          self.A11,
          self.A12,
          self.B1,
          self.B2,
          self.B3,
        ];
        for (const objectArray of objectArrays) {
          for (const object of objectArray) {
            const intersects = raycaster.intersectObject(object, true);
            if (intersects.length > 0) {
              intersectedObjectsMap.set(object, intersects[0].object);
              objectFound = true;
              if (objectFound) {
                // Obtener el nombre del array y la posición
                const arrayName = self.modeloService.obtenerNombreArray(
                  objectArray,
                  self.A1,
                  self.A2,
                  self.A3,
                  self.A4,
                  self.A5,
                  self.A6,
                  self.A7,
                  self.A8,
                  self.A9,
                  self.A10,
                  self.A11,
                  self.A12,
                  self.B1,
                  self.B2,
                  self.B3
                );
                const position = objectArray.indexOf(object);

                //Busco la relacion con produtos
                self.getIdUbicacion(arrayName, position);
              }
              break;
            }
          }
        }
      }
    }

    this.modeloService.animate(
      controls,
      this.scene,
      this.camera,
      renderer,
      this.A1c,
      this.A2c,
      this.A3c,
      this.A4c,
      this.A5c,
      this.A6c,
      this.A7c,
      this.A8c,
      this.A9c,
      this.A10c,
      this.A11c,
      this.A12c,
      this.B1c,
      this.B2c,
      this.B3c
    );
  }

  async RecargarModelo() {
    try {
      await this.getListaCompraUsu(); // Espera a que getListaCompraUsu() se complete
      // Ahora puedes continuar con las siguientes operaciones
      await this.getProductosIMG();
      await this.getTodasUbicacionesLista();
      // Luego de que todas las operaciones asincrónicas se completen, puedes llamar a cargarPointers
      await this.modeloService.cargarPointers(
        this.scene,
        'pointer',
        this.A1c,
        this.A2c,
        this.A3c,
        this.A4c,
        this.A5c,
        this.A6c,
        this.A7c,
        this.A8c,
        this.A9c,
        this.A10c,
        this.A11c,
        this.A12c,
        this.B1c,
        this.B2c,
        this.B3c,
        self,
        this.camera,
        this.imagenescarrito,
        false,
        this.idsauxiliares,
        this.ref,
        this.pos
      );
    } catch (error) {
      console.error('Error al recargar el modelo:', error);
    }
  }

  async getProductosIMG() {
    try {
      this.imagenescarrito.splice(0, this.imagenescarrito.length);
      let urlFotoProducto = environment.base_url + '/uploads/fotoproducto/';

      await Promise.all(
        this.listaCompra.map(async (item) => {
          const res: any = await this.productosService
            .getProductoId(item.idProd)
            .toPromise();
          this.fotosdecarrito.push(
            urlFotoProducto + res.productos.foto
          );
          this.imagenescarrito.push(res.productos);
        })
      );
    } catch (error) {
      console.error('Error al obtener imágenes de productos:', error);
    }
  }
  async getTodasUbicacionesLista() {
    try {
      this.ref.splice(0, this.ref.length);
      this.pos.splice(0, this.pos.length);
      this.idsauxiliares.splice(0, this.idsauxiliares.length);

      await Promise.all(
        this.listaCompra.map(async (item) => {
          const res: any = await this.productosService
            .getProductoId(item.idProd)
            .toPromise();
          res.productos.Ubicacions.forEach((ubicacion: any) => {
            this.ref.push(ubicacion.referencia);
            this.pos.push(ubicacion.posicion);
            this.idsauxiliares.push(res.productos.id);
          });
        })
      );
    } catch (error) {
      console.error('Error al obtener ubicaciones de productos:', error);
    }
  }

  getListaCompraUsu() {
    return new Promise<void>((resolve, reject) => {
      this.productosService.getListaCompra(this.idUsu).subscribe((result) => {
        if (result.listacompra) {
          this.listaCompra = result.listacompra.map((item: ListaCompra) => ({
            idProd: item.idProd,
            cantidad: item.cantidad,
            id: item.id,
            comprado: item.comprado,
          }));

          const detallesProductos: ProductoDetalle[] = [];

          this.totalProductos = this.listaCompra.length;

          // Contador de productos marcados como comprados
          this.totalComprados = this.listaCompra.reduce((total, item) => {
            return total + (item.comprado ? 1 : 0);
          }, 0);
          this.listaCompra.forEach((productoCompra) => {
            this.getDetalleProducto(
              productoCompra.idProd,
              detallesProductos,
              productoCompra.cantidad,
              productoCompra.id
            );
          });

          this.getProductosIMG();
          this.getTodasUbicacionesLista();
          resolve();
        } else {
          console.error('Error en la búsqueda dentro de lssta compra.');
        }
      });
    });
  }
}
