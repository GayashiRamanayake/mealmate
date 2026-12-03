"use client";

import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import { apiRequest } from "@/lib/api";
import { formatQty } from "@/lib/dates";

const emptyIngredient = { name: "", quantity: "", unit: "" };
const emptyForm = {
  title: "",
  description: "",
  instructions: "",
  prep_time: "",
  servings: "",
  ingredients: [{ ...emptyIngredient }],
};

// Pick a food emoji that matches the recipe title
const EMOJI_RULES = [
  [/curry|dhal|parippu|ambul/i, "🍛"],
  [/rice|kiribath/i, "🍚"],
  [/salad/i, "🥗"],
  [/soup/i, "🍲"],
  [/omelette|egg/i, "🍳"],
  [/pasta|spaghetti|noodle/i, "🍝"],
  [/pancake/i, "🥞"],
  [/roti|bread/i, "🫓"],
  [/fish|prawn/i, "🐟"],
  [/chicken/i, "🍗"],
  [/sambol|chutney/i, "🥥"],
  [/smoothie|juice/i, "🥤"],
];
function recipeEmoji(title) {
  const match = EMOJI_RULES.find(([pattern]) => pattern.test(title));
  return match ? match[1] : "🍽️";
}

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200";

export default function RecipesPage() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [expanded, setExpanded] = useState(null); // { id, ingredients }
  const [search, setSearch] = useState("");

  async function loadRecipes() {
    try {
      setRecipes(await apiRequest("/api/recipes"));
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecipes();
  }, []);

  // ---------- form helpers ----------
  function updateField(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function updateIngredient(index, field, value) {
    const ingredients = form.ingredients.map((ing, i) =>
      i === index ? { ...ing, [field]: value } : ing
    );
    setForm({ ...form, ingredients });
  }

  function addIngredientRow() {
    setForm({ ...form, ingredients: [...form.ingredients, { ...emptyIngredient }] });
  }

  function removeIngredientRow(index) {
    const ingredients = form.ingredients.filter((_, i) => i !== index);
    setForm({ ...form, ingredients: ingredients.length ? ingredients : [{ ...emptyIngredient }] });
  }

  function openNewForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setMessage(null);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  async function openEditForm(id) {
    try {
      const data = await apiRequest(`/api/recipes/${id}`);
      setForm({
        title: data.title,
        description: data.description || "",
        instructions: data.instructions || "",
        prep_time: data.prep_time ?? "",
        servings: data.servings ?? "",
        ingredients: data.ingredients.length
          ? data.ingredients.map((i) => ({
              name: i.name,
              quantity: formatQty(i.quantity),
              unit: i.unit || "",
            }))
          : [{ ...emptyIngredient }],
      });
      setEditingId(id);
      setShowForm(true);
      setMessage(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  // ---------- create / update ----------
  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title.trim()) {
      setMessage({ type: "error", text: "Please enter a recipe title." });
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      instructions: form.instructions.trim(),
      prep_time: form.prep_time === "" ? 0 : Number(form.prep_time),
      servings: form.servings === "" ? 1 : Number(form.servings),
      ingredients: form.ingredients
        .filter((i) => i.name.trim())
        .map((i) => ({
          name: i.name.trim(),
          quantity: i.quantity === "" ? null : Number(i.quantity),
          unit: i.unit.trim(),
        })),
    };

    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/api/recipes/${editingId}`, { method: "PUT", body: payload });
        setMessage({ type: "success", text: `"${payload.title}" was updated.` });
      } else {
        await apiRequest("/api/recipes", { method: "POST", body: payload });
        setMessage({ type: "success", text: `"${payload.title}" was added to your recipes.` });
      }
      closeForm();
      setExpanded(null);
      loadRecipes();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  // ---------- delete ----------
  async function handleDelete(recipe) {
    const ok = window.confirm(
      `Delete "${recipe.title}"?\nIt will also be removed from any meal plans.`
    );
    if (!ok) return;

    try {
      await apiRequest(`/api/recipes/${recipe.id}`, { method: "DELETE" });
      setMessage({ type: "success", text: `"${recipe.title}" was deleted.` });
      if (editingId === recipe.id) closeForm();
      loadRecipes();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  // ---------- view ingredients ----------
  async function toggleDetails(id) {
    if (expanded?.id === id) {
      setExpanded(null);
      return;
    }
    try {
      const data = await apiRequest(`/api/recipes/${id}`);
      setExpanded({ id, ingredients: data.ingredients, instructions: data.instructions });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  const filtered = recipes.filter((r) =>
    r.title.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Recipes</h1>
          <p className="text-sm text-gray-500">Add, edit and organise the meals you cook.</p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={openNewForm}
            className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
          >
            + Add recipe
          </button>
        )}
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      {/* ---------- Add / Edit form ---------- */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 space-y-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-semibold">{editingId ? "Edit recipe" : "New recipe"}</h2>

          <div>
            <label htmlFor="title" className="mb-1 block text-sm font-medium">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={updateField}
              placeholder="e.g. Chicken Curry"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="description" className="mb-1 block text-sm font-medium">
              Short description
            </label>
            <input
              id="description"
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="e.g. Spicy Sri Lankan curry"
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="prep_time" className="mb-1 block text-sm font-medium">
                Prep time (minutes)
              </label>
              <input
                id="prep_time"
                name="prep_time"
                type="number"
                min="0"
                value={form.prep_time}
                onChange={updateField}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="servings" className="mb-1 block text-sm font-medium">
                Servings
              </label>
              <input
                id="servings"
                name="servings"
                type="number"
                min="1"
                value={form.servings}
                onChange={updateField}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <p className="mb-1 text-sm font-medium">Ingredients</p>
            <div className="space-y-2">
              {form.ingredients.map((ing, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <input
                    aria-label={`Ingredient ${i + 1} name`}
                    placeholder="Name (e.g. Onion)"
                    value={ing.name}
                    onChange={(e) => updateIngredient(i, "name", e.target.value)}
                    className={`${inputClass} col-span-12 sm:col-span-6`}
                  />
                  <input
                    aria-label={`Ingredient ${i + 1} quantity`}
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Qty"
                    value={ing.quantity}
                    onChange={(e) => updateIngredient(i, "quantity", e.target.value)}
                    className={`${inputClass} col-span-4 sm:col-span-2`}
                  />
                  <input
                    aria-label={`Ingredient ${i + 1} unit`}
                    placeholder="Unit (g, ml, pcs)"
                    value={ing.unit}
                    onChange={(e) => updateIngredient(i, "unit", e.target.value)}
                    className={`${inputClass} col-span-6 sm:col-span-3`}
                  />
                  <button
                    type="button"
                    onClick={() => removeIngredientRow(i)}
                    className="col-span-2 rounded-lg border border-gray-300 text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 sm:col-span-1"
                    aria-label={`Remove ingredient ${i + 1}`}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={addIngredientRow}
              className="mt-2 text-sm font-medium text-orange-700 hover:underline"
            >
              + Add ingredient
            </button>
          </div>

          <div>
            <label htmlFor="instructions" className="mb-1 block text-sm font-medium">
              Instructions
            </label>
            <textarea
              id="instructions"
              name="instructions"
              rows={4}
              value={form.instructions}
              onChange={updateField}
              placeholder="Step-by-step cooking instructions"
              className={inputClass}
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-orange-600 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Save changes" : "Add recipe"}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* ---------- Recipe list ---------- */}
      {recipes.length > 0 && (
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search recipes..."
          aria-label="Search recipes"
          className={`${inputClass} mb-4 max-w-sm`}
        />
      )}

      {loading ? (
        <p className="text-gray-500">Loading recipes...</p>
      ) : recipes.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-300 p-10 text-center">
          <p className="text-4xl">📖</p>
          <p className="mt-2 font-medium">No recipes yet</p>
          <p className="text-sm text-gray-500">Add your first recipe to start planning meals.</p>
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-gray-500">No recipes match “{search}”.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <article
              key={r.id}
              className="flex flex-col rounded-xl border border-gray-200 border-t-4 border-t-orange-400 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start gap-3">
                <span className="text-3xl" aria-hidden="true">
                  {recipeEmoji(r.title)}
                </span>
                <h3 className="text-lg font-semibold leading-snug">{r.title}</h3>
              </div>
              {r.description && <p className="mt-1 text-sm text-gray-600">{r.description}</p>}
              <div className="mt-3 flex gap-4 text-xs text-gray-500">
                <span>⏱ {r.prep_time || 0} min</span>
                <span>🍽 {r.servings} serving{r.servings === 1 ? "" : "s"}</span>
              </div>

              {expanded?.id === r.id && (
                <div className="mt-4 space-y-3 border-t border-gray-100 pt-3 text-sm">
                  <div>
                    <p className="font-medium">Ingredients</p>
                    {expanded.ingredients.length === 0 ? (
                      <p className="text-gray-500">No ingredients added.</p>
                    ) : (
                      <ul className="mt-1 list-inside list-disc text-gray-700">
                        {expanded.ingredients.map((i) => (
                          <li key={i.id}>
                            {formatQty(i.quantity)} {i.unit} {i.name}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {expanded.instructions && (
                    <div>
                      <p className="font-medium">Instructions</p>
                      <p className="mt-1 whitespace-pre-line text-gray-700">{expanded.instructions}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => toggleDetails(r.id)}
                  className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-medium hover:bg-gray-50"
                >
                  {expanded?.id === r.id ? "Hide details" : "View details"}
                </button>
                <button
                  type="button"
                  onClick={() => openEditForm(r.id)}
                  className="rounded-md border border-orange-300 px-3 py-1.5 text-xs font-medium text-orange-700 hover:bg-orange-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(r)}
                  className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
