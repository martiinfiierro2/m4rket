import { mat4 } from 'gl-matrix';
import { Malla } from './Malla';
import type { TMotorTAG } from '../scene/TMotorTAG';

describe('Malla: carga de imagen y ciclo de dibujo', () => {
    const objeto = 'v 0 0 0\nv 1 0 0\nv 0 1 0\nvt 0 0\nvt 1 0\nvt 0 1\nvn 0 0 1\nf 1/1/1 2/2/1 3/3/1';
    let malla: Malla;
    let gl: any;
    let gestor: any;
    let recurso: any;
    let frames: jasmine.Spy;
    let cancelar: jasmine.Spy;
    let revocar: jasmine.Spy;
    let imagenes: Array<{
        width: number; height: number; src: string;
        onload: (() => void) | null; onerror: (() => void) | null;
    }>;
    let dibujar: jasmine.Spy;

    beforeEach(() => {
        imagenes = [];
        spyOn(window as any, 'Image').and.callFake(function () {
            const image = { width: 300, height: 150, src: '', onload: null, onerror: null };
            imagenes.push(image);
            return image;
        });
        spyOn(URL, 'createObjectURL').and.callFake(() => 'blob:prueba-' + imagenes.length);
        revocar = spyOn(URL, 'revokeObjectURL');
        frames = spyOn(window, 'requestAnimationFrame').and.returnValues(10, 11, 12, 13);
        cancelar = spyOn(window, 'cancelAnimationFrame');
        spyOn(console, 'warn');

        let siguienteTextura = 0;
        gl = {
            TEXTURE_2D: 3553, RGBA: 6408, UNSIGNED_BYTE: 5121,
            TEXTURE_MIN_FILTER: 10241, TEXTURE_MAG_FILTER: 10240,
            TEXTURE_WRAP_S: 10242, TEXTURE_WRAP_T: 10243,
            LINEAR: 9729, LINEAR_MIPMAP_LINEAR: 9987, CLAMP_TO_EDGE: 33071, REPEAT: 10497,
            ARRAY_BUFFER:34962, ELEMENT_ARRAY_BUFFER:34963, STATIC_DRAW:35044, FLOAT:5126,
            createBuffer: jasmine.createSpy('createBuffer').and.callFake(() => ({})),
            bindBuffer: () => {}, bufferData: jasmine.createSpy('bufferData'),
            getAttribLocation: () => 0, enableVertexAttribArray: () => {}, vertexAttribPointer: () => {},
            getParameter: jasmine.createSpy('getParameter').and.returnValue(8),
            createTexture: jasmine.createSpy('createTexture').and.callFake(() => ({ id: ++siguienteTextura })),
            bindTexture: jasmine.createSpy('bindTexture'),
            texImage2D: jasmine.createSpy('texImage2D'),
            texParameteri: jasmine.createSpy('texParameteri'),
            generateMipmap: jasmine.createSpy('generateMipmap'),
            deleteTexture: jasmine.createSpy('deleteTexture'),
            deleteBuffer: jasmine.createSpy('deleteBuffer')
        };
        const blob = new Blob(['imagen']);
        recurso = {
            cargarFichero: jasmine.createSpy('cargarFichero').and.resolveTo(blob),
            cargarFicheroAPI: jasmine.createSpy('cargarFicheroAPI').and.resolveTo(blob),
            invalidarFichero: jasmine.createSpy('invalidarFichero')
        };
        gestor = {
            getRecurso: jasmine.createSpy('getRecurso').and.resolveTo(recurso),
            getRecursoAPI: jasmine.createSpy('getRecursoAPI').and.resolveTo(recurso)
        };
        malla = new Malla(objeto, 'pin.obj', { gl, gestorRecursos: gestor } as unknown as TMotorTAG);
        dibujar = spyOn(malla, 'dibujarBucle');
    });

    afterEach(() => malla.deleteBuffers());

    async function esperarImagen(numero = 1): Promise<void> {
        for (let i = 0; i < 30 && imagenes.length < numero; i++) await Promise.resolve();
        expect(imagenes.length).toBe(numero);
    }

    it('espera la decodificación y la subida a WebGL antes de iniciar el dibujo', async () => {
        const carga = malla.dibujar(1, 'producto.png', mat4.create());
        await esperarImagen();
        // Solo existe el píxel temporal, todavía no se ha subido la fotografía.
        expect(gl.texImage2D).toHaveBeenCalledTimes(1);
        expect(frames).not.toHaveBeenCalled();
        imagenes[0].onload!();
        await carga;
        expect(gl.texImage2D).toHaveBeenCalledTimes(2);
        expect(gl.texImage2D.calls.mostRecent().args[5]).toBe(imagenes[0]);
        expect(frames).toHaveBeenCalledTimes(1);
        expect(revocar).toHaveBeenCalledOnceWith('blob:prueba-1');
        expect(imagenes[0].onload).toBeNull();
        expect(imagenes[0].onerror).toBeNull();
        expect(gl.texParameteri).toHaveBeenCalledWith(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        expect(gl.texParameteri).toHaveBeenCalledWith(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        expect(gl.generateMipmap).not.toHaveBeenCalled();
    });

    it('reutiliza la carga y mantiene un solo bucle al volver a recorrer la malla', async () => {
        const primera = malla.dibujar(1, 'producto.png', mat4.create());
        const segunda = malla.dibujar(1, 'producto.png', mat4.create());
        await esperarImagen();
        expect(gestor.getRecursoAPI).toHaveBeenCalledTimes(1);
        imagenes[0].onload!();
        await Promise.all([primera, segunda]);
        await malla.dibujar(1, 'producto.png', mat4.create());
        expect(recurso.cargarFicheroAPI).toHaveBeenCalledTimes(1);
        expect(frames).toHaveBeenCalledTimes(1);
        frames.calls.mostRecent().args[0](0);
        expect(dibujar).toHaveBeenCalledTimes(1);
        expect(frames).toHaveBeenCalledTimes(2);
        await malla.dibujar(1, 'producto.png', mat4.create());
        expect(frames).toHaveBeenCalledTimes(2);
    });

    it('conserva una textura válida y permite reintentar una imagen que no se decodifica', async () => {
        const fallida = malla.dibujar(1, 'producto.png', mat4.create());
        await esperarImagen();
        imagenes[0].onerror!();
        await fallida;
        expect(revocar).toHaveBeenCalledOnceWith('blob:prueba-1');
        expect(gl.createTexture).toHaveBeenCalledTimes(1);
        expect(recurso.invalidarFichero).toHaveBeenCalledOnceWith('producto.png', true);
        expect(frames).toHaveBeenCalledTimes(1);

        const reintento = malla.dibujar(1, 'producto.png', mat4.create());
        await esperarImagen(2);
        imagenes[1].onload!();
        await reintento;
        expect(recurso.cargarFicheroAPI).toHaveBeenCalledTimes(2);
        expect(gl.createTexture).toHaveBeenCalledTimes(2);
        expect(frames).toHaveBeenCalledTimes(1);
        expect(revocar).toHaveBeenCalledTimes(2);
    });

    it('cancela el bucle y libera la textura cuando se elimina la malla', async () => {
        const carga = malla.dibujar(1, 'producto.png', mat4.create());
        await esperarImagen();
        imagenes[0].onload!();
        await carga;
        const textura = gl.createTexture.calls.mostRecent().returnValue;
        malla.deleteBuffers();
        expect(cancelar).toHaveBeenCalledOnceWith(10);
        expect(gl.deleteTexture).toHaveBeenCalledWith(textura);
        await malla.dibujar(1, 'producto.png', mat4.create());
        expect(frames).toHaveBeenCalledTimes(1);
    });

    it('no vuelve a dibujar ni crea una textura si se elimina durante la decodificación', async () => {
        const carga = malla.dibujar(1, 'producto.png', mat4.create());
        await esperarImagen();
        malla.deleteBuffers();
        imagenes[0].onload!();
        await carga;
        expect(gl.createTexture).toHaveBeenCalledTimes(1);
        expect(frames).not.toHaveBeenCalled();
        expect(revocar).toHaveBeenCalledOnceWith('blob:prueba-1');
    });

    it('descarta una carga antigua si se solicita otra fotografía mientras tanto', async () => {
        const antigua = malla.dibujar(1, 'antigua.png', mat4.create());
        await esperarImagen();
        const nueva = malla.dibujar(1, 'nueva.png', mat4.create());
        await esperarImagen(2);
        imagenes[1].onload!();
        await nueva;
        const texturaVigente = gl.createTexture.calls.mostRecent().returnValue;
        imagenes[0].onload!();
        await antigua;
        const texturaAntigua = gl.createTexture.calls.mostRecent().returnValue;
        expect(gl.deleteTexture).toHaveBeenCalledWith(texturaAntigua);
        expect(gl.deleteTexture).not.toHaveBeenCalledWith(texturaVigente);
        expect(frames).toHaveBeenCalledTimes(1);
    });

    it('genera mipmaps para las fotos de potencia de dos y conserva la vía de texturas locales', async () => {
        const carga = malla.dibujar(1, 'gris.jpg', mat4.create());
        await esperarImagen();
        imagenes[0].width = 256;
        imagenes[0].height = 256;
        imagenes[0].onload!();
        await carga;
        expect(gestor.getRecurso).toHaveBeenCalledOnceWith('gris.jpg', 'textura');
        expect(gestor.getRecursoAPI).not.toHaveBeenCalled();
        expect(gl.generateMipmap).toHaveBeenCalledWith(gl.TEXTURE_2D);
        expect(gl.texParameteri).toHaveBeenCalledWith(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        expect(gl.texParameteri).toHaveBeenCalledWith(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        expect(malla.isPot2(0)).toBeFalse();
    });

    it('libera la textura si falla su subida a WebGL y mantiene el píxel temporal', async () => {
        const carga = malla.dibujar(1, 'producto.png', mat4.create());
        await esperarImagen();
        gl.texImage2D.and.throwError('Fallo de subida simulado');
        imagenes[0].onload!();
        await carga;
        const fallida = gl.createTexture.calls.mostRecent().returnValue;
        expect(gl.deleteTexture).toHaveBeenCalledWith(fallida);
        expect(frames).toHaveBeenCalledTimes(1);
        expect(revocar).toHaveBeenCalledOnceWith('blob:prueba-1');
    });
    it('reutiliza los cuatro buffers en dibujos normales y de selección', () => {
        malla.iniciarmesh();
        malla.iniciarmesh();
        malla.iniciarmeshColor();
        expect(gl.createBuffer).toHaveBeenCalledTimes(4);
        expect(gl.bufferData).toHaveBeenCalledTimes(4);
        malla.deleteBuffers();
        expect(gl.deleteBuffer).toHaveBeenCalledTimes(4);
    });

});
