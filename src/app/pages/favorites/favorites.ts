import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Favorites as FavoritesService } from '../../core/services/favorites';
import { FavoriteButton } from '../../shared/components/favorite-button/favorite-button';

@Component({
  selector: 'app-favorites',
  imports: [RouterLink, MatCardModule, MatButtonModule, MatIconModule, FavoriteButton],
  templateUrl: './favorites.html',
})
export class Favorites {
  favorites = inject(FavoritesService);
}