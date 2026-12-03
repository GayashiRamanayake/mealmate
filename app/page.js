import Link from "next/link";

const features = [
  {
    href: "/recipes",
    icon: "📖",
    title: "Recipes",
    text: "Save your favourite recipes with ingredients, prep time and servings.",
    action: "Manage recipes",
  },
  {
    href: "/planner",
    icon: "📅",
    title: "Weekly Meal Planner",
    text: "Pick a recipe for breakfast, lunch and dinner on each day of the week.",
    action: "Plan this week",
  },
  {
    href: "/grocery",
    icon: "🛒",
    title: "Grocery List",
    text: "Generate a shopping list from your meal plan and tick items off as you buy them.",
    action: "Open grocery list",
  },
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 px-6 py-12 text-white shadow-sm sm:px-10">
        <h1 className="text-3xl font-bold sm:text-4xl">Plan your meals. Shop smarter.</h1>
        <p className="mt-3 max-w-xl text-emerald-50">
          MealMate helps you organise recipes, plan a full week of meals and turn that plan
          into a ready-made grocery list.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/planner"
            className="rounded-lg bg-white px-5 py-2.5 font-semibold text-emerald-700 hover:bg-emerald-50"
          >
            Start planning
          </Link>
          <Link
            href="/recipes"
            className="rounded-lg border border-white/70 px-5 py-2.5 font-semibold text-white hover:bg-white/10"
          >
            Add a recipe
          </Link>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">How it works</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {features.map((f, i) => (
            <Link
              key={f.href}
              href={f.href}
              className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
            >
              <div className="text-3xl">{f.icon}</div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-emerald-600">
                Step {i + 1}
              </p>
              <h3 className="mt-1 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{f.text}</p>
              <p className="mt-4 text-sm font-medium text-emerald-700 group-hover:underline">
                {f.action} →
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
