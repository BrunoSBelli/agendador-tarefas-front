import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterModule, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { RouterState } from '../../../../core/router/router-state';
import { MatMenuModule } from '@angular/material/menu';
import { Auth } from '../../../../services/auth';
import { User } from '../../../../services/user';

@Component({
  imports: [MatToolbarModule, MatButtonModule, MatIconModule, RouterModule, MatMenuModule],
  selector: 'app-top-menu',
  styleUrl: './top-menu.scss',
  templateUrl: './top-menu.html',
})
export class TopMenu implements OnInit, OnDestroy {
  appLogo = '/assets/logo-agendador-javanauta.png';
  rotaAtual: string = '';
  inscricaoRota!: Subscription; // ! para declarar/iniciar vairavel depois
  private routerService = inject(RouterState);
  private authService = inject(Auth);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private userService = inject(User);

  ngOnInit(): void {
    this.inscricaoRota = this.routerService.rotaAtual$.subscribe((url) => {
      this.rotaAtual = url;
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(): void {
    this.inscricaoRota.unsubscribe();
  }

  isOnRouteRegister(): boolean {
    return this.rotaAtual == '/register';
  }

  isOnRouteLogin(): boolean {
    return this.rotaAtual == '/login';
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  getInicialUsuario(): string {
   const user = this.userService.getUser();

  if (user && user.nome) {
    return user.nome.charAt(0).toUpperCase();
  }
  return '?'
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
