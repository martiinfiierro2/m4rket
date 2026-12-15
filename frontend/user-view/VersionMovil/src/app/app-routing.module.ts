import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { LoginComponent } from './features/auth/pages/login/login.component';
import { RecoveryComponent } from './features/auth/pages/recovery/recovery.component';
import { AuthLayoutComponent } from './shared/layouts/auth-layout/auth-layout.component';
import { SignUpComponent } from './features/auth/pages/sign-up/sign-up.component';
import { DemoComponent } from './features/auth/pages/demo/demo.component';
import { HomePage } from './features/supermercado/pages/home/home.page';
import { authGuard, authGuard2 } from './core/guards/auth.guard';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
const routes: Routes = [
  
  {
    path: 'home',
    loadChildren: () => import('./features/supermercado/pages/home/home.module').then( m => m.HomePageModule),
    canActivate: [authGuard]
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [authGuard2],
    children: [
      { path: '', component: LoginComponent },
      { path: '**', redirectTo: '/login' },
    ],
  },
  // Sin guard: la propia página decide si reutiliza la sesión abierta o crea una demo.
  { path: 'demo', component: DemoComponent },
  {path: 'registro', component: SignUpComponent, canActivate: [authGuard2],
    children: [
      { path: '', component: SignUpComponent},
      { path: '**', redirectTo: '/registro'}
    ]
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})

export class AppRoutingModule { }
