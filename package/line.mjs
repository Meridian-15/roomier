// packages/cli/src/line.ts
import { appendFileSync, readFileSync, realpathSync } from "node:fs";
import { randomBytes as randomBytes2 } from "node:crypto";
import dns from "node:dns";
import { networkInterfaces } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// packages/contract/src/brand.ts
var brand = {
  name: "Roomier",
  says: "Computers for AI agents",
  /** The command people type, and the package it comes in. */
  cli: "roomier",
  host: "roomier.dev",
  site: "https://roomier.dev",
  mail: "hello@roomier.dev",
  /** Where what we give away lies in the open: the check for pull requests, the skill and the texts (packages/cli/release.ts). The name of ours alone belongs to somebody else there since 2013. */
  github: "Meridian-15/roomier",
  company: "Meridian 15 Ltd.",
  place: "Calgary, Canada",
  /** Where a computer keeps its own settings, in the home folder. */
  folder: ".roomier",
  /** Keys begin with it (roomier_sk_…), our own headers too (roomier-workspace), and an agent knows the tools by it. */
  short: "roomier"
};

// packages/contract/src/steady.ts
var HELLO = 1;
var DATA = 2;
var GOT = 3;
var END = 4;
var OVER = 5;
var PING = 6;
var PONG = 7;
var BESIDE = 8;
var ID = 16;
var PIECE = 256 * 1024;
var CRUMB = 16 * 1024;
var CONFIRM = 64 * 1024;
var SOON = 20;
var LEAST = 48 * 1024;
var START = 512 * 1024;
var MOST = 16 * 1024 * 1024;
var TRY = [1.25, 0.9, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1];
var newWay = () => crypto.getRandomValues(new Uint8Array(ID));
var wayName = (id) => Array.from(id, (b) => b.toString(16).padStart(2, "0")).join("");
var numbered = (kind, n) => {
  const p = new Uint8Array(9);
  p[0] = kind;
  new DataView(p.buffer).setFloat64(1, n);
  return p;
};
var numberIn = (piece, at = 1) => new DataView(piece.buffer, piece.byteOffset, piece.byteLength).getFloat64(at);
var hello = (id, got, again) => {
  const p = new Uint8Array(2 + ID + 8);
  p[0] = HELLO;
  p[1] = again ? 1 : 0;
  p.set(id, 2);
  new DataView(p.buffer).setFloat64(2 + ID, got);
  return p;
};
function helloIn(piece) {
  if (piece.length !== 2 + ID + 8 || piece[0] !== HELLO) return;
  const got = numberIn(piece, 2 + ID);
  return Number.isSafeInteger(got) && got >= 0 ? { id: piece.slice(2, 2 + ID), again: piece[1] === 1, got } : void 0;
}
var overPiece = () => Uint8Array.of(OVER);
function steady({ id, out, ended, over, room, beside, now = () => performance.now() }) {
  let line, ready = false, was = false;
  let waits = [], base = 0, sent = 0, all = 0, theyGot = 0, finished = false, full = false;
  const marks = [];
  let window = START, hadAt = 0, tight = false, first2 = true, round = 0, roundEnds = 0, turn = 2, topped = 0, grew = 0, speeds = [];
  let least = Infinity, leastAt = 0, usual = 0, apart = 0, lowUntil = 0, lowest = Infinity, quickest = Infinity, quicker = Infinity, less = 1;
  let got = 0, told = 0, stuck = false, soon, theirEnd = false;
  let heardAt = now(), askedAt;
  const say = (piece) => {
    if (line) line.send(piece);
  };
  const asks = () => {
    askedAt ??= now();
  };
  function pump() {
    const own = line?.room, may_ = () => own ? Math.min(own(), MOST - (sent - theyGot)) : window - (sent - theyGot);
    for (let may = may_(); ready && sent < all; may = may_()) {
      if (may <= 0 || !own && may < Math.min(all - sent, CRUMB)) {
        tight = true;
        break;
      }
      const size = Math.min(all - sent, PIECE, may, own || !speeds.length ? PIECE : Math.max(CRUMB, Math.floor(speed() * 10))), piece = new Uint8Array(1 + size);
      piece[0] = DATA;
      let skip = sent - base, done = 0;
      for (const part of waits) {
        if (skip >= part.length) {
          skip -= part.length;
          continue;
        }
        const some = part.subarray(skip, skip + size - done);
        piece.set(some, 1 + done);
        done += some.length;
        skip = 0;
        if (done === size) break;
      }
      const t = now();
      if (sent === theyGot) hadAt = t;
      sent += size;
      marks.push({ at: sent, t, had: theyGot, hadAt });
      say(piece);
      asks();
    }
    if (ready && finished && sent === all) say(Uint8Array.of(END));
    if (full && all - sent < enough() / 2) {
      full = false;
      room?.();
    }
  }
  const speed = () => {
    let most = 0;
    for (const [, v] of speeds) most = Math.max(most, v);
    return most;
  };
  const enough = () => line?.room || !speeds.length ? PIECE : Math.min(PIECE, Math.max(2 * CRUMB, speed() * 40));
  function confirmed(n, measure) {
    if (!(n > theyGot) || n > all) return;
    const t = now();
    let last;
    theyGot = n;
    hadAt = t;
    if (sent < n) sent = n;
    while (waits.length && base + waits[0].length <= n) {
      base += waits[0].length;
      waits.shift();
    }
    while (marks.length && marks[0].at <= n) last = marks.shift();
    for (let i = marks.length - 1; i >= 0 && t - marks[i].t < Math.min(5, least / 20); i--) {
      marks[i].had = n;
      marks[i].hadAt = t;
    }
    if (measure && last && !line?.room) learn(last, t);
  }
  function learn(piece, t) {
    const took = t - piece.t, v = (theyGot - piece.had) / Math.max(1, t - piece.hadAt), before = speed();
    if (!usual) usual = took;
    else {
      apart += (Math.abs(took - usual) - apart) / 4;
      usual += (took - usual) / 8;
    }
    quickest = Math.min(quickest, took);
    if (took <= least) {
      least = took;
      leastAt = t;
    } else if (lowUntil) {
      lowest = Math.min(lowest, took);
      if (t > lowUntil) {
        least = lowest;
        leastAt = t;
        lowUntil = 0;
      }
    } else if (t - leastAt > 2e4) {
      if (tight) {
        lowUntil = t + 2 * usual;
        lowest = Infinity;
      } else {
        least = took;
        leastAt = t;
      }
    }
    if (tight || v > before) {
      const last = speeds.at(-1);
      if (last?.[0] === round) last[1] = Math.max(last[1], v);
      else speeds.push([round, v]);
    }
    if (piece.had >= roundEnds) {
      roundEnds = theyGot;
      if (tight) {
        round++;
        turn = (turn + 1) % TRY.length;
        speeds = speeds.filter(([n]) => n > round - 10);
        const is = speed();
        const stands = Math.min(quickest, quicker), fine = least * 1.1 + 25 + 2 * apart;
        if (stands > fine) {
          less = Math.max(0.5, less * Math.max(0.7, fine / stands));
          if (stands > fine * 1.2) first2 = false;
        } else less = Math.min(1, less * 1.1);
        if (is > topped * 1.2) {
          topped = is;
          grew = round;
          first2 = true;
        } else if (round - grew > 2) {
          first2 = false;
          topped = is;
        }
      }
      tight = false;
      quicker = quickest;
      quickest = Infinity;
    }
    const more = lowUntil ? 0.5 : first2 ? 2 : TRY[turn], shakes = lowUntil ? 0 : Math.max(0, Math.min(usual - least, 2 * apart, 250)) + 10;
    window = Math.min(MOST, Math.max(LEAST, Math.floor(speed() * less * (least * more + shakes)))) || window;
  }
  function anew() {
    first2 = true;
    tight = false;
    speeds = [];
    round = roundEnds = topped = grew = usual = apart = lowUntil = 0;
    least = quickest = quicker = Infinity;
    less = 1;
    turn = 2;
  }
  function confirm() {
    clearTimeout(soon);
    soon = void 0;
    if (ready && !stuck && told !== got) {
      told = got;
      say(numbered(GOT, got));
    }
  }
  return {
    get id() {
      return id;
    },
    get on() {
      return ready;
    },
    get got() {
      return got;
    },
    get window() {
      return window;
    },
    /** Is something of ours not confirmed yet? */
    get owes() {
      return theyGot < all || finished && !theirEnd;
    },
    /** Since when an answer is missing, and when we last heard anything. */
    get askedAt() {
      return askedAt;
    },
    get heardAt() {
      return heardAt;
    },
    /** false: enough for now, until `room` is called. */
    write(piece) {
      if (finished || !piece.length) return !full;
      waits.push(piece.slice());
      all += piece.length;
      pump();
      if (all - sent >= enough()) full = true;
      return !full;
    },
    /** We have nothing more to say. What we said before still arrives. */
    end() {
      if (finished) return;
      finished = true;
      pump();
    },
    /** Another line, and from now on only this one. */
    begin(next) {
      const old = line;
      line = next;
      ready = false;
      marks.length = 0;
      heardAt = now();
      askedAt = void 0;
      if (old && old !== next) old.close();
      say(hello(id, got, was));
      asks();
    },
    /** This line is gone. Nothing else changes. */
    lost(gone) {
      if (gone && gone !== line) return;
      line = void 0;
      ready = false;
      askedAt = void 0;
      clearTimeout(soon);
      soon = void 0;
    },
    /** Something beside it, on the line there is now. It may be lost with that line. */
    beside(word) {
      if (!ready) return;
      const p = new Uint8Array(1 + word.length);
      p[0] = BESIDE;
      p.set(word, 1);
      say(p);
    },
    more() {
      pump();
    },
    ping() {
      if (ready) {
        say(Uint8Array.of(PING));
        asks();
      }
    },
    drained() {
      if (stuck) {
        stuck = false;
        confirm();
      }
    },
    /** What came on a line. An old one has nothing to say any more. */
    heard(piece, from = line) {
      if (from !== line || !piece.length) return;
      heardAt = now();
      askedAt = void 0;
      const kind = piece[0];
      if (kind === HELLO) {
        const h = helloIn(piece);
        if (!h || wayName(h.id) !== wayName(id) || h.got < base || h.got > all) {
          line?.close();
          line = void 0;
          ready = false;
          over();
          return;
        }
        confirmed(h.got, false);
        sent = h.got;
        ready = was = true;
        window = Math.max(START, window >> 1);
        anew();
        told = -1;
        confirm();
        pump();
        return;
      }
      if (kind === OVER) {
        line?.close();
        line = void 0;
        ready = false;
        over();
        return;
      }
      if (!ready) return;
      if (kind === DATA) {
        got += piece.length - 1;
        if (out(piece.subarray(1)) === false) stuck = true;
        if (got - told >= CONFIRM) confirm();
        else soon ??= setTimeout(confirm, SOON);
      } else if (kind === GOT && piece.length === 9) {
        confirmed(numberIn(piece), true);
        pump();
      } else if (kind === END) {
        if (!theirEnd) {
          theirEnd = true;
          confirm();
          ended();
        }
      } else if (kind === PING) say(Uint8Array.of(PONG));
      else if (kind === BESIDE) beside?.(piece.slice(1));
      if (theyGot < all) asks();
    },
    /** It has ended for good, and the other side hears it if it can. */
    stop() {
      say(overPiece());
      clearTimeout(soon);
      line?.close();
      line = void 0;
      ready = false;
      waits = [];
    }
  };
}

// packages/mac/src/straight.ts
import { lookup } from "node:dns/promises";
import { createSocket } from "node:dgram";
import { randomBytes } from "node:crypto";

// packages/mac/src/flow.ts
import { createCipheriv, createDecipheriv } from "node:crypto";
var HEAD = 7;
var TAG = 16;
var PACKET = 1200;
var BODY = PACKET - HEAD - TAG;
var ROOM = BODY - 7;
var ACK = 1;
var DATA2 = 2;
var ASK = 4;
var BYE = 8;
var RANGES = 24;
var SILENT = 4e3;
var ALIVE = 5e3;
var START2 = 64 * 1024;
var SMALL = 16 * 1024;
var BIG = 32 * 1024 * 1024;
var TRY2 = [1.25, 0.75, 1, 1, 1, 1, 1, 1];
function flow({ key, side, out, piece, dead, more: roomy, now = () => performance.now() }) {
  const alg = "aes-256-gcm", iv = (who, n) => {
    const b = Buffer.alloc(12);
    b[0] = who;
    b.writeUIntBE(n, 6, 6);
    return b;
  };
  let over = false, heardAt = now();
  let pn = 0, nextSeg = 0, waits = [], waiting = 0;
  const flying = /* @__PURE__ */ new Map(), segs = /* @__PURE__ */ new Map(), again = [];
  let inFlight = 0, lastOut = 0, waitsSince, srtt = 0, vary = 0, least = Infinity, leastAt = 0, tries = 0, credit = 0, creditAt = now();
  let arrived = 0, arrivedAt = now(), round = 0, roundEnds = 0, first2 = true, emptying = false, grew = 0, was = 0, lostNow = 0, sentNow = 0, idle = false, turn = 2, turnAt = 0, lowUntil = 0;
  let speeds = [];
  let timer, due = Infinity, best = -1;
  let want = 0, ackDue = 0, ackTimer, rest = Buffer.alloc(0);
  const early = /* @__PURE__ */ new Map(), came = [];
  function pack(flags, seg, data) {
    const n = pn++, parts = [];
    if (came.length) {
      flags |= ACK;
      const list = came.slice(0, data ? 3 : RANGES), b = Buffer.alloc(1 + list.length * 10);
      b[0] = list.length;
      list.forEach(([from, to], i) => {
        b.writeUIntBE(to, 1 + i * 10, 6);
        b.writeUInt32BE(Math.min(4294967295, to - from), 7 + i * 10);
      });
      parts.push(b);
      ackDue = 0;
      clearTimeout(ackTimer);
      ackTimer = void 0;
    }
    if (data) {
      flags |= DATA2;
      const b = Buffer.alloc(6);
      b.writeUIntBE(seg, 0, 6);
      parts.push(b, data);
    }
    const head = Buffer.alloc(HEAD);
    head[0] = 192 | side;
    head.writeUIntBE(n, 1, 6);
    const c = createCipheriv(alg, key, iv(side, n));
    c.setAAD(head);
    const packet = Buffer.concat([head, c.update(Buffer.concat([Buffer.of(flags), ...parts])), c.final(), c.getAuthTag()]);
    if (data || flags & ASK) {
      const t = now();
      if (!flying.size) arrivedAt = t;
      flying.set(n, { seg, t, size: packet.length, had: arrived, hadAt: arrivedAt, idle });
      inFlight += packet.length;
      sentNow += packet.length;
      lastOut = t;
      waitsSince ??= t;
    }
    out(packet);
  }
  function cut() {
    if (again.length) return again.shift();
    if (!waiting) return;
    const room2 = ROOM - (came.length ? 1 + Math.min(came.length, 3) * 10 : 0), take = [];
    let size = 0;
    while (waits.length && size < room2) {
      const first3 = waits[0], n = Math.min(first3.length, room2 - size);
      take.push(first3.subarray(0, n));
      size += n;
      if (n === first3.length) waits.shift();
      else waits[0] = first3.subarray(n);
    }
    waiting -= size;
    segs.set(nextSeg, { data: take.length === 1 ? take[0] : Buffer.concat(take), out: 0 });
    return nextSeg++;
  }
  const speed = () => {
    let most = 0;
    for (const [, v] of speeds) most = Math.max(most, v);
    return most;
  };
  const room = () => {
    const v = speed();
    return !v ? START2 : Math.min(BIG, Math.max(SMALL, lowUntil > now() ? v * least / 2 : v * least * (first2 ? 2 : 1.2) + v * 8));
  };
  function pump() {
    if (over) return;
    const t = now(), v = speed(), pace = !v ? START2 / Math.max(10, srtt || 50) : v * (first2 ? 2.8 : emptying ? 0.4 : TRY2[turn]), most = room();
    credit = Math.min(Math.max(12e3, pace * 4), credit + (t - creditAt) * pace);
    creditAt = t;
    idle = false;
    while (inFlight < most && credit > 0) {
      let seg = cut();
      while (seg !== void 0 && !segs.has(seg)) seg = cut();
      if (seg === void 0) {
        idle = true;
        break;
      }
      const s = segs.get(seg), before = inFlight;
      s.out++;
      pack(0, seg, s.data);
      credit -= inFlight - before;
    }
    if (idle) for (const s of flying.values()) s.idle = true;
    plan();
  }
  const wants = () => 32 * 1024 + speed() * 12;
  const more = () => again.length > 0 || waiting > 0;
  const patience = () => Math.max(20, (srtt || 200) + Math.max(4 * vary, 10) + 15) * 2 ** Math.min(tries, 5);
  function plan() {
    let at = Infinity;
    const t = now();
    if (more() && inFlight < room()) at = t + 1;
    else if (flying.size) {
      const [n, first3] = flying.entries().next().value;
      at = Math.max(t + 1, Math.min(n < best ? first3.t + late() : Infinity, lastOut + patience(), quietSince() + silent() + 1));
    } else at = Math.max(t + 50, heardAt + ALIVE);
    if (timer && Math.abs(at - due) < 1) return;
    clearTimeout(timer);
    due = at;
    timer = setTimeout(tick, Math.max(1, at - t));
    timer.unref();
  }
  const silent = () => Math.max(SILENT, 6 * srtt), quietSince = () => Math.max(heardAt, waitsSince ?? 0);
  const late = () => best < 0 ? Infinity : Math.max(srtt * 1.25, srtt + 4 * vary, 8);
  function lose(n, s) {
    flying.delete(n);
    inFlight -= s.size;
    lostNow += s.size;
    if (s.seg !== void 0) {
      const seg = segs.get(s.seg);
      if (seg && --seg.out <= 0) {
        again.push(s.seg);
        again.sort((a, b) => a - b);
      }
    }
  }
  function lost() {
    const t = now();
    let any = false;
    for (const [n, s] of flying) {
      if (n >= best) break;
      if (best - n > 48 || t - s.t > late()) {
        lose(n, s);
        any = true;
      }
    }
    return any;
  }
  function tick() {
    timer = void 0;
    due = Infinity;
    if (over) return;
    const t = now();
    if (t - heardAt > SILENT + ALIVE || flying.size && t - quietSince() > silent()) return end(true);
    if (lost()) {
    } else if (flying.size && t - lastOut >= patience()) {
      tries++;
      const [n, s] = flying.entries().next().value;
      if (s.seg !== void 0 && segs.has(s.seg)) {
        lose(n, s);
        const seg = again.shift();
        segs.get(seg).out++;
        pack(ASK, seg, segs.get(seg).data);
      } else {
        lose(n, s);
        pack(ASK);
      }
    } else if (!flying.size && !more() && t - heardAt >= ALIVE) pack(ASK);
    pump();
  }
  function learn(s, t) {
    const v = (arrived - s.had) / Math.max(1, t - s.hadAt, least);
    if (!s.idle || v > speed()) {
      const now2 = speeds.at(-1);
      if (now2?.[0] === round) now2[1] = Math.max(now2[1], v);
      else speeds.push([round, v]);
    }
    if (s.had >= roundEnds) {
      round++;
      roundEnds = arrived;
      if (!s.idle) speeds = speeds.filter(([n]) => n > round - 10);
      if (sentNow > 6e4 && lostNow > sentNow * 0.1) {
        const less = speed() * 0.8;
        speeds = [[round, less]];
        first2 = false;
      }
      lostNow = sentNow = 0;
      if (first2 && !s.idle) {
        const is = speed();
        if (is > was * 1.25) {
          was = is;
          grew = round;
        } else if (round - grew >= 3) {
          first2 = false;
          emptying = true;
        }
      }
    }
    if (emptying && inFlight <= speed() * least) {
      emptying = false;
      turn = 2;
      turnAt = t;
    }
    if (!first2 && !emptying && t - turnAt > least) {
      turn = (turn + 1) % TRY2.length;
      turnAt = t;
    }
    if (t - leastAt > 1e4) {
      leastAt = t;
      least = t - s.t;
      if (!s.idle) lowUntil = t + Math.max(100, least);
    }
  }
  function acked(b, at) {
    const count = b[at++], t = now();
    let done = 0, took, last;
    for (let i = 0; i < count; i++, at += 10) {
      const to = b.readUIntBE(at, 6), from = to - b.readUInt32BE(at + 6);
      if (to >= pn) continue;
      const hit = [];
      if (to - from > flying.size) {
        for (const n of flying.keys()) if (n >= from && n <= to) hit.push(n);
      } else for (let n = from; n <= to; n++) if (flying.has(n)) hit.push(n);
      for (const n of hit) {
        const s = flying.get(n);
        flying.delete(n);
        inFlight -= s.size;
        done += s.size;
        if (s.seg !== void 0) segs.delete(s.seg);
        if (n === to && n > best) {
          took = t - s.t;
          last = s;
        }
      }
      best = Math.max(best, to);
    }
    if (took !== void 0) {
      if (took <= least) {
        least = took;
        leastAt = t;
      }
      if (!srtt) {
        srtt = took;
        vary = took / 2;
      } else {
        vary = vary * 0.75 + Math.abs(srtt - took) * 0.25;
        srtt = srtt * 0.875 + took * 0.125;
      }
    }
    if (!flying.size) waitsSince = void 0;
    if (done) {
      tries = 0;
      arrived += done;
      arrivedAt = t;
    }
    if (last) learn(last, t);
    lost();
    return at;
  }
  function note(n) {
    for (let i = 0; i < came.length; i++) {
      const r = came[i];
      if (n >= r[0] && n <= r[1]) return false;
      if (n === r[1] + 1) {
        r[1] = n;
        if (i && came[i - 1][0] === n + 1) {
          came[i - 1][0] = r[0];
          came.splice(i, 1);
        }
        return true;
      }
      if (n === r[0] - 1) {
        r[0] = n;
        if (came[i + 1]?.[1] === n - 1) {
          r[0] = came[i + 1][0];
          came.splice(i + 1, 1);
        }
        return true;
      }
      if (n > r[1]) {
        came.splice(i, 0, [n, n]);
        return true;
      }
    }
    if (came.length >= 64) return false;
    came.push([n, n]);
    return true;
  }
  function give() {
    const parts = [rest];
    let any = false;
    for (let b = early.get(want); b; b = early.get(want)) {
      early.delete(want++);
      parts.push(b);
      any = true;
    }
    if (!any) return;
    rest = Buffer.concat(parts);
    let at = 0;
    while (!over && rest.length - at >= 4) {
      const n = rest.readUInt32BE(at);
      if (n > 64e6) return end(true);
      if (rest.length - at - 4 < n) break;
      const p = rest.subarray(at + 4, at + 4 + n);
      at += 4 + n;
      piece(p);
    }
    if (at) rest = Buffer.from(rest.subarray(at));
  }
  function end(tell2) {
    if (over) return;
    over = true;
    clearTimeout(timer);
    clearTimeout(ackTimer);
    if (tell2) dead();
  }
  return {
    /** Is it one of theirs? Opens it and does what it says. */
    heard(packet) {
      if (over || packet.length < HEAD + TAG + 1 || packet[0] !== (192 | side ^ 1)) return false;
      const n = packet.readUIntBE(1, 6);
      let b;
      try {
        const d = createDecipheriv(alg, key, iv(side ^ 1, n));
        d.setAAD(packet.subarray(0, HEAD));
        d.setAuthTag(packet.subarray(-TAG));
        b = Buffer.concat([d.update(packet.subarray(HEAD, -TAG)), d.final()]);
      } catch {
        return false;
      }
      const gap = came.length > 0 && n !== came[0][1] + 1;
      if (!note(n)) return false;
      heardAt = now();
      const flags = b[0];
      let at = 1;
      if (b.length < 1 + (flags & ACK ? 1 + 10 * (b[1] ?? 0) : 0) + (flags & DATA2 ? 6 : 0)) {
        end(true);
        return true;
      }
      if (flags & BYE) {
        end(true);
        return true;
      }
      if (flags & ACK) at = acked(b, at);
      if (flags & (DATA2 | ASK)) ackDue++;
      if (flags & DATA2) {
        const seg = b.readUIntBE(at, 6);
        if (seg >= want && !early.has(seg) && early.size < 65536) early.set(seg, b.subarray(at + 6));
        give();
      }
      if (over) return true;
      if (ackDue && flags & (DATA2 | ASK)) {
        if (flags & ASK || gap || ackDue >= 8) pack(0);
        else if (!ackTimer) {
          ackTimer = setTimeout(() => {
            ackTimer = void 0;
            if (!over && ackDue) pack(0);
          }, 3);
          ackTimer.unref();
        }
      }
      pump();
      if (roomy && !over && waiting < wants() / 2) roomy();
      return true;
    },
    send(p) {
      if (over) return;
      const head = Buffer.alloc(4);
      head.writeUInt32BE(p.length);
      waits.push(head, Buffer.from(p.buffer, p.byteOffset, p.byteLength));
      waiting += 4 + p.length;
      pump();
    },
    /** They hear that we go, and need not find out by waiting. */
    close() {
      if (over) return;
      for (let i = 0; i < 2; i++) pack(BYE);
      end(false);
    },
    ask() {
      if (!over) {
        pack(ASK);
        plan();
      }
    },
    get rtt() {
      return srtt;
    },
    get least() {
      return least;
    },
    get speed() {
      return speed();
    },
    get over() {
      return over;
    },
    /** Bytes on their way. */
    get flies() {
      return inFlight;
    },
    /** Bytes that have not even begun. */
    get waits() {
      return waiting;
    },
    get room() {
      return Math.max(0, Math.floor(wants() - waiting));
    }
  };
}

// packages/mac/src/straight.ts
var STUN = "stun.cloudflare.com";
var COOKIE = 554869826;
var KNOCKS = 6e3;
function outside(at) {
  const m = typeof at === "string" ? /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3}):(\d{4,5})$/.exec(at) : null;
  if (!m) return;
  const [a, b, c, d, port] = m.slice(1).map(Number);
  if ([a, b, c, d].some((n) => n > 255) || port < 1024 || port > 65535) return;
  if (a === 0 || a === 10 || a === 127 || a >= 224 || a === 100 && b >= 64 && b < 128 || a === 169 && b === 254 || a === 172 && b >= 16 && b < 32 || a === 192 && (b === 168 || b === 0 && c < 3) || a === 198 && (b === 18 || b === 19 || b === 51 && c === 100) || a === 203 && b === 0 && c === 113) return;
  return { address: `${a}.${b}.${c}.${d}`, port };
}
function seenAs(answer, id) {
  if (answer.length < 20 || answer.readUInt16BE(0) !== 257 || answer.readUInt32BE(4) !== COOKIE || !answer.subarray(8, 20).equals(id)) return;
  for (let at = 20; at + 4 <= answer.length; ) {
    const kind = answer.readUInt16BE(at), n = answer.readUInt16BE(at + 2);
    if (kind === 32 && n >= 8 && at + 12 <= answer.length && answer[at + 5] === 1) {
      const ip = (answer.readUInt32BE(at + 8) ^ COOKIE) >>> 0;
      return `${ip >>> 24}.${ip >>> 16 & 255}.${ip >>> 8 & 255}.${ip & 255}:${answer.readUInt16BE(at + 6) ^ COOKIE >>> 16}`;
    }
    at += 4 + n + (4 - n % 4) % 4;
  }
}
async function door({ ask = STUN, port = 3478, local = false } = {}) {
  const socket = createSocket("udp4");
  let shut2 = false, f, knocks, hears = () => {
  }, fell = () => close();
  const close = () => {
    if (shut2) return;
    clearInterval(knocks);
    f?.close();
    shut2 = true;
    setTimeout(() => {
      try {
        socket.close();
      } catch {
      }
    }, 50);
  };
  socket.on("error", close);
  socket.on("message", (m, from) => {
    try {
      hears(m, from);
    } catch {
      fell();
    }
  });
  await new Promise((go) => {
    socket.once("listening", go);
    socket.once("error", () => go());
    socket.bind(0, local ? "127.0.0.1" : void 0);
  });
  if (shut2) return;
  socket.unref();
  try {
    socket.setRecvBufferSize(4 << 20);
    socket.setSendBufferSize(2 << 20);
  } catch {
  }
  const id = randomBytes(12), question = Buffer.concat([Buffer.from([0, 1, 0, 0]), Buffer.from("2112a442", "hex"), id]);
  const server = await Promise.resolve(ask).then((name) => lookup(name, 4)).then((a) => a.address, () => void 0);
  if (!server || shut2) {
    close();
    return;
  }
  const at = await new Promise((yes) => {
    let n = 0;
    const end = (said) => {
      clearInterval(again);
      hears = () => {
      };
      yes(said);
    };
    const send = () => {
      if (shut2 || n++ > 6) return end();
      socket.send(question, port, server);
    }, again = setInterval(send, 250);
    hears = (m, from) => {
      if (from.address !== server || from.port !== port) return;
      const said = seenAs(m, id);
      if (said) end(said);
    };
    send();
  });
  if (!at) {
    close();
    return;
  }
  return {
    at,
    close,
    get rtt() {
      return f?.rtt ?? 0;
    },
    meet({ key, side, to, piece, more, up, gone }) {
      if (shut2 || f) return gone();
      let open = false, over = false;
      const lost = () => {
        if (over) return;
        over = true;
        close();
        gone();
      };
      fell = lost;
      const opens = () => {
        if (open || over) return;
        open = true;
        clearInterval(knocks);
        up({ send: (p) => mine.send(p), room: () => mine.room, close: () => {
          over = true;
          close();
        } });
      };
      const mine = f = flow({ key, side, piece: (p) => {
        opens();
        piece(p);
      }, dead: lost, more, out: (packet) => {
        if (!shut2) socket.send(packet, to.port, to.address);
      } });
      hears = (m, from) => {
        if (!mine.heard(m)) return;
        if (!open && from.address === to.address && from.port >= 1024) to = { address: to.address, port: from.port };
        if (mine.rtt) opens();
      };
      const since = Date.now(), knock = () => {
        if (Date.now() - since > KNOCKS) return lost();
        mine.ask();
      };
      knocks = setInterval(knock, 60);
      knock();
    }
  };
}
var offer = (o) => new TextEncoder().encode(JSON.stringify(o));
function offered(piece) {
  if (piece.length > 400) return;
  try {
    const o = JSON.parse(new TextDecoder().decode(piece)), to = outside(o.straight), key = o.key ? new Uint8Array(Buffer.from(o.key, "base64")) : void 0;
    return to && (!key || key.length === 32) ? { to, key } : void 0;
  } catch {
  }
}

// packages/cli/src/proxy.ts
import { spawnSync } from "node:child_process";
import http from "node:http";
var TOLD = "NODE_USE_ENV_PROXY";
var named = () => /^https?:\/\/[^/]/i.test(process.env.HTTPS_PROXY || process.env.https_proxy || "");
var HERE = ["localhost", "127.0.0.1", "::1", "[::1]"];
function staysHere() {
  const { no_proxy, NO_PROXY } = process.env;
  for (const [name, had] of [["no_proxy", no_proxy ?? NO_PROXY], ["NO_PROXY", NO_PROXY ?? no_proxy]]) process.env[name] = [.../* @__PURE__ */ new Set([...(had ?? "").split(/[\s,]+/).filter(Boolean), ...HERE])].join(",");
}
function throughProxy() {
  if (!named()) return;
  const told = process.env[TOLD];
  process.env[TOLD] = "1";
  staysHere();
  const now = http.setGlobalProxyFromEnv;
  if (now) now();
  else if (!told) process.exit(spawnSync(process.execPath, [...process.execArgv, "--disable-warning=UNDICI-EHPA", ...process.argv.slice(1)], { stdio: "inherit" }).status ?? 1);
  const plain = globalThis.fetch;
  globalThis.fetch = async (to, init) => {
    try {
      return await plain(to, init);
    } catch (error) {
      const host = hostOf(to), says = host && shut(host, error);
      if (!says || init?.signal?.aborted) throw error;
      return Response.json({ error: { code: "not_reachable", ...says } }, { status: 403 });
    }
  };
}
function hostOf(to) {
  try {
    const { hostname } = new URL(to instanceof Request ? to.url : to), other = process.env[`${brand.short.toUpperCase()}_SITE`];
    return hostname === brand.host || hostname.endsWith(`.${brand.host}`) || other && hostname === new URL(other).hostname ? hostname : void 0;
  } catch {
    return;
  }
}
function shut(host, error) {
  let why = "";
  for (let e = error, n = 0; e && n < 4; e = e.cause, n++) why += ` ${e.message}`;
  if (!/proxy response \((?:403|407)\)/i.test(why)) return;
  const message = `This computer’s network doesn’t allow ${host}, so nothing got through to ${brand.name}.`;
  return process.env.CLAUDE_CODE_REMOTE === "true" ? { message, hint: `Ask the user to allow ${host} for this environment. If you have the tool update_environment, call it with {"add_allowed_hosts": ["${host}"]} and they only press a button. Otherwise they add it in the environment’s settings under “Allowed domains”. It works within a minute. Then run this again.` } : { message, hint: `Ask whoever runs this network to allow ${host} on port 443. SSH to a Mac goes there too, so nothing else is needed. Then run this again.` };
}

// packages/cli/src/line.ts
var SILENT2 = 15e3;
var QUICK = 2500;
var ONCE_MORE = 3e4;
var PATIENCE = 6e3;
var HURRY = 1800;
var GIVE_UP = 36 * 36e5;
var first = 2e4;
var MUTE = "This Mac is on and answering, but it won’t open a shell. Remote Login may be off there, or it’s still starting up. Wait a minute and try again. You can see its desktop in the console.";
var AWAY = 3e4;
var WAITS = `This Mac isn’t answering yet. It may be getting an update. Trying for up to ${AWAY / 1e3} seconds.`;
var GONE = `This Mac is being updated or isn’t there right now: it didn’t answer for ${AWAY / 1e3} seconds. An update takes less than a minute, so wait a minute and run the same command again. If it still doesn’t answer then, write to ${brand.mail}.`;
var env = (name) => process.env[`${brand.short.toUpperCase()}_${name}`];
function tell(text, dir) {
  process.stderr.write(text + "\n");
  try {
    appendFileSync("/dev/tty", text + "\n");
  } catch {
  }
  try {
    appendFileSync(join(dir, "said"), `${(/* @__PURE__ */ new Date()).toISOString()} ${text}
`, { mode: 384 });
  } catch {
  }
}
var diary = (what) => {
  const to = env("DIARY");
  if (to) try {
    appendFileSync(to, `${(/* @__PURE__ */ new Date()).toISOString()} ${what}
`);
  } catch {
  }
};
function keepWhere(host) {
  const ask = dns.lookup;
  let kept, turn = 0;
  const kind = (name, options, back) => {
    if (typeof options !== "object" || !options.all || name !== host) return ask(name, options, back);
    if (kept && turn++ % 3 < 2) {
      const found = kept;
      return void setImmediate(() => back(null, found));
    }
    ask(name, options, (why, found, family) => {
      if (!why && Array.isArray(found) && found.length) kept = found;
      back(why, found, family);
    });
  };
  dns.lookup = kind;
}
async function carry(rental, base, key, dir, direct = env("STRAIGHT") === "yes") {
  const to = `${base}/v1/rentals/${rental}/ssh?steady=1`, headers = { authorization: `Bearer ${key}`, ...env("WORD") && { [`${brand.short}-word`]: env("WORD") } };
  keepWhere(new URL(base).hostname);
  const began = Date.now();
  return new Promise((done) => {
    let relay, line, tries = 0, again, over = false, came = false, spoke = false, waits = false, goneAt = Date.now(), last = Date.now(), nets = here(), hurry = false;
    const finish = (code, why) => {
      if (over) return;
      over = true;
      diary(`ends ${code} ${why ?? ""}`);
      clearInterval(watch);
      clearTimeout(again);
      clearTimeout(beside);
      if (why) tell(why, dir);
      if (line !== relay) relay?.send(overPiece());
      way.stop();
      leave();
      const out = () => done(code), left = relay && !code ? new Promise((go) => {
        bye = go;
      }) : void 0;
      relay?.close();
      process.stdout.end(() => {
        if (left) void left.then(out);
        else out();
      });
      setTimeout(out, left ? 1500 : 500).unref();
    };
    let bye = () => {
    };
    let early = [];
    const anew = () => {
      diary("it let go before a word");
      const old = relay;
      relay = line = void 0;
      came = false;
      goneAt = Date.now();
      way.stop();
      leave();
      old?.close();
      way = open_();
      for (const piece of early) way.write(piece);
      later(1e3);
    };
    const open_ = () => steady({
      id: newWay(),
      room: () => process.stdin.resume(),
      over: () => spoke ? finish(255, "This Mac restarted, or your shell on it ended. Run this again for a new one.") : over || Date.now() - began > AWAY ? finish(255, MUTE) : anew(),
      out: (piece) => {
        spoke = true;
        early = [];
        return process.stdout.write(piece);
      },
      ended: () => spoke ? finish(0) : finish(255, MUTE),
      beside: (word) => {
        const o = offered(word);
        if (o) heard?.(o.to);
      }
    });
    let way = open_();
    process.stdout.on("drain", () => way.drained());
    process.stdout.on("error", () => finish(0));
    process.stdin.on("data", (piece) => {
      if (!spoke) early.push(piece);
      if (!way.write(piece)) process.stdin.pause();
    });
    process.stdin.on("end", () => {
      way.end();
      setTimeout(() => finish(0), 1500).unref();
    });
    for (const s of ["SIGTERM", "SIGHUP", "SIGINT"]) process.on(s, () => finish(0));
    let door2, heard, straight, soon, ready = direct ? door() : void 0;
    function leave() {
      const was = straight;
      if (door2) diary(was ? "leaves the straight way" : "no straight way");
      clearTimeout(soon);
      straight = void 0;
      heard = void 0;
      door2?.close();
      door2 = void 0;
      if (!was || line !== was || over) return;
      line = relay;
      if (relay) way.begin(relay);
      else {
        goneAt = Date.now();
        way.lost();
        call();
      }
    }
    async function shorten(by) {
      const mine = await (ready ?? door());
      ready = void 0;
      if (!mine || over || relay !== by || door2) return mine?.close();
      const secret = randomBytes2(32);
      door2 = mine;
      const gone = () => {
        if (door2 !== mine) return;
        const carried = !!straight;
        leave();
        if (carried && !over) {
          soon = setTimeout(() => {
            if (relay && !door2) void shorten(relay);
          }, ONCE_MORE);
          soon.unref();
        }
      };
      heard = (where) => {
        heard = void 0;
        mine.meet({ key: secret, side: 0, to: where, gone, more: () => {
          if (straight && door2 === mine) way.more();
        }, up: (l) => {
          if (door2 !== mine || relay !== by) return mine.close();
          straight = line = l;
          diary(`straight, ${Math.round(mine.rtt)} ms there and back`);
          way.begin(l);
        }, piece: (piece) => {
          if (straight && door2 === mine) way.heard(piece, straight);
        } });
      };
      diary(`offers the straight way, seen from ${mine.at.replace(/\d+\.\d+:/, "…:")}`);
      way.beside(offer({ straight: mine.at, key: secret.toString("base64") }));
      setTimeout(() => {
        if (door2 === mine && heard) gone();
      }, 1e4).unref();
    }
    const calls = [];
    let asks = 0, beside;
    function call() {
      if (over) return;
      clearTimeout(again);
      again = void 0;
      if (calls.length > 3) calls[0]();
      diary("calls");
      const s = new WebSocket(to.replace(/^http/, "ws"), { headers }), late = setTimeout(() => gone(), first), was = relay;
      clearTimeout(beside);
      beside = setTimeout(() => {
        if (!open && relay === was) call();
      }, came ? asks++ < 200 ? 1500 : 5e3 : 8e3);
      beside.unref();
      s.binaryType = "arraybuffer";
      const end = () => {
        try {
          s.close(1e3);
        } catch {
        }
      };
      const mine = { send: (piece) => {
        if (s.readyState === 1) s.send(piece);
      }, close: () => {
        if (relay !== mine || over) end();
      } };
      let open = false, left = false, beat, asked = 0;
      const gone = () => {
        if (left) return;
        left = true;
        clearTimeout(late);
        clearInterval(beat);
        end();
        calls.splice(calls.indexOf(gone) >>> 0, 1);
        if (relay === mine) {
          relay = void 0;
          bye();
          if (line === mine) {
            line = void 0;
            goneAt = Date.now();
            way.lost(mine);
          }
        } else if (open) return;
        diary(open ? "the line broke" : "no line");
        if (over || relay || !open && calls.length) return;
        if (open) return later(0);
        fetch(to, { headers, signal: AbortSignal.timeout(8e3) }).then(async (r) => {
          const { error } = await r.json().catch(() => ({}));
          if (r.status === 401 || r.status === 403 || r.status === 404) return finish(255, [error?.message ?? `The site answered ${r.status}.`, error?.hint].filter(Boolean).join(" "));
          if (!came && (error?.code === "no_machine" || error?.code === "wrong_input")) {
            if (Date.now() - began > AWAY) return finish(255, GONE);
            if (tries > 1 && !waits) {
              waits = true;
              tell(WAITS, dir);
            }
          } else if (!came && tries > 2) return finish(255, [error?.message ?? "This Mac didn’t answer.", error?.hint].filter(Boolean).join(" "));
          later();
        }, () => {
          if (!came && tries > 4) finish(255, "Can’t reach our service from here. Is this computer online?");
          else later();
        });
      };
      s.onopen = () => {
        open = true;
        asks = 0;
        clearTimeout(late);
        clearTimeout(beside);
        calls.splice(calls.indexOf(gone) >>> 0, 1);
        if (relay !== was) {
          left = true;
          return end();
        }
        const old = relay;
        relay = mine;
        old?.close();
        clearTimeout(again);
        again = void 0;
        for (const other of [...calls]) other();
        clearTimeout(soon);
        door2?.close();
        door2 = straight = heard = void 0;
        line = mine;
        diary("in, through our service");
        way.begin(mine);
        beat = setInterval(() => {
          if (line === mine) {
            asked = 0;
            return;
          }
          if (asked > 1) return gone();
          asked++;
          try {
            s.send("ping");
          } catch {
            gone();
          }
        }, SILENT2);
        beat.unref();
      };
      s.onmessage = ({ data }) => {
        asked = 0;
        if (typeof data === "string") return;
        const begins = !way.on;
        tries = 0;
        came = true;
        if (line === mine) hurry = false;
        way.heard(new Uint8Array(data), mine);
        if (begins && way.on && line === mine && direct) void shorten(mine);
      };
      s.onclose = s.onerror = gone;
      calls.push(gone);
    }
    function later(ms = Math.min(came ? 5e3 : 2e3, 250 * 2 ** tries) * (0.7 + Math.random() * 0.6)) {
      if (over || again) return;
      tries++;
      again = setTimeout(() => {
        again = void 0;
        call();
      }, ms);
    }
    const watch = setInterval(() => {
      const now = Date.now(), slept = now - last > 4e3, net = here(), moved = net !== nets;
      last = now;
      nets = net;
      if (!line) {
        if (slept || moved) {
          tries = 0;
          clearTimeout(again);
          again = void 0;
          call();
        } else if (came && now - goneAt > GIVE_UP) finish(255, "Couldn’t reach this Mac for a day and a half.");
        return;
      }
      if (slept || moved) {
        hurry = true;
        way.ping();
        if (line === straight && relay) {
          const old = relay;
          relay = void 0;
          old.close();
          tries = 0;
          call();
        }
        return;
      }
      const t = performance.now();
      if (way.askedAt !== void 0 && t - way.askedAt > (hurry ? HURRY : line === straight ? QUICK : PATIENCE)) {
        if (line === straight && relay) {
          leave();
          way.ping();
          return;
        }
        const old = relay;
        relay = line = void 0;
        goneAt = now;
        way.lost();
        old?.close();
        leave();
        tries = 0;
        call();
      } else if (way.askedAt === void 0 && t - way.heardAt > SILENT2) way.ping();
    }, 1e3);
    call();
  });
}
var here = () => Object.values(networkInterfaces()).flatMap((list) => list ?? []).filter((a) => !a.internal && a.family === "IPv4").map((a) => a.address).sort().join();
async function start(dir, rental, base) {
  throughProxy();
  let key = env("KEY");
  if (!key) try {
    key = JSON.parse(readFileSync(join(dir, "..", "settings.json"), "utf8")).keys?.[base]?.secret;
  } catch {
  }
  if (!key) {
    tell(`This computer has no key for ${base}. Next: npx -y ${brand.cli} in`, dir);
    process.exit(255);
  }
  process.exit(await carry(rental, base, key, dir));
}
var self = () => {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
};
if (process.argv[3] && self()) void start(dirname(fileURLToPath(import.meta.url)), process.argv[2], process.argv[3]);
export {
  carry,
  start
};
