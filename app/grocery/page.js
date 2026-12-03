"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Alert from "@/components/Alert";
import { apiRequest } from "@/lib/api";
import { formatQty, getMonday, toYMD } from "@/lib/dates";

const emptyItem = { name: "", quantity: "", unit: "" };
const inputClass =
  "rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200";

export default function GroceryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyItem);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState(null);

  async function loadItems() {
    try {
      setItems(await apiRequest("/api/grocery-items"));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    if (!form.name.trim()) {
      setMessage({ type: "error", text: "Please enter an item name." });
      return;
    }
    setAdding(true);
    try {
      await apiRequest("/api/grocery-items", {
        method: "POST",
        body: {
          name: form.name.trim(),
          quantity: form.quantity === "" ? null : Number(form.quantity),
          unit: form.unit.trim(),
        },
      });
      setForm(emptyItem);
      setMessage(null);
      loadItems();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setAdding(false);
    }
  }

  async function toggleBought(item) {
    const newValue = !item.is_bought;
    // update the screen straight away, then save
    setItems(items.map((i) => (i.id === item.id ? { ...i, is_bought: newValue } : i)));
    try {
      await apiRequest(`/api/grocery-items/${item.id}`, {
        method: "PATCH",
        body: { is_bought: newValue },
      });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
      loadItems();
    }
  }

  async function handleDelete(item) {
    try {
      await apiRequest(`/api/grocery-items/${item.id}`, { method: "DELETE" });
      setItems(items.filter((i) => i.id !== item.id));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  async function clearBought() {
    const bought = items.filter((i) => i.is_bought);
    if (bought.length === 0) return;
    if (!window.confirm(`Remove ${bought.length} bought item(s) from the list?`)) return;
    try {
      await Promise.all(
        bought.map((i) => apiRequest(`/api/grocery-items/${i.id}`, { method: "DELETE" }))
      );
      setMessage({ type: "success", text: "Bought items cleared." });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
    loadItems();
  }

  async function generateFromThisWeek() {
    try {
      const data = await apiRequest("/api/grocery-items/generate", {
        method: "POST",
        body: { start: toYMD(getMonday()) },
      });
      if (data.total === 0) {
        setMessage({
          type: "info",
          text: "No planned meals with ingredients this week.",
          link: { href: "/planner", label: "Plan meals →" },
        });
      } else if (data.added + data.updated === 0) {
        setMessage({ type: "info", text: "Your list already covers this week's meal plan." });
      } else {
        setMessage({
          type: "success",
          text: `List updated from this week's plan: ${data.added} new, ${data.updated} updated.`,
        });
      }
      loadItems();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  const toBuy = items.filter((i) => !i.is_bought);
  const bought = items.filter((i) => i.is_bought);
  const progress = items.length ? Math.round((bought.length / items.length) * 100) : 0;

  function renderItem(item) {
    const done = Boolean(item.is_bought);
    return (
      <li
        key={item.id}
        className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3"
      >
        <input
          type="checkbox"
          checked={done}
          onChange={() => toggleBought(item)}
          aria-label={`Mark ${item.name} as ${done ? "not bought" : "bought"}`}
          className="h-5 w-5 accent-orange-600"
        />
        <span className={`flex-1 text-sm ${done ? "text-gray-400 line-through" : ""}`}>
          <span className="font-medium">{item.name}</span>
          {item.quantity !== null && (
            <span className="ml-2 text-gray-500">
              {formatQty(item.quantity)} {item.unit}
            </span>
          )}
        </span>
        <button
          type="button"
          onClick={() => handleDelete(item)}
          aria-label={`Delete ${item.name}`}
          className="rounded px-2 py-1 text-sm text-gray-400 hover:bg-red-50 hover:text-red-600"
        >
          ✕
        </button>
      </li>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Grocery List</h1>
          <p className="text-sm text-gray-500">
            {items.length === 0
              ? "Your list is empty."
              : `${bought.length} of ${items.length} items bought`}
          </p>
        </div>
        <button
          type="button"
          onClick={generateFromThisWeek}
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
        >
          🛒 Sync with this week&apos;s plan
        </button>
      </div>

      {items.length > 0 && (
        <div className="mb-6 h-2 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
          <div className="h-full bg-orange-500 transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}

      <Alert message={message} onClose={() => setMessage(null)} />

      <form onSubmit={handleAdd} className="mb-6 flex flex-wrap gap-2">
        <input
          aria-label="Item name"
          placeholder="Add an item (e.g. Rice)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={`${inputClass} min-w-0 flex-1 basis-48`}
        />
        <input
          aria-label="Quantity"
          type="number"
          min="0"
          step="any"
          placeholder="Qty"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          className={`${inputClass} w-20`}
        />
        <input
          aria-label="Unit"
          placeholder="Unit"
          value={form.unit}
          onChange={(e) => setForm({ ...form, unit: e.target.value })}
          className={`${inputClass} w-24`}
        />
        <button
          type="submit"
          disabled={adding}
          className="rounded-lg border border-orange-600 px-4 py-2 text-sm font-semibold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
        >
          {adding ? "Adding..." : "Add"}
        </button>
      </form>

      {loading ? (
        <p className="text-gray-500">Loading list...</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-300 p-10 text-center">
          <p className="text-4xl">🛒</p>
          <p className="mt-2 font-medium">Nothing on your list</p>
          <p className="text-sm text-gray-500">
            Add items above, or generate them from your{" "}
            <Link href="/planner" className="font-medium text-orange-700 underline">
              meal plan
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {toBuy.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">
                To buy ({toBuy.length})
              </h2>
              <ul className="space-y-2">{toBuy.map(renderItem)}</ul>
            </section>
          )}
          {bought.length > 0 && (
            <section>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                  Bought ({bought.length})
                </h2>
                <button
                  type="button"
                  onClick={clearBought}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  Clear bought items
                </button>
              </div>
              <ul className="space-y-2">{bought.map(renderItem)}</ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
