import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AccountApi } from './account-api';
import { TransferRequest, TransferResponse } from './account.models';

// Test d'exemple : sers-t'en comme modèle pour la TÂCHE F5.
describe('AccountApi', () => {
  let api: AccountApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(AccountApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envoie le virement en POST sur /api/transfers', () => {
    const demande: TransferRequest = {
      fromAccountId: 'a',
      toAccountId: 'b',
      amount: 12.5,
      currency: 'EUR',
    };
    const reponse: TransferResponse = {
      ...demande,
      transferId: 't-1',
      occurredAt: '2026-01-01T00:00:00Z',
    };
    let recu: TransferResponse | undefined;

    api.transfer(demande).subscribe((r) => (recu = r));

    const requete = http.expectOne('/api/transfers');
    expect(requete.request.method).toBe('POST');
    expect(requete.request.body).toEqual(demande);
    requete.flush(reponse);
    expect(recu).toEqual(reponse);
  });
});
