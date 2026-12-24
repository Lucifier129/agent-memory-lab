{-# OPTIONS --safe --guardedness --erasure --without-K #-}
module Overdraft where
open import Evidence
open import Agda.Builtin.Equality
open import Agda.Builtin.List
bad : Cont (rise 2 ∷ [])
bad = next root (rise 2) refl
