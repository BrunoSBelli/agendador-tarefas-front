import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { DialogField, ModalDialog } from '../../shared/components/modal-dialog/modal-dialog';
import { Validators } from '@angular/forms';
import { Task, TasksPayload } from '../../services/task';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIconModule } from '@angular/material/icon';
import { ConfirmModalDialog } from '../../shared/components/confirm-modal-dialog/confirm-modal-dialog';

@Component({
  imports: [MatCardModule, MatButtonModule, MatExpansionModule, MatIconModule],
  selector: 'app-tasks',
  styleUrl: './tasks.scss',
  templateUrl: './tasks.html',
})
export class Tasks {
  readonly dialog = inject(MatDialog);
  private taskService = inject(Task);

  tasks = this.taskService.task;
  hasTasks = () => (this.tasks() ?? []).length > 0;

  normalizarDataEvento(dataEvento: string) {
    const [data, tempo] = dataEvento.split(' ');
    const [dia, mes, ano] = data.split('-').map(Number);
    const [hora, min] = tempo.split(':').map(Number);

    const tempoFormatado = new Date(ano, mes - 1, dia, hora, min);
    const dataFormatada = new Date(ano, mes - 1, dia, hora, min);

    return { dataFormatada, tempoFormatado };
  }
  normalizarDataEventoString(dataEvento: string) {
    const [data, tempo] = dataEvento.split(' ');
    const [dia, mes, ano] = data.split('-');
    const [hora, min] = tempo.split(':');

    const tempoString = `${hora}:${min}`;
    const dataString = `${dia}/${mes}/${ano}`;

    return { dataString, tempoString };
  }

  cadastrarTarefa() {
    const formConfig: DialogField[] = [
      { name: 'nomeTarefa', label: 'Nome da Tarefa', validators: [Validators.required] },
      { name: 'data', label: 'Data da tarefa', type: 'date', validators: [Validators.required] },
      { name: 'tempo', label: 'Hora da tarefa', type: 'time', validators: [Validators.required] },
      { name: 'descricao', label: 'Descreva a tarefa' },
    ];

    const dialogRef = this.dialog.open(ModalDialog, {
      data: { title: 'Adicionar Tarefa', formConfig },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const { data, tempo, ...resto } = result;

        const formatterDateTime = (n: number) => n.toString().padStart(2, '0');

        const ano = data.getFullYear();
        const mes = formatterDateTime(data.getMonth() + 1);
        const dia = formatterDateTime(data.getDate());

        const hora = formatterDateTime(tempo.getHours());
        const min = formatterDateTime(tempo.getMinutes());
        const seg = formatterDateTime(tempo.getSeconds());

        const dataEvento = `${dia}-${mes}-${ano} ${hora}:${min}:${seg}`;
        const payload = {
          ...resto,
          dataEvento,
        };

        this.taskService.saveTask(payload).subscribe({
          next: () => console.log('Tarefa cadastrada com sucesso', payload),
          error: () => console.log('Erro ao cadastrar tarefa', payload),
        });
      }
    });
  }

  editarTarefa(tarefa: TasksPayload) {
    const { dataFormatada, tempoFormatado } = this.normalizarDataEvento(tarefa.dataEvento);

    const formConfig: DialogField[] = [
      {
        name: 'nomeTarefa',
        label: 'Nome da Tarefa',
        value: tarefa.nomeTarefa,
        validators: [Validators.required],
      },
      {
        name: 'data',
        label: 'Data da tarefa',
        type: 'date',
        value: dataFormatada,
        validators: [Validators.required],
      },
      {
        name: 'tempo',
        label: 'Hora da tarefa',
        type: 'time',
        value: tempoFormatado,
        validators: [Validators.required],
      },
      {
        name: 'descricao',
        label: 'Descreva a tarefa',
        value: tarefa.descricao,
      },
    ];

    const dialogRef = this.dialog.open(ModalDialog, {
      data: { title: 'Editar Tarefa', formConfig },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        const { data, tempo, ...resto } = result;

        const formatterDateTime = (n: number) => n.toString().padStart(2, '0');

        const ano = data.getFullYear();
        const mes = formatterDateTime(data.getMonth() + 1);
        const dia = formatterDateTime(data.getDate());

        const hora = formatterDateTime(tempo.getHours());
        const min = formatterDateTime(tempo.getMinutes());
        const seg = formatterDateTime(tempo.getSeconds());

        const dataEvento = `${dia}-${mes}-${ano} ${hora}:${min}:${seg}`;
        const payload = {
          ...resto,
          dataEvento,
        };

        this.taskService.editTask(tarefa.id, payload).subscribe({
          next: () => console.log('Tarefa editada com sucesso', payload),
          error: () => console.log('Erro ao aditar tarefa', payload),
        });
      }
    });
  }

  deletarTarefa(tarefa: string) {
    const dialogRef = this.dialog.open(ConfirmModalDialog, {
      data: {
        title: 'Está certo disso?',
        message: 'Tem certeza que deseja excluir essa tarefa?',
        confirmButton: 'Deletar',
        cancelButton: 'Cancelar',
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.taskService.deleteTask(tarefa).subscribe({
          next: () => console.log('Tarefa excluída com sucesso', tarefa),
          error: () => console.log('Erro ao excluir tarefa', tarefa),
        });
      }
    });
  }
}
