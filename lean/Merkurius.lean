/-
Copyright (c) 2026 Christopher Yamba. All rights reserved. See LICENSE.
-/

/-!
Merkurius: executable proof companion (Lean 4 + Mathlib).
Status: drafted; Lean/Mathlib was not installed in the document-build environment,
so these declarations have NOT been mechanically checked here. Compile against
an up-to-date Mathlib checkout before treating this as a certified development.
Source: cyamba/simple-yamba-music-pipeline,
completed/Merkurius/Merkurius.musicxml (blob c6fe237bc0952471dbdc89f48d41c83b6e8f7c73).
The facts stated here also hold in the score of edition 1.1 (blob f0243a02906bf7a5479bce1fe5ad229f060fcbcb),
as src/analyze_musicxml.py checks. The four-form plan is not formalised here yet.
-/
import Mathlib

namespace Merkurius

abbrev PC := ZMod 12

def inv (x : PC) : PC := -x

def retro {α : Type*} (xs : List α) : List α := xs.reverse

def invWord (xs : List PC) : List PC := xs.map inv

theorem inv_involutive (x : PC) : inv (inv x) = x := by
  simp [inv]

theorem retro_involutive {α : Type*} (xs : List α) : retro (retro xs) = xs := by
  simp [retro]

theorem invWord_involutive (xs : List PC) : invWord (invWord xs) = xs := by
  simp [invWord, inv, List.map_map]

theorem inv_retro_commute (xs : List PC) :
    invWord (retro xs) = retro (invWord xs) := by
  simp [invWord, retro, List.map_reverse]

-- An exact extraction of one line in measures 6, 19, 34, 47.
def m6 : List PC := [8,8,11,4,10,6,8,11,11,4,10,6,8,11,4,4,10,6,8,11]
def m19 : List PC := [4,4,1,8,2,6,4,1,1,8,2,6,4,1,8,8,2,6,8,1]
def m34 : List PC := [11,8,6,10,4,4,11,8,6,10,4,11,11,8,6,10,4,11,8,8]
def m47 : List PC := [1,8,6,2,8,8,1,4,6,2,8,1,1,4,6,2,8,1,4,4]

theorem retro_6_34 : retro m6 = m34 := by decide
theorem retro_19_47 : retro m19 = m47 := by decide

-- Important: one note in m.19 is changed relative to strict I_0(m.6).
def m19_expected : List PC := invWord m6

theorem inversion_has_one_change : m19_expected.length = m19.length := by decide
-- The changed event is index 18 (zero-based), equivalently event 19.
theorem inversion_change_location :
    m19_expected[18]? = some 4 ∧ m19[18]? = some 8 := by decide

def four4 : List PC := [8,8,1,6,11,8,1,1,6,11,8,1,6,6,11,8,1,6,11,11]
def four17 : List PC := [4,4,11,6,1,4,11,11,6,1,4,11,6,6,1,4,11,6,1,1]
def four36 : List PC := [11,11,6,1,8,11,6,6,1,8,11,6,1,1,8,11,6,1,8,8]

theorem four_inversion_exact : invWord four4 = four17 := by decide
theorem four_retrograde_exact : retro four4 = four36 := by decide

-- Both full heptatonic pitch-class collections, not merely the five-note motif.
def eLydian : Finset PC := {1,3,4,6,8,10,11}
def eMixolydian : Finset PC := {1,2,4,6,8,9,11}

theorem lydian_inverts_to_mixolydian :
    eLydian.image inv = eMixolydian := by decide

-- A +2-semitone copy of an augmented triad partitions the even whole-tone set.
def augmented0 : Finset PC := {0,4,8}
def augmented2 : Finset PC := {2,6,10}
def wholeToneEven : Finset PC := {0,2,4,6,8,10}

theorem augmented_partition :
    augmented0 ∪ augmented2 = wholeToneEven ∧
      Disjoint augmented0 augmented2 := by decide

-- In opening measure 1, u(t)-l(t)=57-12*t, hence a constant class 9.
theorem opening_interval_invariant (t : ℤ) :
    ((117 - t) - (60 + 11*t)) % 12 = 9 := by omega

-- Numerical corollaries of the general Burnside formula proved on paper.
theorem five_degree_burnside : (Nat.factorial 5 + 8) / 4 = 32 := by norm_num
theorem five_degree_with_three_marks :
    (Nat.factorial 5 * Nat.choose 5 3 + 8 * 2) / 4 = 304 := by norm_num

theorem seven_five_supercycle : 7 * 5 / Nat.gcd 5 6 = 35 := by norm_num

end Merkurius
