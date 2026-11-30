import { TRecurso } from "./TRecurso";
import { TRecursoMalla } from "./TRecursoMalla";
import { TRecursoMaterial } from "./TRecursoMaterial";
import { TRecursoTextura } from "./TRecursoTextura";
import { TRecursoShader } from "./TRecrusoShader";
import type { TMotorTAG } from "./TMotorTAG";

export class TGestorRecursos {
    private recursos: TRecurso[] = [];
    private cargas = new Map<string, Promise<TRecurso>>();
    private destruido = false;

    constructor(private readonly contexto?: TMotorTAG) {}

    getRecursoAPI(nombre: string, tipo: string): Promise<TRecurso> {
        return this.obtenerRecurso(nombre, tipo, true);
    }

    getRecurso(nombre: string, tipo: string): Promise<TRecurso> {
        return this.obtenerRecurso(nombre, tipo, false);
    }

    private obtenerRecurso(nombre: string, tipo: string, desdeAPI: boolean): Promise<TRecurso> {
        if (this.destruido) return Promise.reject(new Error('El gestor de recursos se ha cerrado.'));
        const clave = tipo + ':' + (desdeAPI ? 'api:' : 'local:') + nombre;
        // Las mallas conservan instancias independientes; fotos y shaders comparten su carga.
        const existente = tipo === 'malla' ? undefined : this.cargas.get(clave);
        if (existente) return existente;

        const recurso = this.crearRecurso(nombre, tipo);
        const carga = (async () => {
            if (desdeAPI) await recurso.cargarFicheroAPI(nombre);
            else await recurso.cargarFichero(nombre);
            if (this.destruido) {
                if (recurso instanceof TRecursoMalla) recurso.liberar();
                throw new Error('La escena se cerró durante la carga.');
            }
            await this.anyadirRecurso(recurso);
            return recurso;
        })().catch(error => {
            if (this.cargas.get(clave) === carga) this.cargas.delete(clave);
            throw error;
        });
        if (tipo !== 'malla') this.cargas.set(clave, carga);
        return carga;
    }

    async borrarRecursos(recMalla: TRecursoMalla, mallaBorrar: unknown, malla: string, textura: string) {
        this.recursos = this.recursos.filter(recurso => recurso !== recMalla);
        // Las fotos pueden seguir compartidas por otros pines hasta cerrar la escena.
    }

    crearRecurso(nombre: string, tipo: string): TRecurso {
        switch (tipo) {
            case "malla": return new TRecursoMalla(nombre, this.contexto);
            case "material": return new TRecursoMaterial(nombre);
            case "textura": return new TRecursoTextura(nombre);
            case "shader": return new TRecursoShader(nombre);
            default: throw new Error('Tipo de recurso no válido: ' + tipo);
        }
    }

    async anyadirRecurso(recurso: TRecurso) {
        this.recursos.push(recurso);
    }

    liberarRecursos(): void {
        this.destruido = true;
        for (const recurso of this.recursos) {
            if (recurso instanceof TRecursoMalla) recurso.liberar();
        }
        this.recursos = [];
        this.cargas.clear();
    }
}
