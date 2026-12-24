// out/A/roles.ts
var Fact = Object.assign(function Fact2(fields) {
  return { ...fields, __typename: "Fact" };
}, { __tag: "Fact" });
function facts() {
  return [{ __typename: "Fact", id: "K01", action: "\u653E\u4E0B\u884C\u674E\u4E0A\u524D\u89E3\u5F00\u7EF3\u7D22\u6551\u4EBA", actor: "\u6C99\u50E7", ref: "B002" }, { __typename: "Fact", id: "K02", action: "\u5631\u5490\u6E05\u98CE\u548C\u660E\u6708\u597D\u751F\u63A5\u5F85\u6545\u4EBA", actor: "\u9547\u5143\u5B50", ref: "B011" }, { __typename: "Fact", id: "K03", action: "\u5728\u5929\u5730\u4E8C\u5B57\u524D\u7528\u5DE6\u624B\u62C8\u9999\u5165\u7089", actor: "\u5510\u50E7", ref: "B019" }, { __typename: "Fact", id: "K04", action: "\u5728\u53A8\u623F\u505A\u996D\u65F6\u542C\u89C1\u9694\u58C1\u8BF4\u8981\u53D6\u91D1\u51FB\u5B50", actor: "\u732A\u516B\u6212", ref: "B028" }, { __typename: "Fact", id: "K05", action: "\u9690\u8EAB\u8FDB\u5165\u9053\u623F\u53D6\u4E0B\u7A97\u68C2\u4E0A\u7684\u91D1\u51FB\u5B50", actor: "\u5B59\u609F\u7A7A", ref: "B032" }, { __typename: "Fact", id: "K06", action: "\u53D1\u73B0\u91D1\u51FB\u5B50\u843D\u5728\u5730\u4E0A\u540E\u63D0\u8BAE\u53BB\u56ED\u91CC\u67E5\u770B", actor: "\u660E\u6708", ref: "B047" }, { __typename: "Fact", id: "K07", action: "\u7528\u91D1\u7B8D\u68D2\u51FB\u6253\u4EBA\u53C2\u679C\u6811\u540E\u5C06\u6811\u63A8\u5012", actor: "\u5B59\u609F\u7A7A", ref: "B057" }, { __typename: "Fact", id: "K08", action: "\u5403\u996D\u524D\u6446\u653E\u684C\u6905", actor: "\u6C99\u50E7", ref: "B064" }, { __typename: "Fact", id: "K09", action: "\u5FF5\u5492\u55B7\u6C34\u89E3\u4E86\u4E24\u4E2A\u9053\u7AE5\u7684\u7761\u9B54", actor: "\u9547\u5143\u5B50", ref: "B075" }, { __typename: "Fact", id: "K10", action: "\u5728\u4E91\u7AEF\u65BD\u5C55\u8896\u91CC\u4E7E\u5764\u6536\u8D70\u56DB\u50E7\u548C\u9A6C", actor: "\u9547\u5143\u5B50", ref: "B083" }, { __typename: "Fact", id: "K11", action: "\u7528\u5634\u62F1\u8D77\u5D16\u8FB9\u7684\u67F3\u6811\u5E76\u62B1\u56DE\u6765", actor: "\u732A\u516B\u6212", ref: "B091" }, { __typename: "Fact", id: "K12", action: "\u5728\u798F\u661F\u548C\u7984\u661F\u5BF9\u5F08\u65F6\u89C2\u68CB", actor: "\u5BFF\u661F", ref: "B116" }, { __typename: "Fact", id: "K13", action: "\u626F\u4F4F\u798F\u661F\u7FFB\u627E\u8863\u8896\u8BA8\u679C\u5B50\u5403", actor: "\u732A\u516B\u6212", ref: "B129" }, { __typename: "Fact", id: "K14", action: "\u542C\u5E1D\u541B\u5429\u5490\u8FDB\u5C4B\u53D6\u8336", actor: "\u4E1C\u65B9\u6714", ref: "B137" }, { __typename: "Fact", id: "K15", action: "\u7528\u6768\u67F3\u679D\u8638\u7518\u9732\u5728\u609F\u7A7A\u638C\u5FC3\u753B\u8D77\u6B7B\u56DE\u751F\u7B26", actor: "\u89C2\u97F3\u83E9\u8428", ref: "B155" }];
}

// out/B/roles.ts
var Fact3 = Object.assign(function Fact4(fields) {
  return { ...fields, __typename: "Fact" };
}, { __tag: "Fact" });
function facts2() {
  return [{ __typename: "Fact", id: "K01", action: "\u5728\u9A6C\u524D\u6A2A\u62C5\u68D2\u5B50\u5F00\u8F9F\u5C71\u8DEF", actor: "\u5B59\u609F\u7A7A", ref: "B002" }, { __typename: "Fact", id: "K02", action: "\u53D8\u4F5C\u5C11\u5973\u540E\u5DE6\u624B\u63D0\u7740\u9752\u7802\u7F50", actor: "\u767D\u9AA8\u7CBE", ref: "B009" }, { __typename: "Fact", id: "K03", action: "\u57CB\u6028\u5E08\u7236\u4E0D\u80AF\u5403\u996D\u540E\u7528\u5634\u62F1\u5012\u7F50\u5B50", actor: "\u732A\u516B\u6212", ref: "B018" }, { __typename: "Fact", id: "K04", action: "\u5728\u524D\u5C71\u5761\u4E0B\u53D8\u4F5C\u8001\u5987\u4EBA", actor: "\u767D\u9AA8\u7CBE", ref: "B027" }, { __typename: "Fact", id: "K05", action: "\u5728\u5C71\u5761\u4E0B\u53D8\u4F5C\u8001\u516C\u516C", actor: "\u767D\u9AA8\u7CBE", ref: "B035" }, { __typename: "Fact", id: "K06", action: "\u5FF5\u5492\u53EC\u5524\u5F53\u5730\u571F\u5730\u548C\u5C71\u795E", actor: "\u5B59\u609F\u7A7A", ref: "B040" }, { __typename: "Fact", id: "K07", action: "\u4E0B\u9A6C\u540E\u53EB\u6C99\u50E7\u4ECE\u5305\u88B1\u91CC\u53D6\u7EB8\u7B14", actor: "\u5510\u50E7", ref: "B046" }, { __typename: "Fact", id: "K08", action: "\u628A\u8D2C\u4E66\u6298\u597D\u85CF\u5728\u8896\u4E2D", actor: "\u5B59\u609F\u7A7A", ref: "B047" }, { __typename: "Fact", id: "K09", action: "\u5429\u5490\u5C0F\u7334\u628A\u70E7\u9165\u7684\u788E\u77F3\u5806\u8D77\u6765", actor: "\u5B59\u609F\u7A7A", ref: "B065" }, { __typename: "Fact", id: "K10", action: "\u671D\u5DFD\u5730\u5438\u6C14\u540E\u5439\u8D77\u72C2\u98CE", actor: "\u5B59\u609F\u7A7A", ref: "B068" }, { __typename: "Fact", id: "K11", action: "\u7528\u9489\u8019\u5F00\u8DEF\u9886\u5510\u50E7\u8FDB\u5165\u677E\u6797", actor: "\u732A\u516B\u6212", ref: "B074" }, { __typename: "Fact", id: "K12", action: "\u72EC\u5750\u677E\u6797\u540E\u8D77\u8EAB\u628A\u884C\u674E\u62E2\u5230\u4E00\u5904", actor: "\u5510\u50E7", ref: "B078" }, { __typename: "Fact", id: "K13", action: "\u63EA\u4F4F\u732A\u516B\u6212\u7684\u8033\u6735\u628A\u4ED6\u53EB\u9192", actor: "\u6C99\u50E7", ref: "B092" }, { __typename: "Fact", id: "K14", action: "\u51FA\u6D1E\u8BE2\u95EE\u95E8\u524D\u5406\u559D\u7684\u548C\u5C1A\u6765\u81EA\u4F55\u65B9", actor: "\u9EC4\u888D\u602A", ref: "B099" }, { __typename: "Fact", id: "K15", action: "\u5728\u6D1E\u95E8\u524D\u4E00\u628A\u62C9\u4F4F\u6B63\u8981\u8FDB\u53BB\u7684\u732A\u516B\u6212", actor: "\u6C99\u50E7", ref: "B100" }];
}

// out/C/roles.ts
var Fact5 = Object.assign(function Fact6(fields) {
  return { ...fields, __typename: "Fact" };
}, { __tag: "Fact" });
function facts3() {
  return [{ __typename: "Fact", id: "K01", action: "\u5411\u4E4C\u9E21\u56FD\u541B\u81E3\u8BB2\u8FF0\u83E9\u8428\u964D\u9B54\u6536\u602A\u7684\u7ECF\u8FC7", actor: "\u5B59\u609F\u7A7A", ref: "B001" }, { __typename: "Fact", id: "K02", action: "\u89C1\u5C71\u51F9\u5192\u51FA\u7EA2\u4E91\u65F6\u62A1\u8D77\u5B9D\u6756", actor: "\u6C99\u50E7", ref: "B010" }, { __typename: "Fact", id: "K03", action: "\u53D8\u4F5C\u987D\u7AE5\u540A\u5728\u677E\u6811\u68A2\u5934\u547C\u6551", actor: "\u7EA2\u5B69\u513F", ref: "B013" }, { __typename: "Fact", id: "K04", action: "\u62DB\u547C\u5B69\u5B50\u4E0A\u9A6C\u968F\u81EA\u5DF1\u540C\u884C", actor: "\u5510\u50E7", ref: "B032" }, { __typename: "Fact", id: "K05", action: "\u65CB\u98CE\u505C\u606F\u540E\u4F0F\u5728\u5D16\u4E0B\u547B\u541F", actor: "\u732A\u516B\u6212", ref: "B041" }, { __typename: "Fact", id: "K06", action: "\u8D81\u5B59\u609F\u7A7A\u4E0E\u7EA2\u5B69\u513F\u4EA4\u6218\u65F6\u4E3E\u8D77\u4E5D\u9F7F\u94AF\u5288\u5934\u6253\u5411\u7EA2\u5B69\u513F", actor: "\u732A\u516B\u6212", ref: "B070" }, { __typename: "Fact", id: "K07", action: "\u5411\u8D76\u6765\u7684\u9F99\u738B\u8BF4\u660E\u5B59\u609F\u7A7A\u501F\u96E8\u964D\u5996\u7684\u6765\u610F", actor: "\u6556\u5E7F", ref: "B083" }, { __typename: "Fact", id: "K08", action: "\u7A7F\u7740\u8863\u670D\u8DF3\u8FDB\u6025\u6D41\u628A\u5B59\u609F\u7A7A\u62B1\u4E0A\u5CB8", actor: "\u6C99\u50E7", ref: "B096" }, { __typename: "Fact", id: "K09", action: "\u6284\u8FD1\u8DEF\u8D76\u5230\u732A\u516B\u6212\u524D\u9762\u53D8\u4F5C\u89C2\u97F3\u7B49\u5019", actor: "\u7EA2\u5B69\u513F", ref: "B105" }, { __typename: "Fact", id: "K10", action: "\u5728\u6D1E\u95E8\u5916\u94BB\u5230\u8DEF\u65C1\u53D8\u6210\u9500\u91D1\u5305\u88B1", actor: "\u5B59\u609F\u7A7A", ref: "B112" }, { __typename: "Fact", id: "K11", action: "\u98DE\u5230\u5C0F\u5996\u524D\u9762\u53D8\u4F5C\u725B\u9B54\u738B\u5047\u88C5\u6253\u730E", actor: "\u5B59\u609F\u7A7A", ref: "B120" }, { __typename: "Fact", id: "K12", action: "\u542C\u8BF4\u5996\u602A\u5192\u5145\u81EA\u5DF1\u540E\u628A\u5B9D\u73E0\u548C\u51C0\u74F6\u6454\u8FDB\u6D77\u91CC", actor: "\u89C2\u97F3\u83E9\u8428", ref: "B143" }, { __typename: "Fact", id: "K13", action: "\u5230\u4E91\u697C\u5BAB\u5411\u7236\u738B\u501F\u5929\u7F61\u5200", actor: "\u6728\u53C9", ref: "B156" }, { __typename: "Fact", id: "K14", action: "\u63A5\u8FC7\u5929\u7F61\u5200\u65BD\u5492\u5C06\u5200\u5316\u4E3A\u5343\u53F6\u83B2\u53F0", actor: "\u89C2\u97F3\u83E9\u8428", ref: "B157" }, { __typename: "Fact", id: "K15", action: "\u5B66\u83E9\u8428\u76D8\u624B\u76D8\u811A\u5750\u5728\u83B2\u53F0\u4E2D\u592E", actor: "\u7EA2\u5B69\u513F", ref: "B168" }];
}

// io.mjs
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

// out/engine.ts
function __ladeArrayIndex(index2) {
  return index2 >= 0 && index2 < 4294967295 && Number.isInteger(index2);
}
function __ladeSet(xs, index2, value) {
  if (__ladeArrayIndex(index2)) {
    xs[index2] = value;
  }
}
function __ladeAt(xs, index2) {
  return __ladeArrayIndex(index2) ? xs[index2] : void 0;
}
var Question = Object.assign(function Question2(fields) {
  return { ...fields, __typename: "Question" };
}, { __tag: "Question" });
var Article = Object.assign(function Article2(fields) {
  return { ...fields, __typename: "Article" };
}, { __tag: "Article" });
function article(wiki2) {
  const actors = [];
  const refs = [];
  const actions = [];
  for (const row of wiki2.split("\n")) {
    const v = row.split("|").map((x) => {
      return x.trim();
    });
    if (v.length >= 6 && __ladeAt(v, 1).startsWith("K")) {
      if (Number(__ladeAt(v, 1).slice(1)) !== (actors.length + 1 | 0)) {
        throw Error("table order");
      }
      actors.push(__ladeAt(v, 3));
      refs.push(__ladeAt(v, 4));
      actions.push(__ladeAt(v, 2));
    }
  }
  if (actors.length !== 15) {
    throw Error("article");
  }
  return { __typename: "Article", actors, refs, actions };
}
function key(i) {
  if (i === (-1 | 0)) {
    return "\u539F";
  }
  if (i === (-2 | 0)) {
    return "\u7F3A";
  }
  return "K" + (i < 9 ? "0" : "") + String(i + 1);
}
function linksAfter(q2) {
  const result = q2.links.slice(0);
  if (q2.edit >= 0) {
    __ladeSet(result, q2.edit, q2.target);
  }
  return result;
}
function path(start, map) {
  const route = [];
  let next = start;
  while (next >= 0 && !route.includes(next)) {
    route.push(next);
    next = __ladeAt(map, next);
  }
  route.push(next);
  return route;
}

// io.mjs
var read = (f) => fs.readFileSync(new URL(f, import.meta.url), "utf8");
async function open(name2) {
  assert.ok(["A", "B", "C"].includes(name2), "book A/B/C");
  const frozen = (f) => {
    const file = "books/" + name2 + "/" + f, raw = read(file);
    assert.ok(read("inputs.sha256").split("\n").includes(createHash("sha256").update(raw).digest("hex") + "  " + file), "edited input: " + file);
    return raw;
  };
  const wiki2 = article(frozen("wiki.md")), source2 = frozen("source.txt").trimEnd().split("\n");
  frozen("roles.lade");
  const records = { A: facts, B: facts2, C: facts3 }[name2]();
  assert.deepEqual(records, wiki2.actors.map((actor, i) => ({ __typename: "Fact", id: key(i), actor, ref: wiki2.refs[i], action: wiki2.actions[i] })));
  for (const r of records) assert.equal(source2.filter((s) => s.startsWith(r.ref + " ")).length, 1);
  return { wiki: wiki2, source: source2 };
}

// out/memory.ts
function __ladeArrayIndex2(index2) {
  return index2 >= 0 && index2 < 4294967295 && Number.isInteger(index2);
}
function __ladeSet2(xs, index2, value) {
  if (__ladeArrayIndex2(index2)) {
    xs[index2] = value;
  }
}
function __ladeAt2(xs, index2) {
  return __ladeArrayIndex2(index2) ? xs[index2] : void 0;
}
function index(s) {
  let i = 0;
  while (i < 15) {
    if (key(i) === s) {
      return i;
    }
    i = i + 1 | 0;
  }
  throw Error("expected K01..K15");
}
function query(start, updates) {
  const links = [];
  while (links.length < 15) {
    links.push(-1 | 0);
  }
  for (const row of updates) {
    const p = row.split("=");
    if (p.length !== 2) {
      throw Error("expected K01=K02, K01=\u7F3A or K01=\u539F");
    }
    __ladeSet2(links, index(__ladeAt2(p, 0)), __ladeAt2(p, 1) === "\u539F" ? -1 | 0 : __ladeAt2(p, 1) === "\u7F3A" ? -2 | 0 : index(__ladeAt2(p, 1)));
  }
  return { __typename: "Question", id: "cli", start: index(start), links, edit: -1 | 0, target: -1 | 0 };
}
function valid(start, map, walk) {
  if (walk.length < 2 || __ladeAt2(walk, 0) !== start) {
    return false;
  }
  const seen = [];
  let i = 0;
  while (i < (walk.length - 1 | 0)) {
    const x = __ladeAt2(walk, i);
    if (x < 0 || seen.includes(x) || __ladeAt2(map, x) !== __ladeAt2(walk, i + 1 | 0)) {
      return false;
    }
    seen.push(x);
    i = i + 1 | 0;
  }
  const end = __ladeAt2(walk, i);
  return end === (-1 | 0) || end === (-2 | 0) || seen.includes(end);
}
var Response = Object.assign(function Response2(fields) {
  return { ...fields, __typename: "Response" };
}, { __tag: "Response" });
function resolve(q2, cache2, book, source2) {
  const map = linksAfter(q2);
  const reused = valid(q2.start, map, cache2);
  const proof = reused ? cache2 : path(q2.start, map);
  const route = proof.map((i) => {
    return key(i);
  });
  const end = __ladeAt2(proof, proof.length - 1 | 0);
  const k2 = __ladeAt2(proof, proof.length - 2 | 0);
  if (end === (-1 | 0) && k2 >= 0 && k2 < book.actors.length && k2 < book.refs.length && k2 < book.actions.length) {
    const actor = __ladeAt2(book.actors, k2);
    const ref = __ladeAt2(book.refs, k2);
    const action = __ladeAt2(book.actions, k2);
    const lines = source2.filter((s) => {
      return s.startsWith(ref + " ");
    });
    if (actor.trim() !== "" && action.trim() !== "" && ref !== "" && lines.length === 1 && __ladeAt2(lines, 0).trim() !== ref) {
      return { __typename: "Response", route, reused, status: "bound", terminal: k2, action, actor, ref, source: __ladeAt2(lines, 0) };
    }
  }
  const status = end === (-2 | 0) ? "missing" : end >= 0 ? "cycle" : "no-evidence";
  return { __typename: "Response", route, reused, status, terminal: -1 | 0, action: "", actor: "X", ref: "-", source: "" };
}
function identity(book, actor) {
  if (book === "B" && actor === "\u767D\u9AA8\u7CBE") {
    return "B042";
  }
  if (book === "C" && actor === "\u7EA2\u5B69\u513F") {
    return "B050";
  }
  if (book === "C" && actor === "\u89C2\u97F3\u83E9\u8428") {
    return "B166";
  }
  return "";
}
function consult(name2, q2, cache2, book, source2) {
  const hit = resolve(q2, cache2, book, source2);
  const id = identity(name2, hit.actor);
  if (id === "") {
    return hit;
  }
  const anchor = source2.filter((s) => {
    return s.startsWith(id + " ");
  });
  if (anchor.length !== 1 || __ladeAt2(anchor, 0).trim() === id) {
    return { __typename: "Response", route: hit.route, reused: hit.reused, status: "no-context", terminal: -1 | 0, action: "", actor: "X", ref: "-", source: "" };
  }
  return { __typename: "Response", route: hit.route, reused: hit.reused, status: hit.status, terminal: hit.terminal, action: hit.action, actor: hit.actor, ref: hit.ref, source: hit.source + "\n" + __ladeAt2(anchor, 0) };
}

// tool.mjs
import assert2 from "node:assert/strict";
var [arg, k, ...edits] = process.argv.slice(2);
var name;
var q;
var cache = [];
if (arg === "--case") {
  assert2.match(k, /^\d+$/);
  const { inputs } = JSON.parse(read("runs/r" + k + ".json"));
  name = inputs.book;
  q = inputs.qs.find((x) => x.id === edits[0]);
  assert2.ok(q, "no such query");
  cache = path(q.start, q.links);
} else {
  name = arg;
  q = query(k, edits);
}
var { wiki, source } = await open(name);
var { __typename, terminal, ...answer } = consult(name, q, cache, wiki, source);
var previous = cache.length ? cache.map(key) : void 0;
console.log(JSON.stringify({ book: name, id: q.id, previous, terminal: terminal < 0 ? null : key(terminal), ...answer }, null, 2));
