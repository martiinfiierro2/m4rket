import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from 'rxjs';
import { PanelEstadisticas } from '../models/estadisticas.model';
import { environment } from "../../environments/environment";

@Injectable({
  providedIn: 'root'
})
export class EstadisticasService {

  constructor( private http: HttpClient) {}

  private url: string = environment.base_url + '/contadores';
  private url2: string = environment.base_url + '/tiempos';

  private token = localStorage['tokenUsuario'];
  private cabeceras = new HttpHeaders({
    'x-token': this.token
  });;

  
  getPanel(inicio: string, fin: string): Observable<{ ok: boolean; panel: PanelEstadisticas }> {
    const token = sessionStorage.getItem('tokenUsuario') || localStorage.getItem('tokenUsuario') || '';
    const headers = new HttpHeaders({ 'x-token': token });
    return this.http.get<{ ok: boolean; panel: PanelEstadisticas }>(environment.base_url + '/estadisticas', { headers, params: { inicio, fin } });
  }

  //CRUD
  
  getUsuariosActivos(): Observable<any> {
    let urlCompleta = environment.base_url + '/usuarios-activos';
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountAnadidos(): Observable<any>{
    let urlCompleta = this.url + '?nombre=anadido';
    return this.http.get(urlCompleta, {headers: this.cabeceras})
  }

  getCountEliminados(): Observable<any>{
    let urlCompleta = this.url + '?nombre=eliminado';
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }
/*
  getCountSecciones(): Observable<any>{
    let urlCompleta = this.url + '?nombre=secciones';
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }
*/
  getCountBuscadosFecha(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    let urlCompleta = this.url + '?nombre=buscado&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountMasBuscadosFecha(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    console.log('BUSCADOS');
    let urlCompleta = this.url + '?nombre=masbuscado&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountMasEliminadosFecha(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    console.log('ELIMINADOS');
    let urlCompleta = this.url + '?nombre=maseliminado&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountMasCompradosFecha(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    console.log('COMPRADOS');
    let urlCompleta = this.url + '?nombre=mascomprado&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountMasAnadidosFecha(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    console.log('AÑADIDOS');
    let urlCompleta = this.url + '?nombre=masanadido&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountListadosFecha(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    let urlCompleta = this.url + '?nombre=anadido&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountEliminadosFecha(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    let urlCompleta = this.url + '?nombre=eliminado&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountActivosFecha(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    let urlCompleta = this.url + '?nombre=activo&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountCompradosFecha(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    let urlCompleta = this.url + '?nombre=comprado&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getCountMediaTiempo(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    let urlCompleta = this.url + '?nombre=mediatiempos&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  getUsuarioUnico(inicio: string, fin: string): Observable<any>{
    const fechaInicioCodificada = encodeURIComponent(inicio);
    const fechaFinCodificada = encodeURIComponent(fin);
    let urlCompleta = this.url + '?nombre=usuariounico&inicio=' + fechaInicioCodificada + '&fin=' + fechaFinCodificada;
    return this.http.get(urlCompleta, {headers: this.cabeceras});
  }

  postContador(dataForm: any){
    return this.http.post(this.url, dataForm, {headers: this.cabeceras});
  }

  deleteContador(idCont: string){

    let urlCompleta = this.url + '/' + idCont;

    return this.http.delete( urlCompleta, {headers: this.cabeceras});
  }

  getAllTiempos(): Observable<any>{
    return this.http.get(this.url2, {headers: this.cabeceras});
  }

  postTiempo(dataForm: any){
    return this.http.post(this.url2, dataForm, {headers: this.cabeceras});
  }

  deleteTimepo(idTime: string){

    let urlCompleta = this.url2 + '/' + idTime;

    return this.http.delete( urlCompleta, {headers: this.cabeceras});
  }
}
