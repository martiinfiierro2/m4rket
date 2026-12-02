import { Component, OnInit } from '@angular/core';

import { ProductosService } from 'src/app/core/services/productos.service';
import { UsuariosService } from 'src/app/core/services/usuarios.service';
import { Router, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-user-layout',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './user-layout.component.html',
  styleUrls: ['./user-layout.component.scss'],
})
export class UserLayoutComponent  implements OnInit {

  constructor(
    private productosService: ProductosService,
    private usuariosService: UsuariosService,
    private route: Router

  ) { }

  ngOnInit(): void {
    if (sessionStorage.getItem('tokenUsuario') || localStorage.getItem('tokenUsuario')) {
      this.productosService.cargarCabeceras();
      this.usuariosService.cargarCabeceras();
    }
    else{
      this.route.navigate(['/login']);
    }
    
  }
}
