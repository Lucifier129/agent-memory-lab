{-# OPTIONS --safe --without-K --guardedness --erasure #-}
module Evidence where
open import Agda.Builtin.Nat
open import Agda.Builtin.Bool
open import Agda.Builtin.Maybe
open import Agda.Builtin.List
open import Agda.Builtin.Equality

record Stock : Set where
  constructor stock
  field b e s : Nat
open Stock public
data Act : Set where
  drop rise pick : Nat → Act

-- B010, B013, B025, B037, B042, B058. The check-count point of Trial 1.
initial : Stock
initial = stock 22 1 7

enough : Nat → Nat → Bool
enough v zero = false
enough v (suc k) = k < v

ok : Stock → Act → Bool
ok x (drop n) = enough (b x) n
ok x (rise n) = enough (e x) n
ok x (pick n) = enough (b x) n

after : Stock → Act → Stock
after (stock b e s) (drop n) = stock (b - n) (e + n) s
after (stock b e s) (rise n) = stock (b + n) (e - n) s
after (stock b e s) (pick n) = stock (b - n) e (s + n)

plain : Stock → Act → Maybe Stock
plain x a with ok x a
... | true = just (after x a)
... | false = nothing

-- History is reverse chronological. Invalid prefixes stay invalid.
replay : List Act → Maybe Stock
replay [] = just initial
replay (a ∷ h) with replay h
... | nothing = nothing
... | just x = plain x a

extend : ∀ {h x} (a : Act) → replay h ≡ just x → ok x a ≡ true →
         replay (a ∷ h) ≡ just (after x a)
extend {h} {x} a eq enabled rewrite eq | enabled = refl

record Cont (@0 h : List Act) : Set where
  coinductive
  field
    view : Stock
    @0 sound : replay h ≡ just view
    next : (a : Act) → @0 (ok view a ≡ true) → Cont (a ∷ h)
open Cont public

resume : ∀ {@0 h} (x : Stock) → @0 (replay h ≡ just x) → Cont h
view (resume x p) = x
sound (resume x p) = p
next (resume {h} x p) a q = resume (after x a) (extend {h} {x} a p q)

root : Cont []
root = resume initial refl

dispatch : ∀ {@0 h} (k : Cont h) (a : Act) (v : Bool) →
           @0 (ok (view k) a ≡ v) → Maybe (Cont (a ∷ h))
dispatch k a true cert = just (next k a cert)
dispatch k a false _ = nothing
push : ∀ {@0 h} → Cont h → (a : Act) → Maybe (Cont (a ∷ h))
push k a = dispatch k a (ok (view k) a) refl

forget : ∀ {@0 h} → Maybe (Cont h) → Maybe Stock
forget nothing = nothing
forget (just k) = just (view k)

unique : ∀ {v} {x y : Stock} → v ≡ just x → v ≡ just y → x ≡ y
unique refl refl = refl

@0 post : ∀ {@0 h} (k : Cont h) a (q : ok (view k) a ≡ true) →
           view (next k a q) ≡ after (view k) a
post {h} k a q = unique (sound (next k a q)) (extend {h} {view k} a (sound k) q)

@0 agree : ∀ {@0 h} (k : Cont h) a v (eq : ok (view k) a ≡ v) →
       forget (dispatch k a v eq) ≡ plain (view k) a
agree k a true eq rewrite post k a eq | eq = refl
agree k a false eq rewrite eq = refl

@0 same : ∀ {@0 h} (k : Cont h) (a : Act) →
   forget (push k a) ≡ plain (view k) a
same k a = agree k a (ok (view k) a) refl
