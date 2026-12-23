import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Recipe } from '../../../core/models/recipe';

@Component({
  selector: 'app-edit-recipe-dialog',
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatButtonModule,
  ],
  template: `
    <h2 mat-dialog-title>Edit recipe</h2>
    <form [formGroup]="form" (ngSubmit)="save()">
      <mat-dialog-content class="flex flex-col gap-1 pt-2">
        <mat-form-field appearance="outline">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name" />
          <mat-error>Name is required (min 3 characters)</mat-error>
        </mat-form-field>

        <div class="grid grid-cols-2 gap-3">
          <mat-form-field appearance="outline">
            <mat-label>Cuisine</mat-label>
            <input matInput formControlName="cuisine" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Difficulty</mat-label>
            <mat-select formControlName="difficulty">
              <mat-option value="Easy">Easy</mat-option>
              <mat-option value="Medium">Medium</mat-option>
              <mat-option value="Hard">Hard</mat-option>
            </mat-select>
          </mat-form-field>
        </div>

        <div class="grid grid-cols-3 gap-3">
          <mat-form-field appearance="outline">
            <mat-label>Prep (min)</mat-label>
            <input matInput type="number" formControlName="prepTimeMinutes" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Cook (min)</mat-label>
            <input matInput type="number" formControlName="cookTimeMinutes" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Servings</mat-label>
            <input matInput type="number" formControlName="servings" />
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline">
          <mat-label>Ingredients (one per line)</mat-label>
          <textarea matInput rows="5" formControlName="ingredients"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Instructions (one step per line)</mat-label>
          <textarea matInput rows="5" formControlName="instructions"></textarea>
        </mat-form-field>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button type="submit">Save changes</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class EditRecipeDialog {
  private fb = inject(FormBuilder);
  private ref = inject<MatDialogRef<EditRecipeDialog, Partial<Recipe>>>(MatDialogRef);
  recipe = inject<Recipe>(MAT_DIALOG_DATA);

  form = this.fb.nonNullable.group({
    name: [this.recipe.name, [Validators.required, Validators.minLength(3)]],
    cuisine: [this.recipe.cuisine ?? ''],
    difficulty: [this.recipe.difficulty ?? 'Easy'],
    prepTimeMinutes: [this.recipe.prepTimeMinutes ?? 0],
    cookTimeMinutes: [this.recipe.cookTimeMinutes ?? 0],
    servings: [this.recipe.servings ?? 1],
    ingredients: [(this.recipe.ingredients ?? []).join('\n')],
    instructions: [(this.recipe.instructions ?? []).join('\n')],
  });

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const lines = (text: string) => text.split('\n').map(l => l.trim()).filter(Boolean);

    this.ref.close({
      name: v.name.trim(),
      cuisine: v.cuisine.trim(),
      difficulty: v.difficulty as Recipe['difficulty'],
      prepTimeMinutes: v.prepTimeMinutes,
      cookTimeMinutes: v.cookTimeMinutes,
      servings: v.servings,
      ingredients: lines(v.ingredients),
      instructions: lines(v.instructions),
    });
  }
}