import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { RecipeDetails } from './pages/recipe-details/recipe-details';
import { RecipeForm } from './pages/recipe-form/recipe-form';
import { Favorites } from './pages/favorites/favorites';

export const routes: Routes = [
 { path: '', component: Home },
  { path: 'recipes/new', component: RecipeForm },
  { path: 'recipes/:id/edit', component: RecipeForm },
  { path: 'recipes/:id', component: RecipeDetails },
  { path: 'favorites', component: Favorites },
  
];

