import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Recipe, RecipeInput, RecipesResponse } from '../models/recipe';

export interface ListQuery {
  q?: string;
  tag?: string;
  mealType?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
  limit: number;
  skip: number;
}

@Injectable({ providedIn: 'root' }) // create onlu one instance of this service ll app kolo
export class RecipeApi {
  private http = inject(HttpClient);
  private base = `${environment.apiBaseUrl}/recipes`;


  //filtering ,search , pagination , sorting

  list(query: ListQuery): Observable<RecipesResponse> {
    let url = this.base;
    let params = new HttpParams()
      .set('limit', query.limit)
      .set('skip', query.skip);

    if (query.q) {
      url = `${this.base}/search`;   //GET /recipes/search?q=pizza
      params = params.set('q', query.q);
    } 
    
    else if (query.tag) {
      url = `${this.base}/tag/${encodeURIComponent(query.tag)}`;
    } 
    
    else if (query.mealType) {
      url = `${this.base}/meal-type/${encodeURIComponent(query.mealType)}`;
    }

    if (query.sortBy) {
      params = params.set('sortBy', query.sortBy).set('order', query.order ?? 'asc');
    }

    return this.http.get<RecipesResponse>(url, { params });
  }




  getTags(): Observable<string[]> {
  return this.http.get<string[]>(`${this.base}/tags`);
}

  getRecipe(id: number): Observable<Recipe> {
    return this.http.get<Recipe>(`${this.base}/${id}`);
  }

  addRecipe(payload: RecipeInput): Observable<Recipe> { // payload: el data el hnb3tha ll backend 3shan y3ml create ll recipe
    return this.http.post<Recipe>(`${this.base}/add`, payload);
  }

  updateRecipe(id: number, changes: Partial<RecipeInput>): Observable<Recipe> {
  return this.http.patch<Recipe>(`${this.base}/${id}`, changes);
  }
//Partial<RecipeInput> --- > كل properties optional


deleteRecipe(id: number): Observable<Recipe & { isDeleted: boolean; deletedOn: string }> // el backend hyrg3 el deleted recipe w kaman isDeleted: true w deletedOn: date
{
  return this.http.delete<Recipe & { isDeleted: boolean; deletedOn: string }>(`${this.base}/${id}`);
} 
}