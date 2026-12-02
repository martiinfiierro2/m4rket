import { Component, Inject, OnDestroy } from '@angular/core';
import * as glMatrix from 'gl-matrix';
import { TMotorTAG } from './clases/TMotorTAG';
import { TNodo } from './clases/TNodo';
import { ProductosService } from 'src/app/services/productos.service';
import { MotorService } from '../../services/motor.service';
import { UbicacionesService } from 'src/app/services/ubicaciones.service';
import { TRecursoTextura } from './clases/TRecursoTextura';
import { mat4 } from 'gl-matrix';
import { Malla } from './clases/Malla';

export let motor: TMotorTAG;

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
      'gris.jpg',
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
      'grisclaro.jpeg',
      -1,
      null
    );

    //Fruta
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.5, 2.5),
        'mueblefrutas.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-1, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.5, 2.5),
        'mueblefrutas.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(6, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.5, 2.5),
        'mueblefrutas.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(13, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.5, 2.5),
        'mueblefrutas.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(20, 0, 18),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2.5, 2.5, 2.5),
        'mueblefrutas.obj',
        'malla',
        'grisclaro.jpeg',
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
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, 7),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, 7),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-14, 0, 4),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, 4),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, 4),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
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
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -3),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, -3),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-14, 0, -6),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -6),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, -6),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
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
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -13),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, -13),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-14, 0, -16),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -16),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-2, 0, -16),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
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
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(12, 0, -7),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(18, 0, -10),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(18, 0, -7),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );

    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(12, 0, -2),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(12, 0, 1),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(18, 0, -2),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(18, 0, 1),
        glMatrix.vec3.fromValues(0, 90 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(1, 1, 1),
        'estanteria.obj',
        'malla',
        'grisclaro.jpeg',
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
        glMatrix.vec3.fromValues(2, 2, 2),
        'armario.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(14, 0, -25),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2, 2, 2),
        'armario.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(21, 0, -25),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2, 2, 2),
        'armario.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );

    //Frigos
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(28, 0, -8),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2, 2, 2),
        'frigo.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(28, 0, -5),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2, 2, 2),
        'frigo.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(28, 0, -2),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2, 2, 2),
        'frigo.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(28, 0, 1),
        glMatrix.vec3.fromValues(0, 0, 0),
        glMatrix.vec3.fromValues(2, 2, 2),
        'frigo.obj',
        'malla',
        'grisclaro.jpeg',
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
        glMatrix.vec3.fromValues(3.3, 3.3, 3.3),
        'muebledoble.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-8, 0, -25),
        glMatrix.vec3.fromValues(0, 180 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(3.3, 3.3, 3.3),
        'muebledoble.obj',
        'malla',
        'grisclaro.jpeg',
        -1,
        null
      )
    );
    ubicaciones.push(
      await contexto.crearModelo(
        this.suelo,
        glMatrix.vec3.fromValues(-15, 0, -25),
        glMatrix.vec3.fromValues(0, 180 * (Math.PI / 180), 0),
        glMatrix.vec3.fromValues(3.3, 3.3, 3.3),
        'muebledoble.obj',
        'malla',
        'grisclaro.jpeg',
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
      'blanco.jpeg',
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
      'blanco.jpeg',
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
      'blanco.jpeg',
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
      'blanco.jpeg',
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
      'blanco.jpeg',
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
      'blanco.jpeg',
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
      'blanco.jpeg',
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
      'blanco.jpeg',
      -1,
      null
    );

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
    if (contexto.destruido) throw new Error('La escena se cerró durante la carga.');

    // Los handlers pertenecen a esta escena y se retiran al salir de la página.
    const canvas = contexto.gl.canvas as HTMLCanvasElement;
    const registrar = (tipo: string, handler: EventListener) => {
      canvas.addEventListener(tipo, handler, { passive: false });
      this.limpiarEventos.push(() => canvas.removeEventListener(tipo, handler));
    };

    const seleccionar = (touch: Touch) => {
      if (!this.escenaLista || contexto.destruido) return;
      const gl = contexto.gl;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.floor((touch.clientX - rect.left) * gl.drawingBufferWidth / rect.width);
      const y = gl.drawingBufferHeight - 1 -
        Math.floor((touch.clientY - rect.top) * gl.drawingBufferHeight / rect.height);
      if (x < 0 || y < 0 || x >= gl.drawingBufferWidth || y >= gl.drawingBufferHeight) return;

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
      if (id > 0 && contexto.nodos.some(nodo => nodo.getID() === id)) {
        this.motorServicio.getDrawer().getProducto(String(id));
      }
    };

    registrar('wheel', ((event: WheelEvent) => {
      event.preventDefault();
      const factor = this.zoomFactor + (event.deltaY > 0 ? 0.01 : event.deltaY < 0 ? -0.01 : 0);
      if (factor >= 0.2 && factor <= 1.5) this.zoomFactor = factor;
      contexto.setZoom(this.zoomFactor);
    }) as EventListener);

    let inicioX = 0;
    let inicioY = 0;
    registrar('touchstart', ((event: TouchEvent) => {
      this.touchStartTime = Date.now();
      if (event.touches.length > 1) {
        this.touchMoved = true;
        this.isPinching = true;
        this.lastPinchDistance = Math.hypot(
          event.touches[0].clientX - event.touches[1].clientX,
          event.touches[0].clientY - event.touches[1].clientY);
      } else if (event.touches.length === 1) {
        this.touchMoved = false;
        this.isPinching = false;
        this.isRightTouchDown = true;
        inicioX = this.lastTouchX = event.touches[0].clientX;
        inicioY = this.lastTouchY = event.touches[0].clientY;
      }
    }) as EventListener);

    registrar('touchmove', ((event: TouchEvent) => {
      event.preventDefault();
      if (event.touches.length > 1) {
        this.touchMoved = true;
        this.isPinching = true;
        const distancia = Math.hypot(
          event.touches[0].clientX - event.touches[1].clientX,
          event.touches[0].clientY - event.touches[1].clientY);
        const factor = this.zoomFactor * (1 + (this.lastPinchDistance - distancia) * 0.005);
        this.lastPinchDistance = distancia;
        if (factor >= 0.2 && factor <= 1.5) this.zoomFactor = factor;
        contexto.setZoom(this.zoomFactor);
      } else if (event.touches.length === 1 && this.isRightTouchDown) {
        const touch = event.touches[0];
        if (Math.hypot(touch.clientX - inicioX, touch.clientY - inicioY) > 6) this.touchMoved = true;
        this.translationX += (this.lastTouchX - touch.clientX) * this.translationSpeed;
        this.translationY += (this.lastTouchY - touch.clientY) * this.translationSpeed;
        this.lastTouchX = touch.clientX;
        this.lastTouchY = touch.clientY;
        contexto.setTraslacion(this.translationX, this.translationY);
      }
    }) as EventListener);

    registrar('touchend', ((event: TouchEvent) => {
      this.touchEndTime = Date.now();
      if (!event.touches.length) {
        if (!this.touchMoved && !this.isPinching &&
            this.touchEndTime - this.touchStartTime < 350 && event.changedTouches.length) {
          seleccionar(event.changedTouches[0]);
        }
        this.isRightTouchDown = this.isPinching = false;
      } else {
        // Al acabar un pellizco, el dedo restante continúa sin seleccionar un producto.
        this.touchMoved = true;
        this.isPinching = false;
        this.isRightTouchDown = true;
        this.lastTouchX = event.touches[0].clientX;
        this.lastTouchY = event.touches[0].clientY;
      }
    }) as EventListener);

    registrar('touchcancel', (() => {
      this.touchMoved = true;
      this.isRightTouchDown = this.isPinching = false;
    }) as EventListener);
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
        for(const malla of recMalla.mallas){ malla.deleteBuffers(); }
        this.contexto.gestorRecursos.borrarRecursos(recMalla, recMalla.mallas, entidad.recursoMalla.getNombre(), entidad.recursoTextura.getNombre());
        nodo.getPadre()!.eliminarHijo(nodo);
        this.contexto.nodos.splice(i, 1);
      }
    }
    this.mercado.recorrer(mat4.create());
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
      let pin;
      if(valor <= 4){
        pin = await contexto.crearModelo(
          ubicaciones[valor],
          glMatrix.vec3.fromValues(0, 2, 0),
          glMatrix.vec3.fromValues(-90*(Math.PI / 180), 0, -45*(Math.PI / 180)),
          glMatrix.vec3.fromValues(1, 1, 1),
          nameMalla,
          'malla',
          producto.productos.foto,
          producto.productos.id,
          Boolean(lista[i].estado)
        );
      }
      else if(valor > 4 && valor <= 30){
        pin = await contexto.crearModelo(
          ubicaciones[valor],
          glMatrix.vec3.fromValues(0, 5, 0),
          glMatrix.vec3.fromValues(-90*(Math.PI / 180), 0, 45*(Math.PI / 180)),
          glMatrix.vec3.fromValues(2.5, 2.5, 2.5),
          nameMalla,
          'malla',
          producto.productos.foto,
          producto.productos.id,
          Boolean(lista[i].estado)
        );
      }
      else if(valor > 30 && valor <= 33){
        pin = await contexto.crearModelo(
          ubicaciones[valor],
          glMatrix.vec3.fromValues(0, 6, 0),
          glMatrix.vec3.fromValues(-90*(Math.PI / 180), 0, -45*(Math.PI / 180)),
          glMatrix.vec3.fromValues(1.5, 1.5, 1.5),
          nameMalla,
          'malla',
          producto.productos.foto,
          producto.productos.id,
          Boolean(lista[i].estado)
        );
      }
      else if(valor > 33 && valor <= 37){
        pin = await contexto.crearModelo(
          ubicaciones[valor],
          glMatrix.vec3.fromValues(0, 5, 0),
          glMatrix.vec3.fromValues(-90*(Math.PI / 180), 0, -30*(Math.PI / 180)),
          glMatrix.vec3.fromValues(1.5, 1.5, 1.5),
          nameMalla,
          'malla',
          producto.productos.foto,
          producto.productos.id,
          Boolean(lista[i].estado)
        );
      }
      else if(valor > 37 && valor <= 40){
        pin = await contexto.crearModelo(
          ubicaciones[valor],
          glMatrix.vec3.fromValues(0, 2, 0),
          glMatrix.vec3.fromValues(-90*(Math.PI / 180), 0, -30*(Math.PI / 180)),
          glMatrix.vec3.fromValues(1, 1, 1),
          nameMalla,
          'malla',
          producto.productos.foto,
          producto.productos.id,
          Boolean(lista[i].estado)
        );
      }
      if(number == 0){
        await ubicaciones[valor].recorrer(glMatrix.mat4.identity(glMatrix.mat4.create()));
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


