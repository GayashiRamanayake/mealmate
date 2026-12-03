import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { isValidDate } from "@/lib/validate";

const USER_ID = 1;

// POST /api/grocery-items/generate  { start: "2026-12-01" }
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { start } = body;
  if (!isValidDate(start)) {
    return NextResponse.json({ error: "start must be YYYY-MM-DD" }, { status: 400 });
  }

  try {
    // Add up the same ingredient across all planned meals that week
    const [ingredients] = await pool.query(
      `SELECT MIN(ri.name) AS name, ri.unit, SUM(ri.quantity) AS quantity
       FROM meal_plans mp
       JOIN recipe_ingredients ri ON ri.recipe_id = mp.recipe_id
       WHERE mp.user_id = ? AND mp.plan_date BETWEEN ? AND DATE_ADD(?, INTERVAL 6 DAY)
       GROUP BY LOWER(ri.name), ri.unit`,
      [USER_ID, start, start]
    );

    if (ingredients.length === 0) {
      return NextResponse.json(
        { message: "No planned meals with ingredients for that week", created: 0 },
        { status: 200 }
      );
    }

    const rows = ingredients.map((i) => [USER_ID, i.name, i.quantity, i.unit]);
    await pool.query(
      "INSERT INTO grocery_items (user_id, name, quantity, unit) VALUES ?",
      [rows]
    );

    return NextResponse.json(
      { message: "Grocery list generated", created: rows.length },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to generate grocery list" }, { status: 500 });
  }
}