"use client";

import { useCallback, useEffect, useState } from "react";
import Alert from "@/components/Alert";
import { apiRequest } from "@/lib/api";
import { addDays, formatRange, getMonday, toYMD } from "@/lib/dates";
import { recipeEmoji } from "@/lib/food";

const MEAL_TYPES = [
  { key: "breakfast", label: "Breakfast" },
  { key: "lunch", label: "Lunch" },
  { key: "dinner", label: "Dinner" },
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
          text: "Your shopping list already covers this week's meals.",
          link: { href: "/grocery", label: "Open shopping list" },
        });
      } else {
        setMessage({
          type: "success",
          text: `Shopping list updated: ${data.added} new item(s), ${data.updated} updated.`,
          link: { href: "/grocery", label: "Open shopping list" },
        });
      }
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setGenerating(false);
    }
  }

  if (!weekStart) {
    return <p className="text-ink/60">Loading your week...</p>;
  }

  const todayStr = toYMD(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const plannedCount = plans.length;
  const isThisWeek = toYMD(weekStart) === toYMD(getMonday());
  const navButton =
    "rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-ink/10 hover:bg-leaf-soft";

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Week plan</h1>
          <p className="mt-1 text-ink/60">
            {formatRange(weekStart)}, {plannedCount} of 21 meals planned
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekStart(addDays(weekStart, -7))}
            className={navButton}
            aria-label="Previous week"
          >
            ‹ Prev
          </button>
          {!isThisWeek && (
            <button type="button" onClick={() => setWeekStart(getMonday())} className={navButton}>
              This week
            </button>
          )}
          <button
            type="button"
            onClick={() => setWeekStart(addDays(weekStart, 7))}
            className={navButton}
            aria-label="Next week"
          >
            Next ›
          </button>
        </div>
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      {recipes.length === 0 && (
        <Alert
          message={{
            type: "info",
            text: "Add a few recipes first, then come back to fill in your week.",
            link: { href: "/recipes", label: "Go to recipes" },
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
              aria-label={day.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
              className={`rounded-3xl p-3 ${isToday ? "bg-leaf text-white" : "bg-white ring-1 ring-ink/5"}`}
            >
              <div className="mb-3 flex items-baseline gap-2 px-1 lg:flex-col lg:gap-0">
                <span className={`text-sm ${isToday ? "text-turmeric" : "text-ink/60"}`}>
                  {isToday ? "Today" : day.toLocaleDateString("en-GB", { weekday: "long" })}
                </span>
                <span className="font-display text-2xl font-bold">
                  {day.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </span>
              </div>

              <div className="space-y-2">
                {MEAL_TYPES.map((meal) => {
                  const plan = findPlan(dateStr, meal.key);
                  const slot = `${dateStr}-${meal.key}`;
                  return (
                    <div
                      key={meal.key}
                      className={`rounded-2xl p-2.5 ${
                        plan
                          ? isToday
                            ? "bg-white text-ink"
                            : "bg-leaf-soft"
                          : isToday
                            ? "border border-dashed border-white/40"
                            : "border border-dashed border-ink/15"
                      }`}
                    >
                      <label
                        htmlFor={slot}
                        className={`flex items-center gap-1.5 text-xs font-semibold ${
                          plan ? "text-ink/60" : isToday ? "text-white/70" : "text-ink/50"
                        }`}
                      >
                        {plan && <span aria-hidden="true">{recipeEmoji(plan.recipe_title)}</span>}
                        {meal.label}
                      </label>
                      <select
                        id={slot}
                        value={plan ? String(plan.recipe_id) : ""}
                        disabled={savingSlot === slot || recipes.length === 0}
                        onChange={(e) => handleSlotChange(dateStr, meal.key, e.target.value)}
                        className={`mt-1 w-full cursor-pointer truncate rounded-lg bg-transparent py-0.5 text-sm focus:outline-none ${
                          plan ? "font-semibold text-ink" : isToday ? "text-white" : "text-ink/50"
                        }`}
                      >
                        <option value="" className="text-ink">
                          {plan ? "Remove meal" : "Choose a dish"}
                        </option>
                        {recipes.map((r) => (
                          <option key={r.id} value={r.id} className="text-ink">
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

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-turmeric-soft px-6 py-5">
        <div>
          <p className="font-display text-lg font-bold">Ready to shop?</p>
          <p className="text-ink/70">
            Every ingredient from this week&apos;s meals goes on your shopping list, added up.
          </p>
        </div>
        <button
          type="button"
          onClick={generateGroceryList}
          disabled={generating || plannedCount === 0}
          className="rounded-full bg-turmeric px-6 py-3 font-semibold text-ink hover:bg-[#ffc71a] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {generating ? "Building list..." : "Build shopping list"}
        </button>
      </div>
    </div>
  );
}
