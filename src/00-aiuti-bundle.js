var Or = Object.create;
var zn = Object.defineProperty;
var Ur = Object.getOwnPropertyDescriptor;
var Dr = Object.getOwnPropertyNames;
var zr = Object.getPrototypeOf,
  Fr = Object.prototype.hasOwnProperty;
var R = (e, t) => () => (t || e((t = { exports: {} }).exports, t), t.exports);
var Vr = (e, t, n, o) => {
  if ((t && typeof t == "object") || typeof t == "function")
    for (let r of Dr(t))
      !Fr.call(e, r) &&
        r !== n &&
        zn(e, r, { get: () => t[r], enumerable: !(o = Ur(t, r)) || o.enumerable });
  return e;
};
var jr = (e, t, n) => (
  (n = e != null ? Or(zr(e)) : {}),
  Vr(t || !e || !e.__esModule ? zn(n, "default", { value: e, enumerable: !0 }) : n, e)
);
