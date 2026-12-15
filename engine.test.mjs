import { test } from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";
test("Moving the entire library bundle gives each person one hour", () => {
  const data = structuredClone(example);
  const r = analyze(data);
  assert.equal(r.balance[0].planning, 50);
  assert.deepEqual(
    r.balance.map((p) => p.proposed),
    [60, 60],
  );
  assert.equal(r.moves[0].bundle, "Library");
  assert.equal(r.moves[0].minutes, 30);
});
test("One duty without permission blocks transfer of the entire bundle", () => {
  const data = structuredClone(example);
  data.duties[1].allowed = "Ren";
  assert.equal(analyze(data).moves.length, 0);
});
test("A smaller reciprocal exchange can outperform either one-way move", () => {
  const data = structuredClone(example);
  data.duties[0].allowed = "Lee|Ren";
  data.duties[1].allowed = "Ren";
  const r = analyze(data);
  assert.equal(r.moves.length, 2);
  assert.equal(r.balance[0].proposed, 60);
});
test("Ownership cannot split inside a bundle", () => {
  const data = structuredClone(example);
  data.duties[1].owner = "Lee";
  assert.throws(() => analyze(data), /One owner/);
});

test("Distinguish no permitted improvement from already balanced", () => {
  const x = structuredClone(example);
  x.duties[1].allowed = "Ren";
  const stuck = analyze(x).summary[0];
  assert.match(stuck.status, /No permitted/);
  assert.equal(stuck.largestDeviationMinutes, 30);
  x.people[0].share = 3;
  assert.deepEqual(analyze(x).summary[0], { status: "Already at target", largestDeviationMinutes: 0 });
});

function equalTime() {
  const d = structuredClone(example);
  d.duties = d.duties.map((r, j) => ({
    ...r,
    bundle: r.duty,
    owner: j < 2 ? "Ren" : "Lee",
    allowed: "Ren|Lee",
    noticing: j < 2 ? 30 : 0,
    booking: 0,
    doing: j >= 2 ? 30 : 0,
    followup: 0,
  }));
  return d;
}
test("An exchange can split planning evenly without losing the total-time balance", () => {
  const r = analyze(equalTime());
  assert.deepEqual(r.moves, []);
  assert.deepEqual(
    r.planningAlternative.map((x) => [x.normalPlanning, x.alternativePlanning, x.alternativeTotal]),
    [
      [60, 30, 60],
      [0, 30, 60],
    ],
  );
  assert.equal(r.planningAlternative[0].take, r.planningAlternative[1].give);
});
test("A recipient must agree to every duty and a planning-only move cannot worsen the total ceiling", () => {
  const d = equalTime();
  d.duties[2].allowed = d.duties[3].allowed = "Lee";
  const r = analyze(d).planningAlternative;
  assert.deepEqual(
    r.map((p) => p.alternativePlanning),
    [60, 0],
  );
  d.duties = [];
  assert.ok(analyze(d).planningAlternative.every((p) => p.alternativePlanningGap === 0 && p.give === ""));
});
test("The example carries planning minutes and preserves all work", () => {
  const r = analyze(example).planningAlternative;
  assert.deepEqual(
    r.map((p) => [p.targetPlanning, p.alternativePlanning, p.alternativeTotal]),
    [
      [27.5, 40, 60],
      [27.5, 15, 60],
    ],
  );
  assert.equal(r[0].give, "Library");
});

test("A sub-millionth gain survives exact ranking and remains visible when displayed gaps tie", () => {
  const x = equalTime();
  x.duties.length = 1;
  x.duties[0].noticing = 1;
  x.people[0].share = 999999.999;
  x.people[1].share = 1000000;
  const r = analyze(x);
  assert.deepEqual(
    r.balance.map((p) => p.proposed),
    [0, 1],
  );
  assert.equal(r.moves[0].to, "Lee");
  assert.equal(r.householdGaps[1].totalImproves, true);
  assert.equal(r.householdGaps[1].largestTotalGap, r.householdGaps[0].originalTotalCeiling);
});
test("All targets and gaps round the same exact half-cent minute upward", () => {
  const x = equalTime();
  x.duties.length = 1;
  x.duties[0].noticing = 23;
  x.people[1].share = 39;
  const r = analyze(x);
  const p = r.planningAlternative[0];
  for (const value of [
    p.targetPlanning,
    p.targetTotal,
    p.normalPlanningGap,
    p.normalTotalGap,
    p.alternativeTotalGap,
    p.alternativePlanningGap,
    r.balance[0].targetMinutes,
    r.summary[0].largestDeviationMinutes,
  ])
    assert.equal(value, 0.58);
  assert.deepEqual(
    r.householdGaps.map((g) => [g.largestPlanningGap, g.largestTotalGap, g.originalTotalCeiling]),
    [
      [22.43, 22.43, 22.43],
      [0.58, 0.58, 22.43],
      [0.58, 0.58, 22.43],
    ],
  );
});
test("Planning can improve under a zero ceiling and shares and names remain addressable", () => {
  const x = equalTime();
  assert.deepEqual(
    analyze(x).householdGaps.map((g) => [g.largestPlanningGap, g.originalTotalCeiling]),
    [
      [30, 0],
      [30, 0],
      [0, 0],
    ],
  );
  x.people[0].share = 1.0000000001;
  assert.throws(() => analyze(x), /decimal/);
  x.people[0].person = "Ren|Lee";
  assert.throws(() => analyze(x), /person.*allowed/);
});
