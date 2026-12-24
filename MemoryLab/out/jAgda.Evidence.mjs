import agdaRTS from "./agda-rts.mjs";

import z_jAgda_Agda_Builtin_Bool  from "./jAgda.Agda.Builtin.Bool.mjs";
import z_jAgda_Agda_Builtin_Equality  from "./jAgda.Agda.Builtin.Equality.mjs";
import z_jAgda_Agda_Builtin_List  from "./jAgda.Agda.Builtin.List.mjs";
import z_jAgda_Agda_Builtin_Maybe  from "./jAgda.Agda.Builtin.Maybe.mjs";
import z_jAgda_Agda_Builtin_Nat  from "./jAgda.Agda.Builtin.Nat.mjs";
import z_jAgda_Agda_Primitive  from "./jAgda.Agda.Primitive.mjs";

const exports = {};

exports["Act"] = {};
exports["Stock"] = {};
exports["Stock"]["b"] = a => (a[0] == "stock") ? a[1]
  : undefined;
exports["Stock"]["e"] = a => (a[0] == "stock") ? a[2]
  : undefined;
exports["Stock"]["s"] = a => (a[0] == "stock") ? a[3]
  : undefined;
exports["stock"] = a => b => c => ["stock",a,b,c];
exports["Act"]["drop"] = a => ["drop",a];
exports["Act"]["rise"] = a => ["rise",a];
exports["Act"]["pick"] = a => ["pick",a];
exports["enough"] = a => b => (b == 0n) ? z_jAgda_Agda_Builtin_Bool["Bool"]["false"]
  : (
    c => (
    d => e => agdaRTS.uprimIntegerLessThan(d,e)
  )(c)(a)
  )( (
      c => d => agdaRTS.uprimIntegerMinus(c,d)
    )(b)(1n)
  );
exports["ok"] = a => b => (b[0] == "drop") ? exports["enough"](exports["Stock"]["b"](a))(b[1])
  : (b[0] == "rise") ? exports["enough"](exports["Stock"]["e"](a))(b[1])
  : (b[0] == "pick") ? exports["enough"](exports["Stock"]["b"](a))(b[1])
  : undefined;
exports["after"] = a => b => (a[0] == "stock") ? (b[0] == "drop") ? exports["stock"](
    z_jAgda_Agda_Builtin_Nat["_-_"](a[1])(b[1])
  )( (
      c => d => agdaRTS.uprimIntegerPlus(c,d)
    )(a[2])(b[1])
  )(a[3])
  : (b[0] == "rise") ? exports["stock"]( (
      c => d => agdaRTS.uprimIntegerPlus(c,d)
    )(a[1])(b[1])
  )(
    z_jAgda_Agda_Builtin_Nat["_-_"](a[2])(b[1])
  )(a[3])
  : (b[0] == "pick") ? exports["stock"](
    z_jAgda_Agda_Builtin_Nat["_-_"](a[1])(b[1])
  )(a[2])( (
      c => d => agdaRTS.uprimIntegerPlus(c,d)
    )(a[3])(b[1])
  )
  : undefined
  : undefined;
exports["plain"] = a => b => (
    c => function (x,v) { return ((x)? v["true"]() : v["false"]()); }(
    c,
    {
      "false": () => z_jAgda_Agda_Builtin_Maybe["Maybe"]["nothing"],
      "true": () => z_jAgda_Agda_Builtin_Maybe["Maybe"]["just"](exports["after"](a)(b))
  } )
  )(exports["ok"](a)(b));
exports["replay"] = a => function(x,v) { if (x.length < 1) { return v["[]"](); } else { return v["_∷_"](x[0], x.slice(1)); } }(
    a,
    {
      "[]": () => z_jAgda_Agda_Builtin_Maybe["Maybe"]["just"](exports["initial"]),
      "_∷_": (b,c) => (
        d => (d[0] == "just") ? exports["plain"](d[1])(b)
      : (d[0] == "nothing") ? d
      : undefined
      )(exports["replay"](c))
  } );
exports["Cont"] = {};
exports["Cont"]["view"] = a => (a[0] == "record") ? a[1]
  : undefined;
exports["Cont"]["next"] = a => (a[0] == "record") ? a[3]
  : undefined;
exports["Cont"]["record"] = a => b => c => ["record",a,b,c];
exports["resume"] = a => b => c => exports["Cont"]["record"](b)(null)(
      d => e => exports["resume"](null)(exports["after"](b)(d))(null)
  );
exports["dispatch"] = a => b => c => d => e => function (x,v) { return ((x)? v["true"]() : v["false"]()); }(
    d,
    {
      "false": () => z_jAgda_Agda_Builtin_Maybe["Maybe"]["nothing"],
      "true": () => z_jAgda_Agda_Builtin_Maybe["Maybe"]["just"](exports["Cont"]["next"](b)(c)(null))
  } );
exports["push"] = a => b => c => exports["dispatch"](null)(b)(c)(
    exports["ok"](exports["Cont"]["view"](b))(c)
  )(null);
exports["forget"] = a => b => (b[0] == "just") ? z_jAgda_Agda_Builtin_Maybe["Maybe"]["just"](exports["Cont"]["view"](b[1]))
  : (b[0] == "nothing") ? b
  : undefined;
exports["initial"] = exports["stock"](22n)(1n)(7n);
exports["root"] = exports["resume"](null)(exports["initial"])(null);

;export default exports;
