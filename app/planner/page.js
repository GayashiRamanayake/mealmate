"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Alert from "@/components/Alert";
import { apiRequest } from "@/lib/api";
import { addDays, formatDay, formatRange, getMonday, toYMD } from "@/lib/dates";

const MEAL_TYPES = [
  { key: "breakfast", label: "Breakfast", icon: "🌅" },
  { key: "lunch", label: "Lunch", icon: "☀️" },
  { key: "dinner", label: "Dinner", icon: "🌙" },
];

export default function PlannerPage() {
  const [weekStart, setWeekStart] = useState(null); // set after mount (uses the browser's date)
  const [recipes, setRecipes] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingSlot, setSavingSlot] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    setWeekStart(getMonday());
    apiRequest("/api/recipes")
      .then(setRecipes)
      .catch((err) => setMessage({ type: "error", text: err.message }));
  }, []);

  const loadPlans = useCallback(async (start) => {
    setLoading(true);
    try {
      setPlans(await apiRequest(`/api/meal-plans?start=${toYMD(start)}`));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (weekStart) loadPlans(weekStart);
  }, [weekStart, loadPlans]);

  function findPlan(dateStr, mealType) {
    return plans.find((p) => p.plan_date === dateStr && p.meal_type === mealType);
  }

  // One handler for add (POST), change (PUT) and remove (DELETE)
  async function handleSlotChange(dateStr, mealType, recipeId) {
    const existing = findPlan(dateStr, mealType);
    const slot = `${dateStr}-${mealType}`;
    setSavingSlot(slot);
    setMessage(null);

    try {
      if (!recipeId) {
        if (existing) {
          await apiRequest(`/api/meal-plans/${existing.id}`, { method: "DELETE" });
        }
      } else {
        const body = { plan_date: dateStr, meal_type: mealType, recipe_id: Number(recipeId) };
        if (existing) {
          await apiRequest(`/api/meal-plans/${existing.id}`, { method: "PUT", body });
        } else {
          await apiRequest("/api/meal-plans", { method: "POST", body });
        }
      }
      await loadPlans(weekStart);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSavingSlot(null);
    }
  }

  async function generateGroceryList() {
    setGenerating(true);
    try {
      const data = await apiRequest("/api/grocery-items/generate", {
        method: "POST",
        body: { start: toYMD(weekStart) },
      });
      if (data.total === 0) {
        setMessage({
          type: "info",
          text: "No ingredients found. Plan some meals whose recipes have ingredients first.",
        });
      } else if (data.added + data.updated === 0) {
        setMessage({
          type: "info",
          text: "Your grocery list already covers this week's meals.",
          link: { href: "/grocery", label: "View grocery list →" },
        });
      } else {
        setMessage({
          type: "success",
          text: `Grocery list updated: ${data.added} new item(s), ${data.updated} updated.`,
          link: { href: "/grocery", label: "View grocery list →" },
        });
      }
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setGenerating(false);
    }
  }

  if (!weekStart) {
    return <p className="text-gray-500">Loading planner...</p>;
  }

  const todayStr = toYMD(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const plannedCount = plans.length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Weekly Meal Planner</h1>
          <p className="text-sm text-gray-500">
            {formatRange(weekStart)} · {plannedCount} of 21 meals planned
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setWeekStart(addDays(weekStart, -7))}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-50"
          >
            ← Previous
          </button>
          <button
            type="button"
            onClick={() => setWeekStart(getMonday())}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-50"
          >
            This week
          </button>
          <button
            type="button"
            onClick={() => setWeekStart(addDays(weekStart, 7))}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-50"
          >
            Next →
          </button>
          <button
            type="button"
            onClick={generateGroceryList}
            disabled={generating || plannedCount === 0}
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {generating ? "Generating..." : "🛒 Generate grocery list"}
          </button>
        </div>
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      {recipes.length === 0 && (
        <Alert
          message={{
            type: "info",
            text: "You have no recipes yet. Add a few recipes before planning meals.",
            link: { href: "/recipes", label: "Go to Recipes →" },
          }}
        />
      )}

      <div className={`grid gap-3 sm:grid-cols-2 lg:grid-cols-7 ${loading ? "opacity-60" : ""}`}>
        {days.map((day) => {
          const dateStr = toYMD(day);
          const isToday = dateStr === todayStr;
          return (
            <section
              key={dateStr}
              className={`rounded-xl border bg-white p-3 shadow-sm ${
                isToday ? "border-orange-500 ring-2 ring-orange-100" : "border-gray-200"
              }`}
            >
              <h2 className="mb-3 text-sm font-semibold">
                {formatDay(day)}
                {isToday && (
                  <span className="ml-2 rounded bg-orange-100 px-1.5 py-0.5 text-xs text-orange-700">
                    Today
                  </span>
                )}
              </h2>

              <div className="space-y-3">
                {MEAL_TYPES.map((meal) => {
                  const plan = findPlan(dateStr, meal.key);
                  const slot = `${dateStr}-${meal.key}`;
                  return (
                    <div key={meal.key}>
                      <label
                        htmlFor={slot}
                        className="mb-1 block text-xs font-medium text-gray-500"
                      >
                        {meal.icon} {meal.label}
                      </label>
                      <select
                        id={slot}
                        value={plan ? String(plan.recipe_id) : ""}
                        disabled={savingSlot === slot || recipes.length === 0}
                        onChange={(e) => handleSlotChange(dateStr, meal.key, e.target.value)}
                        className={`w-full rounded-md border px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 ${
                          plan
                            ? "border-orange-300 bg-orange-50 font-medium text-orange-800"
                            : "border-gray-300 bg-white text-gray-500"
                        }`}
                      >
                        <option value="">— Not planned —</option>
                        {recipes.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-gray-500">
        Tip: choose “— Not planned —” to remove a meal. When you are happy with the week, generate
        your grocery list. <Link href="/grocery" className="underline">Open grocery list</Link>
      </p>
    </div>
  );
}
