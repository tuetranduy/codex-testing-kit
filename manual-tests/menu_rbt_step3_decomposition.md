# Menu functional testing — FULL RBT Step 3

Source and decisions: [Step 2 analysis](menu_rbt_step2_analysis.md). Scope is the complete Menu workflow. Shared notifications, profile, connection-code controls, nonfunctional behavior, and security testing are outside this Menu plan.

| Module | Sub-modules and function | Dependencies |
|---|---|---|
| M01 — Catalog entry and cards | Open `/nutritionist/menu`; render meal and Food cards with name, image, macros, calories, View, and Assign to Patient. Meal cards show time; Food cards show per-100-g data and keto-friendliness. | Authenticated nutritionist and catalog data. |
| M02 — Search and filters | Search meal names; filter by Type, Calories, Net Carbs, More Fat, and Diet; clear selected dropdown filters; show no-results guidance. | M01 card data; server-side catalog query. |
| M03 — Categories and pagination | Choose All or a category tab; navigate numbered pages, Previous, and Next; preserve the active query/filter context as the catalog changes. | M01 and M02; catalog result count. |
| M04 — Meal and Food Details | Open/close details; show item data and macros. Meal Details has Ingredients, Recipe, Assign, Edit, and Delete. Food Details shows per-100-g values and Assign, without Edit/Delete. | M01 result card and selected catalog record. |
| M05 — Meal basic information | Create form image, Meal name, Description, Cooking time, Serving size, Visibility, primary Category, extra categories; Save and Cancel. | Create route; saved record feeds M01 and M04. |
| M06 — Nutrition fields | Calories, Protein, Carbs, Fat, and 27 separate vitamin/mineral values on Create/Edit. | M05 Save; displayed macro values feed M01, M04, and M09 nutritional impact. |
| M07 — Ingredients and recipe | Add, edit, and remove repeatable ingredient name/quantity/unit rows and recipe step rows; optionally generate recipe text with KysanaAI. | M05 Save; saved sections feed M04 tabs. AI-generated content must remain reviewable before Save. |
| M08 — Edit and delete meal | Open Edit from Meal Details; update saved fields; cancel or save edits; open Delete confirmation, cancel, or confirm using a controlled QA meal. | M04; M05–M07 field rules; M01 reflects saved mutation. Existing assignment effects require controlled data. |
| M09 — Assign meal or Food | Open assignment from card or details; search/select patients; choose date and meal slot, add optional note, review nutritional impact; Food adds a gram quantity field; `Continue` saves and shows success; inspect patient Meal Plan. | M01/M04 selected item, linked patient list, patient meal-plan data. Controlled fixtures required for conflict and reassignment scenarios. |

## Data and flow dependencies

```mermaid
flowchart LR
  A[M01 Catalog] --> B[M02 Search and filters]
  A --> C[M03 Categories and pagination]
  A --> D[M04 Details]
  E[M05 Basic information] --> F[M06 Nutrition fields]
  E --> G[M07 Ingredients and recipe]
  F --> H[M08 Edit and delete]
  G --> H
  D --> H
  A --> I[M09 Assign meal]
  D --> I
  I --> J[Patient Meal Plan]
  H --> A
```

## Test data boundaries

- Read-only catalog and detail cases can use stable QA meal fixtures already visible on the live page.
- Create, Edit, Delete, and assignment mutation cases should use isolated QA meals and patients; avoid changing baseline catalog records.
- Numeric and range rules without published limits remain explicit gaps in Step 4 rather than invented assertions.
