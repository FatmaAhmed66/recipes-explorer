import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Recipe } from '../../../core/models/recipe';
import { FavoriteButton } from '../favorite-button/favorite-button';
@Component({
  selector: 'app-recipe-card',
  imports: [RouterLink, MatCardModule, MatIconModule, FavoriteButton],
  templateUrl: './recipe-card.html',
})
   
export class RecipeCard {
  recipe = input.required<Recipe>();

  totalTime() {
    const r = this.recipe();
    return (r.prepTimeMinutes ?? 0) + (r.cookTimeMinutes ?? 0);
  }

  badgeClass() {
    switch (this.recipe().difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-red-100 text-red-800';
    }
  }
}