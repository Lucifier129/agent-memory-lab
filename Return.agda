{-# OPTIONS --safe --without-K #-}
module Return where

-- 只投影悟空离队和归队的事件。标注这次变动属于哪一段经历，
-- 是本例新增的语义。标签由编者给定，不能靠对白或难名自动确定。
data Episode : Set where
  robbers baihu yang : Episode

data Status : Set where
  together : Status
  away : Episode → Status

data Event : Set where
  leave rejoin : Episode → Event
  other : Event

infixl 5 _▻_
data History : Set where
  start : History
  _▻_ : History → Event → History

-- 只有同一次离队才能支持对应的归队。纯文本不改变同行状态。
data Run : History → Status → Set where
  initial : Run start together
  go : ∀ {h e} → Run h together → Run (h ▻ leave e) (away e)
  back : ∀ {h e} → Run h (away e) → Run (h ▻ rejoin e) together
  skip : ∀ {h s} → Run h s → Run (h ▻ other) s

-- 证据精确指向历史中的一笔事件。
data At (event : Event) : History → Set where
  here : ∀ {h} → At event (h ▻ event)
  earlier : ∀ {h a} → At event h → At event (h ▻ a)

left : ∀ {h e} → Run h (away e) → At (leave e) h
left (go r) = here
left (skip r) = earlier (left r)

-- 给出归队证据，找出严格在它之前的同一段离队。
data Before (x y : Event) : History → Set where
  found : ∀ {h} → At x h → Before x y (h ▻ y)
  past : ∀ {h a} → Before x y h → Before x y (h ▻ a)

explain : ∀ {h s e} → Run h s → At (rejoin e) h → Before (leave e) (rejoin e) h
explain (back r) here = found (left r)
explain (go r) (earlier a) = past (explain r a)
explain (back r) (earlier a) = past (explain r a)
explain (skip r) (earlier a) = past (explain r a)

-- 只取第 14 回和第 27 至 31 回的相关行动。other 代表无关信息。
first : History
first = start ▻ leave robbers ▻ rejoin robbers

original : History
original = first ▻ leave baihu ▻ other ▻ rejoin baihu ▻ other

witness : Before (leave baihu) (rejoin baihu) original
witness = explain (skip (back (skip (go (back (go initial)))))) (earlier here)

-- 删去白虎岭离队与归队后，结局仍是同行。第 14 回的归队无法替代这一次。
edited : History
edited = first ▻ other ▻ other

endsTogether : Run edited together
endsTogether = skip (skip (back (go initial)))

data Empty : Set where

noBaihuReturn : At (rejoin baihu) edited → Empty
noBaihuReturn (earlier (earlier (earlier (earlier ()))))

noBorrowing : ∀ {h} → Run (h ▻ leave robbers ▻ rejoin baihu) together → Empty
noBorrowing (back ())
