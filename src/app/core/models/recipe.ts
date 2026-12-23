export interface Recipe {
  id: number;
  name: string;
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes?: number;
  cookTimeMinutes?: number;
  servings?: number;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  cuisine?: string;
  caloriesPerServing?: number;
  tags?: string[];
  userId?: number;
  image?: string;
  rating?: number;
  reviewCount?: number;
  mealType?: string[];
}

export interface RecipesResponse {
  recipes: Recipe[];
  total: number;
  skip: number;
  limit: number;
}

export type RecipeInput = Omit<Recipe, 'id' | 'rating' | 'reviewCount' | 'userId'>;
// hya hya zay el interface Recipe bas omit el fields el mawgoda fel backend w el userId w rating w reviewCount 3shan el backend hy3mlhom automatically