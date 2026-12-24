import { Component, Input, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

@Component({
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    ReactiveFormsModule,
  ],
  selector: 'input-password-field',
  styleUrl: './password-field.scss',
  templateUrl: './password-field.html',
})
export class PasswordField {
  hide = signal(true);
  @Input({ required: true }) control!: FormControl; //non-null assertion operation - Essa propriedade vai vir em tempo de compilação
  @Input() placeholder: string = 'Digite a sua senha';

  get passwordErrors(): string | null {
    const control = this.control;
    if (control?.hasError('required')) return 'A senha é um campo obrigatório';
    if (control?.hasError('minlength')) return 'A senha conter no mínimo de 6 letras';
    return null;
  }

  clickEvent(event: MouseEvent) {
    this.hide.set(!this.hide());
    event.stopPropagation();
  }
}
