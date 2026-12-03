"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Alert from "@/components/Alert";
import { apiRequest } from "@/lib/api";
import { formatQty, getMonday, toYMD } from "@/lib/dates";

const emptyItem = { name: "", quantity: "", unit: "" };
const inputClass =
  "rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-[15px] placeholder:text-ink/40 focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20";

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
    if (!window.confirm(`Remove ${bought.length} item(s) in the basket from your list?`)) return;
    try {
      await Promise.all(
        bought.map((i) => apiRequest(`/api/grocery-items/${i.id}`, { method: "DELETE" }))
      );
      setMessage({ type: "success", text: "Cleared the basket." });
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
          link: { href: "/planner", label: "Plan your week" },
        });
      } else if (data.added + data.updated === 0) {
        setMessage({ type: "info", text: "Your list already covers this week's meals." });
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
      <li key={item.id} className="group flex items-center gap-4 py-3">
        <input
          id={`item-${item.id}`}
          type="checkbox"
          checked={done}
          onChange={() => toggleBought(item)}
          className="h-6 w-6 shrink-0 cursor-pointer rounded-md accent-leaf"
        />
        <label
          htmlFor={`item-${item.id}`}
          className={`flex flex-1 cursor-pointer items-baseline justify-between gap-3 ${
            done ? "text-ink/40 line-through decoration-2" : ""
          }`}
        >
          <span className="text-[17px] font-medium">{item.name}</span>
          {item.quantity !== null && (
            <span className={`shrink-0 tabular-nums ${done ? "" : "text-ink/60"}`}>
              {formatQty(item.quantity)} {item.unit}
            </span>
          )}
        </label>
        <button
          type="button"
          onClick={() => handleDelete(item)}
          aria-label={`Delete ${item.name}`}
          className="rounded-full px-2 py-1 text-ink/30 hover:bg-chilli-soft hover:text-chilli"
        >
          ✕
        </button>
      </li>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Shopping list</h1>
          <p className="mt-1 text-ink/60">
            {items.length === 0
              ? "Build it from your week plan or add things yourself."
              : toBuy.length === 0
                ? "Everything is in the basket."
                : `${toBuy.length} to buy, ${bought.length} in the basket`}
          </p>
        </div>
        <button
          type="button"
          onClick={generateFromThisWeek}
          className="rounded-full bg-turmeric px-5 py-2.5 font-semibold text-ink hover:bg-[#ffc71a]"
        >
          Sync with this week&apos;s plan
        </button>
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      <div className="rounded-3xl bg-white p-5 ring-1 ring-ink/5 sm:p-7">
        {items.length > 0 && (
          <div
            className="mb-6 h-2.5 overflow-hidden rounded-full bg-coconut"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Shopping progress"
          >
            <div className="h-full rounded-full bg-leaf transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}

        <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
          <input
            aria-label="Item name"
            placeholder="Add an item, e.g. Rice"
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
            placeholder="kg"
            value={form.unit}
            onChange={(e) => setForm({ ...form, unit: e.target.value })}
            className={`${inputClass} w-20`}
          />
          <button
            type="submit"
            disabled={adding}
            className="rounded-full bg-leaf px-5 py-2.5 font-semibold text-white hover:bg-leaf-dark disabled:opacity-50"
          >
            {adding ? "Adding..." : "Add"}
          </button>
        </form>

        {loading ? (
          <p className="mt-6 text-ink/60">Loading your list...</p>
        ) : items.length === 0 ? (
          <div className="mt-8 py-8 text-center">
            <p className="text-5xl" aria-hidden="true">🧺</p>
            <p className="mt-3 font-display text-xl font-bold">Your basket is empty</p>
            <p className="mt-1 text-ink/60">
              Plan some meals in your{" "}
              <Link href="/planner" className="font-semibold text-leaf underline underline-offset-2">
                week plan
              </Link>
              , then sync to fill this list.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {toBuy.length > 0 && (
              <section aria-labelledby="to-buy">
                <h2 id="to-buy" className="font-display text-lg font-bold">
                  Still to buy
                </h2>
                <ul className="divide-y divide-ink/10">{toBuy.map(renderItem)}</ul>
              </section>
            )}
            {bought.length > 0 && (
              <section aria-labelledby="in-basket">
                <div className="flex items-baseline justify-between">
                  <h2 id="in-basket" className="font-display text-lg font-bold text-ink/60">
                    In the basket
                  </h2>
                  <button
                    type="button"
                    onClick={clearBought}
                    className="text-sm font-semibold text-chilli hover:underline"
                  >
                    Clear basket
                  </button>
                </div>
                <ul className="divide-y divide-ink/10">{bought.map(renderItem)}</ul>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
