import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { UsuariosService } from 'src/app/core/services/usuarios.service';

// /demo: la dirección que se enlaza desde fuera, y la que abre el botón «Probar sin registrarse».
// Cada visita recibe su propia cuenta; si ya tiene una que sigue viva, la reutiliza en vez de crear otra.
@Component({
  selector: 'app-demo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './demo.component.html',
  styleUrl: './demo.component.scss'
})
export class DemoComponent implements OnInit {
  public avisoError = '';

  constructor(private usuarioService: UsuariosService, private route: Router) {}

  async ngOnInit() {
    // Una sesión abierta, demo o personal, se respeta: el guard de /home la comprueba.
    if (localStorage.getItem('tokenUsuario') || sessionStorage.getItem('tokenUsuario')) {
      if (await firstValueFrom(this.usuarioService.validarToken())) {
        this.route.navigateByUrl('/home', { replaceUrl: true });
        return;
      }
    }
    this.usuarioService.demo().subscribe({
      next: res => {
        sessionStorage.removeItem('tokenUsuario');
        sessionStorage.removeItem('idUsuario');
        localStorage.setItem('tokenUsuario', res.token);
        localStorage.setItem('idUsuario', String(res.idUsuario));
        this.route.navigateByUrl('/home', { replaceUrl: true });
      },
      error: (error: HttpErrorResponse) => {
        this.avisoError = error.status === 0
          ? 'No se ha podido conectar con el servidor.'
          : error.status === 429 && typeof error.error?.msg === 'string'
            ? error.error.msg
            : 'No se ha podido preparar la demo. Inténtalo de nuevo en unos minutos.';
      }
    });
  }
}
