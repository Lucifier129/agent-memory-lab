{-# OPTIONS --safe --without-K --guardedness --erasure #-}
module Witness where
open import Agda.Builtin.Nat
open import Agda.Builtin.Bool
open import Agda.Builtin.Equality
open import Agda.Builtin.Maybe
open import Evidence using (drop; rise; pick; stock)
open import Revision

old new broken : World
old 0 = drop 1
old 1 = drop 2
old 2 = rise 2
old _ = pick 1
new 1 = drop 3
new 2 = rise 3
new i = old i
broken 1 = rise 3
broken 2 = drop 3
broken i = old i

mark : Nat → Bool
mark 1 = true
mark 2 = true
mark _ = false
unchanged : ∀ i → mark i ≡ false → old i ≡ new i
unchanged 0 p = refl
unchanged 1 ()
unchanged 2 ()
unchanged (suc (suc (suc i))) p = refl

common = at 0 origin
branch = at 2 (at 1 common)
spare = at 3 common
joint = both spare branch

first : (w : World) → Proof w common
first w = takeStep {w} {0} base (w 0) refl
oldLeaf : Proof old spare
oldLeaf = takeStep {old} {3} (first old) (pick 1) refl
saved : Proof new spare
saved = transport {old} {new} {spare} oldLeaf mark unchanged refl
rebuilt : Proof new branch
rebuilt = takeStep {new} {2} (takeStep {new} {1} (first new) (drop 3) refl) (rise 3) refl
merged : Proof new joint
merged = combine saved rebuilt
-- Different supports can imply the very same stock result.
equalStock : run old branch ≡ run new branch
equalStock = refl
invalid : run broken joint ≡ nothing
invalid = refl
verified : read merged ≡ just (stock 20 2 8)
verified = refl
