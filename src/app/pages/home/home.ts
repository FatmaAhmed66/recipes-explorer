import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RecipeApi } from '../../core/services/recipe-api';
import { RecipeStore } from '../../core/services/recipe-store';
import { Recipe } from '../../core/models/recipe';
import { RecipeCard } from '../../shared/components/recipe-card/recipe-card';

@Component({
  selector: 'app-home',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatSnackBarModule,
    RecipeCard,
  ],
  templateUrl: './home.html',
})
export class Home {
  private api = inject(RecipeApi);
  private fb = inject(FormBuilder);
  private snack = inject(MatSnackBar);
  store = inject(RecipeStore);

//fixed data
  pageSize = 12;
  mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Side Dish', 'Appetizer', 'Beverage'];
  difficulties = ['Easy', 'Medium', 'Hard'];
  sortOptions = [
    { value: '', label: 'Default' },
    { value: 'name:asc', label: 'Name (A to Z)' },
    { value: 'name:desc', label: 'Name (Z to A)' },
    { value: 'rating:desc', label: 'Rating (high to low)' },
  ];

  cuisines() {
    return [
      'American', 'Asian', 'Brazilian', 'Greek', 'Indian', 'Italian', 'Japanese',
      'Korean', 'Lebanese', 'Mediterranean', 'Mexican', 'Moroccan', 'Pakistani',
      'Russian', 'Thai', 'Turkish',
    ];
  }


  //filter form
  filters = this.fb.nonNullable.group({
    q: '',
    tag: '',
    mealType: '',
    cuisine: '',
    difficulty: '',
    sort: '',
  });

  // signals 
  serverRecipes = signal<Recipe[]>([]);          // recipes from the API
  tags = signal<string[]>([]);                   // options for the tag dropdown
  total = signal(0);                             // how many recipes exist on the server
  loading = signal(true);
  loadingMore = signal(false);
  error = signal(false);
  filterValues = signal(this.filters.getRawValue()); // a copy of the form values

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.api.getTags().subscribe({
      next: tags => this.tags.set(tags),
      error: () => {},
    });
    this.load(true);

    this.filters.valueChanges.subscribe(() => {
      this.filterValues.set(this.filters.getRawValue());
    });

    const c = this.filters.controls;
    c.q.valueChanges.subscribe(() => this.reloadSoon());
    c.tag.valueChanges.subscribe(() => this.reloadSoon());
    c.mealType.valueChanges.subscribe(() => this.reloadSoon());
    c.sort.valueChanges.subscribe(() => this.reloadSoon());
  }


  visible(): Recipe[] {
    const f = this.filterValues();
    const search = f.q.trim().toLowerCase();

    const mine = this.store.added().filter(r => !search || r.name.toLowerCase().includes(search));
    const fromApi = this.store.applyChanges(this.serverRecipes());

    return [...mine, ...fromApi].filter(r =>
      (!f.tag || r.tags?.includes(f.tag)) &&
      (!f.mealType || r.mealType?.includes(f.mealType)) &&
      (!f.cuisine || r.cuisine === f.cuisine) &&
      (!f.difficulty || r.difficulty === f.difficulty)
    );
  }

  hasMore() {
    return this.serverRecipes().length < this.total();
  }

  hasActiveFilters() {
    const f = this.filterValues();
    return !!(f.q.trim() || f.tag || f.mealType || f.cuisine || f.difficulty || f.sort);
  }

  clearFilters() {
    this.filters.reset();
  }

//talk with api 

  private reloadSoon() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.load(true), 400);
  }

  load(startOver: boolean) {
    const f = this.filters.getRawValue();
    const [sortBy, order] = f.sort.split(':') as [string, 'asc' | 'desc']; // 'name:asc' -> 'name', 'asc'
    const skip = startOver ? 0 : this.serverRecipes().length;

    if (startOver) {
      this.loading.set(true);
    } else {
      this.loadingMore.set(true);
    }
    this.error.set(false);

    this.api
      .list({
        q: f.q.trim() || undefined,
        tag: f.tag || undefined,
        mealType: f.mealType || undefined,
        sortBy,
        order,
        limit: this.pageSize,
        skip,
      })
      .subscribe({
        next: response => {
          if (startOver) {
            this.serverRecipes.set(response.recipes);
          } else {
            this.serverRecipes.update(old => [...old, ...response.recipes]);
          }
          this.total.set(response.total);
          this.loading.set(false);
          this.loadingMore.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.loadingMore.set(false);
          if (startOver) {
            this.serverRecipes.set([]);
            this.error.set(true);
          } else {
            this.snack.open('Could not load more recipes.', 'Dismiss', { duration: 4000 });
          }
        },
      });
  }
}