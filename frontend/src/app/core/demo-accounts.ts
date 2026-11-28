/** Comptes à identifiant fixe créés par scripts/generate-data.sql. */
export interface CompteDemo {
  numero: number;
  id: string;
  particularite: string;
}

export const COMPTES_DEMO: CompteDemo[] = [
  { numero: 1, id: '8a8bb7cd-343a-a2ad-99b7-d762030857a2', particularite: 'actif' },
  { numero: 2, id: '693a9fdd-4c2f-d070-0968-fba0d07ff3c0', particularite: 'actif' },
  { numero: 50, id: 'e0af5865-757b-3f2a-8296-7f6177aae43d', particularite: 'bloqué' },
];
