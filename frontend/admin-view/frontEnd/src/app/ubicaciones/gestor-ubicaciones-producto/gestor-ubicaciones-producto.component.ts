import { CommonModule } from '@angular/common';
import { A11yModule } from '@angular/cdk/a11y';
import { Component, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin, Observable, Subject, takeUntil, timeout } from 'rxjs';
import { ProductosService } from '../../services/productos.service';
import { UbicacionesService } from '../../services/ubicaciones.service';

const hoy = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };

interface Hueco { id: number; referencia: string; posicion: number; }
interface Asignacion extends Hueco { en_ubicacion: { id: number; fecha_ini: string | null; fecha_fin: string | null }; }

@Component({
  selector: 'app-gestor-ubicaciones-producto', standalone: true,
  imports: [CommonModule, FormsModule, A11yModule],
  templateUrl: './gestor-ubicaciones-producto.component.html',
  styleUrls: ['./gestor-ubicaciones-producto.component.css']
})
export class GestorUbicacionesProductoComponent implements OnInit, OnDestroy {
  @Input() productoId!: string | number;
  @Output() cerrar = new EventEmitter<void>();
  @Output() actualizado = new EventEmitter<void>();
  nombre = '';
  ubicaciones: Hueco[] = [];
  asignaciones: Asignacion[] = [];
  cargando = true;
  guardando = false;
  error = '';
  errorCarga = false;
  seleccion: number | null = null;
  editando: number | null = null;
  pendienteRetirada: number | null = null;
  fechaInicio = hoy();
  fechaFin = '';
  private destruir$ = new Subject<void>();

  constructor(private productos: ProductosService, private servicio: UbicacionesService) {}
  ngOnInit(): void { this.cargar(); }
  ngOnDestroy(): void { this.destruir$.next(); this.destruir$.complete(); }
  @HostListener('document:keydown.escape') salir(): void { if (!this.guardando) this.cerrar.emit(); }

  cargar(): void {
    this.cargando = true; this.error = ''; this.errorCarga = false;
    forkJoin({ producto: this.productos.getProductoId(String(this.productoId)), huecos: this.servicio.getUbicacionCompletas() })
      .pipe(timeout(15000), takeUntil(this.destruir$)).subscribe({
        next: ({ producto, huecos }) => {
          this.cargando = false;
          if (!producto.ok || !producto.productos || !huecos.ok) { this.errorCarga = true; this.error = 'No se pudieron cargar las asignaciones.'; return; }
          this.nombre = producto.productos.nombre;
          this.asignaciones = producto.productos.Ubicacions || [];
          this.ubicaciones = huecos.ubicaciones || [];
          this.cancelarEdicion();
          if (this.asignaciones.length === 1) this.editar(this.asignaciones[0]);
        },
        error: () => { this.cargando = false; this.errorCarga = true; this.error = 'No se pudieron cargar las ubicaciones. Vuelve a intentarlo.'; }
      });
  }
  ocupada(id: number): boolean {
    return this.asignaciones.some(a => Number(a.id) === Number(id) && Number(a.en_ubicacion.id) !== this.editando);
  }
  editar(asignacion: Asignacion): void {
    this.editando = Number(asignacion.en_ubicacion.id); this.seleccion = Number(asignacion.id);
    this.fechaInicio = asignacion.en_ubicacion.fecha_ini?.slice(0, 10) || '';
    this.fechaFin = asignacion.en_ubicacion.fecha_fin?.slice(0, 10) || '';
    this.pendienteRetirada = null; this.error = '';
  }
  cancelarEdicion(): void { this.editando = null; this.seleccion = null; this.fechaInicio = hoy(); this.fechaFin = ''; this.pendienteRetirada = null; }
  guardar(): void {
    if (this.guardando) return;
    if (this.asignaciones.length > 1) { this.error = 'Retira las ubicaciones sobrantes antes de guardar.'; return; }
    if (!this.seleccion) { this.error = 'Selecciona una ubicación.'; return; }
    if (this.fechaInicio && this.fechaFin && this.fechaFin < this.fechaInicio) { this.error = 'La fecha de fin no puede ser anterior a la de inicio.'; return; }
    const body = { idProd: Number(this.productoId), idUbi: Number(this.seleccion), fecha_ini: this.fechaInicio || null, fecha_fin: this.fechaFin || null };
    this.ejecutar(this.editando === null ? this.servicio.postUbicacionProducto(body) : this.servicio.putUbicacionProducto(this.editando, body));
  }
  retirar(id: number): void { if (!this.guardando) this.ejecutar(this.servicio.deleteEnUbicacion(id)); }
  private ejecutar(peticion: Observable<any>): void {
    this.guardando = true; this.error = '';
    peticion.pipe(timeout(15000), takeUntil(this.destruir$)).subscribe({
      next: res => {
        this.guardando = false;
        if (!res.ok) { this.error = res.msg || 'No se pudo guardar la asignación.'; return; }
        this.actualizado.emit(); this.cerrar.emit();
      },
      error: err => { this.guardando = false; this.error = err.error?.msg || 'No se pudo guardar. Comprueba la conexión y vuelve a intentarlo.'; }
    });
  }
}
