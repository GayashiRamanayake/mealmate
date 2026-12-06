# MealMate – Personal Meal Planning Application

A full-stack web app to manage recipes, plan meals for the week and build a shopping list from that plan.

**Live app:** [https://YOUR-APP.vercel.app](https://mealmate-nu-ruddy.vercel.app/)

## Features
- **Recipes:** add, view, search, edit and delete recipes with ingredients
- **Week plan:** choose a recipe for breakfast, lunch and dinner on each day
- **Shopping list:** built from the week's plan with ingredients added up; tick items off as you buy them

## Tech stack
Next.js 16 · Tailwind CSS · MySQL (mysql2) · Vercel

## Run locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. In MySQL Workbench, run `schema.sql` and then `seed.sql`.
3. Create `.env.local` in the project root:
   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=mealmate
   ```
4. Start the app and open http://localhost:3000:
   ```bash
   npm run dev
   ```

## API
Endpoints for `/api/recipes`, `/api/meal-plans` and `/api/grocery-items`. Import `MealMate.postman_collection.json` into Postman to try them all.

## Author
Gayashi Ramanayake - AF/22/0397
