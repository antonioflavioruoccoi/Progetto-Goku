// Aiuti condivisi dai moduli delle manche (copiati identici dal vecchio worker-index.js)
var __defProp = Object.defineProperty;
export var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
export function shuffle3(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
__name(shuffle3, "shuffle");
export var pick = /* @__PURE__ */ __name((list, count) => shuffle3([...list]).slice(0, count), "pick");
export var min = 1;
export var max = 99999999;
