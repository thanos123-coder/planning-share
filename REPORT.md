# Planning Share

Household logistics · Product report · Version 0.2.0 · 15 December 2026

**Compare how much household planning and follow-through each person carries and suggest a fair exchange of whole responsibilities.**

## Who would open it

Ren spends 50 minutes arranging activities and 40 doing them. Lee spends 30 minutes on errands. They agree on equal time. Moving one self-contained 30-minute responsibility from Ren to Lee could bring both to 60 minutes.

## Compare how planning time is shared

Two people can meet their agreed weekly minutes exactly while one still handles almost every booking and follow-up. Planning Share reports those minutes separately but optimizes only total workload. It can therefore conclude the target is met even when a permitted equal-time exchange would distribute planning more evenly.

A second comparison prioritizes planning time while guarding the largest existing total workload deviation.

Select `planningAlternative` in **Results**. Compare the normal and alternative planning gaps for each person. Use give and take to discuss a whole-bundle change from the original assignments. The alternative cannot increase the household’s largest current total-time gap.

**Worked example** — Moving Library to Lee leaves Ren with 40 planning minutes and Lee with 15. Both have 60 total minutes and the planning target is 27.5 each.

## Research and comparison

* [Allison Daminger on the cognitive dimension of household labor](https://www.allisondaminger.com/research) — The research distinguishes anticipating needs, identifying options, making decisions and monitoring results. Recording some of these activities separately can reveal work hidden inside an overall time total.

* [Eve Rodsky’s Fair Play method](https://www.fairplaylife.com/the-book) — The household card exercise asks participants to decide who leads each responsibility. An exchange that preserves ownership of a whole responsibility is easier to discuss than a transfer of an abstract number of minutes.

Fair Play provides a way to discuss ownership. Planning Share already groups related duties and checks everyone’s permissions. It can compare two ways to evaluate the same permitted exchanges, making visible the choice between balancing total time and balancing planning time.

## Design and verification for version 0.2

Add a planning-focused alternative that minimizes the largest planning deviation from the entered shares without making the current worst total-time deviation larger. Show the proposed bundle exchanges and both sets of deviations alongside the normal result.

Score the existing no-change, single-transfer and reciprocal-swap candidates against a second target based on total noticing, booking and follow-up minutes. Retain the total-time bound. Break ties using total imbalance, change count and stable names. Share the existing enumeration so the comparisons use exactly the same permissions.

**Check this case** — Give each person 60 total minutes, with one holding two 30-minute planning bundles and the other two 30-minute execution bundles. A permitted equal-length swap preserves 60 each and changes the planning split from 60 and zero to 30 each. Restrict either side’s relevant permissions and that swap must disappear.

The comparison uses the same shares for both kinds of work. Minutes do not capture difficulty or personal preference. Household members decide whether to adopt a change.

**Implementation limits** — The same shares apply to planning and total minutes. Only single transfers and reciprocal exchanges are considered.

## Follow-up review

A household summary compares the largest planning and total-time gaps before and after each proposal, with the original total-time ceiling.

Compare the three rows in householdGaps. Check planningImproves and totalImproves for changes too small to see after rounding.

**Regression case** — A reciprocal swap cuts the largest planning gap from 30 minutes to zero without raising a zero total-time ceiling. Exact ranking also catches a gain below one millionth of a minute.

Displayed minutes round to two decimal places. The comparison uses exact shares and considers one transfer or one reciprocal exchange at a time.

## Alternate example · Ren takes three shares

Set Ren’s share to three and keep Lee’s at one. Their existing 90 and 30 minutes already meet the targets, so no bundle changes hands.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `balance` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Check the largest remaining deviation when no move appears. The current split may already fit, or no allowed single transfer or swap improves it.

## Why build a separate tool

Count noticing, booking and follow-up minutes alongside execution, then compare permitted swaps against agreed workload shares while keeping dependent tasks together.

Try that task with [donetick/donetick](https://github.com/donetick/donetick) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`household mental load stars:>=1000`](https://github.com/search?type=repositories&q=household+mental+load+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`household mental load in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=household+mental+load+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`people`** — Use unique person and positive share as relative target weights. Equal weights mean equal desired minutes.

* **`duties`** — Use unique duty, bundle for work that stays together, owner matching person and allowed as pipe-separated consenting people including owner. Enter weekly whole minutes for noticing, booking, doing and followup. A bundle has one owner.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Add minutes by person and bundle. Allocate the total target in proportion to shares. Compare keeping the current plan with every permitted single bundle transfer and two-owner bundle exchange. A recipient must be allowed on every row. Minimize the largest absolute deviation, then total deviation and number of changes. Resolve ties by bundle code.

## What to do with the result

Read balance together for planning minutes, total work and proposed changes. Check moves for the exact duties that change hands. Adjust estimates or remove an unaccepted recipient and run again.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`people`** — `person` (string), `share` (number)

* **`duties`** — `duty` (string), `bundle` (string), `owner` (string), `allowed` (string), `noticing` (number), `booking` (number), `doing` (number), `followup` (number)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`balance`** · 2 → 2 rows. `person`, `targetMinutes`, `planning`, `current`, `proposedPlanning`, `proposed`.

* **`summary`** · 1 → 1 rows. `status`, `largestDeviationMinutes`.

* **`moves`** · 1 → 0 rows. `bundle`, `duties`, `from`, `to`, `minutes`, `planning`.

* **`planningAlternative`** · 2 → 2 rows. `person`, `share`, `targetPlanning`, `normalPlanning`, `alternativePlanning`, `normalPlanningGap`, `alternativePlanningGap`, `targetTotal`, `normalTotal`, `alternativeTotal`, `normalTotalGap`, `alternativeTotalGap`, `take`, `give`.

* **`householdGaps`** · 3 → 3 rows. `plan`, `largestPlanningGap`, `largestTotalGap`, `originalTotalCeiling`, `planningImproves`, `totalImproves`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Time alone misses stress, skill and preference. A local exchange may leave a better arrangement undiscovered. The proposal requires everyone’s agreement.

## Acceptance cases

Transferring 30 gives 60 each in this example. Restricting every bundle to its owner leaves the original plan intact. A split-owner bundle must be corrected.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Moving the entire library bundle gives each person one hour
* One duty without permission blocks transfer of the entire bundle
* A smaller reciprocal exchange can outperform either one-way move
* Ownership cannot split inside a bundle
* Distinguish no permitted improvement from already balanced
* An exchange can split planning evenly without losing the total-time balance
* A recipient must agree to every duty and a planning-only move cannot worsen the total ceiling
* The example carries planning minutes and preserves all work
* A sub-millionth gain survives exact ranking and remains visible when displayed gaps tie
* All targets and gaps round the same exact half-cent minute upward
* Planning can improve under a zero ceiling and shares and names remain addressable

## Pilot before broader release

Compare against how you currently divide work. After one week, check each person’s actual minutes and whether the proposed transfers felt workable.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
