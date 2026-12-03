export function parseId(id) {
  const num = Number(id);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export function isValidDate(str) {
  return typeof str === "string" && /^\d{4}-\d{2}-\d{2}$/.test(str) && !isNaN(Date.parse(str));
}

export const MEAL_TYPES = ["breakfast", "lunch", "dinner"];