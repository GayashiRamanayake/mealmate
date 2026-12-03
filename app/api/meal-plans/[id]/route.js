import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { isValidDate, MEAL_TYPES, parseId } from "@/lib/validate";

// PUT /api/meal-plans/:id  { plan_date, meal_type, recipe_id }
export async function PUT(request, { params }) {
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: "Invalid meal plan id" }, { status: 400 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { plan_date, meal_type } = body;
  const recipe_id = parseId(body.recipe_id);

  if (!isValidDate(plan_date) || !MEAL_TYPES.includes(meal_type) || !recipe_id) {
    return NextResponse.json(
      { error: "plan_date (YYYY-MM-DD), meal_type and recipe_id are required" },
      { status: 400 }
    );
  }

  try {
    const [result] = await pool.query(
      "UPDATE meal_plans SET plan_date = ?, meal_type = ?, recipe_id = ? WHERE id = ?",
      [plan_date, meal_type, recipe_id, id]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Meal plan not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Meal plan updated" }, { status: 200 });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return NextResponse.json({ error: "That slot is already taken" }, { status: 409 });
    }
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return NextResponse.json({ error: "Recipe not found" }, { status: 404 });
    }
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE /api/meal-plans/:id
export async function DELETE(request, { params }) {
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: "Invalid meal plan id" }, { status: 400 });

  try {
    const [result] = await pool.query("DELETE FROM meal_plans WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Meal plan not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Meal plan deleted" }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}