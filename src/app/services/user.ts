import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Auth } from './auth';

interface UserRegisterPayload {
  nome: string;
  email: string;
  senha: string;
}

export interface UserResponse {
  nome: string;
  email: string;
  enderecos:
    | {
        id: number;
        rua: string;
        numero: number;
        complemento: string;
        cidade: string;
        estado: string;
        cep: string;
      }[]
    | null;

  telefones: { id: number; numero: string; ddd: string }[] | null;
}

export interface UserLoginPayload {
  email: string;
  senha: string;
}

interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  unidade: string;
  bairro: string;
  localidade: string;
  uf: string;
  estado: string;
  regiao: string;
  ibge: string;
  gia: string;
  ddd: string;
  siafi: string;
}

@Service()
export class User {
  private apiUrl = 'http://localhost:8083';

  private http = inject(HttpClient);
  private jwtHelper = new JwtHelperService();
  private authService = inject(Auth);

  private _user = signal<UserResponse | null>(null);
  readonly user = this._user.asReadonly();

  constructor() {
    const usuarioSalvo = this.authService.getUser();
    if (usuarioSalvo) {
      this.setUser(usuarioSalvo);
    }
  }

  register(body: UserRegisterPayload): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiUrl}/usuario`, body);
  }

  login(body: UserLoginPayload): Observable<string> {
    return this.http.post<string>(`${this.apiUrl}/usuario/login`, body, {
      responseType: 'text' as 'json',
    });
  }

  getUserbyEmail(token: string): Observable<UserResponse> {
    const email = this.getEmailByToken(token);
    if (!email) throw Error('Token Inválido');

    const headers = new HttpHeaders({ Authorization: `${token}` });

    return this.http.get<UserResponse>(`${this.apiUrl}/usuario?email=${email}`, { headers });
  }

  getEmailByToken(token: string): string | null {
    try {
      const decoded = this.jwtHelper.decodeToken(token);
      return decoded?.sub || null;
    } catch (error) {
      return null;
    }
  }

  saveEndereco(
    body: {
      rua: string;
      numero: number;
      complemento: string;
      cidade: string;
      estado: string;
      cep: string;
    },
    token: string,
  ): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `${token}` });

    return this.http.post<string>(`${this.apiUrl}/usuario/endereco`, body, { headers }).pipe(
      switchMap(() => this.getUserbyEmail(token)),
      tap((user) => {
        this.setUser(user);
        this.authService.saveUser(user);
      }),
    );
  }

  saveTelefone(body: { numero: string; ddd: string }, token: string): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `${token}` });

    return this.http.post<string>(`${this.apiUrl}/usuario/telefone`, body, { headers }).pipe(
      switchMap(() => this.getUserbyEmail(token)),
      tap((user) => {
        this.setUser(user);
        this.authService.saveUser(user);
      }),
    );
  }

  updateEndereco(
    id: number,
    body: {
      id: number;
      rua: string;
      numero: number;
      complemento: string;
      cidade: string;
      estado: string;
      cep: string;
    },
    token: string,
  ): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `${token}` });

    return this.http
      .put<string>(`${this.apiUrl}/usuario/endereco?id=${id}`, body, { headers })
      .pipe(
        switchMap(() => this.getUserbyEmail(token)),
        tap((user) => {
          this.setUser(user);
          this.authService.saveUser(user);
        }),
      );
  }
  updateTelefone(
    id: number,
    body: { numero: string; ddd: string },
    token: string,
  ): Observable<any> {
    const headers = new HttpHeaders({ Authorization: `${token}` });

    return this.http
      .put<string>(`${this.apiUrl}/usuario/telefone?id=${id}`, body, { headers })
      .pipe(
        switchMap(() => this.getUserbyEmail(token)),
        tap((user) => {
          this.setUser(user);
          this.authService.saveUser(user);
        }),
      );
  }

  getUser(): UserResponse | null {
    return this.user();
  }

  setUser(data: UserResponse | null): void {
    this._user.set(data);
  }

  getEnderecoByCep(cep: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/usuario/endereco/${cep}`);
  }
}
