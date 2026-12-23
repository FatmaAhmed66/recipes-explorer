import { Injectable, signal } from '@angular/core';
import { Recipe } from '../models/recipe';

@Injectable({ providedIn: 'root' })
export class RecipeStore {
  private _added = signal<Recipe[]>([]);                         // recipes created this session
  private _edited = signal<Record<number, Recipe>>({});          // edited API recipes
  private _deletedIds = signal<ReadonlySet<number>>(new Set());  // deleted API recipes

  readonly added = this._added.asReadonly();

  add(recipe: Recipe) {
    this._added.update(list => [recipe, ...list]);
  }

  isDeleted(id: number): boolean {
    return this._deletedIds().has(id);
  }

  getById(id: number): Recipe | undefined {
    return this._added().find(r => r.id === id) ?? this._edited()[id];
  }

  update(recipe: Recipe) {
    if (this._added().some(r => r.id === recipe.id)) {
      this._added.update(list => list.map(r => (r.id === recipe.id ? recipe : r)));
    } else {
      this._edited.update(e => ({ ...e, [recipe.id]: recipe }));
    }
  }

   remove(id: number) {
    if (this._added().some(r => r.id === id)) {
      this._added.update(list => list.filter(r => r.id !== id));
    } else {
      this._deletedIds.update(s => new Set(s).add(id));
    }
  }

  applyChanges(list: Recipe[]): Recipe[] {
    const edited = this._edited();
    const deleted = this._deletedIds();
    return list.filter(r => !deleted.has(r.id)).map(r => edited[r.id] ?? r);
  }

  
}