import { NextResponse, connection } from "next/server";
import pool from "@/lib/db";

function parseId(id) {
  const num = Number(id);
  return Number.isInteger(num) && num > 0 ? num : null;
}

// GET /api/recipes/:id  → one recipe with its ingredients
export async function GET(request, { params }) {
  await connection();
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: "Invalid recipe id" }, { status: 400 });

  try {
    const [rows] = await pool.query("SELECT * FROM recipes WHERE id = ?", [id]);
    if (rows.length === 0) {
      return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
    }
    const [ingredients] = await pool.query(
      "SELECT id, name, quantity, unit FROM recipe_ingredients WHERE recipe_id = ?",
      [id]
    );
    return NextResponse.json({ ...rows[0], ingredients }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// PUT /api/recipes/:id  → update a recipe (replaces ingredients if sent)
export async function PUT(request, { params }) {
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: "Invalid recipe id" }, { status: 400 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { title, description, instructions, prep_time, servings, ingredients } = body;
  if (!title || title.trim() === "") {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

    let conn;
  try {
    conn = await pool.getConnection();
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `UPDATE recipes SET title = ?, description = ?, instructions = ?, prep_time = ?, servings = ?
       WHERE id = ?`,
      [title.trim(), description || null, instructions || null, prep_time || 0, servings || 1, id]
    );
    if (result.affectedRows === 0) {
      await conn.rollback();
      return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
    }

    if (Array.isArray(ingredients)) {
      await conn.query("DELETE FROM recipe_ingredients WHERE recipe_id = ?", [id]);
      for (const ing of ingredients) {
        if (!ing.name) continue;
        await conn.query(
          "INSERT INTO recipe_ingredients (recipe_id, name, quantity, unit) VALUES (?, ?, ?, ?)",
          [id, ing.name, ing.quantity || null, ing.unit || null]
        );
      }
    }

    await conn.commit();
    return NextResponse.json({ message: "Recipe updated" }, { status: 200 });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  } finally {
    conn.release();
  }
}

// DELETE /api/recipes/:id
export async function DELETE(request, { params }) {
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: "Invalid recipe id" }, { status: 400 });

  try {
    const [result] = await pool.query("DELETE FROM recipes WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Recipe deleted" }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}