# Patients — FULL RBT Step 4 Scenario Review

Source: live nutritionist Patients UI inspected on 2026-09-25 at `https://dashboard.kysana.health/nutritionist/clients`. Scope: functional behavior only. The user accepted the Step 2 assumptions.

## Traceability matrix

| Requirement | Module | Functional requirement |
|---|---|---|
| REQ-01 | Patient list | Show each patient's name, gender, diet style, email, nutrient targets, status, and actions. |
| REQ-02 | Patient list | Search patients by UID or name using partial, case-insensitive matching (assumed). |
| REQ-03 | Patient list | Filter by Diet Style and Gender, combine filters, and clear selections. |
| REQ-04 | Patient list | Sort visible columns and paginate with selectable page sizes of 10, 20, or 50. |
| REQ-05 | New Patient | Capture name, email, gender, photo, notes, and auto-generated UID. |
| REQ-06 | New Patient | Capture age and measurements in Metric or Imperial units. |
| REQ-07 | New Patient | Capture calorie and macronutrient targets with an Auto control. Formula behavior is unspecified. |
| REQ-08 | New Patient | Capture activity, diet style, goals, medical conditions, allergies, and foods to avoid. |
| REQ-09 | New Patient | Require Name and Email, validate email format, save a valid patient, and cancel without saving. |
| REQ-10 | Patient detail | Show the selected patient's saved identity, measurements, targets, lifestyle, and medical profile. |
| REQ-11 | Edit Patient | Preload editable values, keep UID and email read-only, save changes, and cancel changes. |
| REQ-12 | Notes | Add and manage patient-specific internal notes. |
| REQ-13 | Remove Patient | Confirm or cancel removal from this nutritionist's list; patient account/data remain active. |
| REQ-14 | Linked actions | Open the selected patient's meal plan, lab reports, progress, calendar/export, or send-email destination where offered. Only launch/navigation is in scope. |

## High-level functional scenarios

| Requirement | Scenario | Description |
|---|---|---|
| REQ-01 | SC-01 | The list displays saved patient fields and corresponding action buttons. |
| REQ-01 | SC-02 | An empty result set displays a clear empty state and accurate count. |
| REQ-02 | SC-03 | Search finds a patient by full or partial name, regardless of case. |
| REQ-02 | SC-04 | Search finds a patient by UID and excludes nonmatching patients. |
| REQ-02 | SC-05 | Clearing a search restores the unfiltered list. |
| REQ-03 | SC-06 | Diet Style options All, Vegan, and Vegetarian filter matching patients. |
| REQ-03 | SC-07 | Gender options Male and Female filter matching patients. |
| REQ-03 | SC-08 | Combined search, Diet Style, and Gender conditions show only matching patients; clearing a filter removes only that condition. |
| REQ-04 | SC-09 | Clicking a sortable column changes ordering in each direction. |
| REQ-04 | SC-10 | Page-size changes and page navigation update rows and counts consistently. |
| REQ-05 | SC-11 | A new patient form accepts name, email, gender, photo, and notes while keeping UID auto-generated. |
| REQ-05 | SC-12 | Photo selection accepts JPEG/PNG within the displayed 5 MB limit and rejects unsupported or oversized files. |
| REQ-06 | SC-13 | Metric and Imperial controls change measurement fields and preserve equivalent values when switched. |
| REQ-06 | SC-14 | Age, height, weight, and goal weight each handle valid, blank, and invalid numeric input separately. |
| REQ-07 | SC-15 | Manual nutrition targets can be entered and saved separately for calories, carbs, protein, and fat. |
| REQ-07 | SC-16 | The Auto control changes target behavior without asserting an unspecified calculation formula. |
| REQ-08 | SC-17 | Activity and Diet Style selections save and reappear in detail/edit views. |
| REQ-08 | SC-18 | Goal, medical-condition, and allergy selections save and reappear in detail/edit views. |
| REQ-08 | SC-19 | Other/specify values and Foods to Avoid selections save and reappear when supported by the live controls. |
| REQ-09 | SC-20 | Missing Name and missing Email each prevent creation with their own validation message. |
| REQ-09 | SC-21 | An invalid email is rejected, while valid patient data creates one record visible in the list. |
| REQ-09 | SC-22 | Cancel leaves the list unchanged after unsaved input. |
| REQ-10 | SC-23 | Opening a row or View shows the selected patient's details, including UID, targets, and notes. |
| REQ-10 | SC-24 | Closing detail returns to the list without changing patient data. |
| REQ-11 | SC-25 | Edit preloads saved values, including Daily Activity, and keeps UID/email read-only. |
| REQ-11 | SC-26 | Saving edits updates both detail and list; cancelling edits preserves old values. |
| REQ-12 | SC-27 | Add Note saves nonblank text under the correct patient; blank text cannot be saved. |
| REQ-12 | SC-28 | Note actions edit or remove only the selected note, when offered. |
| REQ-13 | SC-29 | Cancelling removal keeps the patient in the nutritionist's list. |
| REQ-13 | SC-30 | Confirming removal removes list access without deleting the patient's platform account or data. |
| REQ-14 | SC-31 | Each linked action opens its destination for the selected patient. |

## Gaps and accepted assumptions

- No field length or numeric limits are shown for most inputs. Detailed cases will cover blank, representative valid, and clearly invalid values; exact boundary assertions remain unspecified.
- Auto nutrition calculation inputs and formula are not defined. Cases will verify observable control behavior and saved/displayed consistency only.
- Search is assumed to cover UID and name with partial, case-insensitive matching; email search is excluded.
- Goal, medical-condition, and allergy selection multiplicity and Other/specify rules are not defined. Cases will describe observable UI behavior without inventing constraints.
- A viewed patient's activity showed Very Active while Edit displayed Select level. SC-25 treats correct preloading as the intended behavior and flags the mismatch for defect triage.
- Pagination beyond one page and removal completion were not exercised against live data. Their scenarios derive from visible controls and confirmation text.
- Nonfunctional, security, accessibility, resilience, and API status-code scenarios are excluded by request.
