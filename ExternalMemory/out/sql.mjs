// out/sql.ts
function expand(body, args) {
  let s = body;
  let i = 0;
  for (const a of args) {
    i = i + 1 | 0;
    s = s.split("{{" + String(i) + "}}").join(a);
  }
  return s;
}
function reply(feedback, complete, last, q) {
  if (!complete) {
    return feedback;
  } else {
    if (last) {
      return feedback + "\nWINDOW DONE. Save notes if useful. Stop now.";
    } else {
      return feedback + "\n\n" + q;
    }
  }
}
export {
  expand,
  reply
};
