# Planning Share

Compare how much household planning and follow-through each person carries and suggest a fair exchange of whole responsibilities.

Ren spends 50 minutes arranging activities and 40 doing them. Lee spends 30 minutes on errands. They agree on equal time. Moving one self-contained 30-minute responsibility from Ren to Lee could bring both to 60 minutes.

## Compare how planning time is shared

A second comparison prioritizes planning time while guarding the largest existing total workload deviation. Moving Library to Lee leaves Ren with 40 planning minutes and Lee with 15. Both have 60 total minutes and the planning target is 27.5 each.

A household summary compares the largest planning and total-time gaps before and after each proposal, with the original total-time ceiling.

![Planning Share offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `planningAlternative` in Results. Compare the normal and alternative planning gaps for each person. Use give and take to discuss a whole-bundle change from the original assignments. The alternative cannot increase the household’s largest current total-time gap.

Compare the three rows in householdGaps. Check planningImproves and totalImproves for changes too small to see after rounding.

The same shares apply to planning and total minutes. Only single transfers and reciprocal exchanges are considered. Displayed minutes round to two decimal places. The comparison uses exact shares and considers one transfer or one reciprocal exchange at a time.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Ren takes three shares** — Set Ren’s share to three and keep Lee’s at one. Their existing 90 and 30 minutes already meet the targets, so no bundle changes hands.

Choose **Compare examples** to load the second case and inspect `balance`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Check the largest remaining deviation when no move appears. The current split may already fit, or no allowed single transfer or swap improves it.

## Input reference

- **`people`** · Use unique person and positive share as relative target weights. Equal weights mean equal desired minutes.
  
  Headers — `person`, `share`
- **`duties`** · Use unique duty, bundle for work that stays together, owner matching person and allowed as pipe-separated consenting people including owner. Enter weekly whole minutes for noticing, booking, doing and followup. A bundle has one owner.
  
  Headers — `duty`, `bundle`, `owner`, `allowed`, `noticing`, `booking`, `doing`, `followup`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `balance` · 2 sample rows
- `summary` · 1 sample rows
- `moves` · 1 sample rows
- `planningAlternative` · 2 sample rows
- `householdGaps` · 3 sample rows

First row of `planningAlternative` from the included example

```json
{
  "person": "Ren",
  "share": 1,
  "targetPlanning": 27.5,
  "normalPlanning": 40,
  "alternativePlanning": 40,
  "normalPlanningGap": 12.5,
  "alternativePlanningGap": 12.5,
  "targetTotal": 60,
  "normalTotal": 60,
  "alternativeTotal": 60,
  "normalTotalGap": 0,
  "alternativeTotalGap": 0,
  "take": "",
  "give": "Library"
}
```

Read balance together for planning minutes, total work and proposed changes. Check moves for the exact duties that change hands. Adjust estimates or remove an unaccepted recipient and run again.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv planningAlternative
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace people=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `planning-share --demo`. Remove it with `npm uninstall --global planning-share`.

## Method and limits

Add minutes by person and bundle. Allocate the total target in proportion to shares. Compare keeping the current plan with every permitted single bundle transfer and two-owner bundle exchange. A recipient must be allowed on every row. Minimize the largest absolute deviation, then total deviation and number of changes. Resolve ties by bundle code.

Time alone misses stress, skill and preference. A local exchange may leave a better arrangement undiscovered. The proposal requires everyone’s agreement.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
