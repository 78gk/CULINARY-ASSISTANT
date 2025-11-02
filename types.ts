export enum ViewState {
  INPUT = 'INPUT',
  SUGGESTIONS = 'SUGGESTIONS',
  ASSISTANT = 'ASSISTANT',
  KITCHEN_JOURNAL = 'KITCHEN_JOURNAL',
}

export interface RecipeSuggestion {
  name: string;
  description: string;
  totalTime: string;
}

export interface Ingredient {
  name: string;
  quantity: string;
  unit: string;
}

export interface FullRecipe {
  name: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  ingredients: Ingredient[];
  instructions: string[];
  substitutions: string[];
}

export interface HistoryEntry {
  id: string;
  recipeName: string;
  dateCooked: string;
  rating: number; // 0-5
  notes: string;
  originalIngredients: string;
}