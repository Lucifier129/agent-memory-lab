{-# OPTIONS --safe --guardedness --erasure --without-K #-}
module Splice where
open import Evidence
open import Agda.Builtin.Equality
open import Agda.Builtin.List
-- The two histories have the very same balances. The indices still differ.
bad : Cont (drop 1 ∷ rise 1 ∷ [])
bad = next (next root (drop 1) refl) (rise 1) refl
