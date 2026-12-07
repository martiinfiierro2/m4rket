import * as glMatrix from 'gl-matrix';

export class TNodo {

    private entidad: any;
    private hijos: TNodo[] = [];
    private padre!: TNodo | undefined;
    public traslacion: glMatrix.vec3 = glMatrix.vec3.create();
    private rotacion: glMatrix.vec3 = glMatrix.vec3.create();
    private escalado: glMatrix.vec3 = glMatrix.vec3.fromValues(1, 1, 1);
    private matrizTransf: glMatrix.mat4 = glMatrix.mat4.create();
    private matrizLocal: glMatrix.mat4 = glMatrix.mat4.create();
    private dibujar: boolean = true;
    private id!: number;
    private comprado!: boolean | null;

    // Método para agregar un hijo
    async agregarHijo(nodoHijo: TNodo) {
        nodoHijo.padre = this;
        this.hijos.push(nodoHijo);
    }

    // Método para eliminar un hijo
    async eliminarHijo(nodoHijo: TNodo | undefined) {
        for (let i = 0; i < this.hijos.length; i++) {
            if (nodoHijo === this.hijos[i]) {
                this.hijos.splice(i, 1);
                return;
            }
        }
    }

    async recorrer(matrizAcum: any) {
        glMatrix.mat4.multiply(this.matrizTransf, matrizAcum, this.matrizLocal);

        if (this.getEntidad() != null) {
            await this.entidad.dibujar(this.matrizTransf, this.getID());
        }

        await Promise.all(this.hijos.map(hijo => hijo.recorrer(this.matrizTransf)));
    }

    calcularMatriz(): glMatrix.mat4 {
        const matriz = glMatrix.mat4.fromTranslation(glMatrix.mat4.create(), this.traslacion);
        glMatrix.mat4.rotateX(matriz, matriz, this.rotacion[0]);
        glMatrix.mat4.rotateY(matriz, matriz, this.rotacion[1]);
        glMatrix.mat4.rotateZ(matriz, matriz, this.rotacion[2]);
        glMatrix.mat4.scale(matriz, matriz, this.escalado);
        return matriz;
    }

    private actualizarTransformacion(): void {
        this.matrizLocal = this.calcularMatriz();
        this.actualizarMatrizMundo();
    }

    private actualizarMatrizMundo(): void {
        glMatrix.mat4.multiply(this.matrizTransf,
            this.padre?.getMatrizTransf() || glMatrix.mat4.create(), this.matrizLocal);
    }

    trasladar(valores: glMatrix.vec3): void {
        glMatrix.vec3.add(this.traslacion, this.traslacion, valores);
        this.actualizarTransformacion();
    }

    rotar(valores: glMatrix.vec3): void {
        glMatrix.vec3.add(this.rotacion, this.rotacion, valores);
        this.actualizarTransformacion();
    }

    escalar(valores: glMatrix.vec3): void {
        glMatrix.vec3.multiply(this.escalado, this.escalado, valores);
        this.actualizarTransformacion();
    }

    async setTraslacion(valores: glMatrix.vec3): Promise<void> {
        glMatrix.vec3.copy(this.traslacion, valores);
        this.actualizarTransformacion();
    }

    async setRotacion(valores: glMatrix.vec3): Promise<void> {
        glMatrix.vec3.copy(this.rotacion, valores);
        this.actualizarTransformacion();
    }

    async setEscalado(valores: glMatrix.vec3): Promise<void> {
        glMatrix.vec3.copy(this.escalado, valores);
        this.actualizarTransformacion();
    }

    async setMatrizTransf(matriz: glMatrix.mat4): Promise<void> {
        glMatrix.mat4.copy(this.matrizLocal, matriz);
        this.actualizarMatrizMundo();
    }

    async setComprado(comprado: boolean | null){
        this.comprado = comprado;
        const recurso = this.entidad?.getRecursoMalla?.();
        for (const malla of recurso?.mallas || []) malla.comprado = comprado === true;
    }

    async setID(id: number) {
        this.id = id;
    }

    async setEntidad(entidadAnyadir: any) {
        this.entidad = entidadAnyadir;
        // El estado puede asignarse antes de preparar la entidad al recuperar la lista.
        await this.setComprado(this.comprado);
        await this.setDibujar(this.dibujar);
    }

    async setDibujar(dibujar: boolean) {
        this.dibujar = dibujar;
        for (const malla of this.entidad?.getRecursoMalla?.()?.mallas || []) malla.setVisible?.(dibujar === true);
    }

    getComprado(){
        return this.comprado;
    }

    getID() {
        return this.id;
    }

    getTraslacion() {
        return this.traslacion;
    }

    getRotacion() {
        return this.rotacion;
    }

    getEscalado() {
        return this.escalado;
    }

    getDibujar() {
        return this.dibujar;
    }

    getMatrizTransf() {
        return this.matrizTransf;
    }

    getEntidad() {
        return this.entidad;
    }

    getPadre() {
        return this.padre;
    }

}
