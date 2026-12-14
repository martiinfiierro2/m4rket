import { TNodo } from './TNodo';
import { ECamara } from "../entities/ECamara";
import { ELuz } from "../entities/ELuz";
import { EModelo } from "../entities/EModelo";
import { TGestorRecursos } from "../resources/TGestorRecursos";
import { TRecursoShader } from '../resources/TRecursoShader';
import { TRecursoTextura } from '../resources/TRecursoTextura';
import * as glMatrix from 'gl-matrix';
import { RotacionService } from '../../services/rotacion.service';
import { vec3 } from 'gl-matrix';
import { calcularVista, INCLINACION, INCLINACION_MINIMA, INCLINACION_MAXIMA, VistaSupermercado } from '../rendering/encuadre-estable';
interface Viewport{
    x: number, 
    y: number,
    alto: number,
    ancho: number
}
export class TMotorTAG {

    constructor(public readonly fueraDeAngular?: (tarea: () => void) => void){
        this.gestorRecursos = new TGestorRecursos(this);
    }
    public destruido = false;
    public raiz!: TNodo;
    public gestorRecursos!: TGestorRecursos;
    public gl!: WebGL2RenderingContext;
    public program!: WebGLProgram;
    public programColor!: WebGLProgram;
    public nodos: TNodo[] = [];
    
    public gestorCamaras: TNodo[] = [];
    public gestorLuces: TNodo[] = [];
    public gestorViewports: Viewport[] = [];
    public camaraActiva!: TNodo;
    public viewportActivo!: number;
    public lucesActivas: TNodo[] = [];
    public traslacionX: number = 0;
    public traslacionY: number = 0;
    public rotacion: number = 0;
    public inclinacion: number = INCLINACION;
    public zoomFactor: number = 1;
    public desplazamientoZoomX = 0;
    public desplazamientoZoomY = 0;
    public cambiarPrograma: boolean = false;
    public vistaSupermercado: VistaSupermercado | null = null;
    private puntosVista: vec3[] = [];
    private reservaPines: vec3[] = [];

    async setRotacion(rotacion: number, inclinacion = this.inclinacion){
        if (!Number.isFinite(rotacion) || !Number.isFinite(inclinacion)) return;
        this.rotacion = rotacion;
        const limitada = Math.max(INCLINACION_MINIMA, Math.min(INCLINACION_MAXIMA, inclinacion));
        if (limitada !== this.inclinacion) {
            this.inclinacion = limitada;
            this.actualizarVista(false);
        } else {
            this.limpiarVista();
        }
    }

    async setTraslacion(traslacionX: number, traslacionY: number){
        this.traslacionX = traslacionX;
        this.traslacionY = traslacionY;
        this.limpiarVista();
    }

    async setZoom(zoom: number, ancla?: { x: number; y: number }){
        if (!Number.isFinite(zoom) || zoom <= 0) return;
        if (ancla && Number.isFinite(ancla.x) && Number.isFinite(ancla.y)) {
            // Coordenadas NDC. Compensa el cambio de escala alrededor del punto señalado.
            const cambio = this.zoomFactor / zoom - 1;
            const centroX = this.vistaSupermercado?.desplazamientoX || 0;
            const centroY = this.vistaSupermercado?.desplazamientoY || 0;
            this.desplazamientoZoomX += cambio * (ancla.x + centroX + this.desplazamientoZoomX);
            this.desplazamientoZoomY += cambio * (ancla.y + centroY + this.desplazamientoZoomY);
        }
        this.zoomFactor = zoom;
        this.limpiarVista();
    }

    prepararVista(reservaPines: vec3[] = []): void {
        this.reservaPines = reservaPines;
        this.puntosVista = this.nodos.filter(nodo => !(nodo.getID() > 0)).flatMap(nodo =>
            nodo.getEntidad()?.getRecursoMalla?.()?.obtenerVerticesTransformados(nodo.getMatrizTransf()) || []);
        this.actualizarVista();
    }

    actualizarVista(recalcular = true): void {
        if (this.destruido || !this.gl || !this.camaraActiva) return;
        const vista = recalcular ? calcularVista(this.puntosVista, this.gl.canvas.width, this.gl.canvas.height,
            this.reservaPines, [INCLINACION_MINIMA, INCLINACION_MAXIMA]) : this.vistaSupermercado;
        if (!vista) return;
        this.vistaSupermercado = vista;
        this.camaraActiva.setRotacion(vec3.fromValues(this.inclinacion, 0, 0));
        this.camaraActiva.setTraslacion(vec3.fromValues(vista.centro[0],
            vista.centro[1] + vista.distancia * Math.sin(this.inclinacion),
            vista.centro[2] - vista.distancia * Math.cos(this.inclinacion)));
        this.camaraActiva.getEntidad().setLejano(vista.lejano);
        this.limpiarVista();
    }

    private limpiarVista(): void {
        if (!this.destruido && this.gl) this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    }

    async registrarCamara(nodoCamara: TNodo) {
        this.gestorCamaras.push(nodoCamara);
    }

    async setCamara(nCamara: TNodo){
        this.camaraActiva = nCamara;
    }

    async registrarLuz(nodoLuz: TNodo){
        this.gestorLuces.push(nodoLuz);
    }

    async setLuz(nLuz: TNodo){
        this.lucesActivas.push(nLuz)
    }

    async removeLuz(nodoLuz: TNodo){
        this.lucesActivas = this.lucesActivas.filter(TNodo => TNodo != nodoLuz);
    }

    async resgistrarViewport(x: number, y: number, alto: number, ancho: number){
        let viewport!: Viewport;
        viewport.x = x;
        viewport.y = y;
        viewport.alto = alto;
        viewport.ancho = ancho;
        this.gestorViewports.push(viewport);
    }

    async setViewport(nViewport: number){
        this.viewportActivo = nViewport;
    }

    async iniciarGL(): Promise<HTMLCanvasElement> {
        if (this.destruido) throw new Error('La escena se ha cerrado.');
        const canvas = document.querySelector<HTMLCanvasElement>('#mercado');
        if (!canvas) throw new Error('No se encontró el lienzo del supermercado.');
        const gl = canvas.getContext('webgl2');
        if (!gl) throw new Error('No se puede mostrar el supermercado: WebGL 2 no está disponible.');
        this.gl = gl;
        gl.clearColor(0, 0, 0, 0);
        gl.clearDepth(1);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        return canvas;
    }

    useProgramMain(gl: WebGL2RenderingContext): void {
        if (!this.destruido && this.program) gl.useProgram(this.program);
    }

    useProgramColor(gl: WebGL2RenderingContext): void {
        if (!this.destruido && this.programColor) gl.useProgram(this.programColor);
    }

    async iniciarPrograma(vertex: string, fragment: string): Promise<WebGLProgram> {
        if (this.destruido || !this.gl) throw new Error('WebGL no está preparado.');
        const auxVertex = await this.gestorRecursos.getRecurso(vertex, 'shader');
        const auxFragment = await this.gestorRecursos.getRecurso(fragment, 'shader');
        if (!(auxVertex instanceof TRecursoShader) || !(auxFragment instanceof TRecursoShader)
            || !auxVertex.valor || !auxFragment.valor) {
            throw new Error('No se pudo obtener el código de los shaders.');
        }
        return this.crearShaders(auxVertex.valor, auxFragment.valor,
            fragment === 'fragmentColorPicking.glsl' ? 0 : 1);
    }

    async crearShaders(vertexSource: string, fragmentSource: string, number: number): Promise<WebGLProgram> {
        let vertex: WebGLShader | undefined;
        let fragment: WebGLShader | undefined;
        try {
            vertex = await this.createShader(this.gl.VERTEX_SHADER, vertexSource);
            fragment = await this.createShader(this.gl.FRAGMENT_SHADER, fragmentSource);
            return await this.createProgram(vertex, fragment, number);
        } finally {
            if (vertex) this.gl.deleteShader(vertex);
            if (fragment) this.gl.deleteShader(fragment);
        }
    }

    async createShader(type: number, source: string): Promise<WebGLShader> {
        if (this.destruido) throw new Error('La escena se ha cerrado.');
        const shader = this.gl.createShader(type);
        if (!shader) throw new Error('No se pudo crear el shader.');
        this.gl.shaderSource(shader, source);
        this.gl.compileShader(shader);
        if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
            const detalle = this.gl.getShaderInfoLog(shader);
            this.gl.deleteShader(shader);
            throw new Error('Error al compilar el shader: ' + detalle);
        }
        return shader;
    }

    async createProgram(vertex: WebGLShader, fragment: WebGLShader, number: number): Promise<WebGLProgram> {
        if (this.destruido) throw new Error('La escena se ha cerrado.');
        const program = this.gl.createProgram();
        if (!program) throw new Error('No se pudo crear el programa WebGL.');
        this.gl.attachShader(program, vertex);
        this.gl.attachShader(program, fragment);
        this.gl.linkProgram(program);
        if (!this.gl.getProgramParameter(program, this.gl.LINK_STATUS)) {
            const detalle = this.gl.getProgramInfoLog(program);
            this.gl.deleteProgram(program);
            throw new Error('Error al enlazar el programa: ' + detalle);
        }
        if (number === 1) {
            this.program = program;
            this.gl.useProgram(program);
        } else {
            this.programColor = program;
        }
        return program;
    }

    liberar(): void {
        if (this.destruido) return;
        this.destruido = true;
        this.gestorRecursos.liberarRecursos();
        if (this.gl) {
            if (this.program) this.gl.deleteProgram(this.program);
            if (this.programColor) this.gl.deleteProgram(this.programColor);
            this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
        }
        this.puntosVista = [];
        this.reservaPines = [];
        this.vistaSupermercado = null;
        this.nodos = [];
        this.gestorCamaras = [];
        this.gestorLuces = [];
        this.lucesActivas = [];
    }

    async crearRaiz(nodoRaiz: TNodo){
        this.raiz = nodoRaiz;
    }

    async setFalse(nodo: TNodo){
        nodo.setDibujar(false);
    }

    async crearNodo( padre: TNodo|null, trasl: glMatrix.vec3, rot: glMatrix.vec3, esc: glMatrix.vec3 ){
        let nodoCreado: any;
        
        nodoCreado = new TNodo();
        if (padre == null) {
            await this.crearRaiz(nodoCreado);
        }
        else{
            await padre.agregarHijo(nodoCreado);
        }

        await nodoCreado.setTraslacion(trasl);
        await nodoCreado.setRotacion(rot);
        await nodoCreado.setEscalado(esc);

        this.nodos.push(nodoCreado);

        return nodoCreado;
    }

    crearCamara( padre: TNodo|null, trasl: glMatrix.vec3, rot: glMatrix.vec3, esc: glMatrix.vec3, perspectiva: Boolean, paralela: Boolean, cercano: number, lejano: number){
        
        let nodoCreado: any, entidadCamara: any;

        nodoCreado = new TNodo();
        if (padre == null) {
            padre = this.raiz;
        }
        padre.agregarHijo(nodoCreado);
        entidadCamara = new ECamara( perspectiva, paralela, cercano, lejano); //falta añadir los atributos pasados por param.

        nodoCreado.setEntidad(entidadCamara);
        nodoCreado.setTraslacion(trasl);
        nodoCreado.setRotacion(rot);
        nodoCreado.setEscalado(esc);

        this.nodos.push(nodoCreado);
        
        return nodoCreado;
    }

    crearLuz( padre: TNodo|null, trasl: glMatrix.vec3, rot: glMatrix.vec3, esc: glMatrix.vec3, intensidad: glMatrix.vec3, tipoLuz: string, posicionLuz: glMatrix.vec4): TNodo{

        let nodoCreado: any, entidadLuz: any;

        nodoCreado = new TNodo();
        if (padre == null) {
            padre = this.raiz;
        }
        padre.agregarHijo(nodoCreado);

        entidadLuz = new ELuz(intensidad, tipoLuz, posicionLuz); //falta añadir los atributos pasados por param.
        nodoCreado.setEntidad(entidadLuz);
        nodoCreado.setTraslacion(trasl);
        nodoCreado.setRotacion(rot);
        nodoCreado.setEscalado(esc);
        
        this.nodos.push(nodoCreado);

        return nodoCreado;
    }

    async crearModelo( padre: TNodo|null, trasl: glMatrix.vec3, rot: glMatrix.vec3, esc: glMatrix.vec3, nombreFichero: string | undefined, tipo: string, textura: any, id: number, comprado: boolean | null){
        let nodoCreado: any, recursoMalla: any, recursoTextura: any, entidadModelo: any;
        
        if (this.destruido) throw new Error('La escena se ha cerrado.');
        nodoCreado = new TNodo();
        if (padre == null) {
            padre = this.raiz;
        }
        if(nombreFichero != undefined){
            recursoMalla = await this.gestorRecursos.getRecurso(nombreFichero, tipo);
            // El descriptor conserva el nombre; Malla prepara la imagen y gestiona su fallo.
            recursoTextura = typeof textura === 'string' ? new TRecursoTextura(textura) : new TRecursoTextura(textura.clave, textura);
        }
        if (this.destruido) throw new Error('La escena se ha cerrado.');
        await padre.agregarHijo(nodoCreado);
        entidadModelo = new EModelo(recursoMalla, recursoTextura);
        await nodoCreado.setID(id);
        await nodoCreado.setComprado(comprado);
        await nodoCreado.setEntidad(entidadModelo);
        await nodoCreado.setTraslacion(trasl);
        await nodoCreado.setRotacion(rot);
        await nodoCreado.setEscalado(esc);
        
        this.nodos.push(nodoCreado);

        return nodoCreado;
    }

}