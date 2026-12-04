import { getPostgresPool } from "../pool.postgres";
import type { Ingredient, Rezept } from "./service";

const pool = getPostgresPool();
type RecipeRow = Pick<Rezept, "id" | "title" | "minutes" | "portions">;

// Alle Rezepte lesen (flach, ohne Zutaten).
export async function getAllRecipesRepo(): Promise<Rezept[]> {
  const res = await pool.query<RecipeRow>(
    "SELECT id, title, minutes, portions FROM recipes ORDER BY id",
  );
  return res.rows;              // immer ein Array — auch bei einer Zeile
}

// Ein Rezept anlegen.
export async function createRecipeRepo(
  title: string,
  minutes: number,
  portions: number,
  ingredients: Ingredient[],
): Promise<Rezept> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const recipeRes = await client.query<RecipeRow>(
      `INSERT INTO recipes (title, minutes, portions, vegetarian, created_at)
       VALUES ($1, $2, $3, FALSE, CURRENT_TIMESTAMP)
       RETURNING id, title, minutes, portions`,
      [title, minutes, portions],
    );
    const recipe = recipeRes.rows[0];
    if (!recipe) {
      throw new Error("Recipe insert did not return a row");
    }

    for (const ingredient of ingredients) {
      const insertIngredientRes = await client.query<{ id: number }>(
        `INSERT INTO ingredients (name)
         VALUES ($1)
         ON CONFLICT (name) DO NOTHING
         RETURNING id`,
        [ingredient.name.trim()],
      );
      let ingredientId = insertIngredientRes.rows[0]?.id;
      if (ingredientId === undefined) {
        const existingIngredientRes = await client.query<{ id: number }>(
          "SELECT id FROM ingredients WHERE name = $1",
          [ingredient.name.trim()],
        );
        ingredientId = existingIngredientRes.rows[0]?.id;
      }
      if (ingredientId === undefined) {
        throw new Error(`Could not resolve ingredient "${ingredient.name}"`);
      }

      await client.query(
        `INSERT INTO recipes_ingredients (recipe_id, ingredient_id, amount)
         VALUES ($1, $2, $3)`,
        [recipe.id, ingredientId, ingredient.menge.trim()],
      );
    }

    await client.query("COMMIT");
    return {
      ...recipe,
      ingredients: ingredients.map(({ name, menge }) => ({
        name: name.trim(),
        menge: menge.trim(),
      })),
    };
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      throw new AggregateError(
        [error, rollbackError],
        "Recipe creation failed and the transaction could not be rolled back",
      );
    }
    throw error;
  } finally {
    client.release();
  }
}

// Ein Rezept mit seinen Zutaten lesen (zwei Queries, nicht ein JOIN).
export async function getRecipeByIdRepo(id: number): Promise<Rezept | null> {
  const recipeRes = await pool.query<RecipeRow>(
    "SELECT id, title, minutes, portions FROM recipes WHERE id = $1",
    [id],
  );
  const recipe = recipeRes.rows[0];
  if (!recipe) {
    return null;
  }

  const ingredientsRes = await pool.query<Ingredient>(
    `SELECT i.name, ri.amount AS menge
     FROM recipes_ingredients ri
     JOIN ingredients i ON i.id = ri.ingredient_id
     WHERE ri.recipe_id = $1`,
    [id],
  );
  return { ...recipe, ingredients: ingredientsRes.rows };
}

// Ein Rezept löschen.
export async function deleteRecipeRepo(id: number): Promise<boolean> {
  const res = await pool.query(
    "DELETE FROM recipes WHERE id = $1 RETURNING id",
    [id],
  );
  return (res.rowCount ?? 0) > 0;
}