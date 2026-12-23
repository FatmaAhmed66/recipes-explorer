import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RecipeApi } from '../../core/services/recipe-api';
import { RecipeStore } from '../../core/services/recipe-store';
import { RecipeInput } from '../../core/models/recipe';

@Component({
  selector: 'app-recipe-form',
  imports: [
    ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatSnackBarModule,
  ],
  templateUrl: './recipe-form.html',
})
export class RecipeForm {
  private fb = inject(FormBuilder);
  private api = inject(RecipeApi);
  private store = inject(RecipeStore);
  private router = inject(Router);
  private snack = inject(MatSnackBar);

  saving = signal(false);

  readonly difficulties = ['Easy', 'Medium', 'Hard'];
  readonly mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Side Dish', 'Appetizer', 'Beverage'];

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    image: [''],
    cuisine: [''],
    difficulty: ['Easy'],
    mealType: [[] as string[]],
    prepTimeMinutes: [0, [Validators.min(0)]],
    cookTimeMinutes: [0, [Validators.min(0)]],
    servings: [1, [Validators.min(1)]],
    tags: [''], 
    ingredients: this.fb.nonNullable.array([this.fb.nonNullable.control('', Validators.required)]),
    instructions: this.fb.nonNullable.array([this.fb.nonNullable.control('', Validators.required)]),
  });

  get ingredients() { return this.form.controls.ingredients as FormArray; }
  get instructions() { return this.form.controls.instructions as FormArray; }

  addIngredient() { this.ingredients.push(this.fb.nonNullable.control('', Validators.required)); }
  removeIngredient(i: number) { if (this.ingredients.length > 1) this.ingredients.removeAt(i); }

  addStep() { this.instructions.push(this.fb.nonNullable.control('', Validators.required)); }
  removeStep(i: number) { if (this.instructions.length > 1) this.instructions.removeAt(i); }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const payload: RecipeInput = {
      name: v.name.trim(),
      image: v.image.trim() || undefined,
      cuisine: v.cuisine.trim() || undefined,
      difficulty: v.difficulty as RecipeInput['difficulty'],
      mealType: v.mealType,
      prepTimeMinutes: v.prepTimeMinutes,
      cookTimeMinutes: v.cookTimeMinutes,
      servings: v.servings,
      tags: v.tags.split(',').map(t => t.trim()).filter(Boolean),
      ingredients: v.ingredients.map((x: string) => x.trim()).filter(Boolean),
      instructions: v.instructions.map((x: string) => x.trim()).filter(Boolean),
    };

    this.saving.set(true);
    this.api.addRecipe(payload).subscribe({
      next: created => {
        this.store.add({ ...payload, ...created });
        this.snack.open('Recipe added (for this session)', 'OK', { duration: 3000 });
        this.saving.set(false);
        this.router.navigate(['/']);
      },
      error: () => {
        this.snack.open('Could not add the recipe. Please try again.', 'Dismiss', { duration: 4000 });
        this.saving.set(false);
      },
    });
  }
}