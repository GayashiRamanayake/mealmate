import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { parseId } from "@/lib/validate";

// PATCH /api/grocery-items/:id  { is_bought?, name?, quantity?, unit? }
export async function PATCH(request, { params }) {
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: "Invalid item id" }, { status: 400 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const allowed = ["name", "quantity", "unit", "is_bought"];
  const fields = Object.keys(body).filter((k) => allowed.includes(k));
  if (fields.length === 0) {
    return NextResponse.json(
      { error: "Send at least one of: name, quantity, unit, is_bought" },
      { status: 400 }
    );
  }
  if ("is_bought" in body && typeof body.is_bought !== "boolean") {
    return NextResponse.json({ error: "is_bought must be true or false" }, { status: 400 });
  }

  const setClause = fields.map((f) => `${f} = ?`).join(", ");
  const values = fields.map((f) => body[f]);

  try {
    const [result] = await pool.query(
      `UPDATE grocery_items SET ${setClause} WHERE id = ?`,
      [...values, id]
    );
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Item updated" }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// DELETE /api/grocery-items/:id
export async function DELETE(request, { params }) {
  const id = parseId((await params).id);
  if (!id) return NextResponse.json({ error: "Invalid item id" }, { status: 400 });

  try {
    const [result] = await pool.query("DELETE FROM grocery_items WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Item deleted" }, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}