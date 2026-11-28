import { CurrencyPipe } from '@angular/common';
import { Component, effect, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AccountApi } from '../../core/account-api';
import { TransferResponse } from '../../core/account.models';
import { ErreurApi, versErreurApi } from '../../core/api-error';

/**
 * Formulaire de virement volontairement basique : seul le caractère obligatoire des champs est vérifié,
 * le reste est contrôlé par l'API.
 * TÂCHE F3 : validation côté front. TÂCHE F4 : écran de confirmation. TÂCHE F7 : migration vers Signal Forms.
 */
@Component({
  selector: 'app-transfer',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  templateUrl: './transfer.html',
})
export class Transfer {
  private readonly api = inject(AccountApi);

  /** Paramètre d'URL ?from=, fourni par withComponentInputBinding(). */
  readonly from = input<string>();

  protected readonly formulaire = new FormGroup({
    fromAccountId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    toAccountId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    amount: new FormControl<number | null>(null, [Validators.required]),
  });

  protected readonly envoiEnCours = signal(false);
  protected readonly formulaireIncomplet = signal(false);
  protected readonly erreur = signal<ErreurApi | null>(null);
  protected readonly resultat = signal<TransferResponse | null>(null);

  constructor() {
    effect(() => {
      const from = this.from();
      if (from) {
        this.formulaire.controls.fromAccountId.setValue(from);
      }
    });
  }

  protected valider(): void {
    this.erreur.set(null);
    this.resultat.set(null);
    this.formulaireIncomplet.set(this.formulaire.invalid);
    if (this.formulaire.invalid) {
      return;
    }

    const { fromAccountId, toAccountId, amount } = this.formulaire.getRawValue();
    this.envoiEnCours.set(true);
    this.api
      .transfer({
        fromAccountId: fromAccountId.trim(),
        toAccountId: toAccountId.trim(),
        amount: amount!,
        currency: 'EUR',
      })
      .subscribe({
        next: (reponse) => {
          this.resultat.set(reponse);
          this.envoiEnCours.set(false);
        },
        error: (e: unknown) => {
          this.erreur.set(versErreurApi(e));
          this.envoiEnCours.set(false);
        },
      });
  }
}
