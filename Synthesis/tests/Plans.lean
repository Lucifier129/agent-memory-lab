-- Four resource indices count uses of columns A, C, ordinal sampling and windows.
-- Only the public operator alphabet lives here. No instance or book is an input.
inductive Plan : Nat → Nat → Nat → Nat → Type where
| seed : Plan 0 0 0 0
| left : Plan a c r w → Fin 2 → Plan (a+1) c r w
| right : Plan a c r w → Fin 2 → Plan a (c+1) r w
| rank : Plan a c r w → Fin 2 → Plan a c (r+1) w
| window : Plan a c r w → Fin 4 → Plan a c r (w+1)

def Plan.encode : Plan a c r w → String
| .seed => ""
| .left p n => p.encode ++ toString n.val
| .right p n => p.encode ++ toString (2+n.val)
| .rank p n => p.encode ++ toString (4+n.val)
| .window p n => p.encode ++ toString (6+n.val)

def enumerate (a c r w : Nat) : List (Plan a c r w) :=
  match a,c,r,w with
  | 0,0,0,0 => [.seed]
  | a,c,r,w =>
    let xs : List (Plan a c r w) := match a with
      | 0 => []
      | n+1 => (enumerate n c r w).flatMap fun p => [.left p 0, .left p 1]
    let ys : List (Plan a c r w) := match c with
      | 0 => []
      | n+1 => (enumerate a n r w).flatMap fun p => [.right p 0, .right p 1]
    let zs : List (Plan a c r w) := match r with
      | 0 => []
      | n+1 => (enumerate a c n w).flatMap fun p => [.rank p 0, .rank p 1]
    let ts : List (Plan a c r w) := match w with
      | 0 => []
      | n+1 => (enumerate a c r n).flatMap fun p => [.window p 0, .window p 1, .window p 2, .window p 3]
    xs ++ ys ++ zs ++ ts
termination_by a+c+r+w
decreasing_by all_goals omega

def main : IO Unit := do
  for w in [1,2] do
    let ps : List (Plan 1 1 1 w) := enumerate 1 1 1 w
    for p in ps do IO.println p.encode
