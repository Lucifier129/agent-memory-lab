export function expand(body: string, args: string[]): string {
  let s = body;
  let i = 0;
  for (const a of args) {
    i = ((i + 1) | 0);
    s = s.split("{{" + String(i) + "}}").join(a);
  }
  return s;
}

export function reply(feedback: string, complete: boolean, last: boolean, q: string): string {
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
