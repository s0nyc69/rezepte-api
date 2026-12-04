CREATE TABLE IF NOT EXISTS "recipes"(
    "id" SERIAL NOT NULL,
    "title" VARCHAR(255) NOT NULL UNIQUE,
    "minutes" INTEGER NOT NULL,
    "portions" INTEGER NOT NULL,
    "vegetarian" BOOLEAN NOT NULL,
    "created_at" TIMESTAMP(0) WITH
        TIME zone NOT NULL
);
ALTER TABLE
    "recipes" ADD PRIMARY KEY("id");
CREATE TABLE IF NOT EXISTS "ingredients"(
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL UNIQUE
);
ALTER TABLE
    "ingredients" ADD PRIMARY KEY("id");
CREATE TABLE IF NOT EXISTS "recipes_ingredients"(
    "recipe_id" INTEGER NOT NULL,
    "ingredient_id" BIGINT NOT NULL,
    "amount" VARCHAR(255) NOT NULL
);
CREATE INDEX "recipes_ingredients_recipe_id_ingredient_id_index" ON
    "recipes_ingredients"("recipe_id", "ingredient_id");
ALTER TABLE
    "recipes_ingredients" ADD CONSTRAINT "recipes_ingredients_recipe_id_foreign" FOREIGN KEY("recipe_id") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE
    "recipes_ingredients" ADD CONSTRAINT "recipes_ingredients_ingredient_id_foreign" FOREIGN KEY("ingredient_id") REFERENCES "ingredients"("id") ON DELETE CASCADE ON UPDATE CASCADE;


INSERT INTO "recipes"("title", "minutes", "portions", "vegetarian", "created_at") VALUES
    ('Spaghetti Bolognese', 45, 4, false, '2024-06-01 12:00:00'),
    ('Vegetarian Lasagna', 60, 6, true, '2024-06-02 14:30:00'),
    ('Chicken Curry', 50, 4, false, '2024-06-03 18:15:00');

INSERT INTO "ingredients"("name") VALUES
    ('Spaghetti'),
    ('Ground Beef'),
    ('Tomato Sauce'),
    ('Onion'),
    ('Garlic'),
    ('Lasagna Noodles'),
    ('Ricotta Cheese'),
    ('Spinach'),
    ('Chicken Breast'),
    ('Curry Powder');

INSERT INTO "recipes_ingredients"("recipe_id", "ingredient_id", "amount") VALUES
    (1, 1, '200g'),
    (1, 2, '300g'),
    (1, 3, '400ml'),
    (1, 4, '1 medium'),
    (1, 5, '2 cloves'),
    (2, 6, '12 sheets'),
    (2, 7, '250g'),
    (2, 8, '200g'),
    (3, 9, '500g'),
    (3, 10, '2 tbsp');