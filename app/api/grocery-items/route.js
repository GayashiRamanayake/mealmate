import { NextResponse, connection } from "next/server";
import pool from "@/lib/db";

const USER_ID = 1;

// GET /api/grocery-items
export async function GET() {
  await connection();
  try {
    const [rows] = await pool.query(
      "SELECT * FROM grocery_items WHERE user_id = ? ORDER BY is_bought, name",
      [USER_ID]
    );
    return NextResponse.json(rows, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch grocery items" }, { status: 500 });
  }
}

// POST /api/grocery-items  { name, quantity, unit }
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { name, quantity, unit } = body;
  if (!name || name.trim() === "") {
    return NextResponse.json({ error: "Item name is required" }, { status: 400 });
  }
  if (quantity !== undefined && quantity !== null && (isNaN(quantity) || quantity < 0)) {
    return NextResponse.json({ error: "quantity must be 0 or more" }, { status: 400 });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO grocery_items (user_id, name, quantity, unit) VALUES (?, ?, ?, ?)",
      [USER_ID, name.trim(), quantity ?? null, unit || null]
    );
    return NextResponse.json({ id: result.insertId, message: "Item added" }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to add item" }, { status: 500 });
  }
}