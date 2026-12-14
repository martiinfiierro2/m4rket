import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { A11yModule } from '@angular/cdk/a11y';
import { Subscription, timeout } from 'rxjs';
import { UbicacionesService } from '../../services/ubicaciones.service';
import { PaginationComponent } from '../../pagination/pagination.component';
import { NewUbicacionComponent } from '../../ubicaciones/new-ubicacion/new-ubicacion.component';

export interface Ubicacion {
  id: number; referencia: string; posicion: number; isEdit?: boolean;
  Productos?: { id: number; nombre: string }[];
}

@Component({
  selector: 'app-ubicaciones', standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, A11yModule, PaginationComponent, NewUbicacionComponent],
  templateUrl: './ubicaciones.component.html', styleUrl: './ubicaciones.component.css'
})
export class UbicacionesComponent implements OnDestroy, OnInit {
  ubicaciones: Ubicacion[] = [];
  totalregistros = 0;
  posicionactual = 0;
  registrosporpagina = 10;
  busqueda = '';
  cargando = false;
  guardando = false;
  error = '';
  mostrarCreacion = false;
  editando: number | null = null;
  borradoPendiente: number | null = null;
  borrador = { referencia: '', posicion: 0 };
  private lista?: Subscription;
  private cambio?: Subscription;
  constructor(private servicio: UbicacionesService) {}
  ngOnInit(): void { this.getUbicaciones(); }
  ngOnDestroy(): void { this.lista?.unsubscribe(); this.cambio?.unsubscribe(); }
  getUbicaciones(): void {
    this.lista?.unsubscribe(); this.cargando = true; this.error = '';
    this.lista = this.servicio.getAllUbicaciones(this.posicionactual, this.busqueda).pipe(timeout(15000)).subscribe({
      next: res => {
        this.cargando = false;
        if (!res.ok) { this.error = res.msg || 'No se pudieron cargar las ubicaciones.'; return; }
        this.ubicaciones = res.ubicaciones || []; this.totalregistros = res.page.total;
        this.registrosporpagina = res.page.registropp;
        if (this.posicionactual > 0 && !this.ubicaciones.length) {
          this.posicionactual = Math.max(0, Math.ceil(this.totalregistros / this.registrosporpagina) - 1) * this.registrosporpagina;
          this.getUbicaciones();
        }
      },
      error: () => { this.cargando = false; this.error = 'No se pudieron cargar las ubicaciones. Comprueba la conexión y reintenta.'; }
    });
  }
  buscar(): void { this.posicionactual = 0; this.editando = null; this.borradoPendiente = null; this.getUbicaciones(); }
  cambiarPagina(pagina: number): void {
    if (this.guardando) return;
    this.posicionactual = Math.max(0, pagina - 1) * this.registrosporpagina;
    this.editando = null; this.borradoPendiente = null; this.getUbicaciones();
  }
  editUbi(u: Ubicacion): void { this.editando = u.id; this.borrador = { referencia: u.referencia, posicion: u.posicion }; this.error = ''; this.borradoPendiente = null; }
  cancelarEdit(): void { if (!this.guardando) { this.editando = null; this.error = ''; } }
  saveUbi(u: Ubicacion): void {
    if (this.guardando) return;
    const body = { referencia: this.borrador.referencia.trim(), posicion: Number(this.borrador.posicion) };
    if (!body.referencia || !Number.isInteger(body.posicion) || body.posicion < 0) { this.error = 'Indica una referencia y una posición entera igual o mayor que cero.'; return; }
    this.guardando = true; this.error = '';
    this.cambio = this.servicio.putUbicacion(u.id, body).pipe(timeout(15000)).subscribe({
      next: res => { this.guardando = false; if (!res.ok) { this.error = res.msg; return; } this.editando = null; this.getUbicaciones(); },
      error: err => { this.guardando = false; this.error = err.error?.msg || 'No se pudo guardar la ubicación. Vuelve a intentarlo.'; }
    });
  }
  borrarUbicacion(u: Ubicacion): void {
    if (this.guardando) return;
    this.guardando = true; this.error = '';
    this.cambio = this.servicio.deleteUbicacion(u.id).pipe(timeout(15000)).subscribe({
      next: res => { this.guardando = false; if (!res.ok) { this.error = res.msg; return; } this.borradoPendiente = null; this.getUbicaciones(); },
      error: err => { this.guardando = false; this.error = err.error?.msg || 'No se pudo borrar la ubicación.'; }
    });
  }
  newUbicacion(): void { this.mostrarCreacion = true; }
  cerrarModal(): void { this.mostrarCreacion = false; }
  creada(): void { this.cerrarModal(); this.getUbicaciones(); }
}
