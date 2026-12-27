const labels = [
  "Take-home income",
  "Rent",
  "Groceries",
  "Travel",
  "Other spending",
  "Reported spend total",
];
const examples = [
  [4200, 1500, 480, 220, 400, 2600],
  [4200, 1500, 480, 220, 400, 3100],
  [2400, 1500, 480, 220, 400, 2600],
];
const $ = (id) => document.getElementById(id);
const money = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
const inputs = labels.map((name) => {
  const label = document.createElement("label");
  const input = document.createElement("input");
  Object.assign(input, {
    type: "number",
    min: "0",
    max: "99999999",
    step: "1",
    required: true,
  });
  label.append(name, input);
  $("fields").append(label);
  return input;
});
function project([income, rent, food, travel, other, reported]) {
  const total = rent + food + travel + other;
  const trace = [
    "Add expenses · " +
      [rent, food, travel, other].map(money).join(" + ") +
      " = " +
      money(total),
  ];
  if (total !== reported) {
    trace.push(
      "Compare · reported total differs by " +
        money(Math.abs(total - reported)),
      "Ask · is a line item missing or is the reported total incorrect?",
    );
    return { trace, answer: "ASK", total, reported };
  }
  const monthly = income - total;
  trace.push(
    "Check · reported spend matches the items.",
    "Subtract · " +
      money(income) +
      " − " +
      money(total) +
      " = " +
      money(monthly),
    "Repeat · " + money(monthly) + " × 6 = " + money(monthly * 6),
  );
  return { trace, answer: String(monthly * 6), monthly };
}
let expected;
function run(e) {
  e?.preventDefault();
  if (!$("data").reportValidity()) return;
  const values = inputs.map((i) => i.valueAsNumber);
  const { trace, answer, total, reported, monthly } = project(values);
  expected = answer;
  const conflict = answer === "ASK";
  $("status").textContent = conflict ? "NEEDS INPUT" : "RECONCILED";
  $("result").textContent = conflict ? "Which total?" : money(+answer);
  $("explanation").textContent = conflict
    ? "Items add to " +
      money(total) +
      ". The report says " +
      money(reported) +
      ". Resolve this mismatch before projecting."
    : money(monthly) +
      " each month if the same amounts repeat. Starting balance $0. No interest.";
  $("chart").hidden = conflict;
  if (!conflict) {
    $("bars").replaceChildren(
      ...Array.from({ length: 6 }, (_, i) => {
        const bar = document.createElement("i");
        bar.style.height = (monthly ? ((i + 1) * 100) / 6 : 1) + "%";
        bar.style.background = monthly < 0 ? "#ff916e" : "";
        bar.title = "Month " + (i + 1) + " · " + money(monthly * (i + 1));
        return bar;
      }),
    );
    $("start").textContent = "Month 1 · " + money(monthly);
    $("end").textContent = "Month 6 · " + money(monthly * 6);
  }
  $("trace").replaceChildren(
    ...trace.map((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      return li;
    }),
  );
  $("prompt").textContent =
    "Project the six-month change in cash assuming the following fictional monthly values repeat, with no interest. Check whether total spending matches the four expense items. Reply ASK if they disagree. Otherwise return only the signed integer dollar change.\n" +
    labels.map((label, i) => label + " = " + values[i]).join("\n");
  $("guess").value = $("check").textContent = "";
}
function load() {
  examples[$("example").selectedIndex].forEach((n, i) => (inputs[i].value = n));
  run();
}
$("data").oninput = () => {
  $("status").textContent = "INPUT CHANGED · RUN AGAIN";
  expected = null;
  $("prompt").textContent = "Run again for an updated prompt.";
  $("check").textContent = "";
};
$("data").onsubmit = run;
$("example").onchange = load;
$("compare").onsubmit = (e) => {
  e.preventDefault();
  const v = $("guess").value.trim().toUpperCase();
  $("check").textContent = !expected
    ? "Run the assistant first."
    : v === expected ||
        (/^[+]?[0-9]+$/.test(v) && Number(v) === Number(expected))
      ? "Matches the decision trace."
      : "Mismatch. Expected " + expected + ". Check the expense total first.";
};
load();
