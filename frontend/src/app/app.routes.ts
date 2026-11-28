import { Routes } from '@angular/router';
import { AccountDetail } from './pages/account-detail/account-detail';
import { Home } from './pages/home/home';
import { Transfer } from './pages/transfer/transfer';

// TÂCHE F9 : passer ces pages en chargement différé avec loadComponent.
export const routes: Routes = [
  { path: '', component: Home, title: 'BanqueLab · Accueil' },
  { path: 'comptes/:id', component: AccountDetail, title: 'BanqueLab · Compte' },
  { path: 'virement', component: Transfer, title: 'BanqueLab · Virement' },
  // TÂCHE F4 : ajouter la route de l'écran de confirmation.
  // TÂCHE F8 : ajouter la route de l'historique.
  { path: '**', redirectTo: '' },
];
