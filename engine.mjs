function amount(value, field, low = 0, high = 1000000) {
  ensure(
    Number.isFinite(value) && value >= low && value <= high,
    field + " must be between " + low + " and " + high,
  );
  return value;
}
function rows(table, name, maximum = 500, minimum = 1) {
  ensure(
    Array.isArray(table) && table.length >= minimum && table.length <= maximum,
    name + " needs " + minimum + " to " + maximum + " rows",
  );
}
function fixed(value, field, scale = 100) {
  amount(value, field);
  const rounded = Math.round(value * scale);
  ensure(rounded / scale === value, field + " has too many decimal places");
  return rounded;
}
function groupBy(input, select) {
  const groups = new Map();
  for (const row of input) {
    const k = select(row);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(row);
  }
  return groups;
}
function compareList(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const delta = cmp(a[i], b[i]);
    if (delta) return delta;
  }
  return a.length - b.length;
}
function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
function parts(value, field, optional = false) {
  if (optional && value === "") return [];
  ensure(typeof value === "string" && value.length <= 2000, field + " needs a short pipe-separated list");
  const list = value.split("|").map((v) => label(v.trim(), field));
  ensure(new Set(list).size === list.length, "Duplicate entry in " + field);
  return list;
}
function whole(value, field, low = 0, high = 1000000) {
  ensure(
    Number.isSafeInteger(value) && value >= low && value <= high,
    field + " must be a whole number from " + low + " to " + high,
  );
  return value;
}
function indexBy(table, field, maximum = 500, minimum = 1) {
  rows(table, field, maximum, minimum);
  const map = new Map();
  for (const row of table) {
    const code = label(row[field], field);
    ensure(!map.has(code), "Duplicate " + field + " " + code);
    map.set(code, row);
  }
  return map;
}
function label(value, field) {
  ensure(
    typeof value === "string" && value.trim().length > 0 && value === value.trim() && value.length <= 150,
    field + " must be a nonblank code up to 150 characters without surrounding spaces",
  );
  return value;
}
function ensure(condition, message) {
  if (!condition) throw new Error(message);
}
export const example = {
  people: [
    { person: "Ren", share: 1 },
    { person: "Lee", share: 1 },
  ],
  duties: [
    {
      duty: "Arrange music",
      bundle: "Music",
      owner: "Ren",
      allowed: "Ren",
      noticing: 10,
      booking: 20,
      doing: 20,
      followup: 10,
    },
    {
      duty: "Reserve books",
      bundle: "Library",
      owner: "Ren",
      allowed: "Ren|Lee",
      noticing: 5,
      booking: 5,
      doing: 0,
      followup: 0,
    },
    {
      duty: "Return books",
      bundle: "Library",
      owner: "Ren",
      allowed: "Ren|Lee",
      noticing: 0,
      booking: 0,
      doing: 20,
      followup: 0,
    },
    {
      duty: "Market run",
      bundle: "Errands",
      owner: "Lee",
      allowed: "Lee|Ren",
      noticing: 5,
      booking: 0,
      doing: 25,
      followup: 0,
    },
  ],
};
export function analyze({ people, duties }) {
  const members = indexBy(people, "person", 50);
  indexBy(duties, "duty", 500, 0);
  const initial = new Map(),
    planning = new Map(),
    weights = new Map();
  let weight = 0,
    total = 0;
  for (const p of people) {
    ensure(!p.person.includes("|"), "Use one person code per row. Separate people with | only in allowed.");
    const w = fixed(p.share, "share", 1000);
    ensure(w > 0, "Target shares must be positive");
    weight += w;
    weights.set(p.person, w);
    initial.set(p.person, 0);
    planning.set(p.person, 0);
  }
  const grouped = groupBy(duties, (d) => label(d.bundle, "bundle")),
    bundles = [];
  ensure(grouped.size <= 150, "Compare up to 150 bundles");
  for (const [bundle, list] of grouped) {
    const owner = list[0].owner;
    ensure(members.has(owner), "Unknown owner " + owner);
    let allowed = [...members.keys()].sort(),
      minutes = 0,
      admin = 0;
    for (const d of list) {
      ensure(d.owner === owner, "One owner required for bundle " + bundle);
      const eligible = parts(d.allowed, "allowed");
      ensure(
        eligible.includes(owner) && eligible.every((p) => members.has(p)),
        "Check allowed people including the owner on " + d.duty,
      );
      allowed = allowed.filter((p) => eligible.includes(p));
      const work =
        whole(d.noticing, "noticing", 0, 10080) +
        whole(d.booking, "booking", 0, 10080) +
        whole(d.followup, "followup", 0, 10080);
      admin += work;
      minutes += work + whole(d.doing, "doing", 0, 10080);
    }
    initial.set(owner, initial.get(owner) + minutes);
    planning.set(owner, planning.get(owner) + admin);
    bundles.push({ bundle, owner, allowed, minutes, admin, duties: list.map((d) => d.duty).join(", ") });
    total += minutes;
  }
  bundles.sort((a, b) => cmp(a.bundle, b.bundle));
  const planningTotal = bundles.reduce((n, b) => n + b.admin, 0);
  // Compare exact numerators to avoid allowing even a small increase in the household's worst imbalance.
  const denominator = BigInt(weight),
    targets = people.map(({ person }) => ({
      person,
      plan: BigInt(planningTotal) * BigInt(weights.get(person)),
      all: BigInt(total) * BigInt(weights.get(person)),
    }));
  const abs = (x) => (x < 0n ? -x : x);
  function gaps(all, plan) {
    let maxPlan = 0n,
      maxTotal = 0n,
      sumTotal = 0n;
    for (const t of targets) {
      const p = abs(BigInt(plan.get(t.person)) * denominator - t.plan),
        a = abs(BigInt(all.get(t.person)) * denominator - t.all);
      if (p > maxPlan) maxPlan = p;
      if (a > maxTotal) maxTotal = a;
      sumTotal += a;
    }
    return { maxPlan, maxTotal, sumTotal };
  }
  const original = gaps(initial, planning),
    ceiling = original.maxTotal;
  let best, byPlanning;
  function consider(changes) {
    const after = new Map(initial),
      afterAdmin = new Map(planning);
    for (const [b, to] of changes)
      for (const [account, delta] of [
        [after, b.minutes],
        [afterAdmin, b.admin],
      ]) {
        account.set(b.owner, account.get(b.owner) - delta);
        account.set(to, account.get(to) + delta);
      }
    const alt = gaps(after, afterAdmin);
    const score = [
      alt.maxTotal,
      alt.sumTotal,
      changes.length,
      ...changes.map(([b]) => b.bundle),
      ...changes.map(([, p]) => p),
    ];
    if (!best || compareList(score, best.score) < 0) best = { score, changes, after, afterAdmin };
    if (alt.maxTotal <= ceiling) {
      const rank = [alt.maxPlan, alt.maxTotal, alt.sumTotal, ...score.slice(2)];
      if (!byPlanning || compareList(rank, byPlanning.rank) < 0)
        byPlanning = { rank, after, afterAdmin, changes };
    }
  }
  consider([]);
  for (const [i, b] of bundles.entries()) {
    for (const to of b.allowed) if (to !== b.owner) consider([[b, to]]);
    for (const c of bundles.slice(i + 1))
      if (c.owner !== b.owner && c.allowed.includes(b.owner) && b.allowed.includes(c.owner))
        consider([
          [b, c.owner],
          [c, b.owner],
        ]);
  }
  // All fractions are nonnegative. Round exact hundredths half up only for display.
  const rounded = (numerator) => Number((numerator * 100n + denominator / 2n) / denominator) / 100;
  const difference = (value, goal) => rounded(abs(BigInt(value) * denominator - goal));
  const balance = targets.map(({ person, all }) => ({
    person,
    targetMinutes: rounded(all),
    planning: planning.get(person),
    current: initial.get(person),
    proposedPlanning: best.afterAdmin.get(person),
    proposed: best.after.get(person),
  }));
  const exact = people.every(
    ({ person }) =>
      BigInt(best.after.get(person)) * BigInt(weight) === BigInt(total) * BigInt(weights.get(person)),
  );
  const status = best.changes.length
    ? exact
      ? "Proposed moves meet targets"
      : "Proposed moves improve balance"
    : exact
      ? "Already at target"
      : "No permitted single move or swap improves balance";
  const planningAlternative = targets.map(({ person, all: goal, plan: adminGoal }) => {
    const share = members.get(person).share;
    const trial = byPlanning.after.get(person),
      admin = byPlanning.afterAdmin.get(person);
    return {
      person,
      share,
      targetPlanning: rounded(adminGoal),
      normalPlanning: best.afterAdmin.get(person),
      alternativePlanning: admin,
      normalPlanningGap: difference(best.afterAdmin.get(person), adminGoal),
      alternativePlanningGap: difference(admin, adminGoal),
      targetTotal: rounded(goal),
      normalTotal: best.after.get(person),
      alternativeTotal: trial,
      normalTotalGap: difference(best.after.get(person), goal),
      alternativeTotalGap: difference(trial, goal),
      take: byPlanning.changes
        .filter(([b, to]) => to === person)
        .map(([b]) => b.bundle)
        .join(", "),
      give: byPlanning.changes
        .filter(([b]) => b.owner === person)
        .map(([b]) => b.bundle)
        .join(", "),
    };
  });
  const householdGaps = [
    ["Current", original],
    ["Total time", gaps(best.after, best.afterAdmin)],
    ["Planning time", gaps(byPlanning.after, byPlanning.afterAdmin)],
  ].map(([plan, result]) => ({
    plan,
    largestPlanningGap: rounded(result.maxPlan),
    largestTotalGap: rounded(result.maxTotal),
    originalTotalCeiling: rounded(ceiling),
    planningImproves: result.maxPlan < original.maxPlan,
    totalImproves: result.maxTotal < ceiling,
  }));
  return {
    balance,
    summary: [{ status, largestDeviationMinutes: rounded(best.score[0]) }],
    moves: best.changes.map(([b, to]) => ({
      bundle: b.bundle,
      duties: b.duties,
      from: b.owner,
      to,
      minutes: b.minutes,
      planning: b.admin,
    })),
    planningAlternative,
    householdGaps,
  };
}
