import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "MealMate – Personal Meal Planner",
  description: "Plan your weekly meals, manage recipes and build your grocery list.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#fffaf3] text-gray-900 antialiased">
        <Navbar />
        <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
        <footer className="py-6 text-center text-xs text-gray-400">
          MealMate · ICT 2233 Web Application Development
        </footer>
      </body>
    </html>
  );
}
