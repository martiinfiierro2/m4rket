import { Component, EventEmitter, HostListener, Input, OnDestroy, Output } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Subscription, timeout } from 'rxjs';
import { UbicacionesService } from '../../services/ubicaciones.service';

export interface Ubicacion { referencia: string; posicion: number; }
@Component({ selector: 'app-new-ubicacion', standalone: true, imports: [CommonModule, ReactiveFormsModule], templateUrl: './new-ubicacion.component.html', styleUrl: './new-ubicacion.component.css' })
export class NewUbicacionComponent implements OnDestroy {
  @Input() enModal = false;
  @Output() creado = new EventEmitter<void>();
  @Output() cancelado = new EventEmitter<void>();
  guardando = false;
  error = '';
  private peticion?: Subscription;
  ubiForm = this.fb.group({ referencia: ['', [Validators.required, Validators.maxLength(255)]], posicion: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]] });
  constructor(private fb: FormBuilder, private router: Router, private servicio: UbicacionesService) {}
  ngOnDestroy(): void { this.peticion?.unsubscribe(); }
  anyadirUbi(): void {
    if (this.guardando) return;
    if (this.ubiForm.invalid || !this.ubiForm.value.referencia?.trim()) { this.error = 'Indica una referencia y una posición entera igual o mayor que cero.'; return; }
    this.guardando = true; this.error = '';
    this.peticion = this.servicio.postUbicacion(this.ubiForm.value).pipe(timeout(15000)).subscribe({
      next: res => { this.guardando = false; if (!res.ok) { this.error = res.msg; return; } this.creado.emit(); if (!this.enModal) this.router.navigate(['/ubicaciones']); },
      error: err => { this.guardando = false; this.error = err.error?.msg || 'No se pudo crear la ubicación. Vuelve a intentarlo.'; }
    });
  }
  @HostListener('document:keydown.escape') atras(): void { if (!this.guardando) { if (this.enModal) this.cancelado.emit(); else this.router.navigate(['/ubicaciones']); } }
}
