import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UbicacionesService {
  private url = environment.base_url + '/ubicaciones';
  constructor(private http: HttpClient) {}

  private cabeceras(): HttpHeaders {
    return new HttpHeaders({ 'x-token': localStorage.getItem('tokenUsuario') || sessionStorage.getItem('tokenUsuario') || '' });
  }
  getAllUbicaciones(desde: number, q = ''): Observable<any> {
    const params = new HttpParams().set('desde', desde).set('q', q);
    return this.http.get(this.url, { headers: this.cabeceras(), params });
  }
  getUbicacionCompletas(): Observable<any> {
    return this.http.get(environment.base_url + '/todasUbicaciones', { headers: this.cabeceras() });
  }
  getUbicacionId(id: string | number): Observable<any> {
    return this.http.get(this.url, { headers: this.cabeceras(), params: { id: String(id) } });
  }
  deleteUbicacion(id: string | number): Observable<any> {
    return this.http.delete(this.url + '/' + id, { headers: this.cabeceras() });
  }
  postUbicacion(body: unknown): Observable<any> {
    return this.http.post(this.url, body, { headers: this.cabeceras() });
  }
  putUbicacion(id: string | number, body: unknown): Observable<any> {
    return this.http.put(this.url + '/' + id, body, { headers: this.cabeceras() });
  }
  postUbicacionProducto(body: unknown): Observable<any> {
    return this.http.post(environment.base_url + '/enubicacion', body, { headers: this.cabeceras() });
  }
  putUbicacionProducto(id: number, body: unknown): Observable<any> {
    return this.http.put(environment.base_url + '/enubicacion/' + id, body, { headers: this.cabeceras() });
  }
  deleteEnUbicacion(id: number): Observable<any> {
    return this.http.delete(environment.base_url + '/enubicacion/' + id, { headers: this.cabeceras() });
  }
}
