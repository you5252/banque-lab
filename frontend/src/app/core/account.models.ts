/** Miroir des DTO de account-service (adapter/in/web/Dtos.java). */

export type AccountStatus = 'ACTIVE' | 'BLOCKED' | 'CLOSED';

export interface Account {
  id: string;
  iban: string;
  balance: number;
  currency: string;
  status: AccountStatus;
}

export interface TransferRequest {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  currency: string;
}

export interface TransferResponse {
  transferId: string;
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  currency: string;
  occurredAt: string;
}

export const LIBELLES_STATUT: Record<AccountStatus, string> = {
  ACTIVE: 'Actif',
  BLOCKED: 'Bloqué',
  CLOSED: 'Clôturé',
};
