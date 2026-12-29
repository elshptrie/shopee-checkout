/*
 * Team 2 Shopee ID3 rules.
 * Source: Decision Tree Shopee Team 2 presentation and workbook.
 * Keep these rule conditions aligned with the final report.
 */
const DECISION_RULES = [
  { id:"R1", result:"No", conditions:{need:"Impulse",promo:"Flash sale",review:"Fairly"}, detail:"[0 Yes, 1 No]" },
  { id:"R2", result:"Yes", conditions:{need:"Impulse",promo:"Flash sale",review:"Very"}, detail:"[1 Yes, 0 No]" },
  { id:"R3", result:"Yes", conditions:{need:"Impulse",promo:"Combination 2+ promos"}, detail:"[5 Yes, 0 No]" },
  { id:"R4", result:"Yes", conditions:{need:"Nice to have",promo:"Flash sale"}, detail:"[3 Yes, 0 No]" },
  { id:"R5", result:"Yes", conditions:{need:"Nice to have",promo:"Combination 2+ promos",rating:"4.5–4.7",shipping:"Free",review:"Very"}, detail:"[1 Yes, 1 No] · tie resolved as Yes" },
  { id:"R6", result:"Yes", conditions:{need:"Nice to have",promo:"Combination 2+ promos",rating:"4.8–5.0",review:"Fairly"}, detail:"[1 Yes, 0 No]" },
  { id:"R7", result:"Yes", conditions:{need:"Nice to have",promo:"Combination 2+ promos",rating:"4.8–5.0",review:"Very",shipping:"Free"}, detail:"[4 Yes, 1 No]" },
  { id:"R8", result:"Yes", conditions:{need:"Nice to have",promo:"Voucher",shipping:"Free",review:"Fairly"}, detail:"[2 Yes, 0 No]" },
  { id:"R9", result:"Yes", conditions:{need:"Nice to have",promo:"Voucher",shipping:"Free",review:"Very",rating:"4.8–5.0"}, detail:"[3 Yes, 1 No]" },
  { id:"R10", result:"No", conditions:{need:"Nice to have",promo:"Voucher",shipping:"Cheap"}, detail:"[0 Yes, 1 No]" },
  { id:"R11", result:"Yes", conditions:{need:"Urgent",rating:"4.5–4.7",promo:"Flash sale"}, detail:"[1 Yes, 0 No]" },
  { id:"R12", result:"Yes", conditions:{need:"Urgent",rating:"4.5–4.7",promo:"Combination 2+ promos",shipping:"Free",review:"Very"}, detail:"[2 Yes, 1 No]" },
  { id:"R13", result:"Yes", conditions:{need:"Urgent",rating:"4.5–4.7",promo:"Combination 2+ promos",shipping:"Expensive"}, detail:"[1 Yes, 0 No]" },
  { id:"R14", result:"Yes", conditions:{need:"Urgent",rating:"4.5–4.7",promo:"Combination 2+ promos",shipping:"Cheap"}, detail:"[1 Yes, 0 No]" },
  { id:"R15", result:"Yes", conditions:{need:"Urgent",rating:"4.5–4.7",promo:"Voucher"}, detail:"[2 Yes, 0 No]" },
  { id:"R16", result:"Yes", conditions:{need:"Urgent",rating:"4.8–5.0"}, detail:"[24 Yes, 0 No]" },
  { id:"R17", result:"Yes", conditions:{need:"Urgent",rating:"Below 4.5"}, detail:"[3 Yes, 0 No]" }
];

function predictCheckout(input) {
  const matchedRule = DECISION_RULES.find(rule =>
    Object.entries(rule.conditions).every(([key, value]) => input[key] === value)
  );

  if (matchedRule) {
    return {
      prediction: matchedRule.result,
      rule: matchedRule.id,
      detail: matchedRule.detail,
      fallback: false
    };
  }

  return {
    prediction: "Yes",
    rule: "Fallback",
    detail: "No listed leaf matched this combination. The dataset majority class is Yes (54 of 60 samples).",
    fallback: true
  };
}

function formatConditions(conditions) {
  const labels = {
    need: "Need",
    rating: "Store Rating",
    promo: "Promo",
    shipping: "Shipping",
    review: "Review Influence"
  };
  return Object.entries(conditions)
    .map(([key, value]) => `${labels[key]} = ${value}`)
    .join(" AND ");
}
