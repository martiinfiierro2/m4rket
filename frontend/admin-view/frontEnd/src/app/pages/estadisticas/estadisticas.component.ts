import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription, finalize } from 'rxjs';
import * as echarts from 'echarts';
import { EstadisticasService } from '../../services/estadisticas.service';
import { PanelEstadisticas, ProductoEstadisticas, TipoEvento, TipoProducto, Comparacion } from '../../models/estadisticas.model';
import { environment } from '../../../environments/environment';

// Contrato conservado para la página de datos original.
export class DatosContadores { value: string; name: number; foto: string; }

@Component({
  selector: 'app-estadisticas', standalone: true, imports: [CommonModule, FormsModule],
  templateUrl: './estadisticas.component.html', styleUrl: './estadisticas.component.css'
})
export class EstadisticasComponent implements OnInit, OnDestroy {
  panel: PanelEstadisticas | null = null;
  cargando = false;
  avisoError = '';
  fechaInicio = '';
  fechaFin = '';
  rango = 7;
  serie: TipoEvento | 'usuarios' = 'usuarios';
  ranking: TipoProducto = 'buscado';
  imagenesFallidas = new Set<number>();
  readonly principales: Array<{ tipo: TipoProducto; nombre: string }> = [
    { tipo: 'buscado', nombre: 'Consultas registradas' },
    { tipo: 'anadido', nombre: 'Añadidos a listas' },
    { tipo: 'comprado', nombre: 'Marcas de compra' }
  ];
  readonly tipos: Array<{ tipo: TipoEvento; nombre: string }> = [
    { tipo: 'buscado', nombre: 'Consultas de productos' }, { tipo: 'anadido', nombre: 'Añadidos a listas' },
    { tipo: 'eliminado', nombre: 'Reducciones y eliminaciones' }, { tipo: 'comprado', nombre: 'Marcas de compra' },
    { tipo: 'activo', nombre: 'Tramos de uso registrados' }, { tipo: 'localizado', nombre: 'Localizaciones registradas' },
    { tipo: 'qr', nombre: 'Lecturas QR registradas' }, { tipo: 'secciones', nombre: 'Eventos de sección' }
  ];
  readonly tiposProducto = this.tipos.filter(t => t.tipo !== 'activo' && t.tipo !== 'secciones');
  private peticion?: Subscription;
  private grafico?: echarts.ECharts;
  private observador?: ResizeObserver;
  private elementoGrafico?: HTMLElement;
  private frame: number | null = null;
  private readonly enteros = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 });
  private readonly decimales = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 });

  @ViewChild('grafico') set contenedorGrafico(ref: ElementRef<HTMLElement> | undefined) {
    this.observador?.disconnect();
    this.grafico?.dispose();
    this.grafico = undefined;
    this.elementoGrafico = ref?.nativeElement;
    if (this.elementoGrafico) {
      this.observador = new ResizeObserver(() => this.grafico?.resize());
      this.observador.observe(this.elementoGrafico);
      this.dibujar();
    }
  }

  constructor(private estadisticasService: EstadisticasService) {}

  ngOnInit(): void { this.seleccionarRango(7); }

  seleccionarRango(dias: number): void {
    const fin = new Date(), inicio = new Date(fin);
    inicio.setDate(inicio.getDate() - dias + 1);
    const fecha = (d: Date) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    this.rango = dias;
    this.fechaInicio = fecha(inicio);
    this.fechaFin = fecha(fin);
    this.cargar();
  }

  cargar(): void {
    this.peticion?.unsubscribe();
    this.avisoError = '';
    const dias = (Date.parse(this.fechaFin) - Date.parse(this.fechaInicio)) / 86400000 + 1;
    if (!this.fechaInicio || !this.fechaFin || !Number.isFinite(dias) || dias < 1 || dias > 366) {
      this.panel = null;
      this.avisoError = 'Selecciona un intervalo válido de entre 1 y 366 días.';
      return;
    }
    this.cargando = true;
    this.panel = null;
    this.peticion = this.estadisticasService.getPanel(this.fechaInicio, this.fechaFin)
      .pipe(finalize(() => this.cargando = false)).subscribe({
        next: res => { this.panel = res.panel; this.imagenesFallidas.clear(); },
        error: error => { this.avisoError = typeof error.error?.msg === 'string' ? error.error.msg : 'No se han podido cargar las estadísticas. Comprueba la conexión e inténtalo de nuevo.'; }
      });
  }

  get productosOrdenados(): ProductoEstadisticas[] {
    return (this.panel?.productos || []).filter(p => p.conteos[this.ranking] > 0)
      .slice().sort((a, b) => b.conteos[this.ranking] - a.conteos[this.ranking] || a.id - b.id).slice(0, 10);
  }

  get sinActividad(): boolean { return !!this.panel && this.tipos.every(t => this.panel!.indicadores[t.tipo].actual === 0); }
  get tituloSerie(): string { return this.serie === 'usuarios' ? 'Usuarios con actividad' : this.tipos.find(t => t.tipo === this.serie)?.nombre || ''; }
  fecha(valor: string): string { return valor.slice(8, 10) + '/' + valor.slice(5, 7) + '/' + valor.slice(0, 4); }
  numero(valor: number): string { return this.enteros.format(valor); }
  porcentaje(valor: number | null): string { return valor === null ? 'Sin base' : this.decimales.format(valor) + ' %'; }
  tendencia(dato: Comparacion): string {
    if (dato.cambioPorcentaje === null) return 'Sin base anterior';
    return (dato.cambioPorcentaje > 0 ? '+' : '') + this.porcentaje(dato.cambioPorcentaje);
  }
  tiempo(segundos: number | null): string {
    if (segundos === null) return 'Sin registros';
    const total = Math.round(segundos), horas = Math.floor(total / 3600), minutos = Math.floor(total % 3600 / 60), resto = total % 60;
    return (horas ? horas + ' h ' : '') + (minutos ? minutos + ' min ' : '') + (!horas && !minutos || resto ? resto + ' s' : '');
  }
  foto(producto: ProductoEstadisticas): string {
    const token = sessionStorage.getItem('tokenUsuario') || localStorage.getItem('tokenUsuario') || '';
    return environment.base_url + '/uploads/fotoproducto/' + encodeURIComponent(producto.foto || '') + '?token=' + encodeURIComponent(token);
  }

  dibujar(): void {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      if (!this.elementoGrafico || !this.panel) return;
      this.grafico ||= echarts.init(this.elementoGrafico);
      this.grafico.setOption({
        animation: false, aria: { enabled: true },
        tooltip: { trigger: 'axis' },
        grid: { left: 44, right: 16, top: 24, bottom: 40 },
        xAxis: { type: 'category', data: this.panel.diario.map(d => d.fecha), boundaryGap: false,
          axisLabel: { color: '#637367', formatter: (valor: string) => valor.slice(8) + '/' + valor.slice(5, 7) },
          axisLine: { lineStyle: { color: '#d6dacd' } }, axisTick: { show: false } },
        yAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#637367' }, splitLine: { lineStyle: { color: '#e5e9dd' } } },
        series: [{ name: this.tituloSerie, type: 'line', smooth: false, showSymbol: this.panel.periodo.dias <= 30,
          symbolSize: 6, lineStyle: { color: '#214b42', width: 2 }, itemStyle: { color: '#214b42' },
          data: this.panel.diario.map(d => d[this.serie]) }]
      }, true);
    });
  }

  ngOnDestroy(): void {
    this.peticion?.unsubscribe();
    this.observador?.disconnect();
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.grafico?.dispose();
  }
}
