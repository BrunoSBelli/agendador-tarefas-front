import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Auth } from './auth';

interface TasksResponse {
  id: string;
  nomeTarefa: string;
  descricao: string;
  dataCriacao: string;
  dataEvento: string;
  emailUsuario: string;
  dataAlteracao: string;
  statusNotificacaoEnum: 'PENDENTE' | 'NOTIFICADO' | 'CANCELADO';
}

export interface TasksPayload {
  id?: string;
  nomeTarefa: string;
  descricao: string;
  dataEvento: string;
}

@Service()
export class Task {
  private _task = signal<TasksResponse[] | null>(null);
  readonly task = this._task.asReadonly();
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8083';
  private authService = inject(Auth);

  constructor() {
    this.loadTasks();
  }

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({ Authorization: `${token}` });
  }

  getTask(): TasksResponse[] | null {
    return this.task();
  }

  setTask(data: TasksResponse[] | null): void {
    this._task.set(data);
  }

  loadTasks(): void {
    this.http
      .get<TasksResponse[]>(`${this.apiUrl}/tarefas`, {
        headers: this.getHeaders(),
      })
      .subscribe({
        next: (tasks) => this._task.set(tasks),
        error: () => this._task.set([]),
      });
  }

  saveTask(body: TasksPayload): Observable<TasksResponse> {
    return this.http
      .post<TasksResponse>(`${this.apiUrl}/tarefas`, body, {
        headers: this.getHeaders(),
      })
      .pipe(tap(() => this.loadTasks()));
  }

  editTask(id: string | undefined, body: TasksPayload): Observable<TasksResponse> {
    return this.http
      .put<TasksResponse>(`${this.apiUrl}/tarefas?id=${id}`, body, {
        headers: this.getHeaders(),
      })
      .pipe(tap(() => this.loadTasks()));
  }

  deleteTask(id: string): Observable<TasksResponse> {
    return this.http
      .delete<TasksResponse>(`${this.apiUrl}/tarefas?id=${id}`, {
        headers: this.getHeaders(),
      })
      .pipe(tap(() => this.loadTasks()));
  }
}
