"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { addDays, getMonday, toYMD } from "@/lib/dates";
import { recipeEmoji } from "@/lib/food";

const MEALS = [
  { key: "breakfast", label: "Breakfast" },
  { key: "lunch", label: "Lunch" },
  { key: "dinner", label: "Dinner" },
];

export default function TodayPage() {
  const [today, setToday] = useState(null); // set after mount, from the browser's clock
  const [plans, setPlans] = useState([]);
  const [recipeCount, setRecipeCount] = useState(0);
  const [itemsLeft, setItemsLeft] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const now = new Date();
    setToday(now);
    Promise.all([
      apiRequest(`/api/meal-plans?start=${toYMD(getMonday(now))}`),
      apiRequest("/api/recipes"),
      apiRequest("/api/grocery-items"),
    ])
      .then(([weekPlans, recipes, items]) => {
        setPlans(weekPlans);
        setRecipeCount(recipes.length);
        setItemsLeft(items.filter((i) => !i.is_bought).length);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoaded(true));
  }, []);

  if (!today) {
    return <div className="h-80 animate-pulse rounded-3xl bg-leaf/90" aria-label="Loading" />;
  }

  const todayStr = toYMD(today);
  const todaysMeals = MEALS.map((m) => ({
    ...m,
    plan: plans.find((p) => p.plan_date === todayStr && p.meal_type === m.key),
  }));
  const dinner = todaysMeals[2].plan;
  const plannedToday = todaysMeals.filter((m) => m.plan).length;
  const week = Array.from({ length: 7 }, (_, i) => addDays(getMonday(today), i));

  let headline;
  if (!loaded) headline = "Setting the table...";
  else if (dinner) headline = `Tonight you're cooking ${dinner.recipe_title}.`;
  else if (plannedToday > 0) headline = "Dinner is still open tonight.";
  else headline = "Nothing on the table yet today.";

  return (
    <div className="space-y-10">
      {/* ---------- Today's plate (the table) ---------- */}
      <section className="overflow-hidden rounded-3xl bg-leaf px-6 py-10 text-white sm:px-10 sm:py-12">
        <p className="text-white/70">
          {today.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
        </p>
        <h1 className="mt-2 max-w-2xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
          {headline}
        </h1>

        {error && (
          <p className="mt-4 rounded-lg bg-chilli px-3 py-2 text-sm">
            Couldn&apos;t load your plan: {error}. Check that the database is running.
          </p>
        )}

        <ul className="mt-10 grid grid-cols-3 gap-3 sm:gap-8">
          {todaysMeals.map((m, i) => (
            <li
              key={m.key}
              className="plate-in flex flex-col items-center text-center"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              <div
                className={`flex aspect-square w-full max-w-[150px] items-center justify-center rounded-full ${
                  m.plan
                    ? "bg-white shadow-[0_0_0_10px_rgba(255,255,255,0.12),0_18px_30px_-12px_rgba(0,0,0,0.45)]"
                    : "border-2 border-dashed border-white/35"
                }`}
              >
                {m.plan ? (
                  <span className="text-5xl sm:text-6xl" aria-hidden="true">
                    {recipeEmoji(m.plan.recipe_title)}
                  </span>
                ) : (
                  <span className="text-sm text-white/60">empty</span>
                )}
              </div>
              <p className="mt-4 text-sm text-turmeric">{m.label}</p>
              <p className="mt-0.5 font-display text-base font-semibold leading-tight sm:text-lg">
                {m.plan ? m.plan.recipe_title : "Not planned"}
              </p>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/planner"
            className="rounded-full bg-turmeric px-6 py-3 font-semibold text-ink hover:bg-[#ffc71a]"
          >
            {plannedToday === 3 ? "Open the week plan" : "Plan today's meals"}
          </Link>
          <Link
            href="/recipes"
            className="rounded-full border border-white/40 px-6 py-3 font-semibold hover:bg-white/10"
          >
            Browse recipes
          </Link>
        </div>
      </section>

      {/* ---------- This week at a glance ---------- */}
      <section aria-labelledby="week-heading">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 id="week-heading" className="font-display text-2xl font-bold">
            This week
          </h2>
          <Link href="/planner" className="font-medium text-leaf underline-offset-4 hover:underline">
            Edit plan
          </Link>
        </div>
        <ol className="grid grid-cols-7 gap-1.5 sm:gap-3">
          {week.map((day) => {
            const ymd = toYMD(day);
            const isToday = ymd === todayStr;
            const count = plans.filter((p) => p.plan_date === ymd).length;
            return (
              <li key={ymd}>
                <Link
                  href="/planner"
                  className={`flex flex-col items-center rounded-2xl px-1 py-3 sm:py-4 ${
                    isToday ? "bg-turmeric text-ink" : "bg-white text-ink hover:bg-leaf-soft"
                  }`}
                  aria-label={`${day.toLocaleDateString("en-GB", { weekday: "long" })}: ${count} of 3 meals planned`}
                >
                  <span className="text-xs sm:text-sm">
                    {day.toLocaleDateString("en-GB", { weekday: "short" })}
                  </span>
                  <span className="font-display text-xl font-bold sm:text-2xl">{day.getDate()}</span>
                  <span className="mt-2 flex gap-1" aria-hidden="true">
                    {[0, 1, 2].map((n) => (
                      <span
                        key={n}
                        className={`h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${
                          n < count ? (isToday ? "bg-leaf" : "bg-turmeric") : "bg-ink/15"
                        }`}
                      />
                    ))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-sm text-ink/60">
          {plans.length} of 21 meals planned this week. Each dot is one meal.
        </p>
      </section>

      {/* ---------- Recipe box & shopping ---------- */}
      <section className="grid gap-4 sm:grid-cols-2">
        <Link href="/recipes" className="group rounded-3xl bg-white p-6 ring-1 ring-ink/5 hover:ring-leaf/30">
          <p className="text-4xl" aria-hidden="true">📖</p>
          <h2 className="mt-3 font-display text-xl font-bold">Recipe box</h2>
          <p className="mt-1 text-ink/70">
            {recipeCount === 0
              ? "No recipes yet. Add the dishes you cook most often."
              : `${recipeCount} recipe${recipeCount === 1 ? "" : "s"} ready to plan with.`}
          </p>
          <p className="mt-4 font-semibold text-leaf group-hover:underline">Open recipes</p>
        </Link>
        <Link href="/grocery" className="group rounded-3xl bg-white p-6 ring-1 ring-ink/5 hover:ring-leaf/30">
          <p className="text-4xl" aria-hidden="true">🧺</p>
          <h2 className="mt-3 font-display text-xl font-bold">Shopping list</h2>
          <p className="mt-1 text-ink/70">
            {itemsLeft === 0
              ? "Nothing left to buy. Sync it with your week plan when you're ready."
              : `${itemsLeft} item${itemsLeft === 1 ? "" : "s"} still to buy.`}
          </p>
          <p className="mt-4 font-semibold text-leaf group-hover:underline">Open shopping list</p>
        </Link>
      </section>
    </div>
  );
}
