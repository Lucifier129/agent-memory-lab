/-
第 27–31 回与第 58 回的共同问题：只凭给定的观察，能否判定一件事？
这是独立的逻辑模型。Rust 中的终局相等由实测给出，不在此处假设 Rust 已经形式化。
用 Lean 4.36.0 直接检查本文件，无需依赖包。
-/
namespace Xiyouji

variable {History View : Type}

/-- 某个命题能否完全由观察决定。此处允许任意逻辑谓词，甚至不要求可计算。 -/
def DeterminedBy (see : History → View) (claim : History → Prop) : Prop :=
  ∃ judge : View → Prop, ∀ h, judge (see h) ↔ claim h

theorem criterion (see : History → View) (claim : History → Prop) :
    DeterminedBy see claim ↔
      ∀ h k, see h = see k → (claim h ↔ claim k) := by
  constructor
  · rintro ⟨judge, exactAt⟩ h k same
    have eq : judge (see h) ↔ judge (see k) := by rw [same]
    exact (exactAt h).symm.trans (eq.trans (exactAt k))
  · intro agrees
    refine ⟨fun v => ∃ k, see k = v ∧ claim k, ?_⟩
    intro h
    constructor
    · rintro ⟨k, eq, yes⟩
      exact (agrees k h eq).mp yes
    · exact fun yes => ⟨h, rfl, yes⟩

/-- 用两条实测轨迹即可否定所有只读终局的判定法。 -/
theorem lostHistory (finalView : History → View) (leftAtBaihu : History → Prop)
    (original edited : History)
    (same : finalView original = finalView edited)
    (left : leftAtBaihu original) (stayed : ¬ leftAtBaihu edited) :
    ¬ DeterminedBy finalView leftAtBaihu := by
  intro decider
  exact stayed (((criterion _ _).mp decider original edited same).mp left)

/-- 允许按上一次回答选择下一项试验。固定世界，试验不改变世界。 -/
inductive Strategy (Probe Answer : Type) where
  | guess (leftIsReal : Bool)
  | ask (p : Probe) (next : Answer → Strategy Probe Answer)

variable {World Probe Answer : Type}

def run (reply : World → Probe → Answer) (w : World) :
    Strategy Probe Answer → Bool
  | .guess b => b
  | .ask p next => run reply w (next (reply w p))

theorem lockstep (reply : World → Probe → Answer) (x y : World)
    (same : ∀ p, reply x p = reply y p) (s : Strategy Probe Answer) :
    run reply x s = run reply y s := by
  induction s with
  | guess => rfl
  | ask p next ih =>
    simp only [run, same p]
    exact ih _

-- 第 58 回的一个解释。以左边是否为真悟空表示两种可能世界。
-- 只提供镜中外貌和念咒反应。省略位置变化、记忆、交谈与其他能力。
inductive Test where | mirror | chant
inductive PairReport where | bothAlike | bothInPain

def publicReply (_leftIsReal : Bool) : Test → PairReport
  | .mirror => .bothAlike
  | .chant  => .bothInPain

theorem twins : ¬ ∃ s : Strategy Test PairReport,
    ∀ w, run publicReply w s = w := by
  rintro ⟨s, correct⟩
  have h := lockstep publicReply true false (fun _ => rfl) s
  rw [correct true, correct false] at h
  contradiction

-- 增加一个可靠的身份观察就能区分。可靠性在这个扩展模型中显式给定。
inductive Extra where | identity
def trustedReply (w : Bool) (_ : Extra) := w

theorem withIdentity : ∃ s : Strategy Extra Bool, ∀ w, run trustedReply w s = w :=
  ⟨.ask .identity Strategy.guess, fun _ => rfl⟩

#print axioms criterion
#print axioms lostHistory
#print axioms twins
#print axioms withIdentity
end Xiyouji
