import RecipeNotFoundError, { InvalidRecipeError } from "../errors.ts";
import {
  getAllRecipesRepo,
  getRecipeByIdRepo,
  createRecipeRepo,
  deleteRecipeRepo,
} from "./repo";

export type Ingredient = { name: string; menge: string };
export type Rezept = {
  id: number;
  title: string;
  minutes: number;
  portions: number;
  ingredients?: Ingredient[];        // nur bei getRecipeById gefüllt (Detail-Ansicht)
};

type CreateRecipeInput = Omit<Rezept, "id" | "ingredients"> & {
  ingredients: Ingredient[];
};
const MAX_POSTGRES_INTEGER = 2_147_483_647;

function isIngredient(value: unknown): value is Ingredient {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const ingredient = value as Record<string, unknown>;
  return (
    typeof ingredient.name === "string" &&
    ingredient.name.trim() !== "" &&
    ingredient.name.length <= 255 &&
    typeof ingredient.menge === "string" &&
    ingredient.menge.trim() !== "" &&
    ingredient.menge.length <= 255
  );
}

function isCreateRecipeInput(
  value: Record<string, unknown>,
): value is Record<string, unknown> & CreateRecipeInput {
  return (
    typeof value.title === "string" &&
    value.title.trim() !== "" &&
    value.title.length <= 255 &&
    typeof value.minutes === "number" &&
    Number.isSafeInteger(value.minutes) &&
    value.minutes > 0 &&
    value.minutes <= MAX_POSTGRES_INTEGER &&
    typeof value.portions === "number" &&
    Number.isSafeInteger(value.portions) &&
    value.portions > 0 &&
    value.portions <= MAX_POSTGRES_INTEGER &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    value.ingredients.every(isIngredient)
  );
}

export async function getAllRecipes(): Promise<Rezept[]> {
  return getAllRecipesRepo();
}

export async function getRecipeById(id: number): Promise<Rezept> {
  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_POSTGRES_INTEGER) {
    throw new InvalidRecipeError(["id"]);
  }

  const recipe = await getRecipeByIdRepo(id);
  if (!recipe) {
    throw new RecipeNotFoundError(id);
  }
  return recipe;
}

export async function createRecipe(daten: unknown): Promise<Rezept> {
  if (typeof daten !== "object" || daten === null || Array.isArray(daten)) {
    throw new InvalidRecipeError(["title", "ingredients", "minutes", "portions"]);
  }

  const recipe = daten as Record<string, unknown>;
  const invalidFields = [
    typeof recipe.title !== "string" ||
    recipe.title.trim() === "" ||
    recipe.title.length > 255
      ? "title"
      : null,
    typeof recipe.minutes !== "number" ||
    !Number.isSafeInteger(recipe.minutes) ||
    recipe.minutes <= 0 ||
    recipe.minutes > MAX_POSTGRES_INTEGER
      ? "minutes"
      : null,
    typeof recipe.portions !== "number" ||
    !Number.isSafeInteger(recipe.portions) ||
    recipe.portions <= 0 ||
    recipe.portions > MAX_POSTGRES_INTEGER
      ? "portions"
      : null,
    !Array.isArray(recipe.ingredients) ||
    recipe.ingredients.length === 0 ||
    !recipe.ingredients.every(isIngredient)
      ? "ingredients"
      : null,
  ].filter((field): field is string => field !== null);

  if (!isCreateRecipeInput(recipe)) {
    throw new InvalidRecipeError(invalidFields);
  }

  return createRecipeRepo(
    recipe.title.trim(),
    recipe.minutes,
    recipe.portions,
    recipe.ingredients.map((ingredient) => ({
      name: ingredient.name.trim(),
      menge: ingredient.menge.trim(),
    })),
  );
}

export async function deleteRecipe(id: number): Promise<boolean> {
  if (!Number.isSafeInteger(id) || id < 1 || id > MAX_POSTGRES_INTEGER) {
    throw new InvalidRecipeError(["id"]);
  }

  const deleted = await deleteRecipeRepo(id);
  if (!deleted) {
    throw new RecipeNotFoundError(id);
  }
  return true;
}
