import { NextResponse, connection } from "next/server";
import pool from "@/lib/db";
import { isValidDate, MEAL_TYPES, parseId } from "@/lib/validate";

const USER_ID = 1;

// GET /api/meal-plans?start=2026-12-01  → 7 days from start
export async function GET(request) {
  await connection();
  const start = request.nextUrl.searchParams.get("start");

  if (!isValidDate(start)) {
    return NextResponse.json(
      { error: "Query parameter 'start' is required (YYYY-MM-DD)" },
      { status: 400 }
    );
  }

  try {
    const [rows] = await pool.query(
      `SELECT mp.id, mp.plan_date, mp.meal_type, mp.recipe_id, r.title AS recipe_title
       FROM meal_plans mp
       JOIN recipes r ON r.id = mp.recipe_id
       WHERE mp.user_id = ? AND mp.plan_date BETWEEN ? AND DATE_ADD(?, INTERVAL 6 DAY)
       ORDER BY mp.plan_date, FIELD(mp.meal_type, 'breakfast', 'lunch', 'dinner')`,
      [USER_ID, start, start]
    );
    return NextResponse.json(rows, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch meal plans" }, { status: 500 });
  }
}

// POST /api/meal-plans  { plan_date, meal_type, recipe_id }
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { plan_date, meal_type } = body;
  const recipe_id = parseId(body.recipe_id);

  if (!isValidDate(plan_date)) {
    return NextResponse.json({ error: "plan_date must be YYYY-MM-DD" }, { status: 400 });
  }
  if (!MEAL_TYPES.includes(meal_type)) {
    return NextResponse.json(
      { error: "meal_type must be breakfast, lunch or dinner" },
      { status: 400 }
    );
  }
  if (!recipe_id) {
    return NextResponse.json({ error: "Valid recipe_id is required" }, { status: 400 });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO meal_plans (user_id, plan_date, meal_type, recipe_id) VALUES (?, ?, ?, ?)",
      [USER_ID, plan_date, meal_type, recipe_id]
    );
    return NextResponse.json({ id: result.insertId, message: "Meal planned" }, { status: 201 });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return NextResponse.json(
        { error: `A ${meal_type} is already planned for ${plan_date}` },
        { status: 409 }
      );
    }
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
    }
    console.error(err);
    return NextResponse.json({ error: "Failed to create meal plan" }, { status: 500 });
  }
}