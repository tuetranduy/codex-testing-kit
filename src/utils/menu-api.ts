import type { APIRequestContext } from '@playwright/test';

export type MenuMealInput = {
  name: string;
  description?: string;
  category?: string;
  secondaryCategories?: string[];
  cookTime?: number;
  prepTime?: number;
  servings?: number;
  visibility?: 'public' | 'private' | 'nutritionists_only' | string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  imageUrl?: string | null;
  isKeto?: boolean;
  isVegetarian?: boolean;
  isVegan?: boolean;
  isGlutenFree?: boolean;
  isDairyFree?: boolean;
  ingredients?: Array<{ name: string; quantity: number; unit: string }>;
  recipeSteps?: string[];
} & Record<string, unknown>;

type MealCreateResponse = {
  success?: boolean;
  message?: string;
  data?: { id?: string };
};

export class MenuApi {
  private readonly createdIds = new Set<string>();

  constructor(private readonly request: APIRequestContext) {}

  track(id: string): void {
    if (id) this.createdIds.add(id);
  }

  async create(meal: MenuMealInput): Promise<{ id: string }> {
    const response = await this.request.post('/api/v1/nutritionist/meals', {
      data: {
        description: '',
        category: 'BREAKFAST',
        secondaryCategories: [],
        cookTime: 0,
        prepTime: 0,
        servings: 1,
        visibility: 'public',
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        imageUrl: null,
        isKeto: false,
        isVegetarian: false,
        isVegan: false,
        isGlutenFree: false,
        isDairyFree: false,
        ingredients: [],
        recipeSteps: [],
        ...meal,
        name: meal.name,
      },
    });

    const body = await response.json().catch(() => ({})) as MealCreateResponse;
    if (!response.ok() || !body.data?.id) {
      const message = typeof body.message === 'string' ? ` (${body.message})` : '';
      throw new Error(`Create meal failed: HTTP ${response.status()}${message}`);
    }
    this.track(body.data.id);
    return { id: body.data.id };
  }

  async remove(id: string): Promise<void> {
    const response = await this.request.delete(`/api/v1/nutritionist/meals/${encodeURIComponent(id)}`);
    if (!response.ok() && response.status() !== 404) {
      throw new Error(`Remove meal ${id} failed: HTTP ${response.status()}`);
    }
    this.createdIds.delete(id);
  }

  async cleanup(): Promise<void> {
    const ids = [...this.createdIds];
    for (const id of ids) await this.remove(id);
  }
}
