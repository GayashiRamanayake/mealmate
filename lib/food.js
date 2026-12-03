// Visual helpers for recipes: a food emoji and a plate tint picked from the title.
const RULES = [
  { test: /curry|dhal|parippu|ambul/i, emoji: "🍛", tint: "bg-turmeric-soft" },
  { test: /rice|kiribath/i, emoji: "🍚", tint: "bg-white" },
  { test: /salad/i, emoji: "🥗", tint: "bg-leaf-soft" },
  { test: /soup/i, emoji: "🍲", tint: "bg-turmeric-soft" },
  { test: /omelette|egg/i, emoji: "🍳", tint: "bg-turmeric-soft" },
  { test: /pasta|spaghetti|noodle/i, emoji: "🍝", tint: "bg-chilli-soft" },
  { test: /pancake/i, emoji: "🥞", tint: "bg-turmeric-soft" },
  { test: /roti|bread/i, emoji: "🫓", tint: "bg-white" },
  { test: /fish|prawn|tuna/i, emoji: "🐟", tint: "bg-leaf-soft" },
  { test: /chicken/i, emoji: "🍗", tint: "bg-chilli-soft" },
  { test: /sambol|chutney|coconut/i, emoji: "🥥", tint: "bg-white" },
  { test: /smoothie|juice/i, emoji: "🥤", tint: "bg-leaf-soft" },
];

const FALLBACK = { emoji: "🍽️", tint: "bg-leaf-soft" };

function match(title = "") {
  return RULES.find((r) => r.test.test(title)) || FALLBACK;
}

export function recipeEmoji(title) {
  return match(title).emoji;
}

export function recipeTint(title) {
  return match(title).tint;
}
