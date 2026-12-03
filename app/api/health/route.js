import { NextResponse, connection  } from "next/server";
import pool from "@/lib/db";

export async function GET() {
  await connection();
  try {
    const [rows] = await pool.query("SELECT COUNT(*) AS users FROM users");
    return NextResponse.json({ status: "ok", db: "connected", users: rows[0].users });
  } catch (err) {
    return NextResponse.json({ status: "error", message: err.message }, { status: 500 });
  }
}