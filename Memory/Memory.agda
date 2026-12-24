{-# OPTIONS --safe --guardedness --without-K #-}
module Memory where

open import Agda.Builtin.Equality
open import Agda.Builtin.List
open import Agda.Builtin.Maybe

-- One key. Each base entry and each overriding entry can carry a source pointer.
-- A new override replaces the previous override. Withdrawal clears that slot.
-- No request for older revisions is part of this particular interface.
module Service (Entry : Set) where
  data Edit : Set where
    publish : Entry → Edit
    override : Entry → Edit
    withdraw : Edit

  record Memory : Set where
    coinductive
    field
      read : Maybe Entry
      update : Edit → Memory

  open Memory public

  record _≈_ (x y : Memory) : Set where
    coinductive
    field
      now : read x ≡ read y
      next : (e : Edit) → update x e ≈ update y e
  open _≈_ public

  -- Reference memory, newest event first. Two independent scans of the log.
  base : List Edit → Maybe Entry
  base [] = nothing
  base (publish a ∷ _) = just a
  base (override _ ∷ h) = base h
  base (withdraw ∷ h) = base h

  patch : List Edit → Maybe Entry
  patch [] = nothing
  patch (publish _ ∷ h) = patch h
  patch (override a ∷ _) = just a
  patch (withdraw ∷ _) = nothing

  view : Maybe Entry → Maybe Entry → Maybe Entry
  view b nothing = b
  view b (just a) = just a

  log : List Edit → Memory
  read (log h) = view (base h) (patch h)
  update (log h) e = log (e ∷ h)

  -- A constant number of slots, with no access to the original log.
  cache : Maybe Entry → Maybe Entry → Memory
  read (cache b p) = view b p
  update (cache b p) (publish x) = cache (just x) p
  update (cache b p) (override x) = cache b (just x)
  update (cache b p) withdraw = cache b nothing

  compact : (h : List Edit) → log h ≈ cache (base h) (patch h)
  now (compact h) = refl
  next (compact h) (publish x) = compact (publish x ∷ h)
  next (compact h) (override x) = compact (override x ∷ h)
  next (compact h) withdraw = compact (withdraw ∷ h)

  data Empty : Set where

  -- A memory rebuilt from the visible answer alone cannot simulate both logs.
  latestOnlyFails : (x y z : Entry) → (x ≡ y → Empty) →
    (restore : Maybe Entry → Memory) →
    ((h : List Edit) → log h ≈ restore (read (log h))) → Empty
  latestOnlyFails x y z different restore ok =
    different (inject (same hiddenX hiddenY))
    where
    hiddenX : just x ≡ read (update (restore (just z)) withdraw)
    hiddenX = now (next (ok (override z ∷ publish x ∷ [])) withdraw)
    hiddenY : just y ≡ read (update (restore (just z)) withdraw)
    hiddenY = now (next (ok (override z ∷ publish y ∷ [])) withdraw)
    same : ∀ {a b c : Maybe Entry} → a ≡ c → b ≡ c → a ≡ b
    same refl refl = refl
    inject : ∀ {a b : Entry} → just a ≡ just b → a ≡ b
    inject refl = refl

-- A concrete instance showing that the negative theorem has realizable premises.
module Example where
  data Status : Set where
    away hurt captured : Status
  open Service Status
  impossible : (restore : Maybe Status → Memory) →
    ((h : List Edit) → log h ≈ restore (read (log h))) → Empty
  impossible = latestOnlyFails away hurt captured (λ ())
