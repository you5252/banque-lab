import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { TransferRequest, TransferResponse } from './account.models';

@Injectable({ providedIn: 'root' })
export class AccountApi {
  private readonly http = inject(HttpClient);

  transfer(request: TransferRequest): Observable<TransferResponse> {
    return this.http.post<TransferResponse>('/api/transfers', request);
  }
}
