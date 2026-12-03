"use client";

import { useEffect, useState } from "react";
import Alert from "@/components/Alert";
import { apiRequest } from "@/lib/api";
import { formatQty } from "@/lib/dates";
import { recipeEmoji, recipeTint } from "@/lib/food";

const emptyIngredient = { name: "", quantity: "", unit: "" };
const emptyForm = {
  title: "",
  description: "",
  instructions: "",
  prep_time: "",
  servings: "",
  ingredients: [{ ...emptyIngredient }],
};

const inputClass =
  "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-[15px] placeholder:text-ink/40 focus:border-leaf focus:outline-none focus:ring-2 focus:ring-leaf/20";
const labelClass = "mb-1.5 block text-sm font-semibold";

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
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Recipes</h1>
          <p className="mt-1 text-ink/60">
            {recipes.length === 0
              ? "The dishes you cook, ready to drop into your week."
              : `${recipes.length} dish${recipes.length === 1 ? "" : "es"} in your recipe box.`}
          </p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={openNewForm}
            className="rounded-full bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dark"
          >
            Add a recipe
          </button>
        )}
      </div>

      <Alert message={message} onClose={() => setMessage(null)} />

      {/* ---------- Add / Edit form ---------- */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-10 rounded-3xl bg-white p-6 ring-1 ring-ink/5 sm:p-8"
        >
          <h2 className="font-display text-2xl font-bold">
            {editingId ? `Edit ${form.title || "recipe"}` : "New recipe"}
          </h2>

          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <div className="space-y-5">
              <div>
                <label htmlFor="title" className={labelClass}>
                  Recipe name <span className="text-chilli">*</span>
                </label>
                <input
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  placeholder="Chicken Curry"
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label htmlFor="description" className={labelClass}>
                  Short description
                </label>
                <input
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Spicy Sri Lankan curry"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prep_time" className={labelClass}>
                    Time (minutes)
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
                  <label htmlFor="servings" className={labelClass}>
                    Serves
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
                <label htmlFor="instructions" className={labelClass}>
                  Method
                </label>
                <textarea
                  id="instructions"
                  name="instructions"
                  rows={6}
                  value={form.instructions}
                  onChange={updateField}
                  placeholder={"1. Fry the onions\n2. Add the spices"}
                  className={inputClass}
                />
              </div>
            </div>

            <fieldset className="rounded-2xl bg-coconut p-4 sm:p-5">
              <legend className="sr-only">Ingredients</legend>
              <p className="mb-1 font-semibold">Ingredients</p>
              <p className="mb-4 text-sm text-ink/60">
                These go straight onto your shopping list when the recipe is planned.
              </p>
              <div className="space-y-2">
                {form.ingredients.map((ing, i) => (
                  <div key={i} className="grid grid-cols-12 gap-2">
                    <input
                      aria-label={`Ingredient ${i + 1} name`}
                      placeholder="Onion"
                      value={ing.name}
                      onChange={(e) => updateIngredient(i, "name", e.target.value)}
                      className={`${inputClass} col-span-12 sm:col-span-6`}
                    />
                    <input
                      aria-label={`Ingredient ${i + 1} quantity`}
                      type="number"
                      min="0"
                      step="any"
                      placeholder="2"
                      value={ing.quantity}
                      onChange={(e) => updateIngredient(i, "quantity", e.target.value)}
                      className={`${inputClass} col-span-4 sm:col-span-2`}
                    />
                    <input
                      aria-label={`Ingredient ${i + 1} unit`}
                      placeholder="pcs"
                      value={ing.unit}
                      onChange={(e) => updateIngredient(i, "unit", e.target.value)}
                      className={`${inputClass} col-span-6 sm:col-span-3`}
                    />
                    <button
                      type="button"
                      onClick={() => removeIngredientRow(i)}
                      className="col-span-2 rounded-xl text-ink/40 hover:bg-chilli-soft hover:text-chilli sm:col-span-1"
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
                className="mt-3 rounded-full border border-dashed border-leaf/40 px-4 py-1.5 text-sm font-semibold text-leaf hover:bg-leaf-soft"
              >
                + Another ingredient
              </button>
            </fieldset>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dark disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Save changes" : "Add recipe"}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="rounded-full px-6 py-3 font-semibold text-ink/70 hover:bg-coconut"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* ---------- Recipe list ---------- */}
      {recipes.length > 0 && (
        <div className="mb-6 max-w-sm">
          <label htmlFor="search" className="sr-only">
            Search recipes
          </label>
          <input
            id="search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name"
            className={`${inputClass} rounded-full px-5`}
          />
        </div>
      )}

      {loading ? (
        <p className="text-ink/60">Loading recipes...</p>
      ) : recipes.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-ink/15 px-6 py-14 text-center">
          <p className="text-5xl" aria-hidden="true">🍽️</p>
          <p className="mt-3 font-display text-xl font-bold">Your recipe box is empty</p>
          <p className="mt-1 text-ink/60">Add a dish you cook often, then plan it into your week.</p>
          <button
            type="button"
            onClick={openNewForm}
            className="mt-5 rounded-full bg-leaf px-6 py-3 font-semibold text-white hover:bg-leaf-dark"
          >
            Add your first recipe
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-ink/60">No recipe names contain “{search}”.</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => {
            const open = expanded?.id === r.id;
            return (
              <li key={r.id} className="flex flex-col rounded-3xl bg-white p-5 ring-1 ring-ink/5">
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-3xl ring-4 ring-coconut ${recipeTint(r.title)}`}
                    aria-hidden="true"
                  >
                    {recipeEmoji(r.title)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold leading-snug">{r.title}</h3>
                    <p className="mt-1 text-sm text-ink/60">
                      {r.prep_time || 0} min, serves {r.servings}
                    </p>
                  </div>
                </div>
                {r.description && <p className="mt-4 text-[15px] text-ink/80">{r.description}</p>}

                {open && (
                  <div className="mt-4 space-y-4 rounded-2xl bg-coconut p-4 text-[15px]">
                    <div>
                      <p className="font-semibold">Ingredients</p>
                      {expanded.ingredients.length === 0 ? (
                        <p className="text-ink/60">None added yet.</p>
                      ) : (
                        <ul className="mt-1.5 space-y-1">
                          {expanded.ingredients.map((i) => (
                            <li key={i.id} className="flex justify-between gap-3">
                              <span>{i.name}</span>
                              <span className="text-ink/60">
                                {formatQty(i.quantity)} {i.unit}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    {expanded.instructions && (
                      <div>
                        <p className="font-semibold">Method</p>
                        <p className="mt-1.5 whitespace-pre-line leading-relaxed text-ink/80">
                          {expanded.instructions}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-auto flex flex-wrap gap-1 pt-5 text-sm font-semibold">
                  <button
                    type="button"
                    onClick={() => toggleDetails(r.id)}
                    aria-expanded={open}
                    className="rounded-full px-3 py-1.5 text-leaf hover:bg-leaf-soft"
                  >
                    {open ? "Hide recipe" : "View recipe"}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(r.id)}
                    className="rounded-full px-3 py-1.5 text-ink/70 hover:bg-coconut"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r)}
                    className="ml-auto rounded-full px-3 py-1.5 text-chilli hover:bg-chilli-soft"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
