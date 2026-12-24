// out/policy.ts
function __ladeArrayIndex(index) {
  return index >= 0 && index < 4294967295 && Number.isInteger(index);
}
function __ladeAt(xs, index) {
  return __ladeArrayIndex(index) ? xs[index] : void 0;
}
function choose(ids, worlds) {
  let i = 0;
  while (i < ids.length) {
    const j = i;
    if (worlds.filter((w) => {
      return w.slice(j, j + 1 | 0) !== __ladeAt(worlds, 0).slice(j, j + 1 | 0);
    }).length > 0) {
      return i;
    }
    i = i + 1 | 0;
  }
  return -1 | 0;
}
export {
  choose
};
