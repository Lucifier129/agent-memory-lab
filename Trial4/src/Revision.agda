{-# OPTIONS --safe --without-K --guardedness --erasure #-}
module Revision where
open import Agda.Builtin.Nat
open import Agda.Builtin.Maybe
open import Agda.Builtin.Bool
open import Agda.Builtin.Equality
open import Evidence using (Stock; Act; initial; plain; b)

-- A fixed dependency DAG is interpreted by unfolding the demanded node.
-- Each source is a numbered action. Repeated IDs share the same definition.
World = Nat → Act
data Shape : Set where
  origin : Shape
  at : Nat → Shape → Shape
  both : Shape → Shape → Shape

data Uses (i : Nat) : Shape → Set where
  here : ∀ {l} → Uses i (at i l)
  earlier : ∀ {j l} → Uses i l → Uses i (at j l)
  left : ∀ {l r} → Uses i l → Uses i (both l r)
  right : ∀ {l r} → Uses i r → Uses i (both l r)

advance : Maybe Stock → Act → Maybe Stock
advance nothing a = nothing
advance (just s) a = plain s a

-- Any invalid branch blocks a joint observation. Otherwise select the
-- branch with fewer remaining fruit, choosing the left branch for ties.
meet : Maybe Stock → Maybe Stock → Maybe Stock
meet nothing _ = nothing
meet _ nothing = nothing
meet (just x) (just y) with b y < b x
... | true = just y
... | false = just x

run : World → Shape → Maybe Stock
run w origin = just initial
run w (at i l) = advance (run w l) (w i)
run w (both l r) = meet (run w l) (run w r)

Agree : World → World → Shape → Set
Agree w v t = ∀ i → Uses i t → w i ≡ v i

-- Valid for any two versions, including edits changing some other branch.
stable : ∀ {w v} (t : Shape) → Agree w v t → run w t ≡ run v t
stable origin a = refl
stable {w} {v} (at i l) a
  rewrite stable {w} {v} l (λ j u → a j (earlier u)) | a i here = refl
stable {w} {v} (both l r) a
  rewrite stable {w} {v} l (λ j u → a j (left u))
        | stable {w} {v} r (λ j u → a j (right u)) = refl

record Proof (@0 w : World) (@0 t : Shape) : Set where
  constructor seal
  field
    read : Maybe Stock
    @0 sound : run w t ≡ read
open Proof public

base : ∀ {@0 w} → Proof w origin
base = seal (just initial) refl

takeStep : ∀ {@0 w i t} → Proof w t → (a : Act) →
  @0 (w i ≡ a) → Proof w (at i t)
takeStep {w} {i} {t} (seal x p) a eq = seal (advance x a) aux
  where
  @0 aux : advance (run w t) (w i) ≡ advance x a
  aux rewrite p | eq = refl

combine : ∀ {@0 w l r} → Proof w l → Proof w r → Proof w (both l r)
combine {w} {l} {r} (seal x p) (seal y q) = seal (meet x y) aux
  where
  @0 aux : meet (run w l) (run w r) ≡ meet x y
  aux rewrite p | q = refl

bridge : ∀ {A : Set} {x y z : A} → x ≡ y → x ≡ z → y ≡ z
bridge refl p = p

reuse : ∀ {@0 w v t} → Proof w t → @0 (Agree w v t) → Proof v t
reuse {w} {v} {t} p a = seal (read p) aux
  where
  @0 aux : run v t ≡ read p
  aux = bridge (stable {w} {v} t a) (sound p)

-- A forward, structural audit of the reverse index's work list.
data Void : Set where
_||_ : Bool → Bool → Bool
true || b = true
false || b = b

dirty : (Nat → Bool) → Shape → Bool
dirty f origin = false
dirty f (at i t) = f i || dirty f t
dirty f (both l r) = dirty f l || dirty f r

noL : ∀ {a b} → (a || b) ≡ false → a ≡ false
noL {false} p = refl
noL {true} ()
noR : ∀ {a b} → (a || b) ≡ false → b ≡ false
noR {false} p = p
noR {true} ()

unmarked : ∀ {i t} (f : Nat → Bool) → Uses i t → dirty f t ≡ false → f i ≡ false
unmarked {i} f (here {l}) p = noL {f i} {dirty f l} p
unmarked f (earlier {j} {l} u) p = unmarked f u (noR {f j} {dirty f l} p)
unmarked f (left {l} {r} u) p = unmarked f u (noL {dirty f l} {dirty f r} p)
unmarked f (right {l} {r} u) p = unmarked f u (noR {dirty f l} {dirty f r} p)

-- An explicitly complete patch and a clean demand tree suffice for transport.
transport : ∀ {@0 w v t} → Proof w t → (@0 f : Nat → Bool) →
  @0 (∀ i → f i ≡ false → w i ≡ v i) → @0 (dirty f t ≡ false) → Proof v t
transport {w} {v} {t} p f sameOut clean =
  reuse {w} {v} {t} p (λ i u → sameOut i (unmarked f u clean))

-- Even an edit on one side of a join is a reason to reconsider its proof.
hit : ∀ {i t} (f : Nat → Bool) → Uses i t → f i ≡ true → dirty f t ≡ false → Void
hit f u yes no with bridge yes (unmarked f u no)
... | ()
