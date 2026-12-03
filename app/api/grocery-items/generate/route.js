import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { isValidDate } from "@/lib/validate";

const USER_ID = 1;

// Items match when they have the same name (ignoring case/spaces) and the same unit
const keyOf = (name, unit) => `${String(name).trim().toLowerCase()}|${unit ?? ""}`;
const round2 = (n) => Math.round(n * 100) / 100;

// POST /api/grocery-items/generate  { start: "2026-11-30" }
// Syncs the grocery list with the meal plan for the 7 days from `start`:
//  - the same ingredient across all planned meals is added up (2 × 500 g chicken = 1000 g)
//  - an existing (not bought) item is UPDATED instead of duplicated
//  - quantities already ticked as bought are subtracted
// Running it twice gives the same list, so it never creates duplicates.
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

  let conn;
  try {
    conn = await pool.getConnection();
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }

  try {
    // 1. Total of each ingredient needed for the week
    const [ingredients] = await conn.query(
      `SELECT MIN(ri.name) AS name, ri.unit, SUM(ri.quantity) AS quantity
       FROM meal_plans mp
       JOIN recipe_ingredients ri ON ri.recipe_id = mp.recipe_id
       WHERE mp.user_id = ? AND mp.plan_date BETWEEN ? AND DATE_ADD(?, INTERVAL 6 DAY)
       GROUP BY LOWER(TRIM(ri.name)), ri.unit`,
      [USER_ID, start, start]
    );

    if (ingredients.length === 0) {
      return NextResponse.json(
        { message: "No planned meals with ingredients for that week", added: 0, updated: 0, total: 0 },
        { status: 200 }
      );
    }

    // 2. What is already on the list, grouped by name + unit
    const [existing] = await conn.query(
      "SELECT id, name, unit, quantity, is_bought FROM grocery_items WHERE user_id = ?",
      [USER_ID]
    );
    const groups = new Map();
    for (const item of existing) {
      const key = keyOf(item.name, item.unit);
      if (!groups.has(key)) groups.set(key, { boughtQty: 0, hasBought: false, open: [] });
      const group = groups.get(key);
      if (item.is_bought) {
        group.hasBought = true;
        group.boughtQty += Number(item.quantity) || 0;
      } else {
        group.open.push(item);
      }
    }

    // 3. Add, update or tidy up each ingredient
    let added = 0;
    let updated = 0;
    await conn.beginTransaction();

    for (const ing of ingredients) {
      const group = groups.get(keyOf(ing.name, ing.unit)) || { boughtQty: 0, hasBought: false, open: [] };
      const [current, ...duplicates] = group.open;

      // remove any duplicates left over from earlier versions
      if (duplicates.length > 0) {
        await conn.query("DELETE FROM grocery_items WHERE id IN (?)", [duplicates.map((d) => d.id)]);
      }

      let needed;
      if (ing.quantity === null) {
        needed = group.hasBought ? 0 : null; // no quantity: just make sure it is listed once
      } else {
        needed = round2(Math.max(Number(ing.quantity) - group.boughtQty, 0));
      }

      if (needed === 0) {
        // already bought enough
        if (current) await conn.query("DELETE FROM grocery_items WHERE id = ?", [current.id]);
        continue;
      }

      if (current) {
        await conn.query("UPDATE grocery_items SET quantity = ? WHERE id = ?", [needed, current.id]);
        updated++;
      } else {
        await conn.query(
          "INSERT INTO grocery_items (user_id, name, quantity, unit) VALUES (?, ?, ?, ?)",
          [USER_ID, ing.name, needed, ing.unit]
        );
        added++;
      }
    }

    await conn.commit();
    return NextResponse.json(
      { message: "Grocery list synced with meal plan", added, updated, total: ingredients.length },
      { status: 200 }
    );
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return NextResponse.json({ error: "Failed to generate grocery list" }, { status: 500 });
  } finally {
    conn.release();
  }
}
