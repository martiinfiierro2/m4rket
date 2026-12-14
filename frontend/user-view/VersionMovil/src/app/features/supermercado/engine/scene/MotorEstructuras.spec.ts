import { NgZone } from '@angular/core';
import { mat4, vec3 } from 'gl-matrix';
import { TNodo } from './TNodo';
import { EModelo } from '../entities/EModelo';
import { TGestorRecursos } from '../resources/TGestorRecursos';
import { TRecursoMalla } from '../resources/TRecursoMalla';
import { TMotorTAG } from './TMotorTAG';
import { MotorComponent } from '../../components/motor/motor.component';

describe('Motor: estructuras y cargas', () => {
    function pendiente<T>() {
        let resolve!: (value: T) => void;
        let reject!: (reason: Error) => void;
        const promise = new Promise<T>((ok, fail) => { resolve = ok; reject = fail; });
        return { promise, resolve, reject };
    }

    it('espera el dibujo de un hijo antes de terminar el recorrido', async () => {
        const dibujo = pendiente<void>();
        const raiz = new TNodo(), hijo = new TNodo();
        await hijo.setEntidad({ dibujar: () => dibujo.promise });
        await raiz.agregarHijo(hijo);
        let terminado = false;
        const recorrido = raiz.recorrer(mat4.create()).then(() => { terminado = true; });
        await Promise.resolve();
        expect(terminado).toBeFalse();
        dibujo.resolve();
        await recorrido;
        expect(terminado).toBeTrue();
    });

    it('propaga un fallo de un hijo hasta el recorrido de la raíz', async () => {
        const raiz = new TNodo(), hijo = new TNodo();
        await hijo.setEntidad({ dibujar: () => Promise.reject(new Error('modelo fallido')) });
        await raiz.agregarHijo(hijo);
        await expectAsync(raiz.recorrer(mat4.create())).toBeRejectedWithError('modelo fallido');
    });

    it('EModelo espera la promesa de su recurso', async () => {
        const dibujo = pendiente<void>();
        const modelo = new EModelo({ draw: () => dibujo.promise }, { getNombre: () => 'foto.png' });
        let terminado = false;
        const carga = modelo.dibujar(mat4.create(), 1).then(() => { terminado = true; });
        await Promise.resolve();
        expect(terminado).toBeFalse();
        dibujo.resolve();
        await carga;
        expect(terminado).toBeTrue();
    });

    it('rechaza un modelo incompleto sin iniciar una espera infinita', async () => {
        const intervalo = spyOn(window, 'setInterval').and.callThrough();
        const modelo = new EModelo(undefined, undefined);
        await expectAsync(modelo.dibujar(mat4.create(), 1)).toBeRejectedWithError('El modelo no tiene sus recursos preparados.');
        expect(intervalo).not.toHaveBeenCalled();
    });

    it('comparte las cargas simultáneas y permite reintentar un recurso fallido', async () => {
        const gestor = new TGestorRecursos();
        const descarga = pendiente<void>();
        const recurso = { cargarFichero: () => descarga.promise } as any;
        const crear = spyOn(gestor, 'crearRecurso').and.returnValue(recurso);
        const primera = gestor.getRecurso('vertex.glsl', 'shader');
        const segunda = gestor.getRecurso('vertex.glsl', 'shader');
        expect(primera).toBe(segunda);
        const fallo = expectAsync(primera).toBeRejectedWithError('HTTP 503');
        descarga.reject(new Error('HTTP 503'));
        await fallo;
        recurso.cargarFichero = () => Promise.resolve();
        expect(await gestor.getRecurso('vertex.glsl', 'shader')).toBe(recurso);
        expect(crear).toHaveBeenCalledTimes(2);
    });

    it('mantiene separadas las cargas de origen local y API', async () => {
        const gestor = new TGestorRecursos();
        const crear = spyOn(gestor, 'crearRecurso').and.callFake(() => ({
            cargarFichero: () => Promise.resolve(), cargarFicheroAPI: () => Promise.resolve()
        } as any));
        await gestor.getRecurso('foto.png', 'textura');
        await gestor.getRecursoAPI('foto.png', 'textura');
        await gestor.getRecurso('foto.png', 'textura');
        expect(crear).toHaveBeenCalledTimes(2);
    });

    it('descarta una malla cuya carga termina después de cerrar la escena', async () => {
        const gestor = new TGestorRecursos();
        const recurso = new TRecursoMalla('mueble.obj');
        const descarga = pendiente<void>();
        spyOn(recurso, 'cargarFichero').and.returnValue(descarga.promise);
        const liberar = spyOn(recurso, 'liberar');
        spyOn(gestor, 'crearRecurso').and.returnValue(recurso);
        const carga = gestor.getRecurso('mueble.obj', 'malla');
        gestor.liberarRecursos();
        const rechazo = expectAsync(carga).toBeRejectedWithError('La escena se cerró durante la carga.');
        descarga.resolve();
        await rechazo;
        expect(liberar).toHaveBeenCalledTimes(1);
        await expectAsync(gestor.getRecurso('otro.obj', 'malla')).toBeRejected();
    });

    it('mantiene instancias distintas para las mallas', async () => {
        const gestor = new TGestorRecursos();
        spyOn(gestor, 'crearRecurso').and.callFake(() => ({ cargarFichero: () => Promise.resolve() } as any));
        const a = await gestor.getRecurso('mueble.obj', 'malla');
        const b = await gestor.getRecurso('mueble.obj', 'malla');
        expect(a).not.toBe(b);
    });

    it('rechaza el arranque cuando el canvas no existe', async () => {
        spyOn(document, 'querySelector').and.returnValue(null);
        await expectAsync(new TMotorTAG().iniciarGL()).toBeRejectedWithError('No se encontró el lienzo del supermercado.');
    });

    it('rechaza el arranque cuando WebGL 2 no está disponible', async () => {
        spyOn(document, 'querySelector').and.returnValue({ getContext: () => null } as any);
        await expectAsync(new TMotorTAG().iniciarGL()).toBeRejectedWithError(
            'No se puede mostrar el supermercado: WebGL 2 no está disponible.');
    });

    it('no intenta compilar si falla la descarga del shader', async () => {
        const motor = new TMotorTAG();
        motor.gl = {} as WebGL2RenderingContext;
        spyOn(motor.gestorRecursos, 'getRecurso').and.rejectWith(new Error('shader no encontrado'));
        const compilar = spyOn(motor, 'crearShaders');
        await expectAsync(motor.iniciarPrograma('vertex.glsl', 'fragment.glsl')).toBeRejectedWithError('shader no encontrado');
        expect(compilar).not.toHaveBeenCalled();
    });

    it('libera un shader que no se puede compilar', async () => {
        const motor = new TMotorTAG();
        const shader = {} as WebGLShader;
        const gl = {
            createShader: () => shader, shaderSource: () => {}, compileShader: () => {},
            getShaderParameter: () => false, getShaderInfoLog: () => 'error simulado',
            deleteShader: jasmine.createSpy('deleteShader')
        };
        motor.gl = gl as any;
        await expectAsync(motor.createShader(35633, 'fallo')).toBeRejectedWithError('Error al compilar el shader: error simulado');
        expect(gl.deleteShader).toHaveBeenCalledOnceWith(shader);
    });

    it('libera un programa que no se puede enlazar', async () => {
        const motor = new TMotorTAG();
        const program = {} as WebGLProgram;
        const gl = {
            createProgram: () => program, attachShader: () => {}, linkProgram: () => {},
            getProgramParameter: () => false, getProgramInfoLog: () => 'enlace fallido',
            deleteProgram: jasmine.createSpy('deleteProgram')
        };
        motor.gl = gl as any;
        await expectAsync(motor.createProgram({} as WebGLShader, {} as WebGLShader, 1))
            .toBeRejectedWithError('Error al enlazar el programa: enlace fallido');
        expect(gl.deleteProgram).toHaveBeenCalledOnceWith(program);
    });

    it('devuelve el programa de selección y libera sus shaders tras enlazar', async () => {
        const motor = new TMotorTAG(), program = {} as WebGLProgram;
        const gl = {
            VERTEX_SHADER:35633, FRAGMENT_SHADER:35632,
            createShader: () => ({}), shaderSource: () => {}, compileShader: () => {},
            getShaderParameter: () => true, deleteShader: jasmine.createSpy('deleteShader'),
            createProgram: () => program, attachShader: () => {}, linkProgram: () => {},
            getProgramParameter: () => true
        };
        motor.gl = gl as any;
        expect(await motor.crearShaders('vertex', 'fragment', 0)).toBe(program);
        expect(motor.programColor).toBe(program);
        expect(gl.deleteShader).toHaveBeenCalledTimes(2);
    });

    it('libera los recursos y programas una sola vez al cerrar el motor', () => {
        const motor = new TMotorTAG();
        const liberar = spyOn(motor.gestorRecursos, 'liberarRecursos');
        const gl = { deleteProgram: jasmine.createSpy('deleteProgram'), clear: () => {} };
        motor.gl = gl as any;
        motor.program = {} as WebGLProgram; motor.programColor = {} as WebGLProgram;
        motor.liberar(); motor.liberar();
        expect(liberar).toHaveBeenCalledTimes(1);
        expect(gl.deleteProgram).toHaveBeenCalledTimes(2);
        expect(motor.destruido).toBeTrue();
    });

    it('no incorpora modelos a una escena cerrada', async () => {
        const motor = new TMotorTAG();
        motor.liberar();
        await expectAsync(motor.crearModelo(null, vec3.create(), vec3.create(), vec3.fromValues(1, 1, 1),
            'mueble.obj', 'malla', 'gris.jpg', -1, null)).toBeRejectedWithError('La escena se ha cerrado.');
    });

    it('comparte la inicialización del componente y muestra su error', async () => {
        const component = new MotorComponent({} as any, {} as any, new NgZone({}), {} as any);
        const carga = pendiente<void>();
        const construir = spyOn<any>(component, 'construirEscena').and.returnValue(carga.promise);
        const primera = component.crearEscena();
        expect(component.cargando).toBeTrue();
        expect(component.crearEscena()).toBe(primera);
        const rechazo = expectAsync(primera).toBeRejectedWithError('modelo no encontrado');
        carga.reject(new Error('modelo no encontrado'));
        await rechazo;
        expect(construir).toHaveBeenCalledTimes(1);
        expect(component.errorCarga).toBe('modelo no encontrado');
        expect(component.cargando).toBeFalse();
    });

    it('una carga cancelada no cierra ni marca como fallida una escena posterior', async () => {
        const component = new MotorComponent({} as any, {} as any, new NgZone({}), {} as any);
        const antigua = pendiente<void>(), nueva = pendiente<void>();
        spyOn<any>(component, 'construirEscena').and.returnValues(antigua.promise, nueva.promise);
        const primera = component.crearEscena();
        component.liberarEscena();
        const segunda = component.crearEscena();
        antigua.reject(new Error('cancelada'));
        await primera;
        expect(component.errorCarga).toBeNull();
        expect(component.cargando).toBeTrue();
        nueva.resolve(); await segunda;
        expect(component.escenaLista).toBeTrue();
        expect(component.cargando).toBeFalse();
    });

    it('retira los handlers y limpia los datos al liberar el componente', () => {
        const component = new MotorComponent({} as any, {} as any, new NgZone({}), {} as any);
        const quitar = jasmine.createSpy('quitar'), liberar = jasmine.createSpy('liberar');
        (component as any).limpiarEventos = [quitar];
        (component as any).contexto = { liberar };
        (component as any).ubicaciones = [new TNodo()];
        component.liberarEscena();
        expect(quitar).toHaveBeenCalledTimes(1);
        expect(liberar).toHaveBeenCalledTimes(1);
        expect((component as any).ubicaciones.length).toBe(0);
        expect(component.cargando).toBeFalse();
    });
});
