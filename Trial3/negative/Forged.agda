{-# OPTIONS --safe --guardedness --erasure --without-K #-}
module Forged where
open import Evidence
open import Agda.Builtin.Equality
open import Agda.Builtin.List
bad : Cont []
bad = resume (stock 21 2 7) refl
