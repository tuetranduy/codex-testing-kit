# Menu functional testing — FULL RBT Step 4 review

Based on the [Step 2 decisions](menu_rbt_step2_analysis.md) and [Step 3 module map](menu_rbt_step3_decomposition.md). The requirement IDs below are derived from the live UI because no separate Menu specification was supplied. Scope is functional behavior only; no nonfunctional, accessibility, security, or API status-code tests are planned.

## Traceability matrix

| Requirement | Observed or adopted functional rule | Module | Scenarios |
|---|---|---|---|
| REQ-01 | Menu opens and presents meal and Food cards with image, name, macros, calories, View, and Assign. Meal cards show time; Food cards show values per 100 g. | M01 | SC-01–SC-03 |
| REQ-02 | Search narrows meal and Food results and shows an empty state when nothing matches. | M02 | SC-04–SC-06 |
| REQ-03 | Type, Calories, Net Carbs, More Fat, and Diet controls filter catalog results; dropdown filters can be cleared. | M02 | SC-07–SC-12 |
| REQ-04 | Category tabs and pagination select a result subset and page. | M03 | SC-13–SC-16 |
| REQ-05 | View opens Meal or Food Details with saved content and the corresponding action entry points. | M04 | SC-17–SC-20 |
| REQ-06 | Create Meal basic information supports image, name, description, cooking time, serving size, visibility, and categories. | M05 | SC-21–SC-28 |
| REQ-07 | Calories, Protein, Carbs, and Fat can be recorded separately. | M06 | SC-29, SC-31–SC-32 |
| REQ-08 | All 27 vitamin/mineral fields can be recorded separately. | M06 | SC-30–SC-32 |
| REQ-09 | Ingredient rows support name, quantity, unit, add, and remove. | M07 | SC-33–SC-34, SC-37 |
| REQ-10 | Recipe steps support text, add, remove, and KysanaAI generation. | M07 | SC-35–SC-37 |
| REQ-11 | A saved meal can be edited or deleted through Meal Details; Delete has confirmation. | M08 | SC-38–SC-43 |
| REQ-12 | A meal or Food can be assigned from a card or details to selected patients, with date, slot, note, nutritional impact, and success summary. Food assignment adds a gram quantity. | M09 | SC-44–SC-54 |

## High-level functional scenarios

| Module | Scenario IDs | Scenarios for review |
|---|---|---|
| M01 Catalog | SC-01–SC-03 | **SC-01** Open Menu and confirm the catalog loads. **SC-02** Verify each card's displayed meal values against its details. **SC-03** Open View and Assign from the intended card when multiple cards are present. |
| M02 Search and filters | SC-04–SC-12 | **SC-04** Search by a known full and partial meal name. **SC-05** Show the no-results message for a nonmatching query. **SC-06** Clear search and restore results. **SC-07** Select and clear Type. **SC-08** Select and clear every displayed Calories band, including representative boundary records in controlled data. **SC-09** Select and clear each Net Carbs band. **SC-10** Toggle More Fat and inspect the result change. **SC-11** Select and clear each Diet option. **SC-12** Combine search and filters, then clear one control without discarding the others. |
| M03 Categories and pagination | SC-13–SC-16 | **SC-13** Switch All and every category tab. **SC-14** Find a meal under its primary and extra categories. **SC-15** Navigate first, middle, and last pages with numbered, Previous, and Next controls. **SC-16** Change category/filter while on a later page and verify a valid page and result set. |
| M04 Meal Details | SC-17–SC-20 | **SC-17** Open details and compare name, description, time, servings, and macros with the saved meal. **SC-18** Switch Ingredients and Recipe tabs for populated and empty sections. **SC-19** Close details and return to the same catalog context. **SC-20** Verify Assign, Edit, and Delete open their intended flows. |
| M05 Basic information | SC-21–SC-28 | **SC-21** Accept JPEG/PNG image and reject a different file type or over-5-MB image. **SC-22** Validate Meal name independently, including blank and whitespace-only input. **SC-23** Validate Description independently with ordinary text and blank input. **SC-24** Validate Cooking time and Serving size in separate numeric cases. **SC-25** Select Public and Private separately. **SC-26** Change primary Category and independent extra categories. **SC-27** Cancel Create without a saved meal. **SC-28** Save a controlled meal and find it in the catalog/details. |
| M06 Nutrition fields | SC-29–SC-32 | **SC-29** Validate Calories, Protein, Carbs, and Fat separately with representative valid, blank, negative, and nonnumeric inputs. **SC-30** Validate each of the 27 named vitamin/mineral fields separately with positive and invalid/boundary values. **SC-31** Save optional nutrition fields blank and inspect their displayed/default values. **SC-32** Confirm a rejected numeric entry does not change a saved meal's values. |
| M07 Ingredients and recipe | SC-33–SC-37 | **SC-33** Add/remove ingredient rows and preserve their order. **SC-34** Validate ingredient name, quantity, and unit separately. **SC-35** Add, edit, remove, and order recipe steps. **SC-36** Generate recipe text with KysanaAI and review it before saving. **SC-37** Save populated and empty sections, then verify Meal Details reflects each state. |
| M08 Edit and delete | SC-38–SC-43 | **SC-38** Open Edit with fields prefilled from a controlled meal. **SC-39** Save an edit and verify card/details values. **SC-40** Cancel Edit and preserve original values. **SC-41** Cancel Delete confirmation and preserve the meal. **SC-42** Confirm Delete on an isolated QA meal and verify catalog removal. **SC-43** Inspect the resulting patient plan for a controlled meal that had been assigned before edit/delete. |
| M09 Assign meal | SC-44–SC-54 | **SC-44** Start assignment from card and details. **SC-45** Search/select one or multiple linked patients. **SC-46** Keep Next unavailable with no patient selected. **SC-47** Inspect default date/Breakfast slot and choose another date/slot. **SC-48** Add or omit a patient note. **SC-49** Compare nutritional impact with meal and patient targets. **SC-50** Use Continue and verify immediate success summary. **SC-51** Verify the selected patient's Meal Plan contains the saved meal in the chosen date/slot. **SC-52** Start Assign to More Patients from success. **SC-53** Cancel before Continue and verify no assignment. **SC-54** Inspect past-date and occupied-slot behavior using controlled data. |

## Gap analysis and test-case handling

Additional read-only inspection during Step 5 found Food cards and a Food-specific quantity field. These fit the approved SC-01–SC-04, SC-17–SC-20, and SC-44–SC-51 flows; detailed cases cover them under the existing IDs.

| Gap | Handling in detailed cases |
|---|---|
| No published meal-name maximum or uniqueness rule. | Assert observed blank-name error; use concrete ordinary and whitespace values. Do not invent a character limit or duplicate-name error. |
| No published numeric maximum or decimal precision for macros/nutrients. | Use per-field valid, zero/blank, negative, and nonnumeric partitions. Assert that accepted values persist and rejected values do not corrupt saved data; record actual precision behavior during execution. |
| `More Fat` threshold and shared Net Carbs endpoints are not stated. | Test toggling and labeled range selections with controlled boundary records; do not assert an invented threshold. |
| Public/Private catalog effect is not described. | Use two controlled owned meals and compare where each appears; report the observed functional effect. No role/authorization cases. |
| Assignment past-date, conflict replacement, and post-delete effects are not defined. | Keep SC-43 and SC-54 exploratory until controlled fixture observation supplies expected results; do not overwrite baseline patient data. |
| KysanaAI output contract is not stated. | Cover invocation, returned editable text, and cancel/save behavior without asserting exact generated wording. |

## Review checkpoint

Please confirm this scenario list or identify any scenarios to add/remove. The FULL RBT skill requires scenario review before Step 5 detailed test-case generation.
