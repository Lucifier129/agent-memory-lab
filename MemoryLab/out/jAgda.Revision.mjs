import agdaRTS from "./agda-rts.mjs";

import z_jAgda_Agda_Builtin_Bool  from "./jAgda.Agda.Builtin.Bool.mjs";
import z_jAgda_Agda_Builtin_Equality  from "./jAgda.Agda.Builtin.Equality.mjs";
import z_jAgda_Agda_Builtin_Maybe  from "./jAgda.Agda.Builtin.Maybe.mjs";
import z_jAgda_Agda_Builtin_Nat  from "./jAgda.Agda.Builtin.Nat.mjs";
import z_jAgda_Agda_Primitive  from "./jAgda.Agda.Primitive.mjs";
import z_jAgda_Evidence  from "./jAgda.Evidence.mjs";

const exports = {};

exports["Shape"] = {};
exports["Uses"] = {};
exports["Void"] = {};
exports["Shape"]["at"] = a => b => ["at",a,b];
exports["Shape"]["both"] = a => b => ["both",a,b];
exports["Uses"]["here"] = a => ["here",a];
exports["Uses"]["earlier"] = a => b => c => ["earlier",a,b,c];
exports["Uses"]["left"] = a => b => c => ["left",a,b,c];
exports["Uses"]["right"] = a => b => c => ["right",a,b,c];
exports["advance"] = a => b => (a[0] == "just") ? z_jAgda_Evidence["plain"](a[1])(b)
  : (a[0] == "nothing") ? a
  : undefined;
exports["meet"] = a => b => (a[0] == "just") ? (b[0] == "just") ? (
    c => function (x,v) { return ((x)? v["true"]() : v["false"]()); }(c,{"false": () => a,"true": () => b})
  )( (
      c => d => agdaRTS.uprimIntegerLessThan(c,d)
    )(z_jAgda_Evidence["Stock"]["b"](b[1]))(z_jAgda_Evidence["Stock"]["b"](a[1]))
  )
  : (b[0] == "nothing") ? b
  : undefined
  : (a[0] == "nothing") ? a
  : undefined;
exports["run"] = a => b => (b[0] == "origin") ? z_jAgda_Agda_Builtin_Maybe["Maybe"]["just"](z_jAgda_Evidence["initial"])
  : (b[0] == "at") ? exports["advance"](exports["run"](a)(b[2]))(a(b[1]))
  : (b[0] == "both") ? exports["meet"](exports["run"](a)(b[1]))(exports["run"](a)(b[2]))
  : undefined;
exports["Proof"] = {};
exports["Proof"]["read"] = a => (a[0] == "seal") ? a[1]
  : undefined;
exports["seal"] = a => b => ["seal",a,b];
exports["base"] = a => exports["seal"](
    z_jAgda_Agda_Builtin_Maybe["Maybe"]["just"](z_jAgda_Evidence["initial"])
  )(null);
exports["takeStep"] = a => b => c => d => e => f => (d[0] == "seal") ? exports["seal"](exports["advance"](d[1])(e))(null)
  : undefined;
exports["combine"] = a => b => c => d => e => (d[0] == "seal") ? (e[0] == "seal") ? exports["seal"](exports["meet"](d[1])(e[1]))(null)
  : undefined
  : undefined;
exports["reuse"] = a => b => c => d => e => exports["seal"](exports["Proof"]["read"](d))(null);
exports["_||_"] = a => b => function (x,v) { return ((x)? v["true"]() : v["false"]()); }(a,{"false": () => b,"true": () => a});
exports["dirty"] = a => b => (b[0] == "origin") ? z_jAgda_Agda_Builtin_Bool["Bool"]["false"]
  : (b[0] == "at") ? exports["_||_"](a(b[1]))(exports["dirty"](a)(b[2]))
  : (b[0] == "both") ? exports["_||_"](exports["dirty"](a)(b[1]))(exports["dirty"](a)(b[2]))
  : undefined;
exports["transport"] = a => b => c => d => e => f => g => exports["reuse"](null)(null)(null)(d)(null);
exports["Shape"]["origin"] = ["origin"];

;export default exports;
