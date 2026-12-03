import { NextResponse, connection } from "next/server";
import pool from "@/lib/db";

const USER_ID = 1; // demo user

// GET /api/recipes  → list all recipes
export async function GET() {
  await connection();
  try {
    const [rows] = await pool.query(
      "SELECT * FROM recipes WHERE user_id = ? ORDER BY created_at DESC",
      [USER_ID]
    );
    return NextResponse.json(rows, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch recipes" }, { status: 500 });
  }
}

// POST /api/recipes  → create a recipe (with optional ingredients)
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { title, description, instructions, prep_time, servings, ingredients = [] } = body;

  if (!title || title.trim() === "") {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (prep_time !== undefined && (isNaN(prep_time) || prep_time < 0)) {
    return NextResponse.json({ error: "prep_time must be 0 or more" }, { status: 400 });
  }
  if (servings !== undefined && (isNaN(servings) || servings < 1)) {
    return NextResponse.json({ error: "servings must be at least 1" }, { status: 400 });
  }
  if (!Array.isArray(ingredients)) {
    return NextResponse.json({ error: "ingredients must be an array" }, { status: 400 });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [USER_ID, title.trim(), description || null, instructions || null, prep_time || 0, servings || 1]
    );
    const recipeId = result.insertId;

    for (const ing of ingredients) {
      if (!ing.name) continue;
      await conn.query(
        "INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES (?, ?, ?, ?)",
        [recipeId, ing.name, ing.quantity || null, ing.unit || null]
      );
    }

    await conn.commit();
    return NextResponse.json({ id: recipeId, message: "Recipe created" }, { status: 201 });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return NextResponse.json({ error: "Failed to create recipe" }, { status: 500 });
  } finally {
    conn.release();
  }
}