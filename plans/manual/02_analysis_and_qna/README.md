# Step 2: Requirements analysis and Q&A (Requirement Analysis)

---

## Purpose

Require AI to analyze documents from Step 1 to find shortcomings, contradictions, and ambiguities (Ambiguities) **before** writes the script. This step simulates the mindset of a Tester reading documents and asking questions to the BA/PO.

## How to use

1. Copy the content `prompt.txt` and send immediately after AI has confirmed in Step 1.
2. AI will return:
   - List of **streams** (Happy / Alternate / Exception Paths)
   - List **ambiities** (detection blur)
   - List of **Q&A** questions numbered
3. **Read carefully** each question and answer for AI.
4. When you have answered all the questions → go to Step 3.

## ⚠️ Important note

- **This is the most important step** in the process. If ignored, the AI ​​will guess the logic → the test case is seriously wrong.
- Answer **as specifically as possible**. If you don't know, clearly state "Undetermined, assumed..." so that AI will note.
- You can add more suggestions to the `[...]` section in prompt.txt to help AI focus on the area you are interested in.

