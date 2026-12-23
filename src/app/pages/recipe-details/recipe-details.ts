import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Location } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RecipeApi } from '../../core/services/recipe-api';
import { RecipeStore } from '../../core/services/recipe-store';
import { Favorites } from '../../core/services/favorites';
import { Recipe } from '../../core/models/recipe';
import { FavoriteButton } from '../../shared/components/favorite-button/favorite-button';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';
import { EditRecipeDialog } from '../../shared/components/edit-recipe-dialog/edit-recipe-dialog';

@Component({
  selector: 'app-recipe-details',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    FavoriteButton,
  ],
  templateUrl: './recipe-details.html',
})
export class RecipeDetails {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(RecipeApi);
  private store = inject(RecipeStore);
  private favorites = inject(Favorites);
  private location = inject(Location);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  recipe = signal<Recipe | null>(null);
  loading = signal(true);
  busy = signal(false);
  error = signal<'notfound' | 'failed' | null>(null);

  totalTime = computed(() => {
    const r = this.recipe();
    return r ? (r.prepTimeMinutes ?? 0) + (r.cookTimeMinutes ?? 0) : 0;
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(params => {
      this.load(Number(params.get('id')));
    });
  }

  load(id: number) {
    this.loading.set(true);
    this.error.set(null);
    this.recipe.set(null);

    if (Number.isNaN(id) || this.store.isDeleted(id)) {
      this.error.set('notfound');
      this.loading.set(false);
      return;
    }

    // Recipes added or edited in this session are held locally
    const local = this.store.getById(id);
    if (local) {
      this.recipe.set(local);
      this.loading.set(false);
      return;
    }

    this.api.getRecipe(id).subscribe({
      next: r => {
        this.recipe.set(r);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.status === 404 ? 'notfound' : 'failed');
        this.loading.set(false);
      },
    });
  }

  retry() {
    this.load(Number(this.route.snapshot.paramMap.get('id')));
  }

  back() {
    this.location.back();
  }

  private isLocal(r: Recipe) {
    return r.id > 1000;
  }


  edit() {
    const r = this.recipe();
    if (!r) return;

    this.dialog
      .open(EditRecipeDialog, { data: r, width: '640px', maxWidth: '95vw' })
      .afterClosed()
      .subscribe((changes?: Partial<Recipe>) => {
        if (changes) this.saveEdit(r, changes);
      });

  }

  private saveEdit(r: Recipe, changes: Partial<Recipe>) {
    const apply = () => {
      const updated = { ...r, ...changes };
      this.recipe.set(updated);         // this page shows the new values
      this.store.update(updated);       // keeps Home in sync
      this.snack.open('Recipe updated', 'OK', { duration: 3000 });
    };

    if (this.isLocal(r)) {
      apply();
      return;
    }

    this.busy.set(true);
    this.api.updateRecipe(r.id, changes).subscribe({
      next: () => {
        this.busy.set(false);
        apply();
      },


      error: () => {
        this.busy.set(false);
        this.snack.open('Could not update the recipe. Please try again.', 'Dismiss', { duration: 4000 });
      },
    });
  }


  confirmDelete() {
    const r = this.recipe();
    if (!r) return;


    this.dialog
      .open(ConfirmDialog, {
        data: {
          title: 'Delete this recipe?',
          message: `"${r.name}" will be deleted. It comes back after a full page refresh because the API is a simulation.`,
        },
      })


      .afterClosed()
      .subscribe(confirmed => {
        if (confirmed) this.delete(r);
      });
  }

  private delete(r: Recipe) {
    const done = () => {
      this.store.remove(r.id);
      this.favorites.remove(r.id);
      this.snack.open(`"${r.name}" deleted`, 'OK', { duration: 3000 });
      this.router.navigate(['/']);
    };


    if (this.isLocal(r)) {
      done();
      return;
    }

    this.busy.set(true);
    this.api.deleteRecipe(r.id).subscribe({
      next: () => {
        this.busy.set(false);
        done();
      },
      error: () => {
        this.busy.set(false);
        this.snack.open('Could not delete the recipe. Please try again.', 'Dismiss', { duration: 4000 });
      },
    });
  }
}