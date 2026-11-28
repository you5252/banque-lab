import { HttpErrorResponse } from '@angular/common/http';

export interface ErreurApi {
  titre: string;
  detail?: string;
}

/** Traduit une erreur HTTP en message affichable, à partir du ProblemDetail (RFC 9457) renvoyé par l'API. */
export function versErreurApi(erreur: unknown): ErreurApi {
  if (erreur instanceof HttpErrorResponse) {
    const probleme = erreur.error as { title?: string; detail?: string } | null;
    if (probleme && typeof probleme === 'object' && probleme.title) {
      return { titre: probleme.title, detail: probleme.detail };
    }
    if (erreur.status === 0 || erreur.status >= 500) {
      return { titre: 'Service indisponible', detail: "L'API des comptes ne répond pas." };
    }
  }
  return { titre: 'Erreur inattendue' };
}
