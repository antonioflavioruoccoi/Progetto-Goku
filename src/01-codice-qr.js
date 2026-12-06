var Vn = R((Ei, Fn) => {
  Fn.exports = function () {
    return typeof Promise == "function" && Promise.prototype && Promise.prototype.then;
  };
});
var Ee = R((De) => {
  var Ft,
    Hr = [
      0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346, 404, 466, 532, 581, 655, 733, 815, 901, 991,
      1085, 1156, 1258, 1364, 1474, 1588, 1706, 1828, 1921, 2051, 2185, 2323, 2465, 2611, 2761,
      2876, 3034, 3196, 3362, 3532, 3706,
    ];
  De.getSymbolSize = function (t) {
    if (!t) throw new Error('"version" cannot be null or undefined');
    if (t < 1 || t > 40) throw new Error('"version" should be in range from 1 to 40');
    return t * 4 + 17;
  };
  De.getSymbolTotalCodewords = function (t) {
    return Hr[t];
  };
  De.getBCHDigit = function (e) {
    let t = 0;
    for (; e !== 0;) (t++, (e >>>= 1));
    return t;
  };
  De.setToSJISFunction = function (t) {
    if (typeof t != "function") throw new Error('"toSJISFunc" is not a valid function.');
    Ft = t;
  };
  De.isKanjiModeEnabled = function () {
    return typeof Ft < "u";
  };
  De.toSJIS = function (t) {
    return Ft(t);
  };
});
var kt = R((fe) => {
  fe.L = { bit: 1 };
  fe.M = { bit: 0 };
  fe.Q = { bit: 3 };
  fe.H = { bit: 2 };
  function Kr(e) {
    if (typeof e != "string") throw new Error("Param is not a string");
    switch (e.toLowerCase()) {
      case "l":
      case "low":
        return fe.L;
      case "m":
      case "medium":
        return fe.M;
      case "q":
      case "quartile":
        return fe.Q;
      case "h":
      case "high":
        return fe.H;
      default:
        throw new Error("Unknown EC Level: " + e);
    }
  }
  fe.isValid = function (t) {
    return t && typeof t.bit < "u" && t.bit >= 0 && t.bit < 4;
  };
  fe.from = function (t, n) {
    if (fe.isValid(t)) return t;
    try {
      return Kr(t);
    } catch {
      return n;
    }
  };
});
var Kn = R((Pi, Hn) => {
  function jn() {
    ((this.buffer = []), (this.length = 0));
  }
  jn.prototype = {
    get: function (e) {
      let t = Math.floor(e / 8);
      return ((this.buffer[t] >>> (7 - (e % 8))) & 1) === 1;
    },
    put: function (e, t) {
      for (let n = 0; n < t; n++) this.putBit(((e >>> (t - n - 1)) & 1) === 1);
    },
    getLengthInBits: function () {
      return this.length;
    },
    putBit: function (e) {
      let t = Math.floor(this.length / 8);
      (this.buffer.length <= t && this.buffer.push(0),
        e && (this.buffer[t] |= 128 >>> (this.length % 8)),
        this.length++);
    },
  };
  Hn.exports = jn;
});
var Jn = R((Ii, Gn) => {
  function ut(e) {
    if (!e || e < 1) throw new Error("BitMatrix size must be defined and greater than 0");
    ((this.size = e),
      (this.data = new Uint8Array(e * e)),
      (this.reservedBit = new Uint8Array(e * e)));
  }
  ut.prototype.set = function (e, t, n, o) {
    let r = e * this.size + t;
    ((this.data[r] = n), o && (this.reservedBit[r] = !0));
  };
  ut.prototype.get = function (e, t) {
    return this.data[e * this.size + t];
  };
  ut.prototype.xor = function (e, t, n) {
    this.data[e * this.size + t] ^= n;
  };
  ut.prototype.isReserved = function (e, t) {
    return this.reservedBit[e * this.size + t];
  };
  Gn.exports = ut;
});
var Qn = R((xt) => {
  var Gr = Ee().getSymbolSize;
  xt.getRowColCoords = function (t) {
    if (t === 1) return [];
    let n = Math.floor(t / 7) + 2,
      o = Gr(t),
      r = o === 145 ? 26 : Math.ceil((o - 13) / (2 * n - 2)) * 2,
      a = [o - 7];
    for (let s = 1; s < n - 1; s++) a[s] = a[s - 1] - r;
    return (a.push(6), a.reverse());
  };
  xt.getPositions = function (t) {
    let n = [],
      o = xt.getRowColCoords(t),
      r = o.length;
    for (let a = 0; a < r; a++)
      for (let s = 0; s < r; s++)
        (a === 0 && s === 0) ||
          (a === 0 && s === r - 1) ||
          (a === r - 1 && s === 0) ||
          n.push([o[a], o[s]]);
    return n;
  };
});
var Wn = R((Zn) => {
  var Jr = Ee().getSymbolSize,
    Yn = 7;
  Zn.getPositions = function (t) {
    let n = Jr(t);
    return [
      [0, 0],
      [n - Yn, 0],
      [0, n - Yn],
    ];
  };
});
var Xn = R((B) => {
  B.Patterns = {
    PATTERN000: 0,
    PATTERN001: 1,
    PATTERN010: 2,
    PATTERN011: 3,
    PATTERN100: 4,
    PATTERN101: 5,
    PATTERN110: 6,
    PATTERN111: 7,
  };
  var ze = { N1: 3, N2: 3, N3: 40, N4: 10 };
  B.isValid = function (t) {
    return t != null && t !== "" && !isNaN(t) && t >= 0 && t <= 7;
  };
  B.from = function (t) {
    return B.isValid(t) ? parseInt(t, 10) : void 0;
  };
  B.getPenaltyN1 = function (t) {
    let n = t.size,
      o = 0,
      r = 0,
      a = 0,
      s = null,
      i = null;
    for (let c = 0; c < n; c++) {
      ((r = a = 0), (s = i = null));
      for (let l = 0; l < n; l++) {
        let p = t.get(c, l);
        (p === s ? r++ : (r >= 5 && (o += ze.N1 + (r - 5)), (s = p), (r = 1)),
          (p = t.get(l, c)),
          p === i ? a++ : (a >= 5 && (o += ze.N1 + (a - 5)), (i = p), (a = 1)));
      }
      (r >= 5 && (o += ze.N1 + (r - 5)), a >= 5 && (o += ze.N1 + (a - 5)));
    }
    return o;
  };
  B.getPenaltyN2 = function (t) {
    let n = t.size,
      o = 0;
    for (let r = 0; r < n - 1; r++)
      for (let a = 0; a < n - 1; a++) {
        let s = t.get(r, a) + t.get(r, a + 1) + t.get(r + 1, a) + t.get(r + 1, a + 1);
        (s === 4 || s === 0) && o++;
      }
    return o * ze.N2;
  };
  B.getPenaltyN3 = function (t) {
    let n = t.size,
      o = 0,
      r = 0,
      a = 0;
    for (let s = 0; s < n; s++) {
      r = a = 0;
      for (let i = 0; i < n; i++)
        ((r = ((r << 1) & 2047) | t.get(s, i)),
          i >= 10 && (r === 1488 || r === 93) && o++,
          (a = ((a << 1) & 2047) | t.get(i, s)),
          i >= 10 && (a === 1488 || a === 93) && o++);
    }
    return o * ze.N3;
  };
  B.getPenaltyN4 = function (t) {
    let n = 0,
      o = t.data.length;
    for (let a = 0; a < o; a++) n += t.data[a];
    return Math.abs(Math.ceil((n * 100) / o / 5) - 10) * ze.N4;
  };
  function Qr(e, t, n) {
    switch (e) {
      case B.Patterns.PATTERN000:
        return (t + n) % 2 === 0;
      case B.Patterns.PATTERN001:
        return t % 2 === 0;
      case B.Patterns.PATTERN010:
        return n % 3 === 0;
      case B.Patterns.PATTERN011:
        return (t + n) % 3 === 0;
      case B.Patterns.PATTERN100:
        return (Math.floor(t / 2) + Math.floor(n / 3)) % 2 === 0;
      case B.Patterns.PATTERN101:
        return ((t * n) % 2) + ((t * n) % 3) === 0;
      case B.Patterns.PATTERN110:
        return (((t * n) % 2) + ((t * n) % 3)) % 2 === 0;
      case B.Patterns.PATTERN111:
        return (((t * n) % 3) + ((t + n) % 2)) % 2 === 0;
      default:
        throw new Error("bad maskPattern:" + e);
    }
  }
  B.applyMask = function (t, n) {
    let o = n.size;
    for (let r = 0; r < o; r++)
      for (let a = 0; a < o; a++) n.isReserved(a, r) || n.xor(a, r, Qr(t, a, r));
  };
  B.getBestMask = function (t, n) {
    let o = Object.keys(B.Patterns).length,
      r = 0,
      a = 1 / 0;
    for (let s = 0; s < o; s++) {
      (n(s), B.applyMask(s, t));
      let i = B.getPenaltyN1(t) + B.getPenaltyN2(t) + B.getPenaltyN3(t) + B.getPenaltyN4(t);
      (B.applyMask(s, t), i < a && ((a = i), (r = s)));
    }
    return r;
  };
});
var jt = R((Vt) => {
  var Se = kt(),
    Ct = [
      1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 2, 2, 4, 1, 2, 4, 4, 2, 4, 4, 4, 2, 4, 6, 5, 2, 4, 6,
      6, 2, 5, 8, 8, 4, 5, 8, 8, 4, 5, 8, 11, 4, 8, 10, 11, 4, 9, 12, 16, 4, 9, 16, 16, 6, 10, 12,
      18, 6, 10, 17, 16, 6, 11, 16, 19, 6, 13, 18, 21, 7, 14, 21, 25, 8, 16, 20, 25, 8, 17, 23, 25,
      9, 17, 23, 34, 9, 18, 25, 30, 10, 20, 27, 32, 12, 21, 29, 35, 12, 23, 34, 37, 12, 25, 34, 40,
      13, 26, 35, 42, 14, 28, 38, 45, 15, 29, 40, 48, 16, 31, 43, 51, 17, 33, 45, 54, 18, 35, 48,
      57, 19, 37, 51, 60, 19, 38, 53, 63, 20, 40, 56, 66, 21, 43, 59, 70, 22, 45, 62, 74, 24, 47,
      65, 77, 25, 49, 68, 81,
    ],
    At = [
      7, 10, 13, 17, 10, 16, 22, 28, 15, 26, 36, 44, 20, 36, 52, 64, 26, 48, 72, 88, 36, 64, 96,
      112, 40, 72, 108, 130, 48, 88, 132, 156, 60, 110, 160, 192, 72, 130, 192, 224, 80, 150, 224,
      264, 96, 176, 260, 308, 104, 198, 288, 352, 120, 216, 320, 384, 132, 240, 360, 432, 144, 280,
      408, 480, 168, 308, 448, 532, 180, 338, 504, 588, 196, 364, 546, 650, 224, 416, 600, 700, 224,
      442, 644, 750, 252, 476, 690, 816, 270, 504, 750, 900, 300, 560, 810, 960, 312, 588, 870,
      1050, 336, 644, 952, 1110, 360, 700, 1020, 1200, 390, 728, 1050, 1260, 420, 784, 1140, 1350,
      450, 812, 1200, 1440, 480, 868, 1290, 1530, 510, 924, 1350, 1620, 540, 980, 1440, 1710, 570,
      1036, 1530, 1800, 570, 1064, 1590, 1890, 600, 1120, 1680, 1980, 630, 1204, 1770, 2100, 660,
      1260, 1860, 2220, 720, 1316, 1950, 2310, 750, 1372, 2040, 2430,
    ];
  Vt.getBlocksCount = function (t, n) {
    switch (n) {
      case Se.L:
        return Ct[(t - 1) * 4 + 0];
      case Se.M:
        return Ct[(t - 1) * 4 + 1];
      case Se.Q:
        return Ct[(t - 1) * 4 + 2];
      case Se.H:
        return Ct[(t - 1) * 4 + 3];
      default:
        return;
    }
  };
  Vt.getTotalCodewordsCount = function (t, n) {
    switch (n) {
      case Se.L:
        return At[(t - 1) * 4 + 0];
      case Se.M:
        return At[(t - 1) * 4 + 1];
      case Se.Q:
        return At[(t - 1) * 4 + 2];
      case Se.H:
        return At[(t - 1) * 4 + 3];
      default:
        return;
    }
  };
});
var eo = R((St) => {
  var dt = new Uint8Array(512),
    Et = new Uint8Array(256);
  (function () {
    let t = 1;
    for (let n = 0; n < 255; n++) ((dt[n] = t), (Et[t] = n), (t <<= 1), t & 256 && (t ^= 285));
    for (let n = 255; n < 512; n++) dt[n] = dt[n - 255];
  })();
  St.log = function (t) {
    if (t < 1) throw new Error("log(" + t + ")");
    return Et[t];
  };
  St.exp = function (t) {
    return dt[t];
  };
  St.mul = function (t, n) {
    return t === 0 || n === 0 ? 0 : dt[Et[t] + Et[n]];
  };
});
var to = R((ft) => {
  var Ht = eo();
  ft.mul = function (t, n) {
    let o = new Uint8Array(t.length + n.length - 1);
    for (let r = 0; r < t.length; r++)
      for (let a = 0; a < n.length; a++) o[r + a] ^= Ht.mul(t[r], n[a]);
    return o;
  };
  ft.mod = function (t, n) {
    let o = new Uint8Array(t);
    for (; o.length - n.length >= 0;) {
      let r = o[0];
      for (let s = 0; s < n.length; s++) o[s] ^= Ht.mul(n[s], r);
      let a = 0;
      for (; a < o.length && o[a] === 0;) a++;
      o = o.slice(a);
    }
    return o;
  };
  ft.generateECPolynomial = function (t) {
    let n = new Uint8Array([1]);
    for (let o = 0; o < t; o++) n = ft.mul(n, new Uint8Array([1, Ht.exp(o)]));
    return n;
  };
});
var ro = R((Li, oo) => {
  var no = to();
  function Kt(e) {
    ((this.genPoly = void 0), (this.degree = e), this.degree && this.initialize(this.degree));
  }
  Kt.prototype.initialize = function (t) {
    ((this.degree = t), (this.genPoly = no.generateECPolynomial(this.degree)));
  };
  Kt.prototype.encode = function (t) {
    if (!this.genPoly) throw new Error("Encoder not initialized");
    let n = new Uint8Array(t.length + this.degree);
    n.set(t);
    let o = no.mod(n, this.genPoly),
      r = this.degree - o.length;
    if (r > 0) {
      let a = new Uint8Array(this.degree);
      return (a.set(o, r), a);
    }
    return o;
  };
  oo.exports = Kt;
});
var Gt = R((ao) => {
  ao.isValid = function (t) {
    return !isNaN(t) && t >= 1 && t <= 40;
  };
});
var Jt = R((xe) => {
  var io = "[0-9]+",
    Yr = "[A-Z $%*+\\-./:]+",
    pt =
      "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
  pt = pt.replace(/u/g, "\\u");
  var Zr =
    "(?:(?![A-Z0-9 $%*+\\-./:]|" +
    pt +
    `)(?:.|[\r
]))+`;
  xe.KANJI = new RegExp(pt, "g");
  xe.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
  xe.BYTE = new RegExp(Zr, "g");
  xe.NUMERIC = new RegExp(io, "g");
  xe.ALPHANUMERIC = new RegExp(Yr, "g");
  var Wr = new RegExp("^" + pt + "$"),
    Xr = new RegExp("^" + io + "$"),
    ea = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
  xe.testKanji = function (t) {
    return Wr.test(t);
  };
  xe.testNumeric = function (t) {
    return Xr.test(t);
  };
  xe.testAlphanumeric = function (t) {
    return ea.test(t);
  };
});
var Me = R((j) => {
  var ta = Gt(),
    Qt = Jt();
  j.NUMERIC = { id: "Numeric", bit: 1, ccBits: [10, 12, 14] };
  j.ALPHANUMERIC = { id: "Alphanumeric", bit: 2, ccBits: [9, 11, 13] };
  j.BYTE = { id: "Byte", bit: 4, ccBits: [8, 16, 16] };
  j.KANJI = { id: "Kanji", bit: 8, ccBits: [8, 10, 12] };
  j.MIXED = { bit: -1 };
  j.getCharCountIndicator = function (t, n) {
    if (!t.ccBits) throw new Error("Invalid mode: " + t);
    if (!ta.isValid(n)) throw new Error("Invalid version: " + n);
    return n >= 1 && n < 10 ? t.ccBits[0] : n < 27 ? t.ccBits[1] : t.ccBits[2];
  };
  j.getBestModeForData = function (t) {
    return Qt.testNumeric(t)
      ? j.NUMERIC
      : Qt.testAlphanumeric(t)
        ? j.ALPHANUMERIC
        : Qt.testKanji(t)
          ? j.KANJI
          : j.BYTE;
  };
  j.toString = function (t) {
    if (t && t.id) return t.id;
    throw new Error("Invalid mode");
  };
  j.isValid = function (t) {
    return t && t.bit && t.ccBits;
  };
  function na(e) {
    if (typeof e != "string") throw new Error("Param is not a string");
    switch (e.toLowerCase()) {
      case "numeric":
        return j.NUMERIC;
      case "alphanumeric":
        return j.ALPHANUMERIC;
      case "kanji":
        return j.KANJI;
      case "byte":
        return j.BYTE;
      default:
        throw new Error("Unknown mode: " + e);
    }
  }
  j.from = function (t, n) {
    if (j.isValid(t)) return t;
    try {
      return na(t);
    } catch {
      return n;
    }
  };
});
var fo = R((Fe) => {
  var Mt = Ee(),
    oa = jt(),
    so = kt(),
    Pe = Me(),
    Yt = Gt(),
    lo = 7973,
    co = Mt.getBCHDigit(lo);
  function ra(e, t, n) {
    for (let o = 1; o <= 40; o++) if (t <= Fe.getCapacity(o, n, e)) return o;
  }
  function uo(e, t) {
    return Pe.getCharCountIndicator(e, t) + 4;
  }
  function aa(e, t) {
    let n = 0;
    return (
      e.forEach(function (o) {
        let r = uo(o.mode, t);
        n += r + o.getBitsLength();
      }),
      n
    );
  }
  function ia(e, t) {
    for (let n = 1; n <= 40; n++) if (aa(e, n) <= Fe.getCapacity(n, t, Pe.MIXED)) return n;
  }
  Fe.from = function (t, n) {
    return Yt.isValid(t) ? parseInt(t, 10) : n;
  };
  Fe.getCapacity = function (t, n, o) {
    if (!Yt.isValid(t)) throw new Error("Invalid QR Code version");
    typeof o > "u" && (o = Pe.BYTE);
    let r = Mt.getSymbolTotalCodewords(t),
      a = oa.getTotalCodewordsCount(t, n),
      s = (r - a) * 8;
    if (o === Pe.MIXED) return s;
    let i = s - uo(o, t);
    switch (o) {
      case Pe.NUMERIC:
        return Math.floor((i / 10) * 3);
      case Pe.ALPHANUMERIC:
        return Math.floor((i / 11) * 2);
      case Pe.KANJI:
        return Math.floor(i / 13);
      case Pe.BYTE:
      default:
        return Math.floor(i / 8);
    }
  };
  Fe.getBestVersionForData = function (t, n) {
    let o,
      r = so.from(n, so.M);
    if (Array.isArray(t)) {
      if (t.length > 1) return ia(t, r);
      if (t.length === 0) return 1;
      o = t[0];
    } else o = t;
    return ra(o.mode, o.getLength(), r);
  };
  Fe.getEncodedBits = function (t) {
    if (!Yt.isValid(t) || t < 7) throw new Error("Invalid QR Code version");
    let n = t << 12;
    for (; Mt.getBCHDigit(n) - co >= 0;) n ^= lo << (Mt.getBCHDigit(n) - co);
    return (t << 12) | n;
  };
});
var go = R((ho) => {
  var Zt = Ee(),
    mo = 1335,
    sa = 21522,
    po = Zt.getBCHDigit(mo);
  ho.getEncodedBits = function (t, n) {
    let o = (t.bit << 3) | n,
      r = o << 10;
    for (; Zt.getBCHDigit(r) - po >= 0;) r ^= mo << (Zt.getBCHDigit(r) - po);
    return ((o << 10) | r) ^ sa;
  };
});
var bo = R((Vi, yo) => {
  var ca = Me();
  function tt(e) {
    ((this.mode = ca.NUMERIC), (this.data = e.toString()));
  }
  tt.getBitsLength = function (t) {
    return 10 * Math.floor(t / 3) + (t % 3 ? (t % 3) * 3 + 1 : 0);
  };
  tt.prototype.getLength = function () {
    return this.data.length;
  };
  tt.prototype.getBitsLength = function () {
    return tt.getBitsLength(this.data.length);
  };
  tt.prototype.write = function (t) {
    let n, o, r;
    for (n = 0; n + 3 <= this.data.length; n += 3)
      ((o = this.data.substr(n, 3)), (r = parseInt(o, 10)), t.put(r, 10));
    let a = this.data.length - n;
    a > 0 && ((o = this.data.substr(n)), (r = parseInt(o, 10)), t.put(r, a * 3 + 1));
  };
  yo.exports = tt;
});
var wo = R((ji, $o) => {
  var la = Me(),
    Wt = [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
      "L",
      "M",
      "N",
      "O",
      "P",
      "Q",
      "R",
      "S",
      "T",
      "U",
      "V",
      "W",
      "X",
      "Y",
      "Z",
      " ",
      "$",
      "%",
      "*",
      "+",
      "-",
      ".",
      "/",
      ":",
    ];
  function nt(e) {
    ((this.mode = la.ALPHANUMERIC), (this.data = e));
  }
  nt.getBitsLength = function (t) {
    return 11 * Math.floor(t / 2) + 6 * (t % 2);
  };
  nt.prototype.getLength = function () {
    return this.data.length;
  };
  nt.prototype.getBitsLength = function () {
    return nt.getBitsLength(this.data.length);
  };
  nt.prototype.write = function (t) {
    let n;
    for (n = 0; n + 2 <= this.data.length; n += 2) {
      let o = Wt.indexOf(this.data[n]) * 45;
      ((o += Wt.indexOf(this.data[n + 1])), t.put(o, 11));
    }
    this.data.length % 2 && t.put(Wt.indexOf(this.data[n]), 6);
  };
  $o.exports = nt;
});
var ko = R((Hi, vo) => {
  var ua = Me();
  function ot(e) {
    ((this.mode = ua.BYTE),
      typeof e == "string"
        ? (this.data = new TextEncoder().encode(e))
        : (this.data = new Uint8Array(e)));
  }
  ot.getBitsLength = function (t) {
    return t * 8;
  };
  ot.prototype.getLength = function () {
    return this.data.length;
  };
  ot.prototype.getBitsLength = function () {
    return ot.getBitsLength(this.data.length);
  };
  ot.prototype.write = function (e) {
    for (let t = 0, n = this.data.length; t < n; t++) e.put(this.data[t], 8);
  };
  vo.exports = ot;
});
var Co = R((Ki, xo) => {
  var da = Me(),
    fa = Ee();
  function rt(e) {
    ((this.mode = da.KANJI), (this.data = e));
  }
  rt.getBitsLength = function (t) {
    return t * 13;
  };
  rt.prototype.getLength = function () {
    return this.data.length;
  };
  rt.prototype.getBitsLength = function () {
    return rt.getBitsLength(this.data.length);
  };
  rt.prototype.write = function (e) {
    let t;
    for (t = 0; t < this.data.length; t++) {
      let n = fa.toSJIS(this.data[t]);
      if (n >= 33088 && n <= 40956) n -= 33088;
      else if (n >= 57408 && n <= 60351) n -= 49472;
      else
        throw new Error(
          "Invalid SJIS character: " +
            this.data[t] +
            `
Make sure your charset is UTF-8`,
        );
      ((n = ((n >>> 8) & 255) * 192 + (n & 255)), e.put(n, 13));
    }
  };
  xo.exports = rt;
});
var Ao = R((Gi, Xt) => {
  "use strict";
  var mt = {
    single_source_shortest_paths: function (e, t, n) {
      var o = {},
        r = {};
      r[t] = 0;
      var a = mt.PriorityQueue.make();
      a.push(t, 0);
      for (var s, i, c, l, p, g, u, f, d; !a.empty();) {
        ((s = a.pop()), (i = s.value), (l = s.cost), (p = e[i] || {}));
        for (c in p)
          p.hasOwnProperty(c) &&
            ((g = p[c]),
            (u = l + g),
            (f = r[c]),
            (d = typeof r[c] > "u"),
            (d || f > u) && ((r[c] = u), a.push(c, u), (o[c] = i)));
      }
      if (typeof n < "u" && typeof r[n] > "u") {
        var m = ["Could not find a path from ", t, " to ", n, "."].join("");
        throw new Error(m);
      }
      return o;
    },
    extract_shortest_path_from_predecessor_list: function (e, t) {
      for (var n = [], o = t, r; o;) (n.push(o), (r = e[o]), (o = e[o]));
      return (n.reverse(), n);
    },
    find_path: function (e, t, n) {
      var o = mt.single_source_shortest_paths(e, t, n);
      return mt.extract_shortest_path_from_predecessor_list(o, n);
    },
    PriorityQueue: {
      make: function (e) {
        var t = mt.PriorityQueue,
          n = {},
          o;
        e = e || {};
        for (o in t) t.hasOwnProperty(o) && (n[o] = t[o]);
        return ((n.queue = []), (n.sorter = e.sorter || t.default_sorter), n);
      },
      default_sorter: function (e, t) {
        return e.cost - t.cost;
      },
      push: function (e, t) {
        var n = { value: e, cost: t };
        (this.queue.push(n), this.queue.sort(this.sorter));
      },
      pop: function () {
        return this.queue.shift();
      },
      empty: function () {
        return this.queue.length === 0;
      },
    },
  };
  typeof Xt < "u" && (Xt.exports = mt);
});
var qo = R((at) => {
  var T = Me(),
    Mo = bo(),
    Po = wo(),
    Io = ko(),
    No = Co(),
    ht = Jt(),
    Pt = Ee(),
    pa = Ao();
  function Eo(e) {
    return unescape(encodeURIComponent(e)).length;
  }
  function gt(e, t, n) {
    let o = [],
      r;
    for (; (r = e.exec(n)) !== null;)
      o.push({ data: r[0], index: r.index, mode: t, length: r[0].length });
    return o;
  }
  function To(e) {
    let t = gt(ht.NUMERIC, T.NUMERIC, e),
      n = gt(ht.ALPHANUMERIC, T.ALPHANUMERIC, e),
      o,
      r;
    return (
      Pt.isKanjiModeEnabled()
        ? ((o = gt(ht.BYTE, T.BYTE, e)), (r = gt(ht.KANJI, T.KANJI, e)))
        : ((o = gt(ht.BYTE_KANJI, T.BYTE, e)), (r = [])),
      t
        .concat(n, o, r)
        .sort(function (s, i) {
          return s.index - i.index;
        })
        .map(function (s) {
          return { data: s.data, mode: s.mode, length: s.length };
        })
    );
  }
  function en(e, t) {
    switch (t) {
      case T.NUMERIC:
        return Mo.getBitsLength(e);
      case T.ALPHANUMERIC:
        return Po.getBitsLength(e);
      case T.KANJI:
        return No.getBitsLength(e);
      case T.BYTE:
        return Io.getBitsLength(e);
    }
  }
  function ma(e) {
    return e.reduce(function (t, n) {
      let o = t.length - 1 >= 0 ? t[t.length - 1] : null;
      return o && o.mode === n.mode ? ((t[t.length - 1].data += n.data), t) : (t.push(n), t);
    }, []);
  }
  function ha(e) {
    let t = [];
    for (let n = 0; n < e.length; n++) {
      let o = e[n];
      switch (o.mode) {
        case T.NUMERIC:
          t.push([
            o,
            { data: o.data, mode: T.ALPHANUMERIC, length: o.length },
            { data: o.data, mode: T.BYTE, length: o.length },
          ]);
          break;
        case T.ALPHANUMERIC:
          t.push([o, { data: o.data, mode: T.BYTE, length: o.length }]);
          break;
        case T.KANJI:
          t.push([o, { data: o.data, mode: T.BYTE, length: Eo(o.data) }]);
          break;
        case T.BYTE:
          t.push([{ data: o.data, mode: T.BYTE, length: Eo(o.data) }]);
      }
    }
    return t;
  }
  function ga(e, t) {
    let n = {},
      o = { start: {} },
      r = ["start"];
    for (let a = 0; a < e.length; a++) {
      let s = e[a],
        i = [];
      for (let c = 0; c < s.length; c++) {
        let l = s[c],
          p = "" + a + c;
        (i.push(p), (n[p] = { node: l, lastCount: 0 }), (o[p] = {}));
        for (let g = 0; g < r.length; g++) {
          let u = r[g];
          n[u] && n[u].node.mode === l.mode
            ? ((o[u][p] = en(n[u].lastCount + l.length, l.mode) - en(n[u].lastCount, l.mode)),
              (n[u].lastCount += l.length))
            : (n[u] && (n[u].lastCount = l.length),
              (o[u][p] = en(l.length, l.mode) + 4 + T.getCharCountIndicator(l.mode, t)));
        }
      }
      r = i;
    }
    for (let a = 0; a < r.length; a++) o[r[a]].end = 0;
    return { map: o, table: n };
  }
  function So(e, t) {
    let n,
      o = T.getBestModeForData(e);
    if (((n = T.from(t, o)), n !== T.BYTE && n.bit < o.bit))
      throw new Error(
        '"' +
          e +
          '" cannot be encoded with mode ' +
          T.toString(n) +
          `.
 Suggested mode is: ` +
          T.toString(o),
      );
    switch ((n === T.KANJI && !Pt.isKanjiModeEnabled() && (n = T.BYTE), n)) {
      case T.NUMERIC:
        return new Mo(e);
      case T.ALPHANUMERIC:
        return new Po(e);
      case T.KANJI:
        return new No(e);
      case T.BYTE:
        return new Io(e);
    }
  }
  at.fromArray = function (t) {
    return t.reduce(function (n, o) {
      return (typeof o == "string" ? n.push(So(o, null)) : o.data && n.push(So(o.data, o.mode)), n);
    }, []);
  };
  at.fromString = function (t, n) {
    let o = To(t, Pt.isKanjiModeEnabled()),
      r = ha(o),
      a = ga(r, n),
      s = pa.find_path(a.map, "start", "end"),
      i = [];
    for (let c = 1; c < s.length - 1; c++) i.push(a.table[s[c]].node);
    return at.fromArray(ma(i));
  };
  at.rawSplit = function (t) {
    return at.fromArray(To(t, Pt.isKanjiModeEnabled()));
  };
});
var Ro = R((_o) => {
  var Nt = Ee(),
    tn = kt(),
    ya = Kn(),
    ba = Jn(),
    $a = Qn(),
    wa = Wn(),
    rn = Xn(),
    an = jt(),
    va = ro(),
    It = fo(),
    ka = go(),
    xa = Me(),
    nn = qo();
  function Ca(e, t) {
    let n = e.size,
      o = wa.getPositions(t);
    for (let r = 0; r < o.length; r++) {
      let a = o[r][0],
        s = o[r][1];
      for (let i = -1; i <= 7; i++)
        if (!(a + i <= -1 || n <= a + i))
          for (let c = -1; c <= 7; c++)
            s + c <= -1 ||
              n <= s + c ||
              ((i >= 0 && i <= 6 && (c === 0 || c === 6)) ||
              (c >= 0 && c <= 6 && (i === 0 || i === 6)) ||
              (i >= 2 && i <= 4 && c >= 2 && c <= 4)
                ? e.set(a + i, s + c, !0, !0)
                : e.set(a + i, s + c, !1, !0));
    }
  }
  function Aa(e) {
    let t = e.size;
    for (let n = 8; n < t - 8; n++) {
      let o = n % 2 === 0;
      (e.set(n, 6, o, !0), e.set(6, n, o, !0));
    }
  }
  function Ea(e, t) {
    let n = $a.getPositions(t);
    for (let o = 0; o < n.length; o++) {
      let r = n[o][0],
        a = n[o][1];
      for (let s = -2; s <= 2; s++)
        for (let i = -2; i <= 2; i++)
          s === -2 || s === 2 || i === -2 || i === 2 || (s === 0 && i === 0)
            ? e.set(r + s, a + i, !0, !0)
            : e.set(r + s, a + i, !1, !0);
    }
  }
  function Sa(e, t) {
    let n = e.size,
      o = It.getEncodedBits(t),
      r,
      a,
      s;
    for (let i = 0; i < 18; i++)
      ((r = Math.floor(i / 3)),
        (a = (i % 3) + n - 8 - 3),
        (s = ((o >> i) & 1) === 1),
        e.set(r, a, s, !0),
        e.set(a, r, s, !0));
  }
  function on(e, t, n) {
    let o = e.size,
      r = ka.getEncodedBits(t, n),
      a,
      s;
    for (a = 0; a < 15; a++)
      ((s = ((r >> a) & 1) === 1),
        a < 6 ? e.set(a, 8, s, !0) : a < 8 ? e.set(a + 1, 8, s, !0) : e.set(o - 15 + a, 8, s, !0),
        a < 8
          ? e.set(8, o - a - 1, s, !0)
          : a < 9
            ? e.set(8, 15 - a - 1 + 1, s, !0)
            : e.set(8, 15 - a - 1, s, !0));
    e.set(o - 8, 8, 1, !0);
  }
  function Ma(e, t) {
    let n = e.size,
      o = -1,
      r = n - 1,
      a = 7,
      s = 0;
    for (let i = n - 1; i > 0; i -= 2)
      for (i === 6 && i--; ;) {
        for (let c = 0; c < 2; c++)
          if (!e.isReserved(r, i - c)) {
            let l = !1;
            (s < t.length && (l = ((t[s] >>> a) & 1) === 1),
              e.set(r, i - c, l),
              a--,
              a === -1 && (s++, (a = 7)));
          }
        if (((r += o), r < 0 || n <= r)) {
          ((r -= o), (o = -o));
          break;
        }
      }
  }
  function Pa(e, t, n) {
    let o = new ya();
    n.forEach(function (c) {
      (o.put(c.mode.bit, 4), o.put(c.getLength(), xa.getCharCountIndicator(c.mode, e)), c.write(o));
    });
    let r = Nt.getSymbolTotalCodewords(e),
      a = an.getTotalCodewordsCount(e, t),
      s = (r - a) * 8;
    for (o.getLengthInBits() + 4 <= s && o.put(0, 4); o.getLengthInBits() % 8 !== 0;) o.putBit(0);
    let i = (s - o.getLengthInBits()) / 8;
    for (let c = 0; c < i; c++) o.put(c % 2 ? 17 : 236, 8);
    return Ia(o, e, t);
  }
  function Ia(e, t, n) {
    let o = Nt.getSymbolTotalCodewords(t),
      r = an.getTotalCodewordsCount(t, n),
      a = o - r,
      s = an.getBlocksCount(t, n),
      i = o % s,
      c = s - i,
      l = Math.floor(o / s),
      p = Math.floor(a / s),
      g = p + 1,
      u = l - p,
      f = new va(u),
      d = 0,
      m = new Array(s),
      y = new Array(s),
      b = 0,
      x = new Uint8Array(e.buffer);
    for (let M = 0; M < s; M++) {
      let S = M < c ? p : g;
      ((m[M] = x.slice(d, d + S)), (y[M] = f.encode(m[M])), (d += S), (b = Math.max(b, S)));
    }
    let v = new Uint8Array(o),
      A = 0,
      C,
      k;
    for (C = 0; C < b; C++) for (k = 0; k < s; k++) C < m[k].length && (v[A++] = m[k][C]);
    for (C = 0; C < u; C++) for (k = 0; k < s; k++) v[A++] = y[k][C];
    return v;
  }
  function Na(e, t, n, o) {
    let r;
    if (Array.isArray(e)) r = nn.fromArray(e);
    else if (typeof e == "string") {
      let l = t;
      if (!l) {
        let p = nn.rawSplit(e);
        l = It.getBestVersionForData(p, n);
      }
      r = nn.fromString(e, l || 40);
    } else throw new Error("Invalid data");
    let a = It.getBestVersionForData(r, n);
    if (!a) throw new Error("The amount of data is too big to be stored in a QR Code");
    if (!t) t = a;
    else if (t < a)
      throw new Error(
        `
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: ` +
          a +
          `.
`,
      );
    let s = Pa(t, n, r),
      i = Nt.getSymbolSize(t),
      c = new ba(i);
    return (
      Ca(c, t),
      Aa(c),
      Ea(c, t),
      on(c, n, 0),
      t >= 7 && Sa(c, t),
      Ma(c, s),
      isNaN(o) && (o = rn.getBestMask(c, on.bind(null, c, n))),
      rn.applyMask(o, c),
      on(c, n, o),
      { modules: c, version: t, errorCorrectionLevel: n, maskPattern: o, segments: r }
    );
  }
  _o.create = function (t, n) {
    if (typeof t > "u" || t === "") throw new Error("No input text");
    let o = tn.M,
      r,
      a;
    return (
      typeof n < "u" &&
        ((o = tn.from(n.errorCorrectionLevel, tn.M)),
        (r = It.from(n.version)),
        (a = rn.from(n.maskPattern)),
        n.toSJISFunc && Nt.setToSJISFunction(n.toSJISFunc)),
      Na(t, r, o, a)
    );
  };
});
var sn = R((Ve) => {
  function Bo(e) {
    if ((typeof e == "number" && (e = e.toString()), typeof e != "string"))
      throw new Error("Color should be defined as hex string");
    let t = e.slice().replace("#", "").split("");
    if (t.length < 3 || t.length === 5 || t.length > 8) throw new Error("Invalid hex color: " + e);
    ((t.length === 3 || t.length === 4) &&
      (t = Array.prototype.concat.apply(
        [],
        t.map(function (o) {
          return [o, o];
        }),
      )),
      t.length === 6 && t.push("F", "F"));
    let n = parseInt(t.join(""), 16);
    return {
      r: (n >> 24) & 255,
      g: (n >> 16) & 255,
      b: (n >> 8) & 255,
      a: n & 255,
      hex: "#" + t.slice(0, 6).join(""),
    };
  }
  Ve.getOptions = function (t) {
    (t || (t = {}), t.color || (t.color = {}));
    let n = typeof t.margin > "u" || t.margin === null || t.margin < 0 ? 4 : t.margin,
      o = t.width && t.width >= 21 ? t.width : void 0,
      r = t.scale || 4;
    return {
      width: o,
      scale: o ? 4 : r,
      margin: n,
      color: { dark: Bo(t.color.dark || "#000000ff"), light: Bo(t.color.light || "#ffffffff") },
      type: t.type,
      rendererOpts: t.rendererOpts || {},
    };
  };
  Ve.getScale = function (t, n) {
    return n.width && n.width >= t + n.margin * 2 ? n.width / (t + n.margin * 2) : n.scale;
  };
  Ve.getImageWidth = function (t, n) {
    let o = Ve.getScale(t, n);
    return Math.floor((t + n.margin * 2) * o);
  };
  Ve.qrToImageData = function (t, n, o) {
    let r = n.modules.size,
      a = n.modules.data,
      s = Ve.getScale(r, o),
      i = Math.floor((r + o.margin * 2) * s),
      c = o.margin * s,
      l = [o.color.light, o.color.dark];
    for (let p = 0; p < i; p++)
      for (let g = 0; g < i; g++) {
        let u = (p * i + g) * 4,
          f = o.color.light;
        if (p >= c && g >= c && p < i - c && g < i - c) {
          let d = Math.floor((p - c) / s),
            m = Math.floor((g - c) / s);
          f = l[a[d * r + m] ? 1 : 0];
        }
        ((t[u++] = f.r), (t[u++] = f.g), (t[u++] = f.b), (t[u] = f.a));
      }
  };
});
var Lo = R((Tt) => {
  var cn = sn();
  function Ta(e, t, n) {
    (e.clearRect(0, 0, t.width, t.height),
      t.style || (t.style = {}),
      (t.height = n),
      (t.width = n),
      (t.style.height = n + "px"),
      (t.style.width = n + "px"));
  }
  function qa() {
    try {
      return document.createElement("canvas");
    } catch {
      throw new Error("You need to specify a canvas element");
    }
  }
  Tt.render = function (t, n, o) {
    let r = o,
      a = n;
    (typeof r > "u" && (!n || !n.getContext) && ((r = n), (n = void 0)),
      n || (a = qa()),
      (r = cn.getOptions(r)));
    let s = cn.getImageWidth(t.modules.size, r),
      i = a.getContext("2d"),
      c = i.createImageData(s, s);
    return (cn.qrToImageData(c.data, t, r), Ta(i, a, s), i.putImageData(c, 0, 0), a);
  };
  Tt.renderToDataURL = function (t, n, o) {
    let r = o;
    (typeof r > "u" && (!n || !n.getContext) && ((r = n), (n = void 0)), r || (r = {}));
    let a = Tt.render(t, n, r),
      s = r.type || "image/png",
      i = r.rendererOpts || {};
    return a.toDataURL(s, i.quality);
  };
});
var Do = R((Uo) => {
  var _a = sn();
  function Oo(e, t) {
    let n = e.a / 255,
      o = t + '="' + e.hex + '"';
    return n < 1 ? o + " " + t + '-opacity="' + n.toFixed(2).slice(1) + '"' : o;
  }
  function ln(e, t, n) {
    let o = e + t;
    return (typeof n < "u" && (o += " " + n), o);
  }
  function Ra(e, t, n) {
    let o = "",
      r = 0,
      a = !1,
      s = 0;
    for (let i = 0; i < e.length; i++) {
      let c = Math.floor(i % t),
        l = Math.floor(i / t);
      (!c && !a && (a = !0),
        e[i]
          ? (s++,
            (i > 0 && c > 0 && e[i - 1]) ||
              ((o += a ? ln("M", c + n, 0.5 + l + n) : ln("m", r, 0)), (r = 0), (a = !1)),
            (c + 1 < t && e[i + 1]) || ((o += ln("h", s)), (s = 0)))
          : r++);
    }
    return o;
  }
  Uo.render = function (t, n, o) {
    let r = _a.getOptions(n),
      a = t.modules.size,
      s = t.modules.data,
      i = a + r.margin * 2,
      c = r.color.light.a
        ? "<path " + Oo(r.color.light, "fill") + ' d="M0 0h' + i + "v" + i + 'H0z"/>'
        : "",
      l = "<path " + Oo(r.color.dark, "stroke") + ' d="' + Ra(s, a, r.margin) + '"/>',
      p = 'viewBox="0 0 ' + i + " " + i + '"',
      u =
        '<svg xmlns="http://www.w3.org/2000/svg" ' +
        (r.width ? 'width="' + r.width + '" height="' + r.width + '" ' : "") +
        p +
        ' shape-rendering="crispEdges">' +
        c +
        l +
        `</svg>
`;
    return (typeof o == "function" && o(null, u), u);
  };
});
var Fo = R((yt) => {
  var Ba = Vn(),
    un = Ro(),
    zo = Lo(),
    La = Do();
  function dn(e, t, n, o, r) {
    let a = [].slice.call(arguments, 1),
      s = a.length,
      i = typeof a[s - 1] == "function";
    if (!i && !Ba()) throw new Error("Callback required as last argument");
    if (i) {
      if (s < 2) throw new Error("Too few arguments provided");
      s === 2
        ? ((r = n), (n = t), (t = o = void 0))
        : s === 3 &&
          (t.getContext && typeof r > "u"
            ? ((r = o), (o = void 0))
            : ((r = o), (o = n), (n = t), (t = void 0)));
    } else {
      if (s < 1) throw new Error("Too few arguments provided");
      return (
        s === 1
          ? ((n = t), (t = o = void 0))
          : s === 2 && !t.getContext && ((o = n), (n = t), (t = void 0)),
        new Promise(function (c, l) {
          try {
            let p = un.create(n, o);
            c(e(p, t, o));
          } catch (p) {
            l(p);
          }
        })
      );
    }
    try {
      let c = un.create(n, o);
      r(null, e(c, t, o));
    } catch (c) {
      r(c);
    }
  }
  yt.create = un.create;
  yt.toCanvas = dn.bind(null, zo.render);
  yt.toDataURL = dn.bind(null, zo.renderToDataURL);
  yt.toString = dn.bind(null, function (e, t, n) {
    return La.render(e, n);
  });
});
var Ir = jr(Fo(), 1);
