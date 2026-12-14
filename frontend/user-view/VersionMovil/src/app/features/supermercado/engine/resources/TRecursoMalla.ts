import type { TRecursoTextura } from "./TRecursoTextura";
import { TRecurso } from "./TRecurso";
import { Malla } from '../rendering/Malla';
import type { TMotorTAG } from '../scene/TMotorTAG';
import { mat4, vec3 } from 'gl-matrix';

export class TRecursoMalla extends TRecurso {
    
    private mallas: Malla[] = [];
    private eliminado = false;

    constructor(nombre: string, private readonly contexto?: TMotorTAG) {
        super(nombre);
    }

    async cargarFicheroAPI(nombre: string): Promise<any>{}

    override cargarFichero(filename: string): Promise<void> {
        let obj = '';
        if(filename.startsWith('pin')){
            obj = 'pin.obj';
        } else {
            obj = filename;
        }
        return new Promise((resolve, reject) => {
            fetch(`../../assets/motor/objetos/${obj}`)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('No se pudo cargar el modelo ' + filename + ' (HTTP ' + response.status + ').');
                    }
                    return response.text();
                })
                .then(data => {
                    if (this.eliminado) throw new Error('La malla se cerró durante la carga.');
                    const archivo = data;
                    const _malla: Malla = new Malla(archivo, filename, this.contexto);// añadir malla y material
                    this.mallas.push(_malla);
                    resolve();
                })
                .catch(error => {
                    console.error("Error al cargar el archivo:", error);
                    reject(error);
                });
        });
    }
     
    async draw(id: number, matTrans: any, textura: string | TRecursoTextura): Promise<void> {
        await Promise.all(this.mallas.map(malla => malla.dibujar(id, textura, matTrans)));
    }

    obtenerVerticesTransformados(matriz: mat4): vec3[] {
        return this.mallas.flatMap(malla => malla.obtenerVerticesTransformados(matriz));
    }

    liberar(): void {
        this.eliminado = true;
        for (const malla of this.mallas) malla.deleteBuffers();
        this.mallas = [];
    }
}
