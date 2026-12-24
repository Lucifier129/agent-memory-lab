{-# OPTIONS --safe --guardedness --erasure --without-K #-}
module IgnoreRight where
open import Agda.Builtin.Equality
open import Agda.Builtin.Bool
open import Revision
open import Witness
bad : Proof old joint → Proof new joint
bad p = transport {old} {new} {joint} p mark unchanged refl
