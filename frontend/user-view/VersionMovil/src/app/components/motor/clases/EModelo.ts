import { TRecursoMalla } from "./TRecursoMalla";
import { TRecursoTextura } from "./TRecursoTextura";

export class EModelo {

    private recursoMalla!: TRecursoMalla;
    private recursoTextura!: TRecursoTextura;

    constructor(recursoMalla: any, recursoTextura: any) {
        this.recursoMalla = recursoMalla;
        this.recursoTextura = recursoTextura;
    }

    cargarFichero( fichero: any ){
    }

    getRecursoMalla(){
        return this.recursoMalla;
    }

    getRecursoTextura(){
        return this.recursoTextura;
    }

    async dibujar(matTrans: any, id: number): Promise<void> {
        if (!this.recursoMalla || !this.recursoTextura) {
            throw new Error('El modelo no tiene sus recursos preparados.');
        }
        await this.recursoMalla.draw(id, matTrans, this.recursoTextura.getNombre());
    }
}
