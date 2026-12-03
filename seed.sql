-- MealMate sample recipes (for the demo user, id = 1)
-- Run AFTER schema.sql. Ingredient names and units are kept consistent
-- (e.g. "Onion" in pcs) so the grocery list can add them up correctly.

USE mealmate;

-- 1
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Parippu (Sri Lankan Dhal Curry)', 'Creamy red lentil curry cooked in coconut milk.',
'1. Wash the lentils and boil with turmeric and water until soft.\n2. Add coconut milk, chilli and salt and simmer for 5 minutes.\n3. Fry onion, garlic, mustard seeds and curry leaves in oil.\n4. Pour the tempering into the dhal and serve with rice.', 30, 4);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Red lentils', 250, 'g'), (@r, 'Coconut milk', 200, 'ml'), (@r, 'Onion', 1, 'pcs'),
(@r, 'Garlic', 3, 'cloves'), (@r, 'Green chilli', 2, 'pcs'), (@r, 'Curry leaves', 1, 'sprig'),
(@r, 'Turmeric powder', 0.5, 'tsp'), (@r, 'Mustard seeds', 1, 'tsp');

-- 2
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Chicken Curry', 'Spicy Sri Lankan chicken curry with roasted curry powder.',
'1. Marinate the chicken with curry powder, chilli powder and salt.\n2. Fry onion, garlic, ginger and curry leaves.\n3. Add the chicken and cook for 10 minutes.\n4. Add coconut milk and simmer for 25 minutes until tender.', 50, 4);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Chicken', 500, 'g'), (@r, 'Onion', 2, 'pcs'), (@r, 'Garlic', 4, 'cloves'),
(@r, 'Ginger', 1, 'piece'), (@r, 'Curry powder', 2, 'tbsp'), (@r, 'Chilli powder', 1, 'tsp'),
(@r, 'Coconut milk', 250, 'ml'), (@r, 'Curry leaves', 1, 'sprig');

-- 3
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Pol Sambol', 'Fresh coconut relish with chilli, onion and lime.',
'1. Grate the coconut.\n2. Mix with chilli flakes, finely chopped onion and salt.\n3. Squeeze in lime juice and mix well by hand.', 10, 4);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Coconut (grated)', 1, 'pcs'), (@r, 'Onion', 1, 'pcs'), (@r, 'Chilli flakes', 1, 'tbsp'),
(@r, 'Lime', 1, 'pcs');

-- 4
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Kiribath (Milk Rice)', 'Traditional Sri Lankan coconut milk rice, great for breakfast.',
'1. Boil the rice in water until fully cooked.\n2. Add coconut milk and salt and stir on low heat until thick.\n3. Spread on a plate, flatten and cut into diamond shapes.', 35, 4);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Rice', 400, 'g'), (@r, 'Coconut milk', 400, 'ml'), (@r, 'Salt', 1, 'tsp');

-- 5
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Pol Roti', 'Coconut flatbread, best with sambol or curry.',
'1. Mix flour, grated coconut, chopped onion, green chilli and salt.\n2. Add water little by little to make a soft dough.\n3. Flatten into rounds and cook on a hot pan for 3 minutes each side.', 25, 4);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Wheat flour', 300, 'g'), (@r, 'Coconut (grated)', 1, 'pcs'), (@r, 'Onion', 1, 'pcs'),
(@r, 'Green chilli', 2, 'pcs'), (@r, 'Salt', 1, 'tsp');

-- 6
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Fish Ambul Thiyal', 'Sour and peppery dry fish curry from southern Sri Lanka.',
'1. Cut tuna into cubes.\n2. Grind goraka, pepper, garlic and ginger into a paste.\n3. Coat the fish, add curry leaves and a little water.\n4. Cook on low heat until the liquid has dried up.', 45, 4);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Tuna', 500, 'g'), (@r, 'Goraka', 4, 'pieces'), (@r, 'Black pepper', 1, 'tbsp'),
(@r, 'Garlic', 4, 'cloves'), (@r, 'Ginger', 1, 'piece'), (@r, 'Curry leaves', 1, 'sprig');

-- 7
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Vegetable Fried Rice', 'Quick fried rice with mixed vegetables and egg.',
'1. Cook the rice and let it cool.\n2. Stir-fry garlic, carrot, leeks and beans.\n3. Push aside, scramble the eggs, then mix everything with the rice.\n4. Season with soy sauce and pepper.', 30, 4);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Rice', 400, 'g'), (@r, 'Egg', 2, 'pcs'), (@r, 'Carrot', 2, 'pcs'), (@r, 'Leeks', 1, 'pcs'),
(@r, 'Beans', 100, 'g'), (@r, 'Garlic', 3, 'cloves'), (@r, 'Soy sauce', 2, 'tbsp');

-- 8
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Masala Omelette', 'Fluffy omelette with onion, tomato and chilli.',
'1. Beat the eggs with salt and pepper.\n2. Stir in chopped onion, tomato and green chilli.\n3. Cook in a hot oiled pan, fold and serve.', 10, 2);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Egg', 4, 'pcs'), (@r, 'Onion', 1, 'pcs'), (@r, 'Tomato', 1, 'pcs'), (@r, 'Green chilli', 1, 'pcs');

-- 9
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Banana Pancakes', 'Soft pancakes sweetened with ripe banana.',
'1. Mash the bananas.\n2. Whisk in eggs, milk and flour to make a batter.\n3. Cook small rounds on a buttered pan for 2 minutes each side.\n4. Serve with honey.', 20, 2);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Banana', 2, 'pcs'), (@r, 'Egg', 2, 'pcs'), (@r, 'Milk', 150, 'ml'),
(@r, 'Wheat flour', 120, 'g'), (@r, 'Honey', 2, 'tbsp');

-- 10
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Spaghetti Bolognese', 'Classic pasta with a rich tomato and beef sauce.',
'1. Boil the spaghetti until al dente.\n2. Fry onion and garlic, add minced beef and brown it.\n3. Add tomatoes and simmer for 20 minutes.\n4. Serve the sauce over the spaghetti with cheese.', 40, 4);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Spaghetti', 400, 'g'), (@r, 'Minced beef', 400, 'g'), (@r, 'Tomato', 4, 'pcs'),
(@r, 'Onion', 1, 'pcs'), (@r, 'Garlic', 3, 'cloves'), (@r, 'Cheese', 50, 'g');

-- 11
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Chickpea Salad', 'Light, protein-rich salad with lime dressing.',
'1. Boil the chickpeas until soft, or use canned ones.\n2. Chop tomato, cucumber and onion.\n3. Mix everything with lime juice, salt and pepper.', 15, 2);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Chickpeas', 250, 'g'), (@r, 'Tomato', 2, 'pcs'), (@r, 'Cucumber', 1, 'pcs'),
(@r, 'Onion', 1, 'pcs'), (@r, 'Lime', 1, 'pcs');

-- 12
INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings) VALUES
(1, 'Vegetable Soup', 'Warm and filling soup with mixed vegetables.',
'1. Chop the carrot, potato, leeks and pumpkin.\n2. Fry garlic and onion in a pot.\n3. Add the vegetables and water and boil for 20 minutes.\n4. Season with salt and pepper.', 35, 4);
SET @r = LAST_INSERT_ID();
INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES
(@r, 'Carrot', 2, 'pcs'), (@r, 'Potato', 2, 'pcs'), (@r, 'Leeks', 1, 'pcs'),
(@r, 'Pumpkin', 200, 'g'), (@r, 'Onion', 1, 'pcs'), (@r, 'Garlic', 2, 'cloves');
