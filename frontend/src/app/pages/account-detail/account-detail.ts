import { CurrencyPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Account, LIBELLES_STATUT } from '../../core/account.models';
import { versErreurApi } from '../../core/api-error';

@Component({
  selector: 'app-account-detail',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './account-detail.html',
})
export class AccountDetail {
  /** Paramètre :id de la route, fourni par withComponentInputBinding(). */
  readonly id = input.required<string>();

  /** Se recharge tout seul quand l'id change. */
  protected readonly compte = httpResource<Account>(() => `/api/accounts/${this.id()}`);

  protected readonly erreur = computed(() => {
    const erreur = this.compte.error();
    return erreur ? versErreurApi(erreur) : null;
  });

  protected readonly libellesStatut = LIBELLES_STATUT;

  // TÂCHE F1 : ajouter un computed `estActif` et s'en servir dans le template.
}
