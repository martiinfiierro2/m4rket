import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { env } from 'echarts';

@Injectable({
  providedIn: 'root'
})
export class UbicacionesService {

  constructor(private http:HttpClient) {}
    private url: string = environment.base_url + '/ubicaciones';
    private url2: string = environment.base_url + '/enubicacion';

    private token: string|any;
    private cabeceras: any;

    //CARGAR CABECERAS
    cargarCabeceras(){
      this.token = sessionStorage.getItem('tokenUsuario') || localStorage.getItem('tokenUsuario');
      this.cabeceras = new HttpHeaders({
        'x-token': this.token
      });
    }

    getUbicacion(id: any){
      this.cargarCabeceras();
      let urlCompleta = this.url + '?id=' + id;
      return this.http.get(urlCompleta, {headers: this.cabeceras});
    }

    getIdUbicacion(referencia: any, posicion: any): Observable<any> {
      this.cargarCabeceras();
      let urlCompleta = this.url + '?referencia=' + referencia + '&posicion=' + posicion;
      console.log(urlCompleta)
      return this.http.get(urlCompleta, {headers: this.cabeceras});
    }

    getProdEnUbicacion(idUbi: any): Observable<any> {
      this.cargarCabeceras();
      let urlCompleta = this.url2 + '?id=' + idUbi;
      return this.http.get(urlCompleta, {headers: this.cabeceras});
    }
}
