const rulesBody = document.getElementById("rules-body");
const searchInput = document.getElementById("rule-search");
const filterButtons = [...document.querySelectorAll(".filter-button")];
let activeFilter = "all";

function renderRules() {
  const query = searchInput.value.trim().toLowerCase();
  const visibleRules = DECISION_RULES.filter(rule => {
    const matchesFilter = activeFilter === "all" || rule.result === activeFilter;
    const searchable = `${rule.id} ${formatConditions(rule.conditions)} ${rule.result}`.toLowerCase();
    return matchesFilter && searchable.includes(query);
  });

  rulesBody.innerHTML = visibleRules.map(rule => `
    <tr>
      <td><span class="rule-id">${rule.id}</span></td>
      <td><span class="condition-text">${formatConditions(rule.conditions)}</span><small class="rule-detail">${rule.detail}</small></td>
      <td><span class="outcome-badge ${rule.result.toLowerCase()}">${rule.result.toUpperCase()}</span></td>
    </tr>`).join("");

  document.getElementById("rules-count").textContent = `Showing ${visibleRules.length} of 17 rules`;
  if (!visibleRules.length) rulesBody.innerHTML = `<tr><td colspan="3" class="empty-state">No matching rules found.</td></tr>`;
}
filterButtons.forEach(button => button.addEventListener("click", () => {
  filterButtons.forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  renderRules();
}));
searchInput.addEventListener("input", renderRules);

const form = document.getElementById("prediction-form");
const resultPanel = document.getElementById("prediction-result");
const submitButton = form.querySelector(".submit-button");
let pending;

// Tree is built from DECISION_RULES: the order of each rule's conditions is its path.
const tree = {};
DECISION_RULES.forEach(rule => {
  let node = tree;
  const path = Object.entries(rule.conditions);
  path.forEach(([key, value], i) => {
    node.key = key;
    node.branches ??= {};
    node = node.branches[value] ??= i === path.length - 1 ? { rule } : {};
  });
});
const names = { rating: "Store rating", promo: "Promo", shipping: "Shipping", review: "Review influence" };
function branches(node) {
  const order = [...document.getElementById(node.key).options].map(o => o.value);
  return Object.entries(node.branches).sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
}
function drawNode(node) {
  if (node.rule) return `<b class="outcome ${node.rule.result.toLowerCase()}" data-rule="${node.rule.id}">${node.rule.id} · ${node.rule.result}</b>`;
  return `<span class="node">${names[node.key]}?</span><ul>${branches(node).map(([value, child]) =>
    `<li data-key="${node.key}" data-value="${value}"><span class="value">${value}</span>${drawNode(child)}</li>`).join("")}</ul>`;
}
const treeView = document.getElementById("tree-view");
treeView.innerHTML = branches(tree).map(([value, child]) =>
  `<article class="tree-column" data-key="need" data-value="${value}"><h3 class="value">${value}</h3>${drawNode(child)}</article>`).join("");

function clearResult() {
  clearTimeout(pending);
  submitButton.disabled = false;
  submitButton.textContent = "Run prediction";
  resultPanel.hidden = true;
  treeView.querySelectorAll(".on").forEach(el => el.classList.remove("on"));
}
function highlightPath(input) {
  treeView.querySelectorAll("[data-key]").forEach(el => {
    let node = el, matches = true;
    while (node && node !== treeView) {
      if (node.dataset.key && input[node.dataset.key] !== node.dataset.value) matches = false;
      node = node.parentElement;
    }
    el.classList.toggle("on", matches);
  });
}
form.addEventListener("change", clearResult);

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const input = {
    need: document.getElementById("need").value,
    rating: document.getElementById("rating").value,
    promo: document.getElementById("promo").value,
    shipping: document.getElementById("shipping").value,
    review: document.getElementById("review").value
  };
  const result = predictCheckout(input);
  const isYes = result.prediction === "Yes";
  clearResult();
  submitButton.disabled = true;
  submitButton.textContent = "Checking rules…";
  pending = setTimeout(() => {
  clearResult();
  highlightPath(input);
  resultPanel.hidden = false;
  resultPanel.className = `result-panel ${isYes ? "result-yes" : "result-no"}`;
  document.getElementById("result-title").textContent = isYes ? "YES — Checkout" : "NO — Not checkout";
  document.getElementById("result-description").textContent = result.fallback
    ? "No listed leaf matched this combination. The model applies the majority class from the dataset."
    : `Your answers meet every condition of ${result.rule}, which ends in ${result.prediction}.`;
  document.getElementById("result-rule").textContent = result.fallback ? "No matching rule (R1–R17): majority class Yes, 54 of 60" : `Matching rule ${result.rule}, training samples ${result.detail}`;
  const matched = DECISION_RULES.find(rule => rule.id === result.rule);
  document.getElementById("result-why").innerHTML = matched
    ? formatConditions(matched.conditions).split(" AND ").map(text => `<li>${text}</li>`).join("") : "";
  document.getElementById("result-pill").textContent = result.prediction.toUpperCase();
  resultPanel.scrollIntoView({behavior:"smooth",block:"nearest"});
  }, 250);
});
document.getElementById("reset-button").addEventListener("click", clearResult);
renderRules();
const navLinks = [...document.querySelectorAll(".main-nav a")];
function markNav() {
  const passed = navLinks.filter(link => document.querySelector(link.hash).getBoundingClientRect().top < 160);
  const current = passed.pop() || navLinks[0];
  navLinks.forEach(link => link.classList.toggle("current", link === current));
}
addEventListener("scroll", markNav, { passive: true });
