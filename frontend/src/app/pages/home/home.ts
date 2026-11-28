import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { COMPTES_DEMO } from '../../core/demo-accounts';

@Component({
  selector: 'app-home',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './home.html',
})
export class Home {
  private readonly router = inject(Router);

  protected readonly comptesDemo = COMPTES_DEMO;
  protected readonly recherche = new FormControl('', { nonNullable: true });

  protected consulter(event: Event): void {
    event.preventDefault();
    const id = this.recherche.value.trim();
    if (id) {
      this.router.navigate(['/comptes', id]);
    }
  }
}
