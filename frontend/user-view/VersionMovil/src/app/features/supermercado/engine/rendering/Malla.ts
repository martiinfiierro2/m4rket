import { mat4, vec3, vec4 } from 'gl-matrix';
// La entrada por defecto del paquete usa eval, que la política de seguridad de vercel.json no permite.
import * as OBJ from 'webgl-obj-loader/dist/webgl-obj-loader.js';
import { motor } from '../../components/motor/motor.component';
import type { TMotorTAG } from '../scene/TMotorTAG';
import type { TRecursoTextura } from '../resources/TRecursoTextura';
import { CAMPO_VISION } from './encuadre-estable';
import type { AnclaFoto, AjusteFoto } from '../scene/grupos-pines';
import { distribuirFoto, orientarFotoHaciaCamara } from './foto-hacia-camara';
export class Malla {
    public comprado = false;
    public pinEnPrimerPlano = false;
    public capaPila = false;
    public disposicionPin?: (ancla: AnclaFoto) => AjusteFoto;
    private visible = true;
    private generada = false;
    private mesh: any;
    private matTrans!: any;
    private gl!: WebGL2RenderingContext;
    private program!: WebGLProgram;
    private OBJfile: string;
    private nombre: string;
    private texture: WebGLTexture | null = null;
    private projectionMatrix!: mat4;
    private viewMatrix!: mat4;
    private color!: Float32Array;
    private id!: number;
    private frameId: number | null = null;
    private cargaTextura: Promise<void> | null = null;
    private nombreTextura: string | null = null;

    constructor(malla: string, filename: string, private readonly contexto: TMotorTAG = motor) {
        this.OBJfile = malla;
        this.nombre = filename;
        this.mesh = new OBJ.Mesh(this.OBJfile);
        this.gl = this.contexto.gl;
    }
    
    
    public deleteBuffers(){
        if (this.frameId !== null) {
            cancelAnimationFrame(this.frameId);
            this.frameId = null;
        }
        this.gl.deleteTexture(this.texture);
        this.texture = null;
        if (this.mesh) {
            if (this.mesh.vertexBuffer) {
                this.gl.deleteBuffer(this.mesh.vertexBuffer);
            }
            if (this.mesh.textureBuffer) {
                this.gl.deleteBuffer(this.mesh.textureBuffer);
            }
            if (this.mesh.normalBuffer) {
                this.gl.deleteBuffer(this.mesh.normalBuffer);
            }
            if (this.mesh.indexBuffer) {
                this.gl.deleteBuffer(this.mesh.indexBuffer);
            }
            this.mesh = null;
        }
    }

    async dibujar(id: number, textura: string | TRecursoTextura, matTrans: mat4): Promise<void> {
        if (!this.mesh) return;
        this.matTrans = matTrans;
        this.color = this.crearColor(id);
        this.id = id;

        if (!this.texture) this.texture = this.crearTexturaTemporal();
        const nombre = typeof textura === 'string' ? textura : textura.getNombre();
        const clave = typeof textura === 'string' || !textura.generada ? nombre : nombre + ':' + textura.generada.revision;
        this.generada = typeof textura !== 'string' && !!textura.generada;
        if (this.nombreTextura !== clave) {
            this.nombreTextura = clave;
            const carga: Promise<void> = this.loadTexture(textura)
                .then(texture => {
                    // Una eliminación o un cambio de imagen puede ocurrir mientras se decodifica.
                    if (!this.mesh || this.cargaTextura !== carga) {
                        this.gl.deleteTexture(texture);
                        return;
                    }
                    this.gl.deleteTexture(this.texture);
                    this.texture = texture;
                })
                .catch(error => {
                    if (this.mesh && this.cargaTextura === carga) {
                        this.nombreTextura = null;
                        console.warn('No se pudo preparar la textura del motor:', textura, error);
                    }
                })
                .finally(() => {
                    if (this.cargaTextura === carga) this.cargaTextura = null;
                });
            this.cargaTextura = carga;
        }
        await this.cargaTextura;
        this.iniciarBucle();
    }

    private iniciarBucle(): void {
        if (!this.mesh || !this.visible || !this.texture || !this.matTrans || this.cargaTextura || this.frameId !== null) return;
        // Cada malla conserva un único bucle aunque se recorra la escena varias veces.
        const draw = () => {
            this.frameId = null;
            if (!this.mesh || !this.visible) return;
            this.dibujarBucle();
            this.frameId = requestAnimationFrame(draw);
        };
        // El renderizado no cambia bindings: evita revisar toda la UI en cada frame.
        // Los siguientes RAF heredan la zona del primero, incluso tras mostrar una malla.
        const iniciar = () => { this.frameId = requestAnimationFrame(draw); };
        if (this.contexto.fueraDeAngular) this.contexto.fueraDeAngular(iniciar);
        else iniciar();
    }

    setVisible(visible: boolean): void {
        this.visible = visible;
        if (!visible && this.frameId !== null) { cancelAnimationFrame(this.frameId); this.frameId = null; }
        if (visible) this.iniciarBucle();
    }

    private crearTexturaTemporal(): WebGLTexture {
        const texture = this.gl.createTexture();
        if (!texture) throw new Error('No se pudo crear la textura del motor.');
        this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
        this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, 1, 1, 0,
            this.gl.RGBA, this.gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
        this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);
        return texture;
    }

    dibujarBucle() {
        if (!this.visible || !this.mesh || !this.matTrans || !this.texture || this.contexto.destruido) return;
        this.gl!.viewport(0, 0, this.gl!.canvas.width, this.gl!.canvas.height)
        const camara = this.contexto.camaraActiva.getEntidad();
    
        this.projectionMatrix = mat4.create();
        mat4.perspective(
            this.projectionMatrix,
            CAMPO_VISION,
            this.gl!.canvas.width / this.gl!.canvas.height,
            camara.cercano,
            camara.lejano
        );
    
        // Crear una nueva matriz de transformación para este objeto
        const modelMatrix = mat4.create();
        mat4.copy(modelMatrix, this.matTrans);
    
        let MatrizCamara = this.contexto.camaraActiva.getMatrizTransf();
    
        // Extraer la posición de la cámara
        let cameraPosition = vec3.fromValues(
            MatrizCamara[12],
            MatrizCamara[13],
            MatrizCamara[14]
        );
    
        // Extraer el "target"
        let target = vec3.fromValues(
            MatrizCamara[12] + MatrizCamara[8],
            MatrizCamara[13] + MatrizCamara[9],
            MatrizCamara[14] + MatrizCamara[10]
        );
    
        // Extraer el vector "up"
        let up = vec3.fromValues(
            MatrizCamara[4],
            MatrizCamara[5],
            MatrizCamara[6]
        );
    
        this.viewMatrix = mat4.create();
        mat4.lookAt(this.viewMatrix, cameraPosition, target, up);
    
        if (this.contexto.vistaSupermercado) {
            this.projectionMatrix[8] = this.contexto.vistaSupermercado.desplazamientoX;
            this.projectionMatrix[9] = this.contexto.vistaSupermercado.desplazamientoY;
        }

        // El desplazamiento es común al dibujo visible y a la selección por color.
        this.projectionMatrix[8] += this.contexto.desplazamientoZoomX ?? 0;
        this.projectionMatrix[9] += this.contexto.desplazamientoZoomY ?? 0;

        // Aplica el zoom a la matriz de proyección
        mat4.scale(this.projectionMatrix, this.projectionMatrix, [1, 1, this.contexto.zoomFactor]);
    
        // Aplica el desplazamiento a la matriz de vista
        mat4.translate(this.viewMatrix, this.viewMatrix, [this.contexto.traslacionX, this.contexto.traslacionY, 0]);
    
        // Aplicar la rotación en torno al eje Y
        const centro = this.contexto.vistaSupermercado?.centro;
        if (centro) mat4.translate(this.viewMatrix, this.viewMatrix, centro);
        mat4.rotate(this.viewMatrix, this.viewMatrix, this.contexto.rotacion*(Math.PI / 180), [0, 1, 0]);
        if (centro) mat4.translate(this.viewMatrix, this.viewMatrix, vec3.negate(vec3.create(), centro));
        
        /*const frustum = this.extractFrustumPlanes(this.projectionMatrix, this.viewMatrix);

        // Definir las coordenadas mínimas y máximas de la caja de contención del objeto (AABB)
        let this.meshBounding = this.calculateBoundingBox();
    
        // Verificar si la AABB del objeto está dentro del frustum
        if (!this.isBoxInFrustum(frustum, this.meshBounding.min, this.meshBounding.max)) {
            // Si el objeto no está dentro del frustum, no se renderiza
            return;
        }*/

        if (this.nombre.startsWith('pin')) {
            mat4.copy(modelMatrix, this.disposicionPin ? distribuirFoto(this.matTrans, this.viewMatrix, this.projectionMatrix,
                (this.gl.canvas as HTMLCanvasElement).clientWidth || this.gl.canvas.width, (this.gl.canvas as HTMLCanvasElement).clientHeight || this.gl.canvas.height, this.disposicionPin) :
                orientarFotoHaciaCamara(this.matTrans, this.viewMatrix));
        }

        let modelViewMatrix = mat4.create();
        mat4.multiply(modelViewMatrix, this.viewMatrix, modelMatrix);
    
        // Crear matriz normales
        const normalMatrix = mat4.create();
        mat4.invert(normalMatrix, modelMatrix);
        mat4.transpose(normalMatrix, normalMatrix);
   
        //Usar el programa de infoPrgrams
        let infoPrgram = this.gl.getParameter(this.gl.CURRENT_PROGRAM);

        this.gl!.uniformMatrix4fv(
            this.gl.getUniformLocation(infoPrgram, 'uProjectionMatrix'),
            false,
            this.projectionMatrix
        );

        this.gl!.uniformMatrix4fv(
            this.gl.getUniformLocation(infoPrgram, 'uViewMatrix'),
            false,
            this.viewMatrix
        );

        this.gl!.uniformMatrix4fv(
            this.gl.getUniformLocation(infoPrgram, 'uModelMatrix'),
            false,
            modelViewMatrix
        );

        
        // Tell the infoPrgram we bound the texture to texture unit 0
        if(infoPrgram == this.contexto.program){
            this.iniciarmesh();
            this.gl.uniformMatrix4fv(this.gl.getUniformLocation(infoPrgram, 'uNormalMatrix'), false, normalMatrix);
            this.gl.uniform1i(this.gl.getUniformLocation(infoPrgram, 'uEsFotografia'), this.nombre.startsWith('pin') ? 1 : 0);
            this.gl.uniform1i(this.gl.getUniformLocation(infoPrgram, 'uEsPila'), this.capaPila ? 1 : 0);
            this.gl.uniform1i(this.gl.getUniformLocation(infoPrgram, 'uEsRotulo'), this.generada ? 1 : 0);
            this.gl.uniform1i(this.gl.getUniformLocation(infoPrgram, 'uComprado'), this.comprado ? 1 : 0);
            this.gl.uniform1i(this.gl.getUniformLocation(infoPrgram, 'uEsSuelo'), this.nombre === 'suelo.obj' ? 1 : 0);
            this.gl!.uniform1i(this.gl.getUniformLocation(infoPrgram, 'uSampler'), 0);
            // Bind de la textura
            this.gl!.activeTexture(this.gl!.TEXTURE0);
            this.gl!.bindTexture(this.gl!.TEXTURE_2D, this.texture);
        }else if(infoPrgram == this.contexto.programColor){
            this.iniciarmeshColor();
            let location = this.gl.getUniformLocation(this.contexto.programColor, 'uColor');
            this.gl.uniform4fv(location, this.color);
        }
    
        // Dibujar los elementos
        if (this.pinEnPrimerPlano) this.gl.depthRange(0, 0.001);
        try { this.gl!.drawElements(
            this.gl!.TRIANGLES,
            this.mesh.indexBuffer.numItems,
            this.gl!.UNSIGNED_SHORT,
            0
        );
        } finally { if (this.pinEnPrimerPlano) this.gl.depthRange(0, 1); }
    }

    iniciarmeshColor(){
        if(!this.mesh){
            return
        }
        if (!this.mesh.vertexBuffer) OBJ.initMeshBuffers(this.gl, this.mesh);
        let vertexPositionAttributeLocation = 0;

        this.gl!.enableVertexAttribArray(vertexPositionAttributeLocation);
        this.gl!.bindBuffer(this.gl!.ARRAY_BUFFER, this.mesh.vertexBuffer);
        this.gl!.vertexAttribPointer(vertexPositionAttributeLocation, this.mesh.vertexBuffer.itemSize, this.gl!.FLOAT, false, 0, 0);

        
        this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.mesh.indexBuffer);
        return this.mesh;
    }

    iniciarmesh(){ 
        if(!this.mesh){
            return
        }
        if (!this.mesh.vertexBuffer) OBJ.initMeshBuffers(this.gl, this.mesh);
        let infoPrgramProgram = this.gl.getParameter(this.gl.CURRENT_PROGRAM);
        let vertexPositionAttributeLocation = this.gl.getAttribLocation(infoPrgramProgram, "aVertexPosition");
        let textureCoordAttributeLocation = this.gl.getAttribLocation(infoPrgramProgram, "aTextureCoord");
        let normalCoordAttributeLocation = this.gl.getAttribLocation(infoPrgramProgram, "aNormalCoord");

        this.gl.enableVertexAttribArray(vertexPositionAttributeLocation);
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.mesh.vertexBuffer);
        this.gl.vertexAttribPointer(vertexPositionAttributeLocation, this.mesh.vertexBuffer.itemSize, this.gl.FLOAT, false, 0, 0);

        this.gl.enableVertexAttribArray(textureCoordAttributeLocation);
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.mesh.textureBuffer);
        this.gl.vertexAttribPointer(textureCoordAttributeLocation, this.mesh.textureBuffer.itemSize, this.gl.FLOAT, false, 0, 0);

        this.gl.enableVertexAttribArray(normalCoordAttributeLocation);
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.mesh.normalBuffer);
        this.gl.vertexAttribPointer(normalCoordAttributeLocation, this.mesh.normalBuffer.itemSize, this.gl.FLOAT, false, 0, 0);

        this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, this.mesh.indexBuffer);
        return this.mesh;
    }

    obtenerVerticesTransformados(matriz: mat4): vec3[] {
        const puntos: vec3[] = [];
        if (!this.mesh) return puntos;
        for (let i = 0; i < this.mesh.vertices.length; i += 3) {
            const punto = vec3.fromValues(this.mesh.vertices[i], this.mesh.vertices[i + 1], this.mesh.vertices[i + 2]);
            puntos.push(vec3.transformMat4(punto, punto, matriz));
        }
        return puntos;
    }

    calculateBoundingBox() {
        let minX = Infinity, minY = Infinity, minZ = Infinity;
        let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    
        const vertices = this.mesh.vertices;
    
        for (let i = 0; i < vertices.length; i += 3) {
            const x = vertices[i];
            const y = vertices[i + 1];
            const z = vertices[i + 2];
    
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (z < minZ) minZ = z;
    
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
            if (z > maxZ) maxZ = z;
        }
    
        return {
            min: [minX, minY, minZ],
            max: [maxX, maxY, maxZ]
        };
    }

    async extractFrustumPlanes(projectionMatrix: any, viewMatrix: any) {
        const frustum = [];
        const clipMatrix = mat4.create();
        mat4.multiply(clipMatrix, projectionMatrix, viewMatrix);
    
        for (let i = 0; i < 6; i++) {
            frustum.push(vec4.create());
        }
    
        // Right plane
        frustum[0][0] = clipMatrix[3] - clipMatrix[0];
        frustum[0][1] = clipMatrix[7] - clipMatrix[4];
        frustum[0][2] = clipMatrix[11] - clipMatrix[8];
        frustum[0][3] = clipMatrix[15] - clipMatrix[12];
    
        // Left plane
        frustum[1][0] = clipMatrix[3] + clipMatrix[0];
        frustum[1][1] = clipMatrix[7] + clipMatrix[4];
        frustum[1][2] = clipMatrix[11] + clipMatrix[8];
        frustum[1][3] = clipMatrix[15] + clipMatrix[12];
    
        // Bottom plane
        frustum[2][0] = clipMatrix[3] + clipMatrix[1];
        frustum[2][1] = clipMatrix[7] + clipMatrix[5];
        frustum[2][2] = clipMatrix[11] + clipMatrix[9];
        frustum[2][3] = clipMatrix[15] + clipMatrix[13];
    
        // Top plane
        frustum[3][0] = clipMatrix[3] - clipMatrix[1];
        frustum[3][1] = clipMatrix[7] - clipMatrix[5];
        frustum[3][2] = clipMatrix[11] - clipMatrix[9];
        frustum[3][3] = clipMatrix[15] - clipMatrix[13];
    
        // Far plane
        frustum[4][0] = clipMatrix[3] - clipMatrix[2];
        frustum[4][1] = clipMatrix[7] - clipMatrix[6];
        frustum[4][2] = clipMatrix[11] - clipMatrix[10];
        frustum[4][3] = clipMatrix[15] - clipMatrix[14];
    
        // Near plane
        frustum[5][0] = clipMatrix[3] + clipMatrix[2];
        frustum[5][1] = clipMatrix[7] + clipMatrix[6];
        frustum[5][2] = clipMatrix[11] + clipMatrix[10];
        frustum[5][3] = clipMatrix[15] + clipMatrix[14];
    
        // Normalize planes
        for (let i = 0; i < 6; i++) {
            const length = Math.sqrt(frustum[i][0] * frustum[i][0] +
                                     frustum[i][1] * frustum[i][1] +
                                     frustum[i][2] * frustum[i][2]);
            for (let j = 0; j < 4; j++) {
                frustum[i][j] /= length;
            }
        }
    
        return frustum;
    }
    

    async isBoxInFrustum(frustum: any, min: any, max: any) {
        for (let i = 0; i < 6; i++) {
            if (frustum[i][0] * min[0] + frustum[i][1] * min[1] + frustum[i][2] * min[2] + frustum[i][3] > 0) continue;
            if (frustum[i][0] * max[0] + frustum[i][1] * max[1] + frustum[i][2] * max[2] + frustum[i][3] > 0) continue;
            if (frustum[i][0] * min[0] + frustum[i][1] * max[1] + frustum[i][2] * min[2] + frustum[i][3] > 0) continue;
            if (frustum[i][0] * max[0] + frustum[i][1] * min[1] + frustum[i][2] * min[2] + frustum[i][3] > 0) continue;
            if (frustum[i][0] * min[0] + frustum[i][1] * min[1] + frustum[i][2] * max[2] + frustum[i][3] > 0) continue;
            if (frustum[i][0] * max[0] + frustum[i][1] * max[1] + frustum[i][2] * max[2] + frustum[i][3] > 0) continue;
            if (frustum[i][0] * min[0] + frustum[i][1] * max[1] + frustum[i][2] * max[2] + frustum[i][3] > 0) continue;
            if (frustum[i][0] * max[0] + frustum[i][1] * min[1] + frustum[i][2] * max[2] + frustum[i][3] > 0) continue;
    
            return false;
        }
        return true;
    }

    crearColor(id: any) {
        const red_bits = this.gl.getParameter(this.gl.RED_BITS);
        const green_bits = this.gl.getParameter(this.gl.GREEN_BITS);
        const blue_bits = this.gl.getParameter(this.gl.BLUE_BITS);
        const alpha_bits = this.gl.getParameter(this.gl.ALPHA_BITS);
    
        const red_scale = Math.pow(2, red_bits) - 1;
        const green_scale = Math.pow(2, green_bits) - 1;
        const blue_scale = Math.pow(2, blue_bits) - 1;
        const alpha_scale = Math.pow(2, alpha_bits) - 1;
    
        const red_shift = green_bits + blue_bits + alpha_bits;
        const green_shift = blue_bits + alpha_bits;
        const blue_shift = alpha_bits;
    
        let r = (id >> red_shift) & red_scale;
        let g = (id >> green_shift) & green_scale;
        let b = (id >> blue_shift) & blue_scale;
        let a = id & alpha_scale;
    
        const color = new Float32Array(4);
        color[0] = r / red_scale;
        color[1] = g / green_scale;
        color[2] = b / blue_scale;
        color[3] = a / alpha_scale;
    
        return color;
    }
    

    async loadTexture(fuente: string | TRecursoTextura): Promise<WebGLTexture> {
        if (typeof fuente !== 'string' && fuente.generada) {
            const texture = this.gl.createTexture(); if (!texture) throw new Error('No se pudo crear el contador.');
            this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
            this.gl.texImage2D(this.gl.TEXTURE_2D,0,this.gl.RGBA,this.gl.RGBA,this.gl.UNSIGNED_BYTE,fuente.generada.lienzo);
            for (const filtro of [this.gl.TEXTURE_MIN_FILTER,this.gl.TEXTURE_MAG_FILTER]) this.gl.texParameteri(this.gl.TEXTURE_2D,filtro,this.gl.LINEAR);
            for (const eje of [this.gl.TEXTURE_WRAP_S,this.gl.TEXTURE_WRAP_T]) this.gl.texParameteri(this.gl.TEXTURE_2D,eje,this.gl.CLAMP_TO_EDGE);
            return texture;
        }
        const nomTextura = typeof fuente === 'string' ? fuente : fuente.getNombre();
        const esAtlas = nomTextura === 'mobiliario-atlas.png' || nomTextura === 'productos-atlas.svg';
        const texturaNueva = esAtlas || nomTextura === 'suelo-baldosa.png';
        const texturaLocal = texturaNueva || ['gris.jpg', 'grisclaro.jpeg', 'blanco.jpeg'].includes(nomTextura);
        const recurso = (texturaLocal
            ? await this.contexto.gestorRecursos.getRecurso(nomTextura, 'textura')
            : await this.contexto.gestorRecursos.getRecursoAPI(nomTextura, 'textura')) as TRecursoTextura;
        const blob: Blob = texturaLocal
            ? await recurso.cargarFichero(nomTextura)
            : await recurso.cargarFicheroAPI(nomTextura);

        const image = new Image();
        const objectURL = URL.createObjectURL(blob);
        try {
            await new Promise<void>((resolve, reject) => {
                image.onload = () => resolve();
                image.onerror = () => reject(new Error('La imagen de la textura no se pudo decodificar.'));
                image.src = objectURL;
            });
        } catch (error) {
            // No reutilizar los bytes de una imagen dañada en el próximo intento.
            recurso.invalidarFichero(nomTextura, !texturaLocal);
            throw error;
        } finally {
            image.onload = null;
            image.onerror = null;
            URL.revokeObjectURL(objectURL);
        }
        if (!this.mesh) throw new Error('La malla se eliminó durante la carga.');

        // La promesa solo termina cuando la imagen está disponible en WebGL.
        const texture = this.gl.createTexture();
        if (!texture) throw new Error('No se pudo crear la textura del motor.');
        const flipYAnterior = texturaNueva ? this.gl.getParameter(this.gl.UNPACK_FLIP_Y_WEBGL) : false;
        try {
            this.gl.bindTexture(this.gl.TEXTURE_2D, texture);
            // Los UV de los nuevos OBJ usan el origen inferior de las texturas.
            if (texturaNueva) this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, true);
            this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA,
                this.gl.RGBA, this.gl.UNSIGNED_BYTE, image);
            const potenciaDeDos = this.isPot2(image.width) && this.isPot2(image.height);
            const wrap = texturaLocal && potenciaDeDos && !esAtlas ? this.gl.REPEAT : this.gl.CLAMP_TO_EDGE;
            this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, wrap);
            this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, wrap);
            this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.LINEAR);
            // Dos niveles reducen el parpadeo sin cruzar el margen de cuatro píxeles del atlas.
            if (potenciaDeDos) {
                if (esAtlas) this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAX_LEVEL, 2);
                this.gl.generateMipmap(this.gl.TEXTURE_2D);
                this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR_MIPMAP_LINEAR);
            } else {
                this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.LINEAR);
            }
            // Filtrado oblicuo opcional solo para los dos materiales del supermercado.
            if (texturaNueva) {
                const anisotropia = this.gl.getExtension('EXT_texture_filter_anisotropic');
                if (anisotropia) {
                    const maximo = this.gl.getParameter(anisotropia.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
                    this.gl.texParameterf(this.gl.TEXTURE_2D, anisotropia.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, maximo));
                }
            }
            return texture;
        } catch (error) {
            this.gl.deleteTexture(texture);
            throw error;
        } finally {
            if (texturaNueva) this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, flipYAnterior);
        }
    }

    isPot2(valor: number): boolean {
        return valor > 0 && (valor & (valor - 1)) === 0;
    }
}
