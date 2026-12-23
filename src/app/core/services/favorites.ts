import { Injectable, computed, effect, signal } from '@angular/core';
import { Recipe } from '../models/recipe';

const STORAGE_KEY = 'recipe-explorer:favorites';

@Injectable({ providedIn: 'root' })
export class Favorites {
  private _items = signal<Recipe[]>(this.load());

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this._items()));
      } 
      catch {
      }
    });
  }

  isFavorite(id: number): boolean {
    return this._items().some(r => r.id === id);
  }

  toggle(recipe: Recipe) {
    if (this.isFavorite(recipe.id)) {
      this.remove(recipe.id);
    } else {
      this._items.update(list => [recipe, ...list]);
    }
  }

  remove(id: number) {
    this._items.update(list => list.filter(r => r.id !== id));
  }


  private load(): Recipe[] {
  
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
     
  }
}