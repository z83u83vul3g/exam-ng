import { JsonPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

@Component({
  imports: [FormField, FormRoot, JsonPipe],
  selector: 'app-payment',
  styleUrl: './payment.scss',
  templateUrl: './payment.html',
})
export class Payment {
  private args = signal<{ paymentType: string, amount: number } | undefined>(undefined);
  readonly api = httpResource(() => {
    if (!this.args()) {
      return;
    }
    return {
      url: `/assets/mock-data/mock-api.json`,
      body: this.args(),
      method: 'POST'
    }
  });
  readonly paymentModel = signal({
    paymentType: '',
    amount: 0
  });
  readonly f = form(
    this.paymentModel,
    schema => {
      required(schema.paymentType, { message: 'Required field' });
    },
    {
      submission: {
        action: async (field) => {
          this.args.set(field().value());
          if (this.api.error()) return { kind: 'serverError', message: 'Failed to submit form' };
          return;
        },
      }
    }
  );

}
