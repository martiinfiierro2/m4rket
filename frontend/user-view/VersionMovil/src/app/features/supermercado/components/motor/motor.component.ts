import { Component, Inject, OnDestroy } from '@angular/core';
import * as glMatrix from 'gl-matrix';
import { TMotorTAG } from '../../engine/scene/TMotorTAG';
import { TNodo } from '../../engine/scene/TNodo';
import { ProductosService } from 'src/app/core/services/productos.service';
import { MotorService } from '../../services/motor.service';
import { UbicacionesService } from 'src/app/core/services/ubicaciones.service';
import { TRecursoTextura } from '../../engine/resources/TRecursoTextura';
import { mat4 } from 'gl-matrix';
import { Malla } from '../../engine/rendering/Malla';
import { TRecursoMalla } from '../../engine/resources/TRecursoMalla';

export let motor: TMotorTAG;

// Prueba visual: false recupera los lineales vacíos sin cargar estos recursos.
const MOSTRAR_PRODUCTOS_LINEALES = true;

interface pin{
  idProd: number,
  nodo: TNodo,
  padre: TNodo,
  recText: TRecursoTextura,
  estado: boolean
}

interface lista {
  id: string;
  estado: boolean;
}
@Component({
  selector: 'app-motor',
  templateUrl: './motor.component.html',
  styleUrls: ['./motor.component.scss'],
})
export class MotorComponent implements OnDestroy {
  private suelo!: TNodo;
  private mercado!: TNodo;
  private ubicaciones: TNodo[] = [];
  private listaCompra: lista[] = [];
  private numero = 0;
  private nombresProductos = new Map<number, string>();

  //Eventos
  private rotation: any = 0;
  private lastTouchX: number = 0;
  private lastTouchY: number = 0;
  private isRightTouchDown: boolean = false;

  private translationX: number = 0;
  private translationY: number = 0;
  private translationSpeed: number = 0.05;

  private zoomFactor: number = 1;
  private zoomSpeed: number = 0.05;
  private distancia: number = 0;
  private lastPinchDistance: number = 0;
  private isPinching: boolean = false;

  
  private touchStartTime!: number;
  private touchEndTime!: number;
  private touchMoved: boolean = false;

  constructor(
    private productosService: ProductosService,
    private ubicacionService: UbicacionesService,
    @Inject(MotorService) private motorServicio: MotorService
  ) {}

  getMercado(){
    return this.mercado;
  }

  public errorCarga: string | null = null;
  public cargando = true;
  private contexto!: TMotorTAG;
  private cargaEscena: Promise<void> | null = null;
  private versionEscena = 0;
  public escenaLista = false;
  private limpiarEventos: Array<() => void> = [];

  ngOnDestroy(): void {
    this.liberarEscena();
  }

  liberarEscena(): void {
    this.versionEscena++;
    for (const limpiar of this.limpiarEventos) limpiar();
    this.limpiarEventos = [];
    this.contexto?.liberar();
    this.cargaEscena = null;
    this.escenaLista = false;
    this.cargando = false;
    this.ubicaciones = [];
    this.listaCompra = [];
    this.numero = 0;
    this.nombresProductos.clear();
    this.translationX = this.translationY = 0;
    this.zoomFactor = 1;
    this.isPinching = this.isRightTouchDown = this.touchMoved = false;
  }

  crearEscena(): Promise<void> {
    if (this.cargaEscena) return this.cargaEscena;
    if (this.escenaLista) return Promise.resolve();
    const version = this.versionEscena;
    this.errorCarga = null;
    this.cargando = true;
    const carga = this.construirEscena()
      .then(() => {
        if (version === this.versionEscena) {
          this.escenaLista = true;
          this.cargando = false;
        }
      })
      .catch(error => {
        // Salir de la página cancela la escena anterior sin afectar a una nueva.
        if (version !== this.versionEscena) return;
        this.liberarEscena();
        this.errorCarga = error instanceof Error ? error.message : 'No se pudo cargar el supermercado.';
        throw error;
      })
      .finally(() => {
        if (this.cargaEscena === carga) this.cargaEscena = null;
      });
    this.cargaEscena = carga;
    return carga;
  }

  private async construirEscena(): Promise<void> {
    const contexto = new TMotorTAG();
    this.contexto = contexto;
    motor = contexto;
    const ubicaciones = this.ubicaciones;

    //Creamos nodo padre
    this.mercado = await contexto.crearNodo(
      null,
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(1, 1, 1)
    );
    //asignar camara
    const camara: TNodo = await contexto.crearCamara(
      this.mercado,
      glMatrix.vec3.fromValues(0, 20, -60),
      glMatrix.vec3.fromValues(25 * (Math.PI / 180), 0, 0),
      glMatrix.vec3.fromValues(1, 1, 1),
      true,
      false,
      0.1,
      150
    );
    await contexto.registrarCamara(camara);
    await contexto.setCamara(camara);

    //asignar luces
    const luzTop: TNodo = await contexto.crearLuz(
      null,
      glMatrix.vec3.fromValues(200, 200, 200),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(1.0, 1.0, 1.0),
      'Direccional',
      glMatrix.vec4.fromValues(20, 20, 20, 1)
    );
    await contexto.registrarLuz(luzTop);
    await contexto.setLuz(luzTop);

    //Iniciamos GL y Programa
    const lienzo = await contexto.iniciarGL();
    this.observarTamanoLienzo(lienzo, contexto);
    await contexto.iniciarPrograma("vertexShader.glsl", "fragmentShader.glsl");
    await contexto.iniciarPrograma("vertexColorPicking.glsl", "fragmentColorPicking.glsl");

    this.suelo = await contexto.crearModelo(
      this.mercado,
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(0, 215 * (Math.PI / 180), 0),
      glMatrix.vec3.fromValues(0.425, 0.425, 0.425),
      'suelo.obj',
      'malla',
      'suelo-baldosa.png',
      -1,
      null,
    );

    const puerta: TNodo = await contexto.crearModelo(
      this.suelo,
      glMatrix.vec3.fromValues(-25, 0, 20),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(1, 1, 1),
      'puerta.obj',
      'malla',
      'mobiliario-atlas.png',
      -1,
      null
    );

    //Fruta
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.875, 2.875),
        'mueblefrutas.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-1, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.875, 2.875),
        'mueblefrutas.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(6, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.875, 2.875),
        'mueblefrutas.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(13, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.875, 2.875),
        'mueblefrutas.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(20, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.875, 2.875),
        'mueblefrutas.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );

    //Estanterias pasillo 1
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-14, 0, 7),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, 7),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, 7),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-14, 0, 4),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, 4),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, 4),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );

    //Estanterias pasillo 2
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-14, 0, -3),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -3),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, -3),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-14, 0, -6),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -6),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, -6),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );

    //Estanterias pasillo 3
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-14, 0, -13),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -13),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, -13),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-14, 0, -16),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -16),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, -16),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );

    //Estanterias fondo
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(12, 0, -10),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(12, 0, -7),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(18, 0, -10),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(18, 0, -7),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );

    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(12, 0, -2),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(12, 0, 1),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(18, 0, -2),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(18, 0, 1),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1.15, 1.15, 1),
        'estanteria.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );

    //Armarios
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(7, 0, -25),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2, 2.3, 2.3),
        'armario.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(14, 0, -25),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2, 2.3, 2.3),
        'armario.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(21, 0, -25),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2, 2.3, 2.3),
        'armario.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );

    //Frigos
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(28, 0, -8),
        glMatrix.vec3.fromValues(0, -90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(2, 2.3, 2.3),
        'frigo.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(28, 0, -5),
        glMatrix.vec3.fromValues(0, -90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(2, 2.3, 2.3),
        'frigo.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(28, 0, -2),
        glMatrix.vec3.fromValues(0, -90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(2, 2.3, 2.3),
        'frigo.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(28, 0, 1),
        glMatrix.vec3.fromValues(0, -90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(2, 2.3, 2.3),
        'frigo.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );

    //Mueble dobles
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-1, 0, -25),
        glMatrix.vec3.fromValues(0, 180 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(3.3, 3.795, 3.795),
        'muebledoble.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -25),
        glMatrix.vec3.fromValues(0, 180 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(3.3, 3.795, 3.795),
        'muebledoble.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-15, 0, -25),
        glMatrix.vec3.fromValues(0, 180 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(3.3, 3.795, 3.795),
        'muebledoble.obj',
        'malla',
        'mobiliario-atlas.png',
        -1,
        null
      )
    );

    //Cajas registradoras
    const caja1: TNodo = await contexto.crearModelo(
      this.suelo,
      glMatrix.vec3.fromValues(-25, 0, -14),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(4, 4, 4),
      'cajaregistradora.obj',
      'malla',
      'mobiliario-atlas.png',
      -1,
      null
    );
    const caja2: TNodo = await contexto.crearModelo(
      this.suelo,
      glMatrix.vec3.fromValues(-25, 0, -8),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(4, 4, 4),
      'cajaregistradora.obj',
      'malla',
      'mobiliario-atlas.png',
      -1,
      null
    );
    const caja3: TNodo = await contexto.crearModelo(
      this.suelo,
      glMatrix.vec3.fromValues(-25, 0, -2),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(4, 4, 4),
      'cajaregistradora.obj',
      'malla',
      'mobiliario-atlas.png',
      -1,
      null
    );
    const caja4: TNodo = await contexto.crearModelo(
      this.suelo,
      glMatrix.vec3.fromValues(-25, 0, 4),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(4, 4, 4),
      'cajaregistradora.obj',
      'malla',
      'mobiliario-atlas.png',
      -1,
      null
    );
    const pantalla1: TNodo = await contexto.crearModelo(
      caja1,
      glMatrix.vec3.fromValues(-0.3, -1.5, -0.3),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(2, 2, 2),
      'ladrilloregistrador.obj',
      'malla',
      'mobiliario-atlas.png',
      -1,
      null
    );
    const pantalla2: TNodo = await contexto.crearModelo(
      caja2,
      glMatrix.vec3.fromValues(-0.3, -1.5, -0.3),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(2, 2, 2),
      'ladrilloregistrador.obj',
      'malla',
      'mobiliario-atlas.png',
      -1,
      null
    );
    const pantalla3: TNodo = await contexto.crearModelo(
      caja3,
      glMatrix.vec3.fromValues(-0.3, -1.5, -0.3),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(2, 2, 2),
      'ladrilloregistrador.obj',
      'malla',
      'mobiliario-atlas.png',
      -1,
      null
    );
    const pantalla4: TNodo = await contexto.crearModelo(
      caja4,
      glMatrix.vec3.fromValues(-0.3, -1.5, -0.3),
      glMatrix.vec3.fromValues(0, 0, 0),
      glMatrix.vec3.fromValues(2, 2, 2),
      'ladrilloregistrador.obj',
      'malla',
      'mobiliario-atlas.png',
      -1,
      null
    );

    // Un lote estático para todo el relleno; no altera las 41 ubicaciones ni sus IDs.
    if (MOSTRAR_PRODUCTOS_LINEALES) {
      try {
        await contexto.crearModelo(
          this.suelo,
          glMatrix.vec3.fromValues(0, 0, 0),
          glMatrix.vec3.fromValues(0, 0, 0),
          glMatrix.vec3.fromValues(1, 1, 1),
          'productos-lineales.obj',
          'malla',
          'productos-atlas.svg',
          -1,
          null
        );
      } catch (error) {
        if (contexto.destruido) throw error;
        console.warn('El supermercado se mostrará sin relleno de productos:', error);
      }
    }

    const idUsu: string = await this.getUsuarioLog();
    //Para cada producto en lista compra
    const res: any = await this.productosService
      .getListaCompra(idUsu)
      .toPromise();
    if (contexto.destruido) throw new Error('La escena se cerró durante la carga.');
    for (let j = 0; j < res.listacompra.length; j++) {
      this.listaCompra.push({
        id: res.listacompra[j].idProd,
        estado: res.listacompra[j].comprado,
      });
    }

    await this.crearPines(this.listaCompra, 1, contexto);
    await this.mercado.recorrer(mat4.create());
    const pinEnvolvente = await contexto.gestorRecursos.getRecurso('pin-encuadre.obj', 'malla') as TRecursoMalla;
    const reservaPines: glMatrix.vec3[] = [];
    for (let i = 0; i < ubicaciones.length; i++) {
      const local = this.transformacionPin(i);
      const mundo = mat4.multiply(mat4.create(), ubicaciones[i].getMatrizTransf(), local);
      reservaPines.push(...pinEnvolvente.obtenerVerticesTransformados(mundo));
    }
    contexto.prepararVista(reservaPines);
    // Vista inicial más cercana para el mapa protagonista; mismos controles de zoom y giro.
    this.zoomFactor = 0.58;
    contexto.setRotacion(0, 25 * Math.PI / 180);
    contexto.setZoom(this.zoomFactor);
    if (contexto.destruido) throw new Error('La escena se cerró durante la carga.');

    // Los handlers pertenecen a esta escena y se retiran al salir de la página.
    const canvas = contexto.gl.canvas as HTMLCanvasElement;
    const registrar = (tipo: string, handler: EventListener) => {
      canvas.addEventListener(tipo, handler, { passive: false });
      this.limpiarEventos.push(() => canvas.removeEventListener(tipo, handler));
    };

    const leerProducto = (touch: { clientX: number; clientY: number }) => {
      if (!this.escenaLista || contexto.destruido) return -1;
      const gl = contexto.gl;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return -1;
      const x = Math.floor((touch.clientX - rect.left) * gl.drawingBufferWidth / rect.width);
      const y = gl.drawingBufferHeight - 1 -
        Math.floor((touch.clientY - rect.top) * gl.drawingBufferHeight / rect.height);
      if (x < 0 || y < 0 || x >= gl.drawingBufferWidth || y >= gl.drawingBufferHeight) return -1;

      const dibujarModelos = () => {
        for (const nodo of contexto.nodos) {
          const recurso = nodo.getEntidad()?.getRecursoMalla?.();
          for (const malla of recurso?.mallas || []) malla.dibujarBucle();
        }
      };
      const dither = gl.isEnabled(gl.DITHER);
      let id = -1;
      try {
        gl.disable(gl.DITHER);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        contexto.useProgramColor(gl);
        // La lectura se hace en el mismo pase, sin depender del orden de callbacks RAF.
        dibujarModelos();
        const pixel = new Uint8Array(4);
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        id = this.colorToID(new Float32Array(Array.from(pixel, valor => valor / 255)));
      } finally {
        if (dither) gl.enable(gl.DITHER);
        contexto.useProgramMain(gl);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        dibujarModelos();
      }
      return id;
    };

    const seleccionar = (punto: { clientX: number; clientY: number }) => {
      const id = leerProducto(punto);
      if (id > 0 && contexto.nodos.some(nodo => nodo.getID() === id)) {
        this.motorServicio.getDrawer().getProducto(String(id));
      }
    };
    let temporizadorNombre: ReturnType<typeof setTimeout> | null = null;
    const ocultarNombre = () => {
      if (temporizadorNombre !== null) clearTimeout(temporizadorNombre);
      temporizadorNombre = null;
      canvas.removeAttribute('title');
    };
    registrar('pointerleave', ocultarNombre);
    this.limpiarEventos.push(ocultarNombre);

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

    const punteros = new Map<number, { x: number; y: number }>();
    let anclaX = 0, anclaY = 0, inicioX = 0, inicioY = 0, inicio = 0;
    let movido = false, multiple = false, desplazar = false;
    let distanciaInicial = 0, zoomInicial = 1, centroX = 0, centroY = 0;
    const prepararDosDedos = () => {
      const [a, b] = Array.from(punteros.values());
      distanciaInicial = Math.hypot(a.x - b.x, a.y - b.y);
      zoomInicial = this.zoomFactor;
      centroX = (a.x + b.x) / 2; centroY = (a.y + b.y) / 2;
      movido = multiple = true;
    };
    registrar('contextmenu', (event => event.preventDefault()) as EventListener);
    registrar('pointerdown', ((event: PointerEvent) => {
      ocultarNombre();
      if (event.pointerType === 'mouse' && event.button !== 0 && event.button !== 2) return;
      event.preventDefault();
      punteros.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (event.isTrusted) canvas.setPointerCapture(event.pointerId);
      if (punteros.size === 1) {
        inicio = performance.now(); movido = multiple = false;
        inicioX = anclaX = event.clientX; inicioY = anclaY = event.clientY;
        desplazar = event.pointerType === 'mouse' && event.button === 2;
      } else {
        prepararDosDedos();
      }
    }) as EventListener);
    registrar('pointermove', ((event: PointerEvent) => {
      if (!punteros.has(event.pointerId)) {
        if (event.pointerType === 'mouse' && event.buttons === 0) {
          ocultarNombre();
          const punto = { clientX: event.clientX, clientY: event.clientY };
          temporizadorNombre = setTimeout(() => {
            temporizadorNombre = null;
            if (!contexto.destruido) canvas.title = this.nombresProductos.get(leerProducto(punto)) || '';
          }, 150);
        }
        return;
      }
      event.preventDefault();
      punteros.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (punteros.size >= 2) {
        const [a, b] = Array.from(punteros.values());
        const distancia = Math.hypot(a.x - b.x, a.y - b.y);
        const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
        if (distancia > 0 && distanciaInicial > 0) {
          this.zoomFactor = Math.max(0.2, Math.min(1.5, zoomInicial * distanciaInicial / distancia));
          contexto.setZoom(this.zoomFactor);
        }
        this.translationX += (centroX - x) * this.translationSpeed;
        this.translationY += (centroY - y) * this.translationSpeed;
        contexto.setTraslacion(this.translationX, this.translationY);
        centroX = x; centroY = y;
        return;
      }
      if (!movido && Math.hypot(event.clientX - inicioX, event.clientY - inicioY) <= 6) return;
      movido = true;
      const dx = event.clientX - anclaX, dy = event.clientY - anclaY;
      anclaX = event.clientX; anclaY = event.clientY;
      if (desplazar) {
        this.translationX -= dx * this.translationSpeed;
        this.translationY -= dy * this.translationSpeed;
        contexto.setTraslacion(this.translationX, this.translationY);
      } else {
        const rect = canvas.getBoundingClientRect();
        const giro = contexto.rotacion + dx * 180 / Math.max(1, rect.width);
        const inclinacion = contexto.inclinacion + dy * Math.PI / (2 * Math.max(1, rect.height));
        contexto.setRotacion(((giro + 180) % 360 + 360) % 360 - 180, inclinacion);
      }
    }) as EventListener);
    const terminar = (event: PointerEvent, cancelado: boolean) => {
      if (!punteros.has(event.pointerId)) return;
      const seleccionarProducto = !cancelado && punteros.size === 1 && !movido && !multiple &&
        !desplazar && performance.now() - inicio < 350;
      punteros.delete(event.pointerId);
      if (punteros.size >= 2) {
        prepararDosDedos();
      } else if (punteros.size === 1) {
        const restante = Array.from(punteros.values())[0];
        anclaX = restante.x; anclaY = restante.y;
        movido = multiple = true;
      }
      if (seleccionarProducto) seleccionar(event);
    };
    registrar('pointerup', (event => terminar(event as PointerEvent, false)) as EventListener);
    registrar('pointercancel', (event => terminar(event as PointerEvent, true)) as EventListener);
    registrar('lostpointercapture', (event => terminar(event as PointerEvent, true)) as EventListener);
    this.limpiarEventos.push(() => {
      for (const id of punteros.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
      punteros.clear();
    });

  }

  private observarTamanoLienzo(canvas: HTMLCanvasElement, contexto: TMotorTAG): void {
    const ajustar = () => {
      if (contexto.destruido) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      // Se limita la resolución en pantallas densas para no multiplicar el coste 3D.
      const escala = Math.min(2, window.devicePixelRatio || 1);
      const ancho = Math.max(1, Math.round(rect.width * escala));
      const alto = Math.max(1, Math.round(rect.height * escala));
      if (canvas.width === ancho && canvas.height === alto) return;
      canvas.width = ancho;
      canvas.height = alto;
      contexto.actualizarVista();
      contexto.gl.clear(contexto.gl.COLOR_BUFFER_BIT | contexto.gl.DEPTH_BUFFER_BIT);
    };
    const observador = new ResizeObserver(ajustar);
    observador.observe(canvas);
    window.addEventListener('resize', ajustar);
    this.limpiarEventos.push(() => {
      observador.disconnect();
      window.removeEventListener('resize', ajustar);
    });
    ajustar();
  }

  getUsuarioLog() {
    const idUsuario = localStorage.getItem('idUsuario');
    let idUsu = '';
    if (idUsuario !== null) {
      idUsu = idUsuario;
    } else {
      console.error('El valor de idUsuario en localStorage es nulo.');
    }
    return idUsu;
  }

  eliminarTodosPines(){
    this.nombresProductos.clear();
    for(let i = this.contexto.nodos.length - 1; i >= 3; i--){
      const nodo = this.contexto.nodos[i];
      const entidad = nodo.getEntidad();
      const recMalla = entidad.getRecursoMalla();
      if(recMalla.getNombre().startsWith('pin')){
        for(const malla of recMalla.mallas){ malla.deleteBuffers(); }
        this.contexto.gestorRecursos.borrarRecursos(recMalla, recMalla.mallas, entidad.recursoMalla.getNombre(), entidad.recursoTextura.getNombre());
        nodo.getPadre()!.eliminarHijo(nodo);
        this.contexto.nodos.splice(i, 1);
      }
    }
    this.mercado.recorrer(mat4.create());
  }

  eliminarPin(idProd: number){
    this.nombresProductos.delete(idProd);
    for(let i = 3; i < this.contexto.nodos.length; i++){
      const nodo = this.contexto.nodos[i];
      const entidad = nodo.getEntidad();
      const recMalla = entidad.getRecursoMalla();
      if(nodo.getID() == idProd && recMalla.getNombre().startsWith('pin')){
        for(const malla of recMalla.mallas){ malla.deleteBuffers(); }
        this.contexto.gestorRecursos.borrarRecursos(recMalla, recMalla.mallas, entidad.recursoMalla.getNombre(), entidad.recursoTextura.getNombre());
        nodo.getPadre()!.eliminarHijo(nodo);
        this.contexto.nodos.splice(i, 1);
        break;
      }
    }
    this.mercado.recorrer(mat4.create());
  }

  crearPinObj(base: string, numero: number): string {
    const [nombre, extension] = base.split('.');

    const nuevoNombre = `${nombre}_${numero}.${extension}`;
    return nuevoNombre;
  }

  marcarComoComprado(idProd: number, comprado = true){
    for(let i = 0; i < this.contexto.nodos.length; i++){
      if(this.contexto.nodos[i].getID() == idProd){
        this.contexto.nodos[i].setComprado(comprado);
        console.log(this.contexto.nodos[i], idProd)
      }
    }
  }

  eliminarPinesComprados(){
    for(let i = this.contexto.nodos.length - 1; i >= 3; i--){
      const nodo = this.contexto.nodos[i];
      const entidad = nodo.getEntidad();
      const recMalla = entidad.getRecursoMalla();
      if(nodo.getComprado() && recMalla.getNombre().startsWith('pin')){
        this.nombresProductos.delete(nodo.getID());
        for(const malla of recMalla.mallas){ malla.deleteBuffers(); }
        this.contexto.gestorRecursos.borrarRecursos(recMalla, recMalla.mallas, entidad.recursoMalla.getNombre(), entidad.recursoTextura.getNombre());
        nodo.getPadre()!.eliminarHijo(nodo);
        this.contexto.nodos.splice(i, 1);
      }
    }
    this.mercado.recorrer(mat4.create());
  }

  private transformacionPin(indice: number): mat4 {
    // Altura/tamaño/giro del pin, escala/giro originales y altura local del OBJ del mueble.
    const grupo = indice <= 4 ? [2, 1, -45, 2.5, 0, 0.844583] : indice <= 30 ? [5, 2.5, 45, 1, 90, 2.291669] :
      indice <= 33 ? [6, 1.5, -45, 2, 0, 3.924199] : indice <= 37 ? [5, 1.5, -30, 2, 0, 3.149085] : [2, 1, -30, 3.3, 180, 1.512037];
    const mueble = this.ubicaciones[indice];
    const matriz = mat4.fromTranslation(mat4.create(), mueble.getTraslacion());
    mat4.rotateY(matriz, matriz, grupo[4] * Math.PI / 180);
    mat4.scale(matriz, matriz, [grupo[3], grupo[3], grupo[3]]);
    // La foto cuelga desde su origen: conserva un hueco libre sobre el mueble más alto.
    const separacion = Math.max(grupo[0] - grupo[1] - grupo[5], 0.12);
    const altura = grupo[5] * mueble.getEscalado()[1] / grupo[3] + separacion + grupo[1] * 2;
    mat4.translate(matriz, matriz, [0, altura, 0]);
    mat4.rotateX(matriz, matriz, -Math.PI / 2);
    mat4.rotateZ(matriz, matriz, grupo[2] * Math.PI / 180);
    const escalaFoto = grupo[1] * 2;
    mat4.scale(matriz, matriz, [escalaFoto, escalaFoto, escalaFoto]);

    // Compensa el escalado no uniforme y el giro del frigorífico: la foto mantiene su proporción.
    const inversaMueble = mat4.invert(mat4.create(), mueble.calcularMatriz());
    if (!inversaMueble) throw new Error('No se pudo colocar la foto del producto.');
    return mat4.multiply(mat4.create(), inversaMueble, matriz);
  }

  async crearPines(lista: lista[], number: number, contexto: TMotorTAG = this.contexto) {
    const ubicaciones = this.ubicaciones;
    if (!contexto || contexto.destruido) return;

    for (let i = 0; i < lista.length; i++) {
        let valor = -1;
        let nameMalla = this.crearPinObj('pin.obj', this.numero);
        this.numero++;
        const producto: any = await this.productosService.getProductoId(lista[i].id).toPromise();


        if (contexto.destruido) return;
        producto.productos.Ubicacions.forEach((ubicacion: any) => {
            valor = this.letraANumero(ubicacion.referencia) + ubicacion.posicion;
        });

      if (!Number.isInteger(valor) || !ubicaciones[valor]) { continue; }
      this.nombresProductos.set(Number(producto.productos.id), producto.productos.nombre || 'Producto');
      const matriz = this.transformacionPin(valor);
      const pin = await contexto.crearModelo(
        ubicaciones[valor], glMatrix.vec3.create(), glMatrix.vec3.create(), glMatrix.vec3.fromValues(1, 1, 1),
        nameMalla, 'malla', producto.productos.foto, producto.productos.id,
        Boolean(lista[i].estado)
      );
      await pin.setMatrizTransf(matriz);
      if(number == 0){
        await ubicaciones[valor].recorrer(
          ubicaciones[valor].getPadre()?.getMatrizTransf() || mat4.create());
        break;
      }
    }
  }

  letraANumero(letra: string): number {
    let numero!: number;
    if(letra == 'A'){
      numero = 0;
    }
    else if(letra == 'B'){
      numero = 10;
    }
    else if(letra == 'C'){
      numero = 20;
    }
    else if(letra == 'D'){
      numero = 30;
    }
    else if(letra == 'E'){
      numero = 40;
    }

    return numero;
  }

  colorToID(color: Float32Array): number {
    // Obtener la cantidad de bits para cada componente del color
    const redBits = this.contexto.gl.getParameter(this.contexto.gl.RED_BITS);
    const greenBits = this.contexto.gl.getParameter(this.contexto.gl.GREEN_BITS);
    const blueBits = this.contexto.gl.getParameter(this.contexto.gl.BLUE_BITS);
    const alphaBits = this.contexto.gl.getParameter(this.contexto.gl.ALPHA_BITS);

    // Convertir los componentes del color de 0-1 a 0-255
    const r = Math.round(color[0] * ((1 << redBits) - 1));
    const g = Math.round(color[1] * ((1 << greenBits) - 1));
    const b = Math.round(color[2] * ((1 << blueBits) - 1));
    const a = Math.round(color[3] * ((1 << alphaBits) - 1));

    // Calcular los desplazamientos para combinar los componentes en un solo número
    const greenShift = blueBits + alphaBits;
    const redShift = greenShift + greenBits;
    
    // Combinar los componentes en un solo número
    const id = (r << redShift) | (g << greenShift) | (b << alphaBits) | a;

    return id;
  }

}


