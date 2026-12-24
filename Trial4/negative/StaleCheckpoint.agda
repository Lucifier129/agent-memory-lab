{-# OPTIONS --safe --guardedness --erasure --without-K #-}
module StaleCheckpoint where
open import Agda.Builtin.Equality
open import Agda.Builtin.Bool
open import Revision
open import Witness
bad : Proof old branch → Proof new branch
bad p = transport {old} {new} {branch} p mark unchanged refl
