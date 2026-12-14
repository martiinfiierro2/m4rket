import { Component } from '@angular/core';
import { UsuariosService } from 'src/app/core/services/usuarios.service';
import { FormBuilder, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { HttpClientModule, HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonInput, IonIcon, IonButton } from '@ionic/angular/standalone';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [IonButton, IonIcon, IonInput, ReactiveFormsModule, HttpClientModule, CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  public formSubmint = false;
  public avisoError = '';
  public esperando = false;

  public loginForm = this.fb.nonNullable.group({
    email: [localStorage.getItem('email') || '', [Validators.required, Validators.email]],
    pwd: ['', Validators.required],
    check: [true]
  });

  constructor(private fb: FormBuilder,
              private usuarioService: UsuariosService,
              private route: Router) {}

  login() {
    if (this.esperando) {
      return;
    }

    this.formSubmint = true;
    this.avisoError = '';
    const email = this.loginForm.controls.email.value.trim();
    this.loginForm.controls.email.setValue(email);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { pwd, check } = this.loginForm.getRawValue();
    this.esperando = true;
    this.usuarioService.login({ email, pwd })
      .pipe(finalize(() => this.esperando = false))
      .subscribe({
        next: res => {
          // Los servicios priorizan sessionStorage: retiramos la sesión anterior.
          sessionStorage.removeItem('tokenUsuario');
          sessionStorage.removeItem('idUsuario');
          localStorage.setItem('tokenUsuario', res.token);
          localStorage.setItem('idUsuario', String(res.idUsuario));

          if (check) {
            localStorage.setItem('email', res.email);
          } else {
            localStorage.removeItem('email');
          }

          this.route.navigateByUrl('/home');
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 0) {
            this.avisoError = 'No se ha podido conectar con el servidor. Comprueba que la API está arrancada.';
          } else if (error.error?.msg === 'Campos incorrectos') {
            this.avisoError = 'Correo o contraseña incorrectos.';
          } else if (typeof error.error?.msg === 'string' && error.error.msg !== 'errorLogin') {
            this.avisoError = error.error.msg;
          } else {
            this.avisoError = 'No se ha podido iniciar sesión. Inténtalo de nuevo.';
          }
        }
      });
  }

  campoValido(campo: string) {
    return this.loginForm.get(campo)!.valid || !this.formSubmint;
  }
}
