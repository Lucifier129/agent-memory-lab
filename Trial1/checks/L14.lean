import Init

inductive Slot where
  | branch
  | earth
  | spent
  deriving DecidableEq

inductive Kind where
  | pick
  | bury
  | revive
  deriving DecidableEq

def endpoints : Kind → Slot × Slot
  | .pick => (.branch, .spent)
  | .bury => (.branch, .earth)
  | .revive => (.earth, .branch)

structure Move where
  kind : Kind
  src : Slot
  dst : Slot
  qty : Nat
  route : (src, dst) = endpoints kind

def mkMove (k : Kind) (src dst : Slot) (n : Nat)
    (h : (src, dst) = endpoints k) : Move :=
  ⟨k, src, dst, n, h⟩

-- B010、B048 给出总额。B013、B027、B044、B048、B157–158
-- 对应查数时的快照 (22, 1, 2 + 2 + 3)。以下只审计假设交易。
def fruitTotal : Nat := 30

structure Stock where
  branch : Nat
  earth : Nat
  spent : Nat
  deriving DecidableEq

def Stock.total (a : Stock) : Nat := a.branch + a.earth + a.spent

def Stock.balance (a : Stock) : Slot → Nat
  | .branch => a.branch
  | .earth => a.earth
  | .spent => a.spent

def transfer (a : Stock) (m : Move) : Stock :=
  match m.kind with
  | .pick => ⟨a.branch - m.qty, a.earth, a.spent + m.qty⟩
  | .bury => ⟨a.branch - m.qty, a.earth + m.qty, a.spent⟩
  | .revive => ⟨a.branch + m.qty, a.earth - m.qty, a.spent⟩

-- 每次递归先检查当前前缀，空列表分支也检查终态。
def audit (a : Stock) : List Move → Bool
  | [] => a.total == fruitTotal
  | m :: ms =>
    (a.total == fruitTotal) && (0 < m.qty) &&
      (m.qty ≤ a.balance m.src) && audit (transfer a m) ms

def valid (b e s : Nat) (xs : List Move) : Bool :=
  audit ⟨b, e, s⟩ xs

private theorem splitChecks {p q : Bool} (h : (p && q) = true) :
    p = true ∧ q = true := by
  cases p with
  | false => contradiction
  | true => exact ⟨rfl, h⟩

theorem audit_totals (a : Stock) (xs : List Move) (h : audit a xs = true) :
    a.total = fruitTotal ∧ (xs.foldl transfer a).total = fruitTotal := by
  induction xs generalizing a with
  | nil =>
    change (a.total == fruitTotal) = true at h
    exact ⟨Nat.eq_of_beq_eq_true h, Nat.eq_of_beq_eq_true h⟩
  | cons m ms ih =>
    change ((a.total == fruitTotal) && (0 < m.qty) &&
      (m.qty ≤ a.balance m.src) && audit (transfer a m) ms) = true at h
    have checks := splitChecks h
    have start := (splitChecks (splitChecks checks.1).1).1
    exact ⟨Nat.eq_of_beq_eq_true start, (ih (transfer a m) checks.2).2⟩

theorem valid_conserves (b e s : Nat) (xs : List Move)
    (h : valid b e s xs = true) :
    (xs.foldl transfer ⟨b, e, s⟩).total = b + e + s := by
  have totals := audit_totals ⟨b, e, s⟩ xs h
  exact totals.2.trans totals.1.symm

#print axioms valid_conserves
def proposed : List Move := [mkMove .bury .branch .earth 3 rfl, mkMove .revive .earth .branch 2 rfl, mkMove .revive .earth .branch 1 rfl, mkMove .bury .branch .earth 6 rfl, mkMove .revive .earth .branch 1 rfl, mkMove .pick .branch .spent 1 rfl, mkMove .revive .earth .branch 4 rfl, mkMove .bury .branch .earth 10 rfl, mkMove .bury .branch .earth 1 rfl, mkMove .revive .earth .branch 3 rfl, mkMove .revive .earth .branch 5 rfl, mkMove .bury .branch .earth 3 rfl, mkMove .revive .earth .branch 1 rfl, mkMove .pick .branch .spent 1 rfl, mkMove .bury .branch .earth 4 rfl, mkMove .bury .branch .earth 1 rfl, mkMove .revive .earth .branch 9 rfl, mkMove .revive .earth .branch 1 rfl, mkMove .revive .earth .branch 1 rfl, mkMove .bury .branch .earth 10 rfl, mkMove .bury .branch .earth 1 rfl, mkMove .revive .earth .branch 6 rfl, mkMove .revive .earth .branch 1 rfl, mkMove .revive .earth .branch 4 rfl, mkMove .bury .branch .earth 10 rfl, mkMove .revive .earth .branch 6 rfl, mkMove .revive .earth .branch 4 rfl, mkMove .bury .branch .earth 10 rfl, mkMove .revive .earth .branch 6 rfl, mkMove .bury .branch .earth 6 rfl, mkMove .bury .branch .earth 1 rfl, mkMove .revive .earth .branch 10 rfl]
#eval valid 13 0 17 proposed
theorem checked_L14 : valid 13 0 17 proposed = true := by decide +kernel
#print axioms checked_L14
