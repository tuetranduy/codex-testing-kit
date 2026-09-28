"""Generate the approved FULL RBT Menu case list and delivery table."""

from __future__ import annotations

import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent
CASES: list[dict] = []
FIXTURE_A = "QA Oatmeal Bowl 20260914-031"
CATALOG = "Controlled Menu catalog M-A: QA Menu Low 20260926-001 (Breakfast, Vegan, 100 kcal, 5 g net carbs, 1 g fat); QA Menu Mid 20260926-002 (Lunch, Everything, 300 kcal, 10 g net carbs, 20 g fat); QA Menu High 20260926-003 (Dinner, Vegetarian, 801 kcal, 30 g net carbs, 60 g fat)"
PATIENTS = "Controlled patients QA Menu Patient A 20260926 (2,200 kcal, 150 g protein, 250 g carbs, 70 g fat) and QA Menu Patient B 20260926 (1,800 kcal, 120 g protein, 180 g carbs, 60 g fat)"
CATEGORY_FIXTURES = {
    "All": "QA Menu Low 20260926-001",
    "Breakfast": "QA Menu Low 20260926-001",
    "Lunch": "QA Menu Mid 20260926-002",
    "Dinner": "QA Menu High 20260926-003",
    "Snacks": "QA Menu Snack 20260926-048",
    "Drinks / Smoothies / Shakes": "QA Menu Smoothie 20260926-049",
    "Salads / Bowls": "QA Menu Salad 20260926-050",
    "Sauces and Dips": "QA Menu Sauce 20260926-051",
    "Baked Goods": "QA Menu Bread 20260926-052",
    "Desserts": "QA Menu Dessert 20260926-053",
}
DIET_FIXTURES = {
    "Vegetarian": "QA Menu High 20260926-003",
    "Vegan": "QA Menu Low 20260926-001",
    "Pescatarian": "QA Menu Fish 20260926-054",
    "Everything": "QA Menu Mid 20260926-002",
}
FORM = "Authenticated QA nutritionist; isolated Create Meal form open; fixture reset before this case."
LIST = "Authenticated QA nutritionist; Menu open with controlled catalog M-A."
DETAIL = "Authenticated QA nutritionist; Menu shows QA Oatmeal Bowl 20260914-031."


def add(
    module: str,
    risk: str,
    title: str,
    pre: str,
    steps: list[str],
    expected: list[str],
    data: str,
    priority: str,
    req: str,
    sc: str,
    automatable: str = "Yes",
    auto_type: str = "UI",
    tags: str = "@Regression",
) -> str:
    case_id = f"KY_MENU_TC_{len(CASES) + 1:03d}"
    assert len(steps) == len(expected) and steps and all(steps) and all(expected)
    assert data and req and sc
    CASES.append(
        {
            "TC ID": case_id,
            "Module": module,
            "Risk Level": risk,
            "Test Title": title,
            "Pre-Condition": pre,
            "Test Steps": steps,
            "Expected Result": expected,
            "Priority": priority,
            "Test Data": data,
            "Automatable": automatable,
            "Auto Type": auto_type,
            "Tags": f"{tags} @{req} @{sc}",
        }
    )
    return case_id


def add_simple(module, risk, title, pre, action, outcome, data, priority, req, sc, tags="@Regression"):
    return add(
        module, risk, title, pre,
        [action], [outcome], data, priority, req, sc, tags=tags,
    )


# M01 — catalog
add("Catalog", "Medium", "Open Menu and load meal cards", "Authenticated QA nutritionist; Dashboard open.",
    ["Click Menu in the sidebar.", "Inspect the first loaded catalog page."],
    ["The URL is /nutritionist/menu and the Menu heading appears.", "Cards show name, image, time, carbs, protein, fat, calories, View, and Assign to Patient."],
    "Route /nutritionist/menu; first card " + FIXTURE_A, "High", "REQ-01", "SC-01", tags="@Smoke")
add("Catalog", "Medium", "Card values match the saved QA meal", DETAIL,
    ["Read the QA Oatmeal Bowl card.", "Open its View action and compare the displayed values."],
    ["The card shows 15 min, 350 kcal, 48 g carbs, 12.5 g protein, and 10.2 g fat.", "Meal Details shows the same values for the same meal."],
    FIXTURE_A + "; 15 min; 350 kcal; C 48 g; P 12.5 g; F 10.2 g", "High", "REQ-01", "SC-02")
add("Catalog", "Medium", "Card actions target the selected meal", LIST,
    ["Find QA Menu Mid 20260926-002 and click View.", "Close details and click Assign to Patient on QA Menu Mid 20260926-002."],
    ["Details identify QA Menu Mid 20260926-002.", "Assign Meal identifies QA Menu Mid 20260926-002; no assignment is saved yet."],
    "QA Menu Mid 20260926-002", "High", "REQ-01", "SC-03")

# M02 — search and filters
for query, result, title in [
    ("QA Menu Mid 20260926-002", "QA Menu Mid 20260926-002", "Search exact meal name"),
    ("Menu Mid", "QA Menu Mid 20260926-002", "Search partial meal name"),
]:
    add_simple("Search and Filters", "Medium", title, LIST,
        f"Enter {query!r} in Search foods or meals.", f"The result list includes {result} and excludes unrelated QA Menu Low 20260926-001.",
        f"Search query {query}; expected {result}", "High", "REQ-02", "SC-04")
add_simple("Search and Filters", "Medium", "Show no-results state", LIST,
    "Enter QA-NO-MEAL-20260926-999 in Search foods or meals.",
    "No cards are shown; the page says No meals found matching your filters and suggests adjusting search or filters.",
    "Search query QA-NO-MEAL-20260926-999", "Medium", "REQ-02", "SC-05")
add("Search and Filters", "Medium", "Clear search restores catalog", LIST,
    ["Search for QA-NO-MEAL-20260926-999.", "Clear the search textbox."],
    ["The no-results state appears.", "QA Menu Low 20260926-001, QA Menu Mid 20260926-002, and QA Menu High 20260926-003 return."],
    "Query QA-NO-MEAL-20260926-999; cleared value empty string; " + CATALOG, "Medium", "REQ-02", "SC-06")

for option in ["Breakfast", "Lunch", "Dinner", "Snacks", "Drinks / Smoothies / Shakes", "Salads / Bowls", "Sauces and Dips", "Baked Goods", "Desserts"]:
    fixture = CATEGORY_FIXTURES[option]
    add("Search and Filters", "Medium", f"Select and clear Type {option}", LIST + f" {fixture} is tagged {option}.",
        ["Open Type and select " + option + ".", "Open Type and click Clear filter."],
        [fixture + " appears and meals outside " + option + " are excluded.", "The Type selection clears and all controlled catalog meals return."],
        f"Type {option}; fixture {fixture} tagged {option}", "Medium", "REQ-03", "SC-07")

for band, meal, kcal in [
    ("0–100 kcal", "QA Menu Low 20260926-001", 100),
    ("101–300 kcal", "QA Menu Mid 20260926-002", 300),
    ("301–400 kcal", FIXTURE_A, 350),
    ("401–500 kcal", "QA Menu Calorie 450 20260926-004", 450),
    ("501–600 kcal", "QA Menu Calorie 550 20260926-005", 550),
    ("601–700 kcal", "QA Menu Calorie 650 20260926-006", 650),
    ("701–800 kcal", "QA Menu Calorie 750 20260926-007", 750),
    ("800+ kcal", "QA Menu High 20260926-003", 801),
]:
    add("Search and Filters", "Medium", f"Filter Calories {band}", LIST + f" Controlled boundary meal {meal} is seeded at {kcal} kcal.",
        ["Open Calories and select " + band + ".", "Open Calories and click Clear filter."],
        [meal + " appears and the result set follows the selected calorie band.", "The full controlled result set returns."],
        f"Calories band {band}; meal {meal} at {kcal} kcal", "Medium", "REQ-03", "SC-08")

for band, meal, carbs in [
    ("0–5 g", "QA Menu Low 20260926-001", 5),
    ("5–10 g", "QA Menu Mid 20260926-002", 10),
    ("10–15 g", "QA Menu Carb 12 20260926-008", 12),
    ("15–20 g", "QA Menu Carb 18 20260926-009", 18),
    ("20–30 g", "QA Menu High 20260926-003", 30),
]:
    add("Search and Filters", "Medium", f"Filter Net Carbs {band}", LIST + f" Controlled boundary meal {meal} is seeded at {carbs} g net carbs.",
        ["Open Net Carbs and select " + band + ".", "Open Net Carbs and click Clear filter."],
        [meal + " appears and the result set follows the selected net-carb band.", "The full controlled result set returns."],
        f"Net Carbs band {band}; meal {meal} at {carbs} g net carbs", "Medium", "REQ-03", "SC-09")
add("Search and Filters", "Medium", "Toggle More Fat", LIST,
    ["Record the controlled result names.", "Click More Fat.", "Click More Fat again."],
    ["The initial controlled result set is visible.", "The result set changes according to the active More Fat rule.", "The initial result set returns."],
    "More Fat toggle; " + CATALOG, "Medium", "REQ-03", "SC-10")
for diet in ["Vegetarian", "Vegan", "Pescatarian", "Everything"]:
    fixture = DIET_FIXTURES[diet]
    add("Search and Filters", "Medium", f"Select and clear Diet {diet}", LIST + f" {fixture} is tagged {diet}.",
        ["Open Diet and select " + diet + ".", "Open Diet and click Clear filter."],
        [fixture + " appears and nonmatching controlled meals are excluded.", "All controlled meals return."],
        f"Diet {diet}; fixture {fixture} tagged {diet}", "Medium", "REQ-03", "SC-11")
add("Search and Filters", "Medium", "Combine and clear one filter", LIST,
    ["Select Type Breakfast and Diet Vegan.", "Search for QA Menu Low.", "Clear Diet while retaining Type and search."],
    ["Both selected filters are reflected in the results.", "QA Menu Low 20260926-001 is visible.", "The query and Breakfast Type remain applied; Diet is cleared."],
    "Type Breakfast; Diet Vegan; query QA Menu Low; QA Menu Low 20260926-001", "High", "REQ-03", "SC-12")

# M03 — categories and pagination
for category in ["All", "Breakfast", "Lunch", "Dinner", "Snacks", "Drinks / Smoothies / Shakes", "Salads / Bowls", "Sauces and Dips", "Baked Goods", "Desserts"]:
    fixture = CATEGORY_FIXTURES[category]
    add_simple("Categories and Pagination", "Medium", f"Open {category} category", LIST + f" {fixture} belongs to {category}.",
        "Click the " + category + " category tab.", "The active category is " + category + " and " + fixture + " appears.",
        "Category " + category + "; fixture " + fixture, "Medium", "REQ-04", "SC-13")
add("Categories and Pagination", "Medium", "Meal appears in primary and extra categories", LIST + " QA Menu Cross Category 20260926-010 is seeded with Breakfast primary and Snacks extra category.",
    ["Click Breakfast and locate QA Menu Cross Category 20260926-010.", "Click Snacks and locate the same meal."],
    ["The meal appears under its primary category.", "The same meal appears under its extra category."],
    "QA Menu Cross Category 20260926-010; primary Breakfast; extra Snacks", "Medium", "REQ-04", "SC-14")
add("Categories and Pagination", "Medium", "Navigate first, middle, and last pages", LIST + " Controlled catalog has 26 meals ordered across three 12-card pages.",
    ["On page 1 inspect Previous and Next.", "Click page 2.", "Click the last page and inspect Next.", "Click Previous."],
    ["Previous is disabled and Next is enabled.", "Page 2 shows the second set of 12 meals.", "The last page shows the remaining two meals and Next is disabled.", "The prior page appears."],
    "26 controlled meals; 12 cards per page; pages 1, 2, 3", "High", "REQ-04", "SC-15")
add("Categories and Pagination", "Medium", "Changing filter from later page resolves to a valid page", LIST + " Controlled catalog has 26 meals, including one Vegan Breakfast meal.",
    ["Navigate to page 3.", "Select Diet Vegan and category Breakfast."],
    ["Page 3 is active before filtering.", "A valid page of matching results or the explicit empty state appears; no stale page-3 cards remain."],
    "Page 3; Diet Vegan; category Breakfast; 26 controlled meals", "Medium", "REQ-04", "SC-16")

# M04 — details
add("Meal Details", "Medium", "Details match QA meal", DETAIL,
    ["Click View on QA Oatmeal Bowl 20260914-031.", "Inspect title, description, time, servings, and macros."],
    ["Meal Details opens for QA Oatmeal Bowl 20260914-031.", "It shows High-protein oatmeal with berries, 15 min, 1 Serving, 350 kcal, 48 g carbs, 12.5 g protein, and 10.2 g fat."],
    FIXTURE_A + "; High-protein oatmeal with berries; 15 min; 1 serving; 350 kcal; C 48 g; P 12.5 g; F 10.2 g", "High", "REQ-05", "SC-17")
add("Meal Details", "Medium", "Switch populated Ingredients and Recipe tabs", LIST + " QA Menu Populated 20260926-011 has Oats 50 g and recipe step Mix oats with water.",
    ["Open View for QA Menu Populated 20260926-011 and click Ingredients.", "Click Recipe."],
    ["Ingredients lists Oats, 50, and g.", "Recipe lists Mix oats with water."],
    "QA Menu Populated 20260926-011; Oats 50 g; step Mix oats with water", "Medium", "REQ-05", "SC-18")
add("Meal Details", "Medium", "Show empty Ingredients and Recipe states", DETAIL,
    ["Open View and click Ingredients.", "Click Recipe."],
    ["No ingredient row is invented for the QA meal.", "The Recipe tab shows guidance that instructions will be displayed here."],
    FIXTURE_A + "; no saved ingredients or recipe instructions", "Medium", "REQ-05", "SC-18")
add("Meal Details", "Medium", "Close Details preserves catalog context", LIST,
    ["Search QA Menu Mid and open View on QA Menu Mid 20260926-002.", "Close Meal Details."],
    ["The selected meal details open.", "The drawer closes; search QA Menu Mid and matching cards remain."],
    "Query QA Menu Mid; meal QA Menu Mid 20260926-002", "Medium", "REQ-05", "SC-19")
add("Meal Details", "Medium", "Details action routes", DETAIL,
    ["Open View and click Edit.", "Return to Menu, open View, and click Delete.", "Cancel the Delete confirmation."],
    ["Edit opens the selected meal's edit route.", "Delete Meal confirmation identifies a destructive action.", "The confirmation closes and the QA meal remains."],
    FIXTURE_A + "; edit route /nutritionist/menu/828b1d7c-e8a9-44b7-9845-54855df5b52e/edit", "Medium", "REQ-05", "SC-20")

# M05 — basic information
add("Basic Information", "High", "Upload PNG meal image", FORM,
    ["Upload test-data/patients/qa-avatar.png in the meal image control.", "Enter QA Menu PNG 20260926-012 as Meal name and click Save Meal.", "Open the saved meal in Menu."],
    ["The image preview appears without a file error.", "The new meal is saved.", "The PNG image appears on its card and details."],
    "Image test-data/patients/qa-avatar.png; Meal name QA Menu PNG 20260926-012", "High", "REQ-06", "SC-21")
add("Basic Information", "High", "Upload JPEG meal image", FORM,
    ["Upload test-data/patients/qa-avatar.jpg in the meal image control.", "Enter QA Menu JPEG 20260926-013 as Meal name and click Save Meal.", "Open the saved meal in Menu."],
    ["The image preview appears without a file error.", "The new meal is saved.", "The JPEG image appears on its card and details."],
    "Image test-data/patients/qa-avatar.jpg; Meal name QA Menu JPEG 20260926-013", "Medium", "REQ-06", "SC-21")
add("Basic Information", "High", "Reject PDF meal image", FORM,
    ["Enter QA Menu PDF 20260926-014 as Meal name.", "Choose qa-menu-document.pdf in the image control."],
    ["The name is entered.", "The PDF is rejected or excluded by the file chooser, and no PDF preview appears."],
    "Meal name QA Menu PDF 20260926-014; qa-menu-document.pdf, application/pdf, 12 KB", "High", "REQ-06", "SC-21")
add("Basic Information", "High", "Reject image above 5 MB", FORM,
    ["Enter QA Menu Large Image 20260926-015 as Meal name.", "Choose qa-menu-large.png in the image control."],
    ["The name is entered.", "The 5 MB limit is enforced and the 5,242,881-byte image is not accepted as the saved meal image."],
    "Meal name QA Menu Large Image 20260926-015; qa-menu-large.png, 5,242,881 bytes", "High", "REQ-06", "SC-21")
add("Basic Information", "High", "Save meal without optional image", FORM,
    ["Leave the image control empty and enter QA Menu No Image 20260926-016.", "Click Save Meal and find the new card."],
    ["No image validation error appears.", "The meal is saved and the card uses the product's empty-image presentation."],
    "Image empty; Meal name QA Menu No Image 20260926-016", "Medium", "REQ-06", "SC-21")

add("Basic Information", "High", "Save ordinary Meal name", FORM,
    ["Enter QA Menu Breakfast Bowl 20260926-017 in Meal name.", "Click Save Meal and search the catalog for the exact name."],
    ["The name is accepted.", "Exactly the saved meal is found under QA Menu Breakfast Bowl 20260926-017."],
    "Meal name QA Menu Breakfast Bowl 20260926-017", "High", "REQ-06", "SC-22")
add("Basic Information", "High", "Reject blank Meal name", FORM,
    ["Leave Meal name empty.", "Click Save Meal."],
    ["Meal name is blank.", "The form stays open and displays Meal name is required; no meal is created."],
    "Meal name empty string", "High", "REQ-06", "SC-22")
add("Basic Information", "High", "Reject whitespace-only Meal name", FORM,
    ["Enter three spaces in Meal name.", "Click Save Meal and search Menu for an unnamed card."],
    ["The input contains only whitespace.", "No whitespace-only meal is created; validation keeps the user on the form."],
    "Meal name three U+0020 spaces", "High", "REQ-06", "SC-22")

add("Basic Information", "High", "Save Description text", FORM,
    ["Enter QA Menu Description 20260926-018 in Meal name and Oats & berries for breakfast. in Description.", "Click Save Meal and open the new meal's details."],
    ["Both values appear in the form.", "The saved description reads Oats & berries for breakfast."],
    "Meal name QA Menu Description 20260926-018; Description Oats & berries for breakfast.", "Medium", "REQ-06", "SC-23")
add("Basic Information", "High", "Leave Description blank", FORM,
    ["Enter QA Menu Blank Description 20260926-019 and leave Description empty.", "Click Save Meal and open details."],
    ["The description remains empty.", "The meal saves and details do not invent description text."],
    "Meal name QA Menu Blank Description 20260926-019; Description empty string", "Medium", "REQ-06", "SC-23")
add("Basic Information", "High", "Preserve Description line breaks", FORM,
    ["Enter QA Menu Two Line Description 20260926-020 and the two-line Description First line: oats. followed by Second line: berries.", "Click Save Meal, reopen Edit, and inspect Description."],
    ["The two lines are entered.", "Edit shows both lines in the same order without truncation."],
    "Meal name QA Menu Two Line Description 20260926-020; Description First line: oats.\nSecond line: berries.", "Medium", "REQ-06", "SC-23")


def numeric_field(label: str, value: str, unit: str, req: str, sc: str, module: str = "Nutrition Fields", risk: str = "High"):
    for kind, entered, outcome in [
        ("ordinary value", value, "accepted"),
        ("zero boundary", "0", "accepted"),
        ("blank optional value", "", "accepted"),
        ("negative value", "-1", "rejected"),
        ("nonnumeric value", "abc", "rejected"),
    ]:
        case_id = f"KY_MENU_TC_{len(CASES) + 1:03d}"
        meal_name = "QA Menu Field " + case_id
        if kind == "blank optional value":
            steps = [
                f"Enter {meal_name} in Meal name and leave {label} empty.",
                "Click Save Meal, reopen the saved meal in Edit, and inspect " + label + ".",
            ]
            expected = [
                f"{label} is blank before save.",
                f"The meal saves and {label} remains blank or uses the product's consistent empty default after reopening Edit.",
            ]
        elif outcome == "accepted":
            steps = [
                f"Enter {meal_name} in Meal name and {entered} in {label}.",
                "Click Save Meal, reopen the saved meal in Edit, and inspect " + label + ".",
            ]
            expected = [
                f"{label} displays {entered} {unit} in the form.",
                f"The saved {label} value remains {entered} {unit} after reopening Edit.",
            ]
        else:
            steps = [
                f"Enter {meal_name} in Meal name and {entered} in {label}.",
                "Click Save Meal and inspect validation and the catalog.",
            ]
            expected = [
                f"{label} displays the entered value {entered}.",
                f"The {label} entry is rejected with validation feedback; no meal named {meal_name} is added.",
            ]
        case_sc = "SC-31" if kind == "blank optional value" and module == "Nutrition Fields" else sc
        entered_data = "empty string" if kind == "blank optional value" else entered + " " + unit
        add(module, risk, f"{label}: {kind}", FORM, steps, expected,
            f"Meal name {meal_name}; {label} {entered_data}", "High" if outcome == "rejected" else "Medium",
            req, case_sc, tags="@FieldValidation @Boundary" if kind in ("zero boundary", "blank optional value") else "@FieldValidation")


numeric_field("Cooking time (in mins)", "15", "min", "REQ-06", "SC-24", "Basic Information")
numeric_field("Serving size", "2", "servings", "REQ-06", "SC-24", "Basic Information")

for option in ["Public", "Private"]:
    add("Basic Information", "High", f"Save Visibility {option}", FORM,
        ["Enter QA Menu Visibility " + option + " 20260926-021 as Meal name and select Visibility " + option + ".", "Click Save Meal, reopen Edit, and inspect Visibility."],
        [option + " is shown as the selected Visibility.", "The saved Visibility remains " + option + "."],
        "Meal name QA Menu Visibility " + option + " 20260926-021; Visibility " + option,
        "Medium", "REQ-06", "SC-25")
add("Basic Information", "High", "Save without selecting Visibility", FORM,
    ["Enter QA Menu Default Visibility 20260926-022 and leave Visibility at Select visibility.", "Click Save Meal and reopen Edit."],
    ["The control remains unselected before save.", "The meal saves and Edit shows the product's default Visibility consistently."],
    "Meal name QA Menu Default Visibility 20260926-022; Visibility unselected", "Medium", "REQ-06", "SC-25")

for category in ["Breakfast", "Lunch", "Dinner", "Snacks", "Drinks / Smoothies / Shakes", "Salads / Bowls", "Sauces and Dips", "Baked Goods", "Desserts"]:
    add("Basic Information", "High", f"Save primary Category {category}", FORM,
        ["Enter QA Menu Category " + category + " 20260926 as Meal name and select primary Category " + category + ".", "Click Save Meal, return to Menu, and click the " + category + " tab."],
        [category + " is selected in the form.", "The saved meal appears under the " + category + " tab."],
        "Meal name QA Menu Category " + category + " 20260926; primary Category " + category,
        "Medium", "REQ-06", "SC-26")
add("Basic Information", "High", "Primary Category defaults to Breakfast", FORM,
    ["Open Create Meal and inspect the primary Category.", "Enter QA Menu Default Category 20260926-055 and save without changing Category."],
    ["Breakfast is selected by default.", "The saved meal appears under Breakfast."],
    "Meal QA Menu Default Category 20260926-055; default primary Category Breakfast", "Medium", "REQ-06", "SC-26")
add("Basic Information", "High", "Unsupported primary Category cannot be selected", FORM,
    ["Open the primary Category control.", "Look for and attempt to select Supper."],
    ["Only Breakfast, Lunch, Dinner, Snacks, Drinks / Smoothies / Shakes, Salads / Bowls, Sauces and Dips, Baked Goods, and Desserts are options.", "Supper is unavailable and the current Category remains selected."],
    "Unsupported Category Supper; initial Category Breakfast", "Medium", "REQ-06", "SC-26")
add("Basic Information", "High", "Add and remove extra categories", FORM,
    ["Enter QA Menu Multi Category 20260926-023; select primary Breakfast and extra Snacks plus Desserts.", "Deselect Desserts and save the meal.", "Inspect Breakfast, Snacks, and Desserts tabs."],
    ["Both extra categories are selected.", "Only Snacks remains selected as an extra category.", "The meal appears in Breakfast and Snacks, but not Desserts."],
    "Meal name QA Menu Multi Category 20260926-023; primary Breakfast; extras Snacks and Desserts, then Snacks", "Medium", "REQ-06", "SC-26")
add("Basic Information", "High", "Cancel Create Meal", FORM,
    ["Enter QA Menu Unsaved 20260926-024 in Meal name.", "Click Cancel and search Menu for QA Menu Unsaved 20260926-024."],
    ["The name appears only in the unsaved form.", "Menu opens and no meal with that name exists."],
    "Meal name QA Menu Unsaved 20260926-024", "High", "REQ-06", "SC-27")
add("Basic Information", "High", "Save complete controlled meal", FORM,
    ["Enter QA Menu Complete 20260926-025, description Oats, berries, and yogurt., cooking time 20, serving size 2, Public, Breakfast, 420 kcal, 24 g protein, 52 g carbs, and 12 g fat.", "Click Save Meal and search Menu for the exact name.", "Open View and compare values."],
    ["All entered values are visible in their separate fields.", "The new meal appears in Menu.", "Details identify the saved meal and show its description, time, servings, and macros."],
    "Name QA Menu Complete 20260926-025; Description Oats, berries, and yogurt.; time 20 min; servings 2; Public; Breakfast; 420 kcal; P 24 g; C 52 g; F 12 g", "High", "REQ-06", "SC-28", tags="@Smoke")

# M06 — macros and each micronutrient field
for label, value, unit in [
    ("Calories (kcal)", "420", "kcal"),
    ("Protein (g)", "24.5", "g"),
    ("Carbs (g)", "52.25", "g"),
    ("Fat (g)", "12.75", "g"),
]:
    numeric_field(label, value, unit, "REQ-07", "SC-29")

MICRONUTRIENTS = [
    ("Vitamin A (mcg)", "700", "mcg"),
    ("Vitamin B1 (mg)", "1.2", "mg"),
    ("Vitamin B2 (mg)", "1.3", "mg"),
    ("Vitamin B3 (mg)", "16", "mg"),
    ("Vitamin B5 (mg)", "5", "mg"),
    ("Vitamin B6 (mg)", "1.7", "mg"),
    ("Vitamin B7 (mcg)", "30", "mcg"),
    ("Vitamin B12 (mcg)", "2.4", "mcg"),
    ("Vitamin C (mg)", "90", "mg"),
    ("Vitamin D (mcg)", "15", "mcg"),
    ("Vitamin E (mg)", "15", "mg"),
    ("Vitamin K (mcg)", "120", "mcg"),
    ("Folate (mcg)", "400", "mcg"),
    ("Calcium (mg)", "1000", "mg"),
    ("Iron (mg)", "18", "mg"),
    ("Magnesium (mg)", "400", "mg"),
    ("Potassium (mg)", "3400", "mg"),
    ("Zinc (mg)", "11", "mg"),
    ("Selenium (mcg)", "55", "mcg"),
    ("Phosphorus (mg)", "700", "mg"),
    ("Sodium (mg)", "1500", "mg"),
    ("Chloride (mg)", "2300", "mg"),
    ("Copper (mg)", "0.9", "mg"),
    ("Manganese (mg)", "2.3", "mg"),
    ("Iodine (mcg)", "150", "mcg"),
    ("Chromium (mcg)", "35", "mcg"),
    ("Molybdenum (mcg)", "45", "mcg"),
]
assert len(MICRONUTRIENTS) == 27
for label, value, unit in MICRONUTRIENTS:
    numeric_field(label, value, unit, "REQ-08", "SC-30")

add("Nutrition Fields", "High", "Rejected nutrient does not alter saved record", "Authenticated QA nutritionist; controlled meal QA Menu Nutrition Integrity 20260926-027 exists with Vitamin C 90 mg.",
    ["Open Edit for QA Menu Nutrition Integrity 20260926-027 and change Vitamin C to abc.", "Click Save Meal, then reopen Edit and inspect Vitamin C."],
    ["The edited field displays abc before submission.", "Save is rejected; the persisted Vitamin C value remains 90 mg."],
    "Meal QA Menu Nutrition Integrity 20260926-027; original Vitamin C 90 mg; invalid edit abc", "High", "REQ-08", "SC-32")

# M07 — ingredients and recipe
add("Ingredients and Recipe", "Medium", "Add ingredient row", FORM,
    ["Enter QA Menu Add Ingredient 20260926-028 in Meal name.", "Click Add Ingredient and inspect the rows."],
    ["The name is entered.", "A fifth ingredient row appears after the initial four rows."],
    "Meal name QA Menu Add Ingredient 20260926-028; initial rows 4; expected rows 5", "Medium", "REQ-09", "SC-33")
add("Ingredients and Recipe", "Medium", "Remove ingredient row and preserve remaining order", FORM,
    ["Enter QA Menu Remove Ingredient 20260926-029 and fill rows 1–3 with Oats 50 g, Berries 30 g, and Yogurt 100 g.", "Remove row 2 and inspect the remaining rows."],
    ["Rows 1–3 contain the specified values.", "Oats remains before Yogurt; Berries is removed and the rows are renumbered consistently."],
    "Meal QA Menu Remove Ingredient 20260926-029; Oats 50 g; Berries 30 g; Yogurt 100 g", "Medium", "REQ-09", "SC-33")

add("Ingredients and Recipe", "Medium", "Save Ingredient name", FORM,
    ["Enter QA Menu Ingredient Name 20260926-030; in Ingredient 1 enter Oats, Qty 50, and Unit g.", "Click Save Meal, reopen Edit, and inspect Ingredient 1."],
    ["Ingredient 1 contains Oats, 50, and g.", "The saved ingredient name remains Oats."],
    "Meal QA Menu Ingredient Name 20260926-030; Ingredient 1 Oats; Qty 50; Unit g", "Medium", "REQ-09", "SC-34")
add("Ingredients and Recipe", "Medium", "Leave Ingredient name blank with unused row", FORM,
    ["Enter QA Menu No Ingredient 20260926-031 and leave Ingredient 1 name, Qty, and Unit blank.", "Click Save Meal and open Ingredients in Meal Details."],
    ["The unused row is empty.", "The meal saves and no unnamed ingredient is shown."],
    "Meal QA Menu No Ingredient 20260926-031; Ingredient 1 name empty; Qty empty; Unit unselected", "Medium", "REQ-09", "SC-34")
add("Ingredients and Recipe", "Medium", "Reject whitespace-only Ingredient name in populated row", FORM,
    ["Enter QA Menu Space Ingredient 20260926-032; set Ingredient 1 name to three spaces, Qty 50, Unit g.", "Click Save Meal."],
    ["The ingredient row contains a whitespace-only name with quantity and unit.", "The incomplete ingredient is rejected or omitted; no blank-named ingredient is persisted."],
    "Meal QA Menu Space Ingredient 20260926-032; Ingredient 1 name three U+0020 spaces; Qty 50; Unit g", "High", "REQ-09", "SC-34")
add("Ingredients and Recipe", "Medium", "Save Ingredient quantity", FORM,
    ["Enter QA Menu Ingredient Qty 20260926-033; set Ingredient 1 Oats, Qty 50, Unit g.", "Save and reopen Edit."],
    ["Qty displays 50.", "The saved Ingredient 1 quantity remains 50 g."],
    "Meal QA Menu Ingredient Qty 20260926-033; Ingredient 1 Oats 50 g", "Medium", "REQ-09", "SC-34")
add("Ingredients and Recipe", "Medium", "Ingredient quantity: zero boundary", FORM,
    ["Enter QA Menu Ingredient Qty Zero 20260926; set Ingredient 1 Oats, Qty 0, Unit g.", "Click Save Meal and reopen Edit."],
    ["The row displays Oats, 0, and g.", "The nonnegative zero value is retained explicitly as 0 g in the saved Ingredient 1 row."],
    "Meal QA Menu Ingredient Qty Zero 20260926; Ingredient 1 Oats; Qty 0; Unit g",
    "Medium", "REQ-09", "SC-34", tags="@FieldValidation @Boundary")
for label, qty in [("negative quantity", "-1"), ("nonnumeric quantity", "abc")]:
    add("Ingredients and Recipe", "Medium", f"Ingredient quantity: {label}", FORM,
        ["Enter QA Menu Ingredient Qty " + label + " 20260926; set Ingredient 1 Oats, Qty " + qty + ", Unit g.", "Click Save Meal and inspect the saved meal or validation."],
        ["The row displays Oats, " + qty + ", and g.", "The invalid amount is not persisted as a usable ingredient quantity; validation or omission is visible."],
        "Meal QA Menu Ingredient Qty " + label + " 20260926; Ingredient 1 Oats; Qty " + qty + "; Unit g",
        "High", "REQ-09", "SC-34", tags="@FieldValidation @Boundary")
for unit in ["g", "kg", "ml", "L", "tsp", "tbsp", "cup", "oz", "lb", "piece", "slice", "pinch"]:
    add("Ingredients and Recipe", "Medium", f"Save Ingredient unit {unit}", FORM,
        ["Enter QA Menu Unit " + unit + " 20260926; set Ingredient 1 Oats, Qty 2, Unit " + unit + ".", "Save and reopen Edit."],
        ["The selected Unit is " + unit + ".", "Ingredient 1 retains Unit " + unit + "."],
        "Meal QA Menu Unit " + unit + " 20260926; Ingredient 1 Oats; Qty 2; Unit " + unit,
        "Medium", "REQ-09", "SC-34")
add("Ingredients and Recipe", "Medium", "Reject missing Ingredient unit in populated row", FORM,
    ["Enter QA Menu Missing Unit 20260926-034; set Ingredient 1 Oats and Qty 50, leaving Unit selected as Unit.", "Click Save Meal."],
    ["The populated row has no measurement unit.", "The row is rejected or omitted; a saved ingredient never shows a misleading unit."],
    "Meal QA Menu Missing Unit 20260926-034; Ingredient 1 Oats; Qty 50; Unit default Unit", "High", "REQ-09", "SC-34")

add("Ingredients and Recipe", "Medium", "Add recipe step", FORM,
    ["Enter QA Menu Add Step 20260926-035 in Meal name.", "Click Add Step."],
    ["The name is entered.", "Step 5 appears after the four initial recipe step rows."],
    "Meal QA Menu Add Step 20260926-035; initial steps 4; expected steps 5", "Medium", "REQ-10", "SC-35")
add("Ingredients and Recipe", "Medium", "Save recipe step text", FORM,
    ["Enter QA Menu Recipe 20260926-036 and set Step 1 to Mix oats with water.", "Save the meal and open Recipe in Meal Details."],
    ["Step 1 shows Mix oats with water.", "Recipe displays Mix oats with water."],
    "Meal QA Menu Recipe 20260926-036; Step 1 Mix oats with water.", "Medium", "REQ-10", "SC-35")
add("Ingredients and Recipe", "Medium", "Leave recipe step empty", FORM,
    ["Enter QA Menu No Recipe 20260926-037 and leave Step 1 empty.", "Save the meal and open Recipe in Meal Details."],
    ["Step 1 is blank.", "The meal saves; empty Step 1 is omitted and an empty-state message appears."],
    "Meal QA Menu No Recipe 20260926-037; Step 1 empty string", "Medium", "REQ-10", "SC-35")
add("Ingredients and Recipe", "Medium", "Reject whitespace-only recipe step", FORM,
    ["Enter QA Menu Space Step 20260926-038 and type three spaces in Step 1.", "Save the meal and open Recipe."],
    ["Step 1 contains only whitespace.", "No blank-looking recipe instruction is persisted."],
    "Meal QA Menu Space Step 20260926-038; Step 1 three U+0020 spaces", "Medium", "REQ-10", "SC-35")
add("Ingredients and Recipe", "Medium", "Remove recipe step and preserve order", FORM,
    ["Enter QA Menu Remove Step 20260926-039 and fill Step 1 Wash oats., Step 2 Mix oats., Step 3 Serve oats.", "Remove Step 2, save, and open Recipe."],
    ["The three steps appear in order before removal.", "Recipe keeps Wash oats. before Serve oats.; Mix oats. is absent."],
    "Meal QA Menu Remove Step 20260926-039; Step 1 Wash oats.; Step 2 Mix oats.; Step 3 Serve oats.", "Medium", "REQ-10", "SC-35")
add("Ingredients and Recipe", "Medium", "Review KysanaAI generated recipe before save", FORM,
    ["Enter QA Menu AI Draft 20260926-040 with Ingredient 1 Oats 50 g.", "Click Generate with KysanaAI and inspect the resulting recipe fields.", "Click Cancel."],
    ["The meal and ingredient values are present.", "Generated instructions, if returned, appear as editable draft text before any Save Meal action.", "No QA Menu AI Draft 20260926-040 meal is created."],
    "Meal QA Menu AI Draft 20260926-040; Ingredient 1 Oats 50 g", "Low", "REQ-10", "SC-36", automatable="Partial", tags="@Functional")
add("Ingredients and Recipe", "Medium", "Saved populated sections appear in Details", FORM,
    ["Enter QA Menu Populated Sections 20260926-041 with Ingredient 1 Oats 50 g and Step 1 Mix oats with water.", "Save, open View, and switch Ingredients then Recipe."],
    ["Both section values appear before save.", "Ingredients shows Oats 50 g; Recipe shows Mix oats with water."],
    "Meal QA Menu Populated Sections 20260926-041; Ingredient 1 Oats 50 g; Step 1 Mix oats with water.", "Medium", "REQ-09", "SC-37")

# M08 — edit and delete
EDIT_PRE = "Authenticated QA nutritionist; isolated owned meal QA Menu Editable 20260926-042 exists with 350 kcal, 15 min, and description Original oats."
add("Edit and Delete", "High", "Edit form preloads saved meal", EDIT_PRE,
    ["Open View for QA Menu Editable 20260926-042 and click Edit.", "Inspect Meal name, Description, Cooking time, and Calories."],
    ["The Edit route opens for the selected meal.", "The form shows QA Menu Editable 20260926-042, Original oats., 15 min, and 350 kcal."],
    "Meal QA Menu Editable 20260926-042; description Original oats.; time 15; calories 350", "High", "REQ-11", "SC-38")
add("Edit and Delete", "High", "Save edited meal values", EDIT_PRE,
    ["Open Edit; change Description to Oats with blueberries. and Calories to 365.", "Save Meal, return to Menu, and open View."],
    ["The form shows the two edited values.", "The meal card/details show 365 kcal and Oats with blueberries.; the original values are replaced."],
    "Meal QA Menu Editable 20260926-042; Description Oats with blueberries.; Calories 365 kcal", "High", "REQ-11", "SC-39")
add("Edit and Delete", "High", "Cancel Edit preserves original meal", EDIT_PRE,
    ["Open Edit; change Description to Unsaved edit 20260926.", "Click Cancel, reopen View, and inspect Description."],
    ["The unsaved text appears only in the edit form.", "The saved description remains Original oats."],
    "Meal QA Menu Editable 20260926-042; unsaved Description Unsaved edit 20260926.; original Original oats.", "High", "REQ-11", "SC-40")
add("Edit and Delete", "High", "Cancel Delete preserves meal", EDIT_PRE,
    ["Open View and click the delete icon.", "Click Cancel in Delete Meal confirmation.", "Search for QA Menu Editable 20260926-042."],
    ["The Delete Meal confirmation appears.", "The confirmation closes without deletion.", "The meal remains in the catalog."],
    "Meal QA Menu Editable 20260926-042", "High", "REQ-11", "SC-41")
add("Edit and Delete", "High", "Confirm Delete removes isolated QA meal", "Authenticated QA nutritionist; isolated owned meal QA Menu Delete 20260926-043 exists and is not assigned to any patient.",
    ["Open View for QA Menu Delete 20260926-043 and click the delete icon.", "Click Delete in the confirmation.", "Search Menu for QA Menu Delete 20260926-043."],
    ["The confirmation states the deletion cannot be undone.", "The deletion completes and the dialog closes.", "No meal with that name remains."],
    "Meal QA Menu Delete 20260926-043; zero patient assignments", "High", "REQ-11", "SC-42", tags="@CriticalPath")
add("Edit and Delete", "High", "Inspect assigned-meal effect after edit", "Authenticated QA nutritionist; QA Menu Assigned Editable 20260926-044, 350 kcal, is assigned to QA Menu Patient A 20260926 on 2026-09-28 Breakfast.",
    ["Edit QA Menu Assigned Editable 20260926-044 to 365 kcal and save.", "Open QA Menu Patient A 20260926 Meal Plan for 2026-09-28."],
    ["The edited meal displays 365 kcal in Menu.", "The patient plan reflects the product's saved-meal update behavior without creating a duplicate assignment."],
    "Meal QA Menu Assigned Editable 20260926-044; 350 to 365 kcal; patient QA Menu Patient A 20260926; 2026-09-28 Breakfast", "High", "REQ-11", "SC-43", automatable="Partial")
add("Edit and Delete", "High", "Inspect assigned-meal effect after delete", "Authenticated QA nutritionist; isolated QA Menu Assigned Delete 20260926-045 is assigned to QA Menu Patient A 20260926 on 2026-09-29 Breakfast.",
    ["Delete QA Menu Assigned Delete 20260926-045 through its confirmation.", "Open QA Menu Patient A 20260926 Meal Plan for 2026-09-29."],
    ["The meal is removed from Menu.", "The patient plan shows the product's defined handling of the removed meal without a broken or duplicate slot."],
    "Meal QA Menu Assigned Delete 20260926-045; patient QA Menu Patient A 20260926; 2026-09-29 Breakfast", "High", "REQ-11", "SC-43", automatable="Partial")

# M09 — assignment
ASSIGN_PRE = "Authenticated QA nutritionist; QA environment clock fixed to 2026-09-26; Menu shows isolated meal QA Menu Assign 20260926-046 (420 kcal, 24 g protein, 52 g carbs, 12 g fat); " + PATIENTS
add("Assign Meal", "High", "Open assignment from meal card", ASSIGN_PRE,
    ["Click Assign to Patient on the QA Menu Assign 20260926-046 card.", "Inspect the Assign Meal dialog title."],
    ["The assignment wizard opens without committing an assignment.", "The title identifies QA Menu Assign 20260926-046."],
    "Meal QA Menu Assign 20260926-046; 420 kcal; P 24 g; C 52 g; F 12 g", "High", "REQ-12", "SC-44", tags="@Smoke")
add("Assign Meal", "High", "Open assignment from Meal Details", ASSIGN_PRE,
    ["Open View for QA Menu Assign 20260926-046.", "Click Assign to Patient in Meal Details."],
    ["Details show the selected meal.", "Assign Meal opens for QA Menu Assign 20260926-046 with no assignment saved yet."],
    "Meal QA Menu Assign 20260926-046", "High", "REQ-12", "SC-44")

add("Assign Meal", "High", "Search patient by full name", ASSIGN_PRE + " Assign Meal step 1 open.",
    ["Enter QA Menu Patient A 20260926 in Search patients by name or email....", "Inspect the patient list."],
    ["The query appears in the patient search field.", "QA Menu Patient A 20260926 is listed; QA Menu Patient B 20260926 is excluded."],
    "Query QA Menu Patient A 20260926; expected patient QA Menu Patient A 20260926", "High", "REQ-12", "SC-45")
add("Assign Meal", "High", "Search patient by email", ASSIGN_PRE + " Assign Meal step 1 open; patient A email is qa.menu.patient.a.20260926@example.test.",
    ["Enter qa.menu.patient.a.20260926@example.test in patient search.", "Inspect the result."],
    ["The email appears in the search field.", "QA Menu Patient A 20260926 is listed."],
    "Email qa.menu.patient.a.20260926@example.test; patient QA Menu Patient A 20260926", "Medium", "REQ-12", "SC-45")
add("Assign Meal", "High", "No patient search result", ASSIGN_PRE + " Assign Meal step 1 open.",
    ["Enter qa-no-patient-20260926@example.test in patient search.", "Inspect the list and Next button."],
    ["No patient matches the query.", "Next remains disabled because no patient is selected."],
    "Query qa-no-patient-20260926@example.test", "Medium", "REQ-12", "SC-45")
add("Assign Meal", "High", "Clearing patient search restores list", ASSIGN_PRE + " Assign Meal step 1 open.",
    ["Enter qa-no-patient-20260926@example.test in patient search.", "Clear the search input."],
    ["No patient is listed for the unmatched query.", "QA Menu Patient A 20260926 and QA Menu Patient B 20260926 return."],
    "Query qa-no-patient-20260926@example.test; cleared value empty string; patients A and B", "Medium", "REQ-12", "SC-45")
add("Assign Meal", "High", "Next disabled with no patient selected", ASSIGN_PRE + " Assign Meal step 1 open.",
    ["Leave every patient checkbox unchecked.", "Inspect and attempt to activate Next."],
    ["No patient is selected.", "Next is disabled and the wizard stays on Select Patients."],
    "Patient selection empty; QA Menu Patient A 20260926 unchecked; QA Menu Patient B 20260926 unchecked", "High", "REQ-12", "SC-46")
add("Assign Meal", "High", "Select and deselect patient", ASSIGN_PRE + " Assign Meal step 1 open.",
    ["Check QA Menu Patient A 20260926.", "Uncheck QA Menu Patient A 20260926."],
    ["Next becomes enabled.", "Next becomes disabled again."],
    "Patient QA Menu Patient A 20260926; checkbox unchecked to checked to unchecked", "Medium", "REQ-12", "SC-46")
add("Assign Meal", "High", "Select two patients", ASSIGN_PRE + " Assign Meal step 1 open.",
    ["Check QA Menu Patient A 20260926 and QA Menu Patient B 20260926.", "Click Next and inspect selected patient summaries."],
    ["Both checkboxes are selected.", "Both patients appear in the assignment step without duplicate entries."],
    "Patients QA Menu Patient A 20260926 and QA Menu Patient B 20260926", "High", "REQ-12", "SC-45")

add("Assign Meal", "High", "Default assignment date and slot", ASSIGN_PRE + " Assign Meal step 1 open.",
    ["Select QA Menu Patient A 20260926 and click Next.", "Inspect Select Date and meal-slot state without changing them."],
    ["Step 2 opens for the selected patient.", "The date defaults to 2026-09-26 and the functional default slot is Breakfast, as observed in the live request."],
    "Patient QA Menu Patient A 20260926; default date 2026-09-26; default meal slot Breakfast", "High", "REQ-12", "SC-47")
add("Assign Meal", "High", "Choose future assignment date", ASSIGN_PRE + " Assign Meal step 2 open for QA Menu Patient A 20260926.",
    ["Change Select Date to 2026-09-30.", "Select Lunch and inspect the displayed values before Continue."],
    ["The date control shows 2026-09-30.", "Lunch is selected for the selected date; no assignment is saved before Continue."],
    "Patient QA Menu Patient A 20260926; date 2026-09-30; slot Lunch", "High", "REQ-12", "SC-47")
add("Assign Meal", "High", "Handle blank assignment date", ASSIGN_PRE + " Assign Meal step 2 open for QA Menu Patient A 20260926.",
    ["Clear Select Date if the control permits it.", "Inspect Continue and the date control."],
    ["The control either prevents empty input or shows it explicitly.", "The wizard does not silently commit an assignment without a resolved date."],
    "Patient QA Menu Patient A 20260926; Select Date empty string", "High", "REQ-12", "SC-47", automatable="Partial")
add("Assign Meal", "High", "Handle invalid assignment date", ASSIGN_PRE + " Assign Meal step 2 open for QA Menu Patient A 20260926.",
    ["Attempt to enter 2026-02-30 in Select Date.", "Inspect the control and Continue state."],
    ["The impossible date is rejected or normalized visibly.", "No assignment can be silently committed for 2026-02-30."],
    "Patient QA Menu Patient A 20260926; invalid date 2026-02-30", "High", "REQ-12", "SC-47", automatable="Partial")
for slot in ["Breakfast", "Morning Snack", "Lunch", "Snack", "Dinner"]:
    add("Assign Meal", "High", f"Choose {slot} assignment slot", ASSIGN_PRE + " Assign Meal step 2 open for QA Menu Patient A 20260926.",
        ["Set Select Date to 2026-10-01.", "Click " + slot + " in Meal Slot and inspect the selection."],
        ["The date shows 2026-10-01.", slot + " is the selected slot and no other slot remains selected."],
        "Patient QA Menu Patient A 20260926; date 2026-10-01; slot " + slot, "Medium", "REQ-12", "SC-47")
add("Assign Meal", "High", "Add optional assignment note", ASSIGN_PRE + " Assign Meal step 2 open for QA Menu Patient A 20260926.",
    ["Enter Serve warm with water. in Add Note (Optional).", "Set date 2026-10-02 and slot Breakfast, then click Continue and inspect the patient plan."],
    ["The note appears in the textbox.", "Assignment succeeds for 2026-10-02 Breakfast and the note is available in the saved assignment detail."],
    "Patient QA Menu Patient A 20260926; note Serve warm with water.; date 2026-10-02; Breakfast", "High", "REQ-12", "SC-48")
add("Assign Meal", "High", "Leave assignment note blank", ASSIGN_PRE + " Assign Meal step 2 open for QA Menu Patient A 20260926.",
    ["Leave Add Note (Optional) empty.", "Set date 2026-10-03 and slot Breakfast, then click Continue."],
    ["The note is blank.", "Assignment succeeds without requiring a note."],
    "Patient QA Menu Patient A 20260926; note empty string; date 2026-10-03; Breakfast", "Medium", "REQ-12", "SC-48")
add("Assign Meal", "High", "Preserve multiline assignment note", ASSIGN_PRE + " Assign Meal step 2 open for QA Menu Patient A 20260926.",
    ["Enter the two-line note Line 1: serve warm. followed by Line 2: add water. in Add Note (Optional).", "Set date 2026-10-04 and slot Breakfast, then click Continue and inspect the saved note."],
    ["Both note lines appear in the textbox.", "The saved assignment retains both lines in order or shows an explicit text-format rule."],
    "Patient QA Menu Patient A 20260926; note Line 1: serve warm.\nLine 2: add water.; date 2026-10-04; Breakfast", "Medium", "REQ-12", "SC-48")
add("Assign Meal", "High", "Nutritional impact uses selected meal and patient targets", ASSIGN_PRE + " Assign Meal step 2 open for QA Menu Patient A 20260926.",
    ["Inspect QA Menu Patient A 20260926 Nutritional Impact for QA Menu Assign 20260926-046.", "Compare impact values with the meal and patient fixture."],
    ["The selected patient is identified in the impact panel.", "Impact uses 420/2200 kcal, 52/250 g carbs, 24/150 g protein, and 12/70 g fat, allowing displayed rounding."],
    "Meal 420 kcal, C 52 g, P 24 g, F 12 g; patient target 2200 kcal, C 250 g, P 150 g, F 70 g", "High", "REQ-12", "SC-49")
add("Assign Meal", "High", "Continue commits assignment and shows success", ASSIGN_PRE + " Assign Meal step 1 open; 2026-10-05 Breakfast is empty for QA Menu Patient A 20260926.",
    ["Select QA Menu Patient A 20260926 and click Next.", "Set date 2026-10-05 and slot Breakfast, then click Continue.", "Inspect the success summary."],
    ["Step 2 opens without committing.", "The meal assignment is saved once when Continue is clicked.", "Meal assigned successfully identifies QA Menu Patient A 20260926."],
    "Meal QA Menu Assign 20260926-046; patient QA Menu Patient A 20260926; date 2026-10-05; Breakfast", "Critical", "REQ-12", "SC-50", tags="@Smoke @CriticalPath")
add("Assign Meal", "High", "Saved assignment appears in patient Meal Plan", ASSIGN_PRE + " QA Menu Assign 20260926-046 was assigned to QA Menu Patient A 20260926 on 2026-10-05 Breakfast.",
    ["Open QA Menu Patient A 20260926 Meal Plan for the week containing 2026-10-05.", "Inspect the Monday Breakfast cell and daily nutrition totals."],
    ["The correct week is shown.", "Breakfast contains QA Menu Assign 20260926-046 and totals include its 420 kcal, 24 g protein, 52 g carbs, and 12 g fat once."],
    "Patient QA Menu Patient A 20260926; Monday 2026-10-05 Breakfast; meal 420 kcal, P 24 g, C 52 g, F 12 g", "Critical", "REQ-12", "SC-51", tags="@CriticalPath")
add("Assign Meal", "High", "Assign to More Patients starts another selection", ASSIGN_PRE + " Success summary open after assigning QA Menu Assign 20260926-046 to QA Menu Patient A 20260926.",
    ["Click Assign to More Patients.", "Inspect the patient selection and current meal context."],
    ["The wizard returns to patient selection.", "The same meal remains selected and QA Menu Patient B 20260926 can be selected without duplicating patient A's completed assignment."],
    "Meal QA Menu Assign 20260926-046; completed patient A; available patient B", "Medium", "REQ-12", "SC-52")
add("Assign Meal", "High", "Cancel before Continue does not assign", ASSIGN_PRE + " Assign Meal step 1 open; 2026-10-06 Breakfast is empty for QA Menu Patient A 20260926.",
    ["Select QA Menu Patient A 20260926, click Next, and choose date 2026-10-06 Breakfast.", "Return with Previous and click Cancel.", "Inspect QA Menu Patient A 20260926 Meal Plan for 2026-10-06."],
    ["Step 2 shows the chosen date and slot.", "The wizard closes without a success summary.", "The 2026-10-06 Breakfast cell remains empty."],
    "Patient QA Menu Patient A 20260926; date 2026-10-06; Breakfast", "High", "REQ-12", "SC-53")
add("Assign Meal", "High", "Inspect past-date assignment behavior", ASSIGN_PRE + " Assign Meal step 2 open for QA Menu Patient A 20260926; 2026-09-20 Breakfast is empty.",
    ["Set Select Date to 2026-09-20 and select Breakfast.", "Click Continue and inspect feedback plus the 2026-09-20 patient plan."],
    ["The chosen past date and slot are visible before submission.", "The UI either rejects the past date explicitly or saves exactly one assignment to 2026-09-20 Breakfast; no unrelated date is changed."],
    "Patient QA Menu Patient A 20260926; past date 2026-09-20; Breakfast", "High", "REQ-12", "SC-54", automatable="Partial", tags="@Exploratory")
add("Assign Meal", "High", "Inspect occupied-slot assignment behavior", ASSIGN_PRE + " QA Menu Patient A 20260926 has QA Menu Existing 20260926-047 in 2026-10-07 Breakfast.",
    ["Select QA Menu Patient A 20260926 and choose 2026-10-07 Breakfast for QA Menu Assign 20260926-046.", "Inspect conflict information before Continue; then follow the visible product choice and inspect the patient plan."],
    ["The wizard identifies the occupied date and slot before committing.", "The resulting plan matches the choice shown to the user: the existing meal is preserved, appended, or replaced as indicated, with no duplicate hidden assignment."],
    "Existing meal QA Menu Existing 20260926-047; incoming meal QA Menu Assign 20260926-046; patient A; 2026-10-07 Breakfast", "High", "REQ-12", "SC-54", automatable="Partial", tags="@Exploratory")

# Live Food variant discovered during detailed analysis of Search foods or meals.
FOOD = "Oat Flakes (Rolled Oats)"
FOOD_PRE = "Authenticated QA nutritionist; QA environment clock fixed to 2026-09-26; Menu search oats returns Oat Flakes (Rolled Oats), a Food card at 381 kcal, 59.5 g carbs, 13.5 g protein, and 7.5 g fat per 100 g."
add("Catalog", "Medium", "Food card uses per-100-g values", FOOD_PRE,
    ["Search oats in Search foods or meals.", "Inspect the Oat Flakes (Rolled Oats) card."],
    ["Recipe and Food results are displayed together.", "The Food card shows Food, Not keto-friendly, Calories · 100 g, 381 kcal, C 59.5 g, P 13.5 g, F 7.5 g, View, and Assign to Patient."],
    "Query oats; Food Oat Flakes (Rolled Oats); 100 g; 381 kcal; C 59.5 g; P 13.5 g; F 7.5 g", "Medium", "REQ-01", "SC-02")
add("Search and Filters", "Medium", "Search returns Food and recipe matches", FOOD_PRE,
    ["Enter oats in Search foods or meals.", "Inspect result names and item badges."],
    ["The query is applied.", "Oat Flakes (Rolled Oats) appears as Food and Overnight No-Oats with Raspberries appears as a recipe."],
    "Search query oats; Food Oat Flakes (Rolled Oats); recipe Overnight No-Oats with Raspberries", "Medium", "REQ-02", "SC-04")
add("Meal Details", "Medium", "Food Details shows per-100-g nutrition", FOOD_PRE,
    ["Click View on Oat Flakes (Rolled Oats).", "Inspect Food Details and available actions."],
    ["The drawer heading is Food and the item name is Oat Flakes (Rolled Oats).", "It shows 100 g, 381 kcal, 59.5 g carbs, 13.5 g protein, 7.5 g fat, and Assign to Patient; no Edit/Delete control appears."],
    "Food Oat Flakes (Rolled Oats); per 100 g 381 kcal, C 59.5 g, P 13.5 g, F 7.5 g", "Medium", "REQ-05", "SC-17")
add("Meal Details", "Medium", "Food with missing description shows empty state", FOOD_PRE,
    ["Click View on Oat Flakes (Rolled Oats).", "Inspect the description area."],
    ["Food Details opens.", "The description area reads No description available."],
    "Food Oat Flakes (Rolled Oats); no saved description", "Low", "REQ-05", "SC-18")
add("Assign Meal", "High", "Open Food assignment from Food Details", FOOD_PRE + " " + PATIENTS,
    ["Open View on Oat Flakes (Rolled Oats).", "Click Assign to Patient in Food Details."],
    ["The Food drawer opens.", "Assign Meal opens for Oat Flakes (Rolled Oats) without saving an assignment."],
    "Food Oat Flakes (Rolled Oats); patient QA Menu Patient A 20260926", "High", "REQ-12", "SC-44")
add("Assign Meal", "High", "Food quantity defaults to 100 g", FOOD_PRE + " Assign Meal step 1 open for Food; QA Menu Patient A 20260926 is linked.",
    ["Select QA Menu Patient A 20260926 and click Next.", "Inspect Enter quantity and Nutritional Impact."],
    ["Step 2 opens for the selected patient.", "Quantity is 100 g and impact uses 381 kcal, approximately 60 g carbs, 14 g protein, and 8 g fat before any quantity edit."],
    "Food Oat Flakes (Rolled Oats); default quantity 100 g; 381 kcal; C 59.5 g; P 13.5 g; F 7.5 g", "High", "REQ-12", "SC-47")
add("Assign Meal", "High", "Food quantity 50 g scales nutritional impact", FOOD_PRE + " Assign Meal step 2 open for Food and QA Menu Patient A 20260926.",
    ["Change Enter quantity from 100 g to 50 g.", "Inspect Nutritional Impact before Continue."],
    ["The quantity input displays 50 g.", "Impact displays rounded 191 kcal, 30 g carbs, 7 g protein, and 4 g fat for 50 g."],
    "Food Oat Flakes (Rolled Oats); quantity 50 g; expected rounded 191 kcal, C 30 g, P 7 g, F 4 g", "High", "REQ-12", "SC-49")
add("Assign Meal", "High", "Food quantity zero shows validation", FOOD_PRE + " Assign Meal step 2 open for Food and QA Menu Patient A 20260926.",
    ["Enter 0 in Enter quantity.", "Inspect validation and Continue."],
    ["Quantity displays 0 g.", "Enter a positive number appears and Continue cannot save a zero-quantity Food assignment."],
    "Food Oat Flakes (Rolled Oats); quantity 0 g", "High", "REQ-12", "SC-47", tags="@FieldValidation @Boundary")
add("Assign Meal", "High", "Food quantity negative is rejected", FOOD_PRE + " Assign Meal step 2 open for Food and QA Menu Patient A 20260926.",
    ["Enter -1 in Enter quantity.", "Inspect validation and Continue."],
    ["Quantity displays -1 g or the spinbutton prevents the input.", "The negative quantity cannot be committed as a Food assignment."],
    "Food Oat Flakes (Rolled Oats); quantity -1 g", "High", "REQ-12", "SC-47", tags="@FieldValidation @Boundary")
add("Assign Meal", "High", "Food quantity blank disables Continue", FOOD_PRE + " Assign Meal step 2 open for Food and QA Menu Patient A 20260926.",
    ["Clear Enter quantity.", "Inspect Continue."],
    ["The quantity input is blank.", "Continue is disabled and no Food assignment is saved."],
    "Food Oat Flakes (Rolled Oats); quantity empty string", "High", "REQ-12", "SC-47", tags="@FieldValidation @Boundary")
add("Assign Meal", "High", "Save Food assignment with chosen grams", FOOD_PRE + " Isolated QA patient QA Menu Patient A 20260926 has empty 2026-10-08 Breakfast.",
    ["Select QA Menu Patient A 20260926, click Next, set date 2026-10-08 and Breakfast, and enter quantity 50 g.", "Click Continue and inspect success.", "Open the patient Meal Plan for 2026-10-08."],
    ["The Food wizard shows 50 g and rounded impact before submission.", "The success summary identifies QA Menu Patient A 20260926.", "The Breakfast slot contains one Oat Flakes (Rolled Oats) Food assignment at 50 g and its scaled nutrition is counted once."],
    "Food Oat Flakes (Rolled Oats); patient QA Menu Patient A 20260926; date 2026-10-08; Breakfast; quantity 50 g", "Critical", "REQ-12", "SC-51", tags="@CriticalPath")


# Step 5: export the complete detailed case list before Step 6 formatting.
STEP5_PATH = ROOT / "menu_rbt_step5_cases.json"
STEP5_PATH.write_text(json.dumps(CASES, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# Step 6: check quality, then map every Step 5 case to a Markdown table.
IDS = [case["TC ID"] for case in CASES]
assert len(IDS) == len(set(IDS))
assert all(len(case["Test Steps"]) == len(case["Expected Result"]) for case in CASES)
assert all(case["Test Data"] and case["Automatable"] in {"Yes", "No", "Partial"} for case in CASES)
assert all(case["Auto Type"] in {"UI", "API", "Unit", "N/A"} and "@REQ-" in case["Tags"] and "@SC-" in case["Tags"] for case in CASES)
assert all(sum(label in case["Test Title"] for case in CASES) >= 5 for label, _, _ in MICRONUTRIENTS)
assert all(
    any(term in case["Test Title"] for case in CASES)
    for term in (
        "Meal name", "Description", "Cooking time", "Serving size", "Visibility",
        "Category", "Ingredient name", "Ingredient quantity", "Ingredient unit",
        "recipe step", "patient", "assignment date", "assignment slot", "assignment note",
        "Food quantity",
    )
)
assert not any(
    re.search(r"\b(valid data|correct data|test value|enter data)\b", case["Test Data"], re.I)
    for case in CASES
)
covered_scenarios = {tag for case in CASES for tag in case["Tags"].split() if re.fullmatch(r"@SC-\d{2}", tag)}
assert covered_scenarios == {f"@SC-{number:02d}" for number in range(1, 55)}, sorted(covered_scenarios)

COLUMNS = [
    "TC ID", "Module", "Risk Level", "Test Title", "Pre-Condition", "Test Steps",
    "Expected Result", "Priority", "Test Data", "Automatable", "Auto Type", "Tags",
]


def markdown_cell(value):
    if isinstance(value, list):
        value = "<br>".join(f"{index}. {item}" for index, item in enumerate(value, 1))
    return str(value).replace("|", r"\|").replace("\n", "<br>")


lines = [
    "# Menu functional manual test cases",
    "",
    "Source: live Menu UI inspected 2026-09-26; the user approved the 54 high-level scenarios in [the traceability review](menu_rbt_step4_scenarios_review.md). This table contains the complete Step 5 case set. Scope: functionality only; no nonfunctional or security cases.",
    "",
    "## Risk assessment",
    "",
    "| Module | Risk | Reason |",
    "|---|---|---|",
    "| Catalog; Search and Filters; Categories and Pagination; Meal Details | Medium | Wrong results or details disrupt meal selection and downstream actions. |",
    "| Basic Information; Nutrition Fields | High | Incorrect values or validation can create clinically misleading meal data. |",
    "| Ingredients and Recipe | Medium | Incorrect rows or instructions can make a saved meal unusable. |",
    "| Edit and Delete; Assign Meal | High | These actions change meal records and patient plans. |",
    "",
    "## Controlled data",
    "",
    "- Use an isolated QA nutritionist account and reset created meals and patient plans before each mutation case.",
    "- " + CATALOG + ". Additional category fixtures: " + "; ".join(f"{name} ({category})" for category, name in CATEGORY_FIXTURES.items() if category not in ("All", "Breakfast", "Lunch", "Dinner")) + ". QA Menu Fish 20260926-054 is tagged Pescatarian.",
    "- Additional named calorie/carb boundary meals and 26-meal pagination data are explicit preconditions in their cases.",
    "- " + PATIENTS + ".",
    "- The read-only live reference meal is " + FIXTURE_A + " (350 kcal; 48 g carbs; 12.5 g protein; 10.2 g fat; 15 min; 1 serving).",
    "- The isolated QA clock is fixed to 2026-09-26 for date-dependent cases; dates are fixed to September/October 2026 for repeatability. Create required controlled records before execution.",
    "- Prepare qa-menu-document.pdf as a 12 KB PDF and qa-menu-large.png as a valid 5,242,881-byte PNG before running image rejection cases.",
    "",
    "## Working rules and limitations",
    "",
    "- Only Meal name was observed to be required. No exact maximum length, numeric upper bound, precision, name uniqueness rule, or More Fat threshold was published in the UI; cases do not invent those values.",
    "- Each numeric field has its own ordinary, zero, blank, negative, and nonnumeric case. Nonnegative values are the user-accepted working assumption; a failed expectation should be reported as a behavior mismatch for product review.",
    "- Public/Private, past-date assignment, occupied slots, and effects on assigned meals are functional observations with controlled data. Broad alternative outcomes in exploratory cases are explicitly marked @Exploratory.",
    "- Image size/type, ingredient unit choices, category choices, default date/Breakfast behavior, and blank-name error are derived from the live UI.",
    "",
    "## Input inventory",
    "",
    "| Area | Input fields and controls |",
    "|---|---|",
    "| Menu catalog | Search foods or meals (text); Type, Calories, Net Carbs, More Fat, Diet (filter buttons); category tabs; pagination buttons. |",
    "| Create/Edit basic information | Image (JPEG/PNG file); Meal name (text); Description (textarea); Cooking time and Serving size (numeric text); Visibility (Public/Private); primary Category (select); Also appears in (multi-category buttons). |",
    "| Create/Edit nutrition | Calories, Protein, Carbs, Fat (numeric text); " + ", ".join(label for label, _, _ in MICRONUTRIENTS) + " (each a separate numeric text field). |",
    "| Create/Edit ingredients and recipe | Each Ingredient row: name (text), Qty (numeric text), Unit (select); each Recipe Step (textarea); Add Ingredient, Add Step, remove-row buttons, Generate with KysanaAI. |",
    "| Assign Meal | Patient search (text), patient checkboxes, Select Date (date), Meal Slot (single-select buttons), Add Note (Optional) (textarea); Food-only Enter quantity (numeric spinbutton in g). |",
    "",
    f"## Test cases ({len(CASES)})",
    "",
    "| " + " | ".join(COLUMNS) + " |",
    "| " + " | ".join(["---"] * len(COLUMNS)) + " |",
]
for case in CASES:
    lines.append("| " + " | ".join(markdown_cell(case[column]) for column in COLUMNS) + " |")

lines += [
    "",
    "## Traceability and resolved ambiguities",
    "",
    "- All REQ-01–REQ-12 and SC-01–SC-54 are represented in the case tags; the full matrix is in [the Step 4 review](menu_rbt_step4_scenarios_review.md).",
    "- The user's Step 2 decisions are recorded in [the analysis](menu_rbt_step2_analysis.md): full workflow scope, UI-observed behavior, and adopted working assumptions.",
    "",
    "## Self-quality gate",
    "",
    f"- Unique TC IDs: PASS — {len(CASES)} unique KY_MENU_TC IDs.",
    "- One-to-one steps and expected results: PASS — every case has matching numbered entries.",
    "- Concrete test data: PASS — every case identifies exact values, fixture names, dates, or file specifications.",
    "- Field coverage: PASS — all 27 vitamin/mineral fields and four macro fields have separate ordinary, zero, blank, negative, and nonnumeric cases; image, text, select, ingredient, recipe, date, note, and Food quantity inputs have targeted positive and boundary/invalid cases.",
    "- Automation metadata: PASS — every case has Automatable, Auto Type, requirement/scenario tags, and a functional tag.",
    "",
]
(ROOT / "test_cases_menu.md").write_text("\n".join(lines), encoding="utf-8")
print(f"Generated {len(CASES)} cases; covered {len(covered_scenarios)} scenarios.")
