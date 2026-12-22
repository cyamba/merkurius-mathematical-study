# Roadmap

## 1. Tighten the analysis

- **Ask the composer about the plan.** Edition 1.1 found that bars 14 to 50 are bars 1 to 13 in the
  three other classical forms. Was that worked out in advance? Are the one-note departures in bars
  19, 22, 27, 31, 37 and 47 deliberate, and why does the ending leave two bars out? The print settles
  that the departure in bar 19 is in the 1996 score.
- **Study the free places.** Bars 30, 43 and 44 change their model more than the others, and so does bar 48 in the 1996 print. What do
  the changes do for the sound?
- **Compile the Lean file.** `lean/Merkurius.lean` has not been checked against Mathlib. After
  that, formalise the general theorems from the article (Burnside count, marked phrases, period
  formula, augmented-triad partition) rather than only their numerical instances.
- **Broaden the audit.** Classify every vertical pitch-class set, every voice-leading interval
  and every set class, and add each new claim to `src/analyze_musicxml.py`.
- **Listen.** Render or record the piece and test whether the meter palindrome is audible, or
  only a structure on paper.

## 2. The rest of *Planeterna*

Digitise *Charon* and *Ganymedes* with the same pipeline and analyse them the same way. Then
compare which techniques recur across the cycle.

## 3. Compositional techniques derived from *Merkurius*

Turn each structure the analysis found into a parameterised technique:

| Technique | In *Merkurius* | General form |
|---|---|---|
| Four-form plan | bars 1 to 13, 14 to 26, 27 to 39, 40 to 50 | a passage of complete bars as P, I, R, RI, with controlled departures |
| Meter palindrome | bars 5–48, bar *m* ↔ 53 − *m* | symmetric time-signature schedule with free edges |
| T/I/R motif families | bars 4/17/36 and 6/19/34/47 | a seed word, with its inversion and retrograde at mirrored positions; deliberate "defects" |
| Interval-invariant contrary motion | bar 1: a semitone down against a major seventh up | steps congruent mod 12 keep the vertical interval class fixed |
| Augmented-triad partition | bars 13, 26, 40 | two augmented triads a whole tone apart fill a whole-tone collection |
| Mode pairs by inversion | E Lydian ↔ E Mixolydian | inversion as a map between modal collections |
| Duplication cycles | five-note cycle, a repeat every 7 events | period *k*·*g* / gcd(*k*, *g* − 1); 35 for *k* = 5, *g* = 7 |
| Counting the design space | 304 marked five-note phrase classes | Burnside's lemma, so a generator produces distinct material, not transformations of the same |

Figure 10 in the article sketches how these could combine into a generator: pitch collection →
ordering → T/I/R → rhythm and duplication → voicing and register. Code for this belongs in
`src/`, probably as a package (for example `src/merkurius/techniques/`).

## 4. New compositions

Write new pieces with these techniques, informed by thirty years of mathematics, computer
science, physics, AI, biology and bioinformatics. They would live in this repository (for
example in `compositions/`) under the same copyright.

---

© 2026 Christopher Yamba. All rights reserved. See [LICENSE](../LICENSE).
