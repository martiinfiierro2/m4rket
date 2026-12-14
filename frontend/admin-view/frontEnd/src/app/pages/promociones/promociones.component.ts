import { Component, OnDestroy } from '@angular/core';
import { Subscription, timeout } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PromocionesService } from '../../services/promociones.service';
import { PaginationComponent } from '../../pagination/pagination.component';
import { NewPromocionComponent } from '../../promociones/new-promocion/new-promocion.component';
import { NewTipoPromocionComponent } from '../../promociones/new-tipo-promocion/new-tipo-promocion.component';
import { tipoPromocion } from '../../promociones/new-tipo-promocion/new-tipo-promocion.component';



export interface Promocion{
  id: number,
  nombre: string,
  fecha_ini: Date,
  fecha_fin: Date,
  id_tipoPromo: number,
  tipopromo: {
    id: number,
    nombre: string,
    descripcion: string,
    modificador: number
  },
  isEdit: boolean
}

export interface TipoPromocion{
  id: number,
  nombre: string,
  descripcion: string,
  modificador: number,
  isEdit: boolean,
}

@Component({
  selector: 'app-promociones',
  standalone: true,
  imports: [CommonModule, FormsModule, PaginationComponent, NewPromocionComponent, NewTipoPromocionComponent],
  templateUrl: './promociones.component.html',
  styleUrl: './promociones.component.css'
})
export class PromocionesComponent implements OnDestroy {

  promociones: Promocion[] = [];

  tiposPromocion: TipoPromocion[] = [];

  promocionSeleccionada: string = '';
  idPromoSelected: string = '';

  modals = document.getElementsByClassName('modal') as HTMLCollectionOf<HTMLElement>;

  //Variables paginación
  public totalregistros=0;
  busqueda = '';
  cargando = false;
  error = '';
  private listado?: Subscription;
  public posicionactual=0;
  public registrosporpagina=10;

  private paginaUsada = 0;


  visualizacionModalPromo = 'display: none';
  visualizacionModalTipoPromo = 'display: none';

  public tipoPromos: tipoPromocion[] = [];

  opcionMostrar = "promo";

  constructor ( private promocionesService: PromocionesService, 
                private route: Router){}


  ngOnInit(): void {
    this.getPromociones();
  }

  ngOnDestroy(): void { this.listado?.unsubscribe(); }

  cambioOpcion(opcion: 'promo' | 'tipo'): void {
    this.opcionMostrar = opcion;
    this.buscar();
  }

  buscar(): void {
    this.posicionactual = 0;
    if (this.opcionMostrar === 'promo') this.getPromociones();
    else this.getTiposPromocion();
  }

editPromo(promocion) {
  this.getTipoPromos();
  promocion.isEdit = true;
}

savePromo(promocion) {
  this.promocionesService.editPromocion(promocion.id, promocion).subscribe(res => {
    console.log(res);
    promocion.isEdit = false; // salir del modo de edición
    this.getPromociones();
  }, error => {
    console.error('Error al guardar la promoción', error);
    // Manejar el error
  });
}

cancelarEdit(promocion) {
  promocion.isEdit = false;
  this.getPromociones();
}

cancelarEditTipo(tipo) {
  tipo.isEdit = false;
  this.getTiposPromocion();
}

savePromoTipo(tipo) {
  this.promocionesService.editTipoPromocion(tipo.id, tipo).subscribe(res => {
    console.log(res);
    tipo.isEdit = false; // salir del modo de edición
    this.getTiposPromocion();
  }, error => {
    console.error('Error al guardar la promoción', error);
    // Manejar el error
  });
}

getTipoPromos(){
  this.promocionesService.getAllTipoPromociones()
    .subscribe( res => {
      this.tipoPromos = res.tipopromociones;
    })

    console.log();
    
}

  //MODALES
  mostrarModal(){

      this.visualizacionModalPromo = 'display: block';

  }

  cerrarModal() {
      this.visualizacionModalPromo = 'display: none';
      this.visualizacionModalTipoPromo = 'display: none';
  } 

  irNuevaPromo(){
    this.route.navigate(['promociones/newPromocion']);
  }

  irNuevoTipoPromo(){
    /*
    this.route.navigate(['promociones/newTipoPromocion']);
    */
    this.visualizacionModalTipoPromo = 'display: block';
  }

  irEditPromo(idPromo){
    let url = 'promociones/editPromocion?id='+idPromo;
    window.location.href = url;
  }


  cambiarPagina( pagina:number ){
    pagina = (pagina < 0 ? 0 : pagina);
    this.posicionactual = ((pagina - 1) * this.registrosporpagina >=0 ? (pagina - 1) * this.registrosporpagina : 0);
    this.paginaUsada = pagina;

    if (this.opcionMostrar === 'promo') this.getPromociones();
    else this.getTiposPromocion();
  }

  //CRUD
  getPromociones(): void {
    this.listado?.unsubscribe(); this.cargando = true; this.error = '';
    this.listado = this.promocionesService.getAllPromociones(this.posicionactual, this.busqueda).pipe(timeout(15000)).subscribe({
      next: res => {
        this.cargando = false;
        if (!res.ok) { this.error = res.msg || 'No se pudieron cargar las promociones.'; return; }
        this.promociones = res.promociones || [];
        this.totalregistros = res.page.total;
        if (this.posicionactual > 0 && !this.promociones.length) {
          this.posicionactual = Math.max(0, Math.ceil(this.totalregistros / this.registrosporpagina) - 1) * this.registrosporpagina;
          this.getPromociones();
        }
      },
      error: () => { this.cargando = false; this.error = 'No se pudieron cargar las promociones. Comprueba la conexión y reintenta.'; }
    });
  }

  getTiposPromocion(): void {
    this.listado?.unsubscribe(); this.cargando = true; this.error = '';
    this.listado = this.promocionesService.getAllTipoPromociones(this.posicionactual, this.busqueda).pipe(timeout(15000)).subscribe({
      next: res => {
        this.cargando = false;
        if (!res.ok) { this.error = res.msg || 'No se pudieron cargar los tipos de promoción.'; return; }
        this.tiposPromocion = res.tipopromociones || [];
        this.totalregistros = res.page.total;
        if (this.posicionactual > 0 && !this.tiposPromocion.length) {
          this.posicionactual = Math.max(0, Math.ceil(this.totalregistros / this.registrosporpagina) - 1) * this.registrosporpagina;
          this.getTiposPromocion();
        }
      },
      error: () => { this.cargando = false; this.error = 'No se pudieron cargar los tipos de promoción. Comprueba la conexión y reintenta.'; }
    });
  }

  borrarPromo(idPromo){
    this.promocionesService.deletePromociones(idPromo).subscribe(res => {
      console.log(res);
      this.getPromociones();
    })
  }

  borrarTipo(idTipo){
    this.promocionesService.deleteTipoPromocion(idTipo).subscribe(res => {
      console.log(res);
      this.getTiposPromocion();
    })
  }


}

