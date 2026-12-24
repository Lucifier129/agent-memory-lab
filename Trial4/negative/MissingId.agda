{-# OPTIONS --safe --guardedness --erasure --without-K #-}
module MissingId where
open import Agda.Builtin.Equality
open import Agda.Builtin.Bool
open import Revision
open import Witness
bad : old 1 ≡ new 1
bad = refl
