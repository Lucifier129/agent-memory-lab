{-# OPTIONS --safe --guardedness --erasure --without-K #-}
module Truncated where
open import Evidence
open import Agda.Builtin.Equality
open import Agda.Builtin.List
bad : Cont (drop 1 ∷ rise 1 ∷ [])
bad = root
