# Menu functional testing — FULL RBT Step 2

Source: live nutritionist UI at `https://dashboard.kysana.health/nutritionist/menu`, inspected on 2026-09-26 at 1920×1080. The user confirmed the live UI as the requirement source. No separate Menu requirements document was supplied. Scope excludes nonfunctional and security tests.

## Observed paths

| Path | Live UI evidence |
|---|---|
| Happy: browse meals | The Menu opens with meal cards showing image, duration, carbohydrate/protein/fat, calories, View, and Assign to Patient. Twelve cards appear on the first page, with numbered pagination. |
| Happy: find meals | Search accepts a meal name. Type, Calories, Net Carbs, More Fat, Diet, and category tabs narrow the card list. Clear filter is available in dropdown filters after selection. |
| Happy: inspect meal | View opens Meal Details with image, description, time, servings, per-serving macros, Ingredients and Recipe tabs, Assign, Edit, Delete, and Close actions. |
| Happy: create meal | Create Meal opens a form with image, name, description, cooking time, serving size, visibility, primary and extra categories, macros, 27 vitamin/mineral fields, repeatable ingredients, and repeatable recipe steps. Cancel returns to Menu. |
| Happy: assign meal | Assign Meal has patient selection, date/meal-slot/note entry, and a final success summary. Search and checkbox selection are available for patients. |
| Alternate: browse categories and pages | A category tab changes the visible catalog and its page count; the first page has Previous disabled and Next enabled. |
| Alternate: edit/delete | Meal Details exposes an Edit route and a Delete confirmation. Canceling Delete leaves the meal intact. |
| Exception: no results | Search combined with a filter can show `No meals found matching your filters` and guidance to adjust the criteria. |
| Exception: blank create form | Save Meal on an empty form stays on Create Meal and shows `Meal name is required`. |

### Additional live finding during Step 5

Searching oats returned both a recipe card (Overnight No-Oats with Raspberries) and a Food card (Oat Flakes (Rolled Oats)). The Food card shows a Food badge, keto-friendliness indicator, macros and calories per 100 g, View, and Assign to Patient. Food Details has 100 g values and no Edit/Delete controls. Its assignment wizard adds an Enter quantity spinbutton (default 100 g, HTML min 0, decimal step); 50 g showed rounded impact of 191 kcal, 30 g carbs, 7 g protein, and 4 g fat. Quantity 0 showed Enter a positive number; a blank quantity disabled Continue. This finding extends the approved Menu functional scope without adding security or nonfunctional scenarios.

## Clarifications needed before scenario design

**Q1 — Workflow scope.** The Menu links to Create Meal, Edit, Delete, and Assign Meal. Should detailed cases include all linked workflows, including the 27 vitamin/mineral fields? **Proposed assumption:** include the complete Menu workflow and separate field validation cases for every Create/Edit field.

**Q2 — Create/Edit rules.** The UI marks only Meal name with `*`; most text inputs expose no HTML length, range, or required constraints. What are the required fields, name uniqueness rule, character limits, allowed numeric values and precision, and handling of blank nutrient values? Are ingredients and recipe steps optional? **Proposed assumption:** only name is required; blank optional numeric fields are accepted; numeric fields accept nonnegative values; no uniqueness or length limit is asserted without a requirement.

**Q3 — Catalog filters.** What exactly does `More Fat` mean, are Type and category tabs equivalent or independent, and should multiple filters combine with AND logic? Are calorie and net-carb endpoints inclusive? **Proposed assumption:** selected filters combine with AND; interval labels indicate inclusive bounds; `More Fat` is a separate toggle whose threshold requires product definition.

**Q4 — Assignment behavior.** The live wizard saved a meal to the selected patient on `Continue` from step 2, with the date defaulting to today and meal type defaulting to Breakfast even though no slot was selected. Is this intended? What should happen for past dates and an occupied slot: reject, append, or replace after confirmation? **Proposed assumption:** treat today's date, Breakfast, and immediate save on `Continue` as the current functional contract; leave occupied-slot and past-date results unasserted until specified. The exploratory assignment was removed, saved, and verified absent after reload.

**Q5 — Visibility and existing assignments.** Create Meal offers Public and Private; Meal Details exposes Edit and Delete. What should the visibility setting change in the Menu catalog, and what happens to existing patient assignments when a meal is edited or deleted? **Proposed assumption:** cover the visible catalog behavior using meals owned by the nutritionist and a controlled QA fixture for destructive cases; exclude access-control/security tests.

**Q6 — Detail content.** The inspected QA meal's Ingredients tab was empty and its Recipe tab displayed placeholder guidance. Should saved meals with no ingredients or recipe steps show empty content, guidance, or validation preventing save? **Proposed assumption:** optional sections may be empty, and their empty state should be explicit.

## User decisions and resolved working rules

On 2026-09-26, the user confirmed Q1: cover the complete Menu workflow, including Create, Edit, Delete, Assign, and all nutrient fields. For Q2–Q6, the user directed us to use live findings and the proposed assumptions.

- Only Meal name is visibly required; an empty Save Meal attempt shows `Meal name is required`. Test the observed rule. Do not claim unobserved name uniqueness, length, precision, or maximum nutrient values. Record those as requirements gaps and phrase validation expectations around accepting ordinary values and handling invalid input without corrupting saved data.
- Treat optional numeric inputs as nonnegative numbers for functional case design; leave exact maximum and decimal precision open because the UI states neither.
- Treat active filters as cumulative and labeled ranges as inclusive for scenario design. Mark the `More Fat` threshold and shared interval endpoints as open product-rule gaps.
- Treat today's date, Breakfast, and Save on `Continue` as the assignment behavior observed live. Do not assert an occupied-slot or past-date outcome without controlled fixture evidence.
- Cover Public/Private as a functional visibility setting with owned QA meals. Exclude access-control/security scenarios. Use controlled fixtures for edit/delete and patient-assignment effects.
- Treat Ingredients and Recipe as optional sections that can show empty content or guidance, as seen in the QA meal.

## Evidence

- Initial Menu screenshot: [menu_step1_live.png](menu_step1_live.png)
- Meal Details screenshot: [menu_step2_detail.png](menu_step2_detail.png)
