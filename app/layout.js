import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer"; 

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata = {
  title: "MealMate – Personal Meal Planner",
  description: "Plan your weekly meals, keep your recipes and build your shopping list.",
};

export default function RootLayout({ children }) {
    return (
    <html lang="en" className={`${bricolage.variable} ${figtree.variable}`}>
      <body className="flex min-h-screen flex-col bg-coconut font-sans text-ink antialiased">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
