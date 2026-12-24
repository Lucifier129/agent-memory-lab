import { batch } from "./reader.js";
import type { Request, SetOfQuestions } from "./reader.js";

export function longer(seed: number): SetOfQuestions {
  const a = batch(seed);
  const b = batch(seed + 200);
  const c = batch(seed + 400);
  const history: string[] = [];
  for (const item of a.history.concat(b.history).concat(c.history)) {
    if (history.length < 120) {
      history.push(item);
    } else {
      history.push("V" + String(((history.length + 1) | 0)) + item.slice(4));
    }
  }
  const tasks: Request[] = [];
  for (const t of a.tasks) {
    const atV = t.name === "Q001" ? t.atV : t.name === "Q002" ? 360 : t.atV * 3;
    tasks.push({ __typename: "Request" as const, name: t.name, id: t.id, atV });
  }
  return { __typename: "SetOfQuestions" as const, history, tasks };
}
