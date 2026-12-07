import type { TexturaGenerada } from "../scene/grupos-pines";
import { TRecurso } from "./TRecurso";

export class TRecursoTextura extends TRecurso {
    private readonly url = '/api/uploads/fotoproducto/';
    private readonly cargas = new Map<string, Promise<Blob>>();
    private width!: number;
    private height!: number;
    private imagenTextura!: Blob;

    constructor(nombre: string, public readonly generada?: TexturaGenerada) {
        super(nombre);
    }

    async getImagenTextura() {
        return this.imagenTextura;
    }

    async getWidth() {
        return this.width;
    }

    async getHeight() {
        return this.height;
    }

    override cargarFicheroAPI(filename: string): Promise<Blob> {
        const token = sessionStorage.getItem('tokenUsuario') || localStorage.getItem('tokenUsuario') || '';
        return this.descargar('api:' + filename, this.url + encodeURIComponent(filename), {
            headers: { 'x-token': token }
        });
    }

    override cargarFichero(filename: string): Promise<Blob> {
        return this.descargar('local:' + filename, '../../assets/motor/texturas/' + encodeURIComponent(filename));
    }

    invalidarFichero(filename: string, desdeAPI: boolean): void {
        this.cargas.delete((desdeAPI ? 'api:' : 'local:') + filename);
    }

    private descargar(clave: string, url: string, opciones?: RequestInit): Promise<Blob> {
        const existente = this.cargas.get(clave);
        if (existente) return existente;

        // Compartir tanto la descarga en curso como el Blob ya descargado.
        // Un fallo se elimina para permitir otro intento con la sesión vigente.
        const carga = fetch(url, opciones)
            .then(response => {
                if (!response.ok) throw new Error('No se pudo cargar la textura (HTTP ' + response.status + ').');
                return response.blob();
            })
            .then(blob => {
                this.imagenTextura = blob;
                return blob;
            })
            .catch(error => {
                this.cargas.delete(clave);
                throw error;
            });
        this.cargas.set(clave, carga);
        return carga;
    }

    draw(): void {
    }
}
