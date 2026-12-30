// ===== PERSONAL: yours. An update never changes this part. =====
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / 86400000;
const PLAN = "", CHAT = "";   // links to your own training sheet and chat, or ""
const STRAVA = "";   // "https://www.strava.com/dashboard" puts a Strava button on each run, or ""
const CALENDAR = false;   // true once the nightly refresh reads your calendar
const NIGHTLY = false;   // true once a nightly refresh reads your Google Sheet or calendar
const FIRST = dayAt(2027, 1, 4), RACE = dayAt(2027, 3, 28);   // the Monday of week 1, and race day
const EVENTS = [["Parkrun", dayAt(2027, 2, 13)], ["10 km race", RACE]];
const PACE = { easy: "Easy enough to talk", tempo: "Comfortably hard", hard: "Hard, but even" };   // or your own paces, such as "6:00 to 6:40 /km"
const COLORS = { top: { light: "#152A4E", dark: "#0B1730" }, bottom: { light: "#1F5270", dark: "#123246" }, accent: "#FFBE85", onAccent: "#33200F" };
const QUOTES = [   // one a day, in turn. short is for the medium size, or ""
  { long: "Who’s gonna carry the boats?", short: "Stay hard.", by: "Goggins" },
];
const LEGS = [["Squat", "3x8"], ["Deadlift", "3x8"], ["Step-down", "3x8 a leg"], ["Calf raise", "3x12"]];
const UPPER = [["Chest press", "3x8"], ["Row", "3x10"], ["Shoulder press", "3x8"], ["Side plank", "3x20 sec"]];
const MON = 0, TUE = 1, WED = 2, THU = 3, FRI = 4, SAT = 5, SUN = 6;
const G1 = [FRI, 0, "Weights: legs"];
const WEEKS = [   // 1 line a week: [day, km, title]. 0 km is a weights session. 6 sessions a week at most
  [[TUE, 3, "Easy"], [THU, 3, "Easy"], [SUN, 5, "Easy long run"]],
  [[TUE, 4, "Easy"], [THU, 3, "Easy + 4 strides"], G1, [SUN, 5, "Easy long run"]],
  [[TUE, 4, "Easy"], [THU, 4, "Easy + 4 strides"], G1, [SUN, 6, "Easy long run"]],
  [[TUE, 3, "Easy"], [THU, 3, "Easy"], [SUN, 5, "Easy long run"]],
  [[TUE, 4, "Easy"], [THU, 5, "2 x 8 min tempo"], G1, [SUN, 7, "Easy long run"]],
  [[TUE, 4, "Easy"], [SAT, 5, "Parkrun"], [SUN, 6, "Easy long run"]],
  [[TUE, 5, "Easy"], [THU, 5, "6 x 1 min uphill"], G1, [SUN, 8, "Easy long run"]],
  [[TUE, 4, "Easy"], [THU, 4, "Easy + 4 strides"], [SUN, 6, "Easy long run"]],
  [[TUE, 5, "Easy"], [THU, 6, "15 min tempo"], G1, [SUN, 9, "Easy long run"]],
  [[TUE, 5, "Easy"], [THU, 6, "5 x 3 min hard"], G1, [SUN, 10, "Easy long run"]],
  [[TUE, 5, "Easy"], [THU, 5, "10 min tempo"], [SUN, 7, "Easy long run"]],
  [[TUE, 4, "Easy + 4 strides"], [THU, 3, "Easy"], [SUN, 10, "Race: 10 km"]],
];

// ===== SHARED: version 1.1. An update replaces everything from here down. =====
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const DAY = 86400000;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);

const TOTALS = WEEKS.map(w => w.reduce((a, s) => a + s[1], 0)), RACEWEEK = Math.min(WEEKS.length, Math.floor((RACE - FIRST) / 7) + 1);
const SLOTS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];   // a session's id: its first planned day, with "g" before it for weights

// data.json holds only the kind and the times of what is in the way, never a title: busy, free (a good time to run), away (a long shift).
const minutesOf = text => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(String(text)); return m ? dayAt(+m[1], +m[2], +m[3]) * 1440 + m[4] * 60 + +m[5] : NaN; };
const nowOf = ctx => { const p = {}; for (const { type, value } of formatOf("en-GB", { timeZone: ctx.timeZone, hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date(ctx.now))) p[type] = +value; return p.hour * 60 + p.minute; };
const SHIFT = "Busy day", OLD = 49 * 3600000;   // 2 nights with no new data
const REFRESHED = CALENDAR || (typeof NIGHTLY !== "undefined" && NIGHTLY), STALE = CALENDAR ? "No new times" : "Not updated";   // version 1.0 had no NIGHTLY
const suggest = (s, day, after, today, now, ev, until) => {   // the start in minutes of the day, SHIFT, or null
  if (!ev || day >= until || day < today || s.on || /^Race/.test(s.title)) return null;
  if (/parkrun/i.test(s.title)) return 540;
  const need = s.km ? Math.ceil(s.km * 6.2) + 10 : 45, base = day * 1440, weekend = [0, 6].includes(partsOf(day).weekday), soon = day === today ? Math.ceil(now / 10) * 10 : 0;
  const on = ev.filter(e => e[1] < base + 1440 && e[2] > base).map(e => [e[0], e[1] - base, e[2] - base]), run = Math.ceil(s.km * 6.2);
  const slot = s.km && on.find(e => e[0] === "free" && e[1] + 10 >= Math.max(soon, after) && e[2] - e[1] - 15 >= run);   // 10 min to get going, back 5 min before the end
  if (slot) return slot[1] + 10;
  if (weekend && on.some(e => e[0] === "away" && e[1] < 1080 && e[2] > 480)) return SHIFT;
  let at = Math.max(weekend ? 540 : 530, soon, after);
  for (const e of on.filter(e => e[0] !== "away").sort((a, b) => a[1] - b[1])) if (e[1] < at + need && e[2] > at) at = Math.ceil((e[2] + 5) / 5) * 5;
  return at + need <= 1200 ? at : null;
};
const read = ctx => {
  const today = dayOf(ctx.now, ctx.timeZone), raw = Math.floor((today - FIRST) / 7), i = Math.max(0, Math.min(raw, WEEKS.length - 1)), w = WEEKS[i], start = FIRST + 7 * i;
  const over = raw >= WEEKS.length;
  const old = REFRESHED && !!ctx.state.at && ctx.now >= ctx.state.at + OLD, ev = CALENDAR && Array.isArray(ctx.state.ev) && !old ? ctx.state.ev : null, until = ctx.state.until, now = nowOf(ctx);
  let last = -1, after = 0;
  const items = over ? [] : w.map(([day, km, title]) => ({ id: (km ? "" : "g") + SLOTS[day], day, km, title })).flatMap(s => {   // a revised plan: data.json moves, changes or skips one session
    const c = (ctx.state.changes ?? []).find(c => c.week === start && c.slot === s.id);
    return !c ? [s] : c.skip ? [] : [{ ...s, day: c.date - start, km: s.km && c.km > 0 ? c.km : s.km, title: c.title || s.title }];
  }).sort((a, b) => a.day - b.day).map(s => ({ ...s, key: i + "-" + s.id, on: ctx.state.done.includes(i + "-" + s.id) })).map(s => {
    const d = start + s.day, isToday = d === today; if (d !== last) { last = d; after = 0; }
    const at = suggest(s, d, after, today, now, ev, until);
    if (typeof at === "number") after = Math.ceil((at + (s.km ? s.km * 6.2 : 45) + 15) / 5) * 5;
    const time = typeof at === "number" ? ((ctx.units?.hours === 12 && at >= 780 ? at - 720 : at) / 60 | 0) + ":" + String(at % 60).padStart(2, "0") : at ?? "";
    return { ...s, isToday, time, day: isToday ? "Today" : sayDay(d, ctx.locale, { weekday: "short" }) + " " + partsOf(d).n };
  });
  const open = ctx.state.open?.day === today ? items.find(s => s.key === ctx.state.open.key) : null;
  const total = items.reduce((a, s) => a + s.km, 0), ran = items.reduce((a, s) => a + (s.on ? s.km : 0), 0);
  return { open, old, today, i, start, over, items, total, ran, left: total - ran, next: items.find(s => !s.on), part: total ? ran / total : 1, toRace: RACE - today, early: raw < 0 };
};
const kmText = n => Math.round(n) + " km";

const INK = "#FFFFFF", GRAY = "#FFFFFFD0", MUTED = "#FFFFFFB0", GLOW = COLORS.accent, TRACK = "#FFFFFF38";
const t = (s, font, weight = "regular", o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });
const root = { containerBackground: { linear: [COLORS.top, COLORS.bottom] }, tint: GLOW, color: INK, design: "rounded", padding: 4, ...FULL };

// The motif: a line of fells. The part to the left of `part` is climbed.
const FELLS = [[0, 0.72], [0.13, 0.42], [0.23, 0.6], [0.41, 0.2], [0.53, 0.46], [0.71, 0], [0.83, 0.36], [0.9, 0.26], [1, 0.58]];
const cutAt = x => { const k = FELLS.findIndex(p => p[0] >= x), [a, b] = [FELLS[k - 1], FELLS[k]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
const ridge = (part, w, h) => { const shape = to => { const pts = to >= 1 ? FELLS : [...FELLS.filter(p => p[0] < to), [to, cutAt(to)]]; return [["M", 0, 1], ...pts.map(p => ["L", p[0], p[1]]), ["L", to, 1], ["Z"]]; };
  return ZStack({ align: "topLeading", width: w, height: h, label: "Share of this week's distance done" },
    Path({ d: shape(1), width: w, height: h, fill: TRACK }), part > 0 ? Path({ d: shape(Math.min(1, part)), width: w, height: h, fill: GLOW, accentable: true }) : null); };

const QUOTE = QUOTES.length > 0, quoteOf = p => QUOTES[((p.today % QUOTES.length) + QUOTES.length) % QUOTES.length];
const quote = p => QUOTE ? HStack({ spacing: 8, height: 16, maxWidth: "infinity" }, t("“" + quoteOf(p).long + "”", 13, "semibold", { color: GLOW, ...LEFT }), second(quoteOf(p).by, 13)) : null;
const shortQuote = p => QUOTE && quoteOf(p).short ? t("“" + quoteOf(p).short + "”", 13, "semibold", { height: 16, color: GLOW }) : null;

const LABEL = (ctx, p) => p.over ? "Plan" : p.early ? "From " + sayDay(p.start, ctx.locale, { day: "numeric", month: "short" }) : p.left ? "Left this week" : "This week";
const HERO = p => p.over ? "Finished" : p.left ? kmText(p.left) : p.total ? "Done" : "Rest";
const RACEIN = p => p.old ? STALE : p.toRace > 0 ? count(p.toRace, "day") + " to go" : p.toRace === 0 ? "Race day" : "Race done";
const tick = on => Icon(on ? "check-circle" : "circle", { style: on ? "fill" : "regular", label: on ? "Done" : "Not done", font: 20, color: on ? GLOW : "#FFFFFFC0" });
const empty = (ctx, p) => VStack({ ...FULL, align: "leading", spacing: 4, frameAlign: "leading" }, t(p.over ? "Plan complete" : "Rest week", 17, "semibold"), second(p.over ? "Time for a new goal" : "Walk if you like", 15));

const when = s => s.day + (s.time ? " · " + s.time : "");
const tone = (s, plain) => s.on ? MUTED : s.isToday ? GLOW : plain;
const box = (s, h) => Button({ action: "toggle", args: { key: s.key } }, HStack({ width: 32, height: h, frameAlign: "leading" }, tick(s.on)));
const row = h => s => HStack({ spacing: 0, height: h, maxWidth: "infinity" }, box(s, h), Button({ action: "open", args: { key: s.key } }, HStack({ spacing: 8, height: h, maxWidth: "infinity" },
  t(s.title, 13, "semibold", { color: s.on ? MUTED : INK, ...LEFT }), t(when(s), 13, s.isToday ? "semibold" : "regular", { color: tone(s, GRAY), layoutPriority: 1 }),
  t(s.km ? kmText(s.km) : "", 13, "semibold", { color: s.on ? MUTED : INK, width: 46, frameAlign: "trailing" }))));

// A tap on a session opens its summary: effort, pace and how it feels, or the exercises.
const INFO = [   // the first match counts: effort out of 10, pace, how
  [/^Race/, 9, "Start slower than you want to", "Even effort first, then race the last third."],
  [/parkrun/i, 9, "Hard, but even", "Warm up for 10 minutes, jog 1 km after."],
  [/uphill/, 8, "Ignore pace", "Strong and controlled. Jog back down."],
  [/hard/, 8, PACE.hard, "A few words at a time. Jog between reps."],
  [/tempo/, 7, PACE.tempo, "Short phrases only. Easy km either side."],
  [/Hilly|Trail/, 5, "Go by effort, not pace", "Hike the steep climbs."],
  [/strides/, 4, PACE.easy, "Finish with the strides: fast, relaxed, walk back."],
  [/long|Medium/, 4, PACE.easy, "Full sentences all the way. Slower is fine."],
  [/./, 3, PACE.easy, "Full sentences. If in doubt, slow down."],
];
const detail = (p, h, w) => { const s = p.open, tall = h > 200, gym = !s.km, about = INFO.find(x => x[0].test(s.title)), moves = /legs/.test(s.title) ? LEGS : UPPER;
  const line = (words, font = 15) => second(words, font, { lineLimit: 2, ...LEFT });
  const move = m => HStack({ spacing: 6, maxWidth: "infinity", height: tall ? 32 : 24 }, t(m[0], tall ? 15 : 13, "semibold"), Spacer({ minLength: 0 }), t(tall ? m[1] : m[1].replace(" a leg", "/leg"), tall ? 15 : 13, "regular", { color: GRAY, layoutPriority: 1 }));
  return VStack({ align: "leading", spacing: tall ? 12 : 6, height: h, maxWidth: "infinity", frameAlign: "topLeading" },
    HStack({ spacing: 8, height: 32, maxWidth: "infinity" }, Button({ action: "close" }, Icon("caret-left", { label: "Back", font: 17, weight: "semibold", color: INK, width: 32, height: 32, background: "#FFFFFF2E", clip: "circle" })),
      t(gym ? s.title.replace("Weights: legs", "Leg weights").replace("Weights: upper", "Upper body") : s.title, 15, "semibold", LEFT), gym ? go(CHAT, "Log") : go(typeof STRAVA !== "undefined" && STRAVA, "Strava", 9),
      Button({ action: "toggle", args: { key: s.key } }, Icon(s.on ? "check-circle" : "check", { style: s.on ? "fill" : "bold", label: s.on ? "Done" : "Mark as done", font: 17, color: s.on ? INK : COLORS.onAccent, width: 32, height: 32, background: s.on ? "#FFFFFF2E" : GLOW, clip: "circle" }))),
    tall || !gym ? t(when(s) + (s.km ? " · " + kmText(s.km) : "") + (p.old ? " · " + STALE : ""), 15, "semibold", { color: tone(s, INK) }) : null,
    gym ? tall ? VStack({ spacing: 0, maxWidth: "infinity" }, ...moves.map(move)) : HStack({ spacing: 16, align: "top", maxWidth: "infinity" }, ...[0, 1].map(c => VStack({ spacing: 0, ...LEFT }, ...moves.filter((_, k) => k % 2 === c).map(move))))
      : VStack({ align: "leading", spacing: tall ? 12 : 6, ...LEFT }, HStack({ spacing: 10 }, t("Effort " + about[1] + "/10", 15, "semibold"), Dots({ data: Array.from({ length: 10 }, (_, k) => k < about[1] ? 1 : 0), columns: 10, gap: 0.4, color: GLOW, empty: TRACK, width: 130, height: 10, label: "Effort out of 10" })),
        tall ? line(about[2]) : null, line(tall ? about[3] : about[2] + ". " + about[3], tall ? 15 : 13)),
    gym && tall ? line("Stop each set with about 2 good reps left.") : null,
    ...(tall && !gym && w ? [Spacer({ minLength: 0 }), HStack({ maxWidth: "infinity" }, second("Left this week", 15, LEFT), t(HERO(p), 15, "semibold")), ridge(p.part, w, 84)] : [])); };

const go = (url, word, side = 14) => !url ? null : Link(url, HStack({ height: 32, padding: { horizontal: side }, border: { color: "#FFFFFF60", width: 1 }, clip: "capsule" }, t(word, 15, "semibold")));
const top = (ctx, p, font) => HStack({ align: "top", spacing: 12, height: font > 34 ? 78 : 62, maxWidth: "infinity" },
  VStack({ align: "leading", spacing: 2, ...LEFT }, second(LABEL(ctx, p)), t(HERO(p), font, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7 })),
  VStack({ align: "trailing", spacing: 6 }, second(!p.old && p.toRace > 0 ? count(p.toRace, "day") + " to race" : RACEIN(p)),
    HStack({ spacing: 8 }, go(CHAT, "Chat"), go(PLAN, "Plan"))));
const list = (p, h, ctx) => p.items.length ? List({ id: "week", spacing: 0 }, p.items.map(row(h))) : empty(ctx, p);
const road = (ctx, p, h) => { const soon = EVENTS.filter(e => e[1] >= p.today).slice(0, 2);
  return VStack({ align: "leading", spacing: 8, height: h, ...LEFT }, t("Weekly km to race day", 15, "semibold"),
    Chart({ type: "bar", data: TOTALS.slice(0, RACEWEEK).map((y, k) => ({ x: "Week " + (k + 1), y })), color: GLOW, highlight: Math.min(p.i, RACEWEEK - 1), xAxis: false, yAxis: false, barWidth: 0.7, barRadius: 2, maxWidth: "infinity", maxHeight: "infinity" }),
    ...[0, 1].map(k => HStack({ spacing: 8, maxWidth: "infinity", hidden: !soon[k], height: 18 }, t(soon[k]?.[0] ?? "No more races", 15, "regular", LEFT), second(soon[k] ? sayDay(soon[k][1], ctx.locale) : "", 15)))); };

widget = {
  layout: 2,
  refreshMinutes: 60,
  initialState: { done: [], ev: null, until: 0, at: 0, open: null, changes: [] },   // "week-session", in the order of the taps
  leftOut: { small: ["toggle", "open", "close"], medium: ["undo", "finish"], large: ["undo", "finish"], extraLarge: ["undo", "finish"] },
  async load(ctx) {
    const d = storage.get("data", null);
    if (!d || !Array.isArray(d.events)) return;
    ctx.state.ev = d.events.map(e => [e?.kind, minutesOf(e?.start), minutesOf(e?.end)]).filter(e => ["busy", "free", "away"].includes(e[0]) && e[1] < e[2]).slice(0, 120);
    ctx.state.changes = (Array.isArray(d.changes) ? d.changes : []).map(c => ({ week: dayOf(String(c?.week), "UTC"), slot: String(c?.slot), date: dayOf(String(c?.date), "UTC"), km: +c?.km || 0, title: String(c?.title ?? ""), skip: c?.skip === true })).filter(c => c.week >= 0 && c.date >= 0).slice(0, 20);
    ctx.state.at = Date.parse(d.at) || 0;
    ctx.state.until = Math.floor(minutesOf(d.until + "T00:00") / 1440) || 0;
  },
  timeline(ctx) { const list = midnights(ctx.now), old = ctx.state.at + OLD; if (ctx.state.at && old > ctx.now) list.push({ at: old, state: {} }); return list.sort((a, b) => a.at - b.at); },
  actions: {
    toggle(ctx, a) { const d = ctx.state.done; ctx.state.done = d.includes(a.key) ? d.filter(k => k !== a.key) : [...d, a.key]; },
    finish(ctx) { const n = read(ctx).next; if (n) ctx.state.done = [...ctx.state.done, n.key]; },
    open(ctx, a) { ctx.state.open = { key: a.key, day: dayOf(ctx.now, ctx.timeZone) }; },
    close(ctx) { ctx.state.open = null; },
    undo(ctx) { ctx.state.done = ctx.state.done.slice(0, -1); },
  },
  render(ctx) {
    const f = ctx.family, W = ctx.width - 40, R = ctx.height - 40, p = read(ctx), n = p.next;
    if (f === "small") {
      const can = p.items.some(s => s.on), key = (icon, label, action, on, solid) => Button({ action, hidden: !on, margin: { top: -4, trailing: solid ? -4 : 0 } }, Icon(icon, { label, font: 17, weight: "semibold", color: solid ? COLORS.onAccent : INK, width: 32, height: 32, background: solid ? GLOW : "#FFFFFF2E", clip: "circle" }));
      return VStack({ ...root, align: "leading", spacing: 0 },
        HStack({ spacing: 8, height: 28, maxWidth: "infinity" }, t(n ? n.day : p.over ? "Plan" : "Week", 15, "semibold", { minScale: 0.7, color: n?.isToday ? GLOW : INK, ...LEFT }), key("arrow-bend-up-left", "Undo", "undo", can), key("check", "Done", "finish", !!n, true)),
        t(n ? (n.km ? kmText(n.km) : "Weights") : HERO(p), 28, "bold", { height: 36, minScale: 0.7, contentTransition: "numericText", accentable: true }),
        second((p.old && n ? STALE + ", " : n?.time ? n.time + " · " : "") + (n ? (n.km ? n.title : n.title.replace("Weights: ", "").replace("Weights", "One session")) : RACEIN(p)), 13, { lineLimit: 2, height: 34, frameAlign: "topLeading" }),
        Spacer({ minLength: 0 }), ridge(p.part, W, 22));
    }
    if (f === "medium" && p.open) return VStack({ ...root }, detail(p, R));
    if (f === "medium") return VStack({ ...root, padding: { horizontal: 4 }, align: "leading", spacing: 0 }, List({ id: "week", spacing: 0 },
      Header({ height: 34 }, VStack({ align: "leading", spacing: 0, ...LEFT }, t(p.old ? STALE : p.left ? HERO(p) + " left" : HERO(p), 15, "bold", { height: 18, accentable: true, contentTransition: "numericText", minScale: 0.7 }), shortQuote(p)), ridge(p.part, 44, 22), go(CHAT, "Chat", 9)), p.items.map(row(32))), p.items.length ? null : empty(ctx, p));
    const rows = Math.max(p.items.length, 1);
    if (f === "extraWide") { const col = (W - 32) / 2;
      return HStack({ ...root, align: "top", spacing: 32 }, VStack({ align: "leading", spacing: 12, width: col, height: R }, top(ctx, p, 34), quote(p), ridge(p.part, col, 64), road(ctx, p, R - (QUOTE ? 178 : 150))), VStack({ width: col, height: R }, p.open ? detail(p, R) : list(p, Math.min(72, R / rows), ctx))); }
    const xl = f === "extraLarge", area = xl ? R - 196 : R, h = Math.min(36, (area - (QUOTE ? 126 : 102)) / rows), hill = area - (QUOTE ? 102 : 78) - h * rows;
    if (p.open) return VStack({ ...root, align: "leading", spacing: 8 }, detail(p, area, W), xl ? road(ctx, p, 188) : null);
    return VStack({ ...root, align: "leading", spacing: 8 }, top(ctx, p, 34), quote(p), ridge(p.part, W, Math.max(24, Math.min(hill, 150))), list(p, h, ctx), xl ? road(ctx, p, 188) : null);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const p = read(ctx); return Gauge({ value: p.total ? p.ran : 1, max: p.total || 1, valueLabel: String(Math.round(p.left)), label: "Kilometres left this week", style: "circularCapacity" }); },
    rectangular: ctx => { const p = read(ctx), n = p.next;
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" }, Text(n ? when(n) : p.over ? "Plan finished" : "Week done", { font: 15, weight: "semibold", lineLimit: 1 }),
        Text(n ? (n.km ? kmText(n.km) + " · " : "") + n.title : RACEIN(p), { font: 15, lineLimit: 1, minScale: 0.7 }), Progress({ value: p.total ? p.ran : 1, total: p.total || 1 })); },
    inline: ctx => { const p = read(ctx), n = p.next; return Text(n ? n.day + (/^\d/.test(n.time) ? " " + n.time : "") + (n.km ? " run " + kmText(n.km) : " weights") : p.over ? "Plan finished" : "Training week done"); },
  },
};
