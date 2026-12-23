import { Component, inject, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Favorites } from '../../../core/services/favorites';
import { Recipe } from '../../../core/models/recipe';

@Component({
  selector: 'app-favorite-button',
  imports: [MatIconModule, MatButtonModule],
  template: `
    <button mat-icon-button type="button"
            [attr.aria-label]="isFav() ? 'Remove from favorites' : 'Add to favorites'"
            [attr.aria-pressed]="isFav()"
            (click)="onClick($event)">
      <mat-icon class="transition-transform duration-200"
                [class.scale-125]="isFav()"
                [style.color]="isFav() ? '#ef4444' : '#6b7280'">
        {{ isFav() ? 'favorite' : 'favorite_border' }}
      </mat-icon>
    </button>
  `,
})
export class FavoriteButton {
  private favorites = inject(Favorites);
  recipe = input.required<Recipe>();

  isFav() {
    return this.favorites.isFavorite(this.recipe().id);
  }

  onClick(event: Event) {
    event.stopPropagation();
    event.preventDefault();
    this.favorites.toggle(this.recipe());
  }
}