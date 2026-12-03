import Link from "next/link";

const links = [
  { href: "/", label: "Today" },
  { href: "/planner", label: "Week plan" },
  { href: "/recipes", label: "Recipes" },
  { href: "/grocery", label: "Shopping list" },
];

export default function Footer() {
  return (
    <footer className="mt-auto bg-leaf-dark text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.4fr_1fr] sm:px-6">
        <div>
          <Link href="/" className="font-display text-2xl font-extrabold tracking-tight">
            mealmate<span className="text-turmeric">.</span>
          </Link>
          <p className="mt-3 max-w-sm text-white/70">
            Keep your recipes in one place, plan the week&apos;s meals and shop once with a
            list that adds itself up.
          </p>
        </div>

        <nav aria-label="Footer">
          <p className="font-display text-lg font-bold text-turmeric">Explore</p>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-white/80 underline-offset-4 hover:text-white hover:underline"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-sm text-white/50 sm:px-6">
          <p>© 2026 MealMate</p>
          <p>Plan your week, shop once.</p>
        </div>
      </div>
    </footer>
  );
}