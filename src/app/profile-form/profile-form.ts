import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-profile-form',
  imports: [
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './profile-form.html',
  styleUrl: './profile-form.scss',
})
export class ProfileForm {

  private readonly formBuilder = inject(FormBuilder);
  form = this.formBuilder.group({
    name: '',
    address: this.formBuilder.group({
      street: '',
      city: '',
    })
  });

  submit(){
    this.form.markAllAsDirty();
    if(this.form.invalid) return;
  }

  clear(formGroupDir: FormGroupDirective){
    formGroupDir.resetForm(undefined, { emitEvent: false });
  }

}
