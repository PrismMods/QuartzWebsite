/* Try-it demo: a working replica of Quartz's in-game settings panel.
   Labels, defaults and tooltips come from the mod's Lang/en-US.json and page code;
   assets/demo/lang.js (tools/build-demo-lang.mjs) maps that English to Lang keys
   and holds the other languages.
   Sizes are the mod's uGUI units; the panel is 1746x918 of them (the game window
   at UI Scale 0.85) and is scaled down to fit the section. */
(() => {
  "use strict";
  const stage = document.getElementById("qzStage");
  if (!stage) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const PW = 1746;
  const PH = 918;

  /* Row descriptors. Each returns a plain object; render() turns it into DOM.
     def is the setting's default, v the value shown (a dot marks v != def). */
  const T = (label, def, tip, x) => ({ t: "toggle", label, def, tip, ...x });
  const S = (label, def, min, max, step, fmt, tip, x) => ({ t: "slider", label, def, min, max, step, fmt, tip, ...x });
  const D = (label, def, options, tip, x) => ({ t: "drop", label, def, options, tip, ...x });
  const B = (label, toast, tip, kind, x) => ({ t: "button", label, toast, tip, kind, ...x });
  const BR = (...buttons) => ({ t: "buttons", buttons });
  const C = (label, rows, x) => ({ t: "section", label, rows, ...x });
  const H = (label) => ({ t: "h1", label });
  const M = (label, x) => ({ t: "muted", label, ...x });
  const K = (label, def, tip, x) => ({ t: "color", label, def, tip, ...x });
  const I = (label, value, x) => ({ t: "input", label, value, ...x });
  const P = (label) => ({ t: "plain", label });
  const CH = (options, def, x) => ({ t: "chips", options, def, ...x });
  const SPLIT = (...rows) => ({ t: "split", rows });
  const KB = (label, value) => ({ t: "keybind", label, value });
  const ST = (label, def, min, max, step, fmt, x) => ({ t: "stepper", label, def, min, max, step, fmt, ...x });
  const G = (row, ...gut) => ({ t: "gutter", row, gut });
  const X = (build) => ({ t: "custom", build });

  const VERSION = "3.0.8-alpha-11";
  const ACCENT = "ff9999";
  const FEATURE = (on = true) => T("Use this feature", true, "Turns this feature on or off while keeping this tab visible. To hide the tab, switch it off in Features.", { v: on });
  const ANCHORS = ["Closest", "Top Left", "Top Center", "Top Right", "Middle Left", "Middle Center", "Middle Right", "Bottom Left", "Bottom Center", "Bottom Right"];
  const ANCHOR = () => D("Anchor", "Closest", ANCHORS, "Which screen corner or edge the overlay sticks to when the window size changes. Closest picks the nearest one.");
  const FONTS = ["Global font (Default (Maplestory Bold))", "Default (Maplestory Bold)", "godoMaum (ADOFAI)", "SUIT", "Pretendard", "Galmuri11", "NanumSquare"];
  const FONT = (x) => D("Font", FONTS[0], FONTS, null, x);
  const RESET_POS = () => B("Reset Position", "Moves it back to its default spot in game.", null, "secondary");
  const EASES = ["Linear", ...["Sine", "Quad", "Cubic", "Quart", "Quint", "Expo", "Circ", "Back", "Elastic", "Bounce"].flatMap((e) => [`In${e}`, `Out${e}`, `InOut${e}`])];
  const shadow = (prefix, x = 1.5, y = -1.5, soft = 0, color = "000000") => [
    T(`${prefix} Shadow`, true),
    S(`${prefix} Shadow X`, 1.5, -10, 10, 0.1, "0.0 px", null, { v: x }),
    S(`${prefix} Shadow Y`, -1.5, -10, 10, 0.1, "0.0 px", null, { v: y }),
    S(`${prefix} Shadow Softness`, 0, 0, 20, 0.1, "0.0 px", null, { v: soft }),
    K(`${prefix} Shadow Color`, "000000", null, { v: color })
  ];

  /* Accent math: UIColors.ApplyAccent. */
  const hexRgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const rgbHex = (c) => c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const tint = (grey, acc, amt) => lerp([grey, grey, grey], acc, amt);
  const WHITE = [1, 1, 1];
  function toHsv([r, g, b]) {
    const max = Math.max(r, g, b);
    const d = max - Math.min(r, g, b);
    let h = 0;
    if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h / 6, max ? d / max : 0, max];
  }
  function fromHsv(h, s, v) {
    const f = (n) => {
      const k = (n + h * 6) % 6;
      return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    };
    return [f(5), f(3), f(1)];
  }
  const shade = (acc, sat, val) => {
    const [h, s] = toHsv(acc);
    return fromHsv(h, Math.min(1, s * sat), val);
  };
  function applyAccent(hex) {
    const acc = hexRgb(hex);
    const control = tint(0.173, acc, 0.146);
    const vars = {
      panel: tint(0.037, acc, 0.059),
      top: tint(0.061, acc, 0.102),
      control,
      highlight: lerp(control, WHITE, 0.08),
      button: shade(acc, 1.54, 0.788),
      active: acc,
      inactive: shade(acc, 0.64, 0.71),
      bright: lerp(acc, WHITE, 0.6),
      light: lerp(acc, WHITE, 0.18),
      text2: tint(0.745, acc, 0.17),
      logo: shade(acc, 1.5, 0.898)
    };
    for (const [k, v] of Object.entries(vars)) panel.style.setProperty(`--qz-${k}`, `#${rgbHex(v)}`);
  }

  /* C# float.ToString(format): "0.##" style, with any literal suffix kept. */
  function fmtNum(v, f = "0.##") {
    const m = /^([^0#.]*)([0#,]*)(?:\.([0#]+))?(.*)$/.exec(f);
    const dec = m[3] || "";
    const min = (dec.match(/0/g) || []).length;
    let [int, frac = ""] = v.toFixed(dec.length).split(".");
    while (frac.length > min && frac.endsWith("0")) frac = frac.slice(0, -1);
    if (int === "-0" && !/[1-9]/.test(frac)) int = "0";
    return m[1] + (frac ? `${int}.${frac}` : int) + m[4].replace(/'/g, "");
  }

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const btn = (cls, text) => {
    const b = el("button", cls, text);
    b.type = "button";
    return b;
  };
  const mask = (url, cls = "") => {
    const n = el("i", `qz-mask ${cls}`);
    n.style.setProperty("--m", `url("assets/demo/${url}")`);
    n.setAttribute("aria-hidden", "true");
    return n;
  };
  const logo = () => {
    const n = el("span", "qz-logo");
    n.setAttribute("aria-hidden", "true");
    for (const k of ["face", "shade", "tint", "shard"]) n.append(el("i", k));
    return n;
  };
  const withTip = (n, text) => {
    if (text) n.dataset.tip = text;
    return n;
  };

  /* Shell */
  const panel = el("div", "qz");
  panel.setAttribute("role", "application");
  panel.setAttribute("aria-label", "Quartz settings demo");
  const top = el("div", "qz-top");
  const search = el("div", "qz-search");
  const searchInput = el("input");
  searchInput.type = "text";
  searchInput.setAttribute("role", "searchbox");
  searchInput.placeholder = "Search";
  searchInput.setAttribute("aria-label", "Search settings");
  searchInput.maxLength = 40;
  const results = el("div", "qz-results");
  search.append(searchInput, mask("magnifyingglass.svg"), results);
  const close = btn("qz-close");
  close.setAttribute("aria-label", "Close");
  close.append(mask("x.png"));
  top.append(logo(), el("span", "qz-wordmark", "QUARTZ"), search, close);

  const rail = el("nav", "qz-rail");
  rail.setAttribute("aria-label", "Categories");
  const railList = el("div", "qz-rail-list");
  const power = btn("qz-power");
  power.setAttribute("aria-label", "Turn Quartz off");
  power.setAttribute("aria-pressed", "true");
  power.append(el("i", "qz-mask"));
  rail.append(railList, power, el("span", "qz-version", `v${VERSION}`));

  const tabs = el("div", "qz-tabs");
  tabs.setAttribute("role", "tablist");
  const pages = el("div", "qz-pages");
  const cover = el("div", "qz-cover");
  cover.hidden = true;
  const turnOn = btn("qz-row qz-ring qz-btn", "Turn On");
  cover.append(el("div", "qz-h1", "Quartz is inactive"), el("div", "qz-muted", "Every feature is off. Turn Quartz back on to change settings."), turnOn);
  pages.append(cover);
  const band = el("div", "qz-band");
  const tip = el("div", "qz-tip");
  tip.setAttribute("role", "tooltip");
  const toastEl = el("div", "qz-toast");
  toastEl.setAttribute("role", "status");
  panel.append(top, pages, tabs, band, rail, tip, toastEl);
  stage.append(panel);

  /* Language: every text node and label attribute is looked up by its English
     text (TextLocalization.RefreshAll in game). Keys and translations come from
     the mod's Lang files; anything without a key stays English, like the game. */
  const LANG = window.QZ_LANG || { langs: [["en-US", "English"]], keys: {} };
  const PATS = Object.entries(LANG.keys).filter(([e]) => /\{\d+\}/.test(e)).map(([e, k]) => [
    new RegExp(`^${e.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{\d+\}/g, "(.+)")}$`, "s"), k, [...e.matchAll(/\{(\d+)\}/g)].map((m) => m[1])
  ]);
  let lang = "en-US";
  function tr(text) {
    const t = LANG[lang];
    if (!t || !text) return text;
    const k = LANG.keys[text];
    if (k) return t[k] ?? text;
    for (const [re, key, order] of PATS) {
      const m = t[key] && re.exec(text);
      if (m) return t[key].replace(/\{(\d+)\}/g, (all, n) => (order.includes(n) ? tr(m[order.indexOf(n) + 1]) : all));
    }
    return text;
  }
  const TR_ATTRS = ["data-tip", "aria-label", "placeholder"];
  const shownText = new WeakMap();
  const shownAttr = new WeakMap();
  const frozen = (n) => !!n?.closest?.(".qz-ke, .qz-kvchip, .qz-prow > span");
  function trNode(n) {
    if (n.nodeType === 3) {
      if (!n.data.trim() || frozen(n.parentElement)) return;
      let r = shownText.get(n);
      if (!r || r.shown !== n.data) shownText.set(n, (r = { en: n.data }));
      r.shown = tr(r.en);
      if (n.data !== r.shown) n.data = r.shown;
      return;
    }
    if (n.nodeType !== 1 || frozen(n)) return;
    let rs = shownAttr.get(n);
    if (!rs) shownAttr.set(n, (rs = {}));
    for (const a of TR_ATTRS) {
      const v = n.getAttribute(a);
      if (v == null) continue;
      if (!rs[a] || rs[a].shown !== v) rs[a] = { en: v };
      rs[a].shown = tr(rs[a].en);
      if (v !== rs[a].shown) n.setAttribute(a, rs[a].shown);
    }
  }
  function localize(root) {
    trNode(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    while (w.nextNode()) trNode(w.currentNode);
  }
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "childList") m.addedNodes.forEach(localize);
      else trNode(m.target);
    }
  }).observe(panel, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: TR_ATTRS });
  const langName = ([code, native]) => `${native} (${code})`;
  function setLang(code) {
    if (!LANG.langs.some(([c]) => c === code)) return;
    lang = code;
    panel.lang = code;
    localize(panel);
  }
  setLang(new URLSearchParams(location.search).get("qzlang"));

  /* Fit the 1746x918 panel to the section; 0.85 matches the reference window. */
  const fit = () => stage.style.setProperty("--qz-scale", Math.min(0.85, stage.clientWidth / PW));
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(stage);
  fit();
  const scale = () => parseFloat(stage.style.getPropertyValue("--qz-scale")) || 1;
  const local = (e, node = panel) => {
    const r = node.getBoundingClientRect();
    const s = scale();
    return [(e.clientX - r.left) / s, (e.clientY - r.top) / s];
  };

  let toastTimer;
  function toast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1900);
  }

  /* Tooltip: Tooltip.cs shows after 0.14 s at the pointer, offset (24, 28). */
  let tipTimer;
  let tipOwner = null;
  function moveTip(e) {
    const [x, y] = local(e);
    tip.style.transform = `translate(${Math.max(0, Math.min(x + 24, PW - tip.offsetWidth))}px, ${Math.max(0, Math.min(y + 28, PH - tip.offsetHeight))}px)`;
  }
  panel.addEventListener("pointerover", (e) => {
    const owner = e.target.closest("[data-tip]");
    if (owner === tipOwner) return;
    tipOwner = owner;
    clearTimeout(tipTimer);
    tip.classList.remove("show");
    if (!owner || e.pointerType === "touch" || panel.classList.contains("no-tips")) return;
    tip.textContent = owner.dataset.tip;
    moveTip(e);
    tipTimer = setTimeout(() => tip.classList.add("show"), 140);
  });
  panel.addEventListener("pointermove", (e) => {
    if (tipOwner) moveTip(e);
  });
  panel.addEventListener("pointerleave", () => {
    tipOwner = null;
    clearTimeout(tipTimer);
    tip.classList.remove("show");
  });

  /* Widgets */
  const rowCls = (d, base) => `${base}${d.compact ? " compact" : ""}${d.dim ? " dim" : ""}`;
  const changed = (n, on) => n.classList.toggle("changed", on);

  function toggleRow(d) {
    const row = withTip(btn(rowCls(d, "qz-row qz-ring qz-toggle")), d.tip);
    row.setAttribute("role", "switch");
    const knob = el("i", "qz-knob");
    row.append(el("i", "qz-dot"), el("span", "qz-label", d.label), knob);
    let value = d.v ?? d.def;
    const sync = () => {
      row.setAttribute("aria-checked", String(value));
      changed(row, value !== d.def);
    };
    row.addEventListener("click", () => {
      value = !value;
      sync();
      knob.classList.remove("pop");
      void knob.offsetWidth;
      knob.classList.add("pop");
      d.onChange?.(value, row);
    });
    row.set = (v) => {
      value = v;
      sync();
    };
    sync();
    return row;
  }

  function sliderRow(d) {
    const row = withTip(el("div", rowCls(d, "qz-row qz-ring qz-slider")), d.tip);
    row.tabIndex = 0;
    row.setAttribute("role", "slider");
    row.setAttribute("aria-label", d.label);
    row.setAttribute("aria-valuemin", d.min);
    row.setAttribute("aria-valuemax", d.max);
    const fill = el("i", "qz-fill");
    const value = el("span", "qz-value");
    row.append(fill, el("i", "qz-dot"), el("span", "qz-label", d.label), value);
    let v = d.v ?? d.def;
    const snap = (x) => Math.min(d.max, Math.max(d.min, Math.round(x / d.step) * d.step));
    const set = (x, quiet) => {
      v = snap(x);
      const t = (v - d.min) / (d.max - d.min);
      row.style.setProperty("--v", t);
      value.textContent = fmtNum(v, d.fmt);
      row.setAttribute("aria-valuenow", v);
      row.setAttribute("aria-valuetext", value.textContent);
      changed(row, Math.abs(v - d.def) > 1e-4);
      row.classList.toggle("covered", t > 0.02);
      if (!quiet) d.onChange?.(v);
    };
    const fromPointer = (e) => {
      const r = row.getBoundingClientRect();
      set(d.min + (d.max - d.min) * Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
    };
    row.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      row.setPointerCapture(e.pointerId);
      row.classList.add("dragging");
      d.onStart?.();
      fromPointer(e);
    });
    row.addEventListener("pointermove", (e) => {
      if (row.hasPointerCapture(e.pointerId)) fromPointer(e);
    });
    const end = () => row.classList.remove("dragging");
    row.addEventListener("pointerup", end);
    row.addEventListener("pointercancel", end);
    row.addEventListener("keydown", (e) => {
      const dir = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      e.stopPropagation();
      d.onStart?.();
      set(v + dir * d.step * (e.shiftKey ? 10 : 1));
    });
    row.set = (x) => set(x, true);
    set(v, true);
    return row;
  }

  /* Dropdown: "Label: Value" header, dashes under it mark the picked option. */
  function dropRow(d) {
    const wrap = el("div", rowCls(d, "qz-drop"));
    const head = withTip(btn("qz-row qz-ring"), d.tip);
    head.setAttribute("aria-haspopup", "listbox");
    head.setAttribute("aria-expanded", "false");
    const label = el("span", "qz-label");
    const ind = el("span", "qz-ind");
    for (let n = 0; n < d.options.length; n++) ind.append(el("i"));
    head.append(el("i", "qz-dot"), label, ind, mask("triangle.png", "qz-tri"));
    const list = el("div", "qz-list");
    list.setAttribute("role", "listbox");
    wrap.style.setProperty("--open-h", `${62 + d.options.length * 50}px`);
    let value = d.v ?? d.def;
    const show = () => {
      label.replaceChildren(...(d.label ? [el("span", null, d.label), ": "] : []), el("span", null, value));
      changed(head, value !== d.def);
      const at = d.options.indexOf(value);
      [...ind.children].forEach((n, i) => n.classList.toggle("on", i === at));
    };
    const setOpen = (open) => {
      wrap.classList.toggle("open", open);
      head.setAttribute("aria-expanded", String(open));
      for (const b of list.children) b.tabIndex = open ? 0 : -1;
    };
    for (const opt of d.options) {
      const b = btn(null, opt);
      b.setAttribute("role", "option");
      b.tabIndex = -1;
      b.addEventListener("click", () => {
        value = opt;
        show();
        setOpen(false);
        head.focus();
        d.onChange?.(opt);
      });
      list.append(b);
    }
    head.addEventListener("click", () => setOpen(!wrap.classList.contains("open")));
    wrap.append(head, list);
    show();
    return wrap;
  }

  function buttonRow(d) {
    const b = withTip(btn(`${rowCls(d, "qz-row qz-ring qz-btn")}${d.kind ? ` ${d.kind}` : ""}`), d.tip);
    if (d.icon) {
      b.append(mask(d.icon, "qz-bicon"));
      b.setAttribute("aria-label", d.label);
    } else b.textContent = d.label;
    if (d.w) b.style.width = `${d.w}px`;
    if (d.hold) holdBtn(b, () => d.action(b));
    b.addEventListener("click", () => {
      if (b.dataset.held) return delete b.dataset.held;
      if (d.hold) return toast("Hold to confirm.");
      d.action ? d.action(b) : toast(d.toast || `${d.label} works in game.`);
    });
    return b;
  }

  function sectionRow(d) {
    const sec = el("div", `qz-section${d.open ? " open" : ""}${d.dim ? " dim" : ""}`);
    const head = withTip(el("div", "qz-row qz-ring"), d.tip);
    head.tabIndex = 0;
    head.setAttribute("role", "button");
    head.setAttribute("aria-expanded", String(!!d.open));
    if (d.grip) sec.classList.add("grip");
    head.append(el("span", "qz-label", d.label), mask("triangle.png", "qz-tri"));
    if (d.on != null) {
      const dot = btn("qz-sdot");
      dot.setAttribute("role", "switch");
      dot.setAttribute("aria-label", `Enable ${d.label}`);
      dot.setAttribute("aria-checked", String(d.on));
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        const on = dot.getAttribute("aria-checked") !== "true";
        dot.setAttribute("aria-checked", String(on));
        sec.classList.toggle("dim", !on);
      });
      dot.addEventListener("keydown", (e) => e.stopPropagation());
      head.append(dot);
    }
    const body = el("div", "qz-body");
    const col = el("div", "qz-col");
    renderRows(d.rows, col);
    body.append(col);
    const flip = () => {
      const open = !sec.classList.contains("open");
      sec.classList.toggle("open", open);
      head.setAttribute("aria-expanded", String(open));
    };
    head.addEventListener("click", flip);
    head.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      flip();
    });
    sec.append(head, body);
    return sec;
  }

  /* Color field: labelled swatch on the left half, hex on the right. */
  const PRESETS = ["ff9999", "ffb86b", "ffe08a", "8fe39a", "7fd8ff", "8fa8ff", "c79bff", "ff9ad5"];
  const lum = (hex) => {
    const [r, g, b] = hexRgb(hex);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  };
  function colorRow(d) {
    const frag = el("div", "qz-contents");
    const row = withTip(btn(rowCls(d, "qz-row qz-ring qz-color")), d.tip);
    row.setAttribute("aria-expanded", "false");
    const swatch = el("span", "qz-swatch", d.label);
    const hex = el("span", "qz-hex");
    row.append(el("i", "qz-dot"), swatch, hex);
    const picker = el("div", "qz-picker");
    const hue = el("div", "qz-hue");
    hue.setAttribute("role", "slider");
    hue.setAttribute("aria-label", "Hue");
    hue.tabIndex = 0;
    hue.append(el("i"));
    const presets = el("div", "qz-presets");
    picker.append(hue, presets);
    const start = (d.v ?? d.def).toLowerCase();
    const alpha = start.slice(6) || "ff";
    let sv = toHsv(hexRgb(start));
    const set = (h, fromHue) => {
      h = h.slice(0, 6);
      if (!fromHue) sv = toHsv(hexRgb(h));
      swatch.style.background = `#${h}${alpha}`;
      swatch.style.color = lum(h) > 0.62 && alpha === "ff" ? "#111" : "#fff";
      hex.textContent = `#${h}${alpha === "ff" ? "" : alpha}`.toUpperCase();
      hue.style.setProperty("--h", `${sv[0] * 100}%`);
      changed(row, h + alpha !== d.def.toLowerCase().padEnd(8, "f"));
      if (d.accent) applyAccent(h);
      d.onChange?.(h);
    };
    const setHue = (t) => {
      sv[0] = Math.min(0.999, Math.max(0, t));
      if (sv[1] < 0.05) sv = [sv[0], 0.6, Math.max(sv[2], 0.6)];
      set(rgbHex(fromHsv(sv[0], sv[1], sv[2])), true);
    };
    for (const p of PRESETS) {
      const b = btn();
      b.style.setProperty("--c", `#${p}`);
      b.setAttribute("aria-label", `#${p}`);
      b.addEventListener("click", () => set(p));
      presets.append(b);
    }
    const reset = btn("qz-row qz-ring qz-btn secondary qz-mini", "Reset");
    reset.addEventListener("click", () => set(d.def));
    presets.append(reset);
    const fromPointer = (e) => {
      const r = hue.getBoundingClientRect();
      setHue((e.clientX - r.left) / r.width);
    };
    hue.addEventListener("pointerdown", (e) => {
      hue.setPointerCapture(e.pointerId);
      fromPointer(e);
    });
    hue.addEventListener("pointermove", (e) => {
      if (hue.hasPointerCapture(e.pointerId)) fromPointer(e);
    });
    hue.addEventListener("keydown", (e) => {
      const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      setHue(sv[0] + dir / 72);
    });
    row.addEventListener("click", () => {
      const open = picker.classList.toggle("open");
      row.setAttribute("aria-expanded", String(open));
    });
    const quiet = d.onChange;
    d.onChange = null;
    set(start);
    d.onChange = quiet;
    frag.append(row, picker);
    frag.set = (h) => set(h);
    return frag;
  }

  const ICONS = { text: "i-text.png", users: "i-users.png", search: "magnifyingglass.svg" };
  function inputRow(d) {
    const row = withTip(el("label", rowCls(d, "qz-row qz-ring qz-inputrow")), d.tip);
    const input = el("input", "qz-input");
    input.value = d.value || "";
    input.placeholder = d.placeholder || d.label;
    input.setAttribute("aria-label", d.label);
    input.spellcheck = false;
    input.maxLength = d.max || 64;
    row.append(el("i", "qz-dot"), input, mask(ICONS[d.icon || "text"], "qz-input-icon"));
    input.addEventListener("input", () => {
      changed(row, input.value !== (d.value || "") && !d.noDot);
      d.onInput?.(input.value);
    });
    input.addEventListener("change", () => d.onChange?.(input.value));
    input.addEventListener("keydown", (e) => e.stopPropagation());
    row.input = input;
    return row;
  }

  function chipsRow(d) {
    const row = withTip(el("div", `qz-chips${d.cls ? ` ${d.cls}` : ""}`), d.tip);
    row.setAttribute("role", "radiogroup");
    for (const opt of d.options) {
      const b = btn("qz-chip qz-ring", opt);
      b.dataset.opt = opt;
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(opt === d.def));
      b.addEventListener("click", () => {
        for (const c of row.children) c.setAttribute("aria-checked", String(c === b));
        d.onChange?.(opt);
      });
      row.append(b);
    }
    row.set = (opt) => {
      for (const c of row.children) c.setAttribute("aria-checked", String(c.dataset.opt === opt));
    };
    return row;
  }

  /* Keybind: the value sits in a button-colored pill; click, then press keys. */
  function keybindRow(d) {
    const row = el("div", "qz-row qz-ring qz-keybind");
    const pill = btn("qz-pill-btn", d.value);
    row.append(el("i", "qz-dot"), el("span", "qz-label", d.label), pill);
    let listening = false;
    const stop = (text) => {
      listening = false;
      pill.textContent = text;
      changed(row, text !== d.value);
      row.classList.remove("listening");
    };
    pill.addEventListener("click", () => {
      listening = true;
      row.classList.add("listening");
      pill.textContent = "Press a key…";
    });
    pill.addEventListener("blur", () => listening && stop(d.value));
    pill.addEventListener("keydown", (e) => {
      if (!listening || ["Alt", "Control", "Shift", "Meta"].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") return stop("None");
      const mods = [e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Cmd"].filter(Boolean);
      stop([...mods, keyName(e.code)].join(" + "));
    });
    return row;
  }

  /* Compact stepper: label, then a red minus, the value and a red plus. */
  function stepperRow(d) {
    const row = withTip(el("div", rowCls({ ...d, compact: true }, "qz-row qz-ring qz-stepper")), d.tip);
    const minus = btn("qz-step", "−");
    const plus = btn("qz-step", "+");
    minus.setAttribute("aria-label", `Decrease ${d.label}`);
    plus.setAttribute("aria-label", `Increase ${d.label}`);
    const val = el("span", "qz-step-val");
    row.append(el("i", "qz-dot"), el("span", "qz-label", d.label), minus, val, plus);
    let v = d.v ?? d.def;
    const set = (x) => {
      v = Math.min(d.max, Math.max(d.min, Math.round(x / d.step) * d.step));
      val.textContent = fmtNum(v, d.fmt);
      changed(row, Math.abs(v - d.def) > 1e-4);
    };
    minus.addEventListener("click", () => {
      set(v - d.step);
      d.onChange?.(v);
    });
    plus.addEventListener("click", () => {
      set(v + d.step);
      d.onChange?.(v);
    });
    set(v);
    return row;
  }

  function plainRow(d) {
    const r = el("div", "qz-row qz-plain");
    r.append(el("span", "qz-label", d.label));
    return r;
  }

  function render(d) {
    switch (d.t) {
      case "toggle": return toggleRow(d);
      case "slider": return sliderRow(d);
      case "drop": return dropRow(d);
      case "button": return buttonRow(d);
      case "buttons": {
        const r = el("div", "qz-btn-row");
        for (const b of d.buttons) r.append(buttonRow(b));
        return r;
      }
      case "section": return sectionRow(d);
      case "h1": return el("div", "qz-h1", d.label);
      case "muted": return el("div", `qz-muted${d.small ? " small" : ""}`, d.label);
      case "color": return colorRow(d);
      case "input": return inputRow(d);
      case "chips": return chipsRow(d);
      case "keybind": return keybindRow(d);
      case "stepper": return stepperRow(d);
      case "plain": return plainRow(d);
      case "split": {
        const r = el("div", "qz-split");
        renderRows(d.rows, r);
        return r;
      }
      case "gutter": {
        const r = el("div", "qz-gut");
        const g = el("div", "qz-gutter");
        renderRows([d.row], r);
        renderRows(d.gut, g);
        r.append(g);
        return r;
      }
      case "custom": return d.build();
    }
    return el("div");
  }
  function renderRows(rows, into) {
    for (const d of rows.flat()) {
      if (!d) continue;
      const n = render(d);
      if (d.label && d.t !== "muted") n.dataset.find = d.label;
      into.append(n);
    }
  }

  /* Short key names, KeyViewerOverlay.KeyCodeShortLabel. */
  const KEY_NAMES = {
    ShiftLeft: "L⇧", ShiftRight: "R⇧", ControlLeft: "LCtrl", ControlRight: "RCtrl", AltLeft: "LAlt", AltRight: "RAlt",
    MetaLeft: "LWin", MetaRight: "RWin", Space: "␣", Enter: "↵", NumpadEnter: "N↵", Backspace: "Back", Tab: "⇥", CapsLock: "⇪",
    NumpadAdd: "N+", NumpadSubtract: "N-", NumpadMultiply: "N*", NumpadDivide: "N/", NumpadDecimal: "N.", NumpadEqual: "N=",
    NumLock: "NmLk", ScrollLock: "ScLk", PrintScreen: "PrtSc", Insert: "Ins", Delete: "Del", PageUp: "PgUp", PageDown: "PgDn", ContextMenu: "Menu",
    ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", Minus: "-", Equal: "=", Backslash: "\\", BracketLeft: "[",
    BracketRight: "]", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Backquote: "`", Escape: "Esc", IntlBackslash: "\\"
  };
  const keyName = (code) => KEY_NAMES[code] || code.replace(/^Key|^Digit/, "").replace(/^Numpad/, "N");

  /* Pages. Values shown are the ones in the reference screenshots. */
  const go_ = (key, i = 0) => () => go(NAV.find((c) => c.key === key), i);
  function homePage() {
    const wrap = el("div", "qz-contents");
    const card = (title, lines, to, big) => {
      const b = btn(`qz-card qz-ring${big ? " qz-stat" : ""}`);
      b.append(el("b", null, title));
      for (const l of lines) b.append(el("small", null, l));
      if (to) b.addEventListener("click", to);
      return b;
    };
    const grid = (...cards) => {
      const g = el("div", "qz-cards");
      g.append(...cards);
      return g;
    };
    const reset = el("div", "qz-card qz-reset");
    const btns = el("div", "qz-btn-row");
    for (const label of ["Reset All Settings", "Clean"]) btns.append(buttonRow({ label, kind: "secondary", toast: "Hold to confirm in game. Nothing resets in the demo." }));
    reset.append(el("b", null, "Reset"), el("small", null, "Reset puts every setting back to default. Clean also empties key layouts, panels and key lists. Feature switches, addons and other profiles stay. Restart the game after. Hold a button to confirm."), btns);
    wrap.append(
      grid(card("22/29", ["Features on"], go_("features"), true), card("0", ["Addons"], go_("features", 1), true)),
      grid(card("Key Viewer", ["on", "Rain on · speed 450 px/s"], go_("overlay", 1)), card("Key Limiter", ["Profile 1: 16 keys · limiting"], go_("gameplay"))),
      grid(card("TUF", ["30 levels installed", "UserData/Quartz/TUF/Levels"], go_("tuf")), card("Optimizer", ["Smooth GC · Fix Game Memory Leaks · Run In Background"], go_("tweaks", 2))),
      reset
    );
    return wrap;
  }

  const FEATURES = [
    ["Overlay", "monitor", "overlay", [["Overlay Core", "Shared base for every overlay: the master overlay switch and the pop-in animation.", 1, "General"], ["Key Viewer", "Shows the keys you press on screen, with counts and note rain."], ["Progress Bar", "A bar that fills up as you move through the level."], ["Combo", "Shows your current combo on screen."], ["Judgement", "Counts each judgement (Early, Perfect, Late…) on screen while you play."], ["Song Title", "Shows the song's title and artist on screen."], ["Panels", "Movable panels for stats like accuracy, BPM, deaths and time."], ["Calibration", "Offers to fix your input offset when you die, and adds decimal offsets.", 0]]],
    ["Gameplay", "gamepad", "gameplay", [["Key Limiter", "Only the keys you allow count as hits. Every other key is ignored."], ["Keyboard Chatter Blocker", "Ignores a key repeating itself too fast, so a worn switch can't double-hit."], ["Judgement Restriction", "Ends the run when you get a judgement you don't allow or drop below an accuracy.", 0], ["Countdown", "Doubles or halves the countdown before a level so it ticks at a tempo you can follow."], ["Death Limit", "Ends a No Fail run after a set number of deaths, misses or overloads.", 0], ["Auto Deafen (Discord)", "Deafens you on Discord once you get far enough into a level.", 0], ["Practice Difficulty", "Bind keys that switch difficulty and pitch instantly while practicing.", 0]]],
    ["Visuals", "image", "visuals", [["Effect Remover", "Strips level effects such as filters, flashes and decorations."], ["Hide Judgements", "Hides the judgement popups you pick, like Perfect.", 0], ["Tile Arc", "Rounds the corners where the tile path turns.", 0], ["Visual Tweaks", "Visual cleanups: planet glow, hit glow, particles, checkpoints and speed labels."], ["Planet Colors", "Recolor the planets, their tails and rings, or put an image on them."], ["Otto Icon", "Replace or recolor Otto, the auto-play icon."], ["UI Hiding", "Hides parts of the game's own HUD, with separate playing and recording setups."]]],
    ["Tweaks", "adjustmentshorizontal", "tweaks", [["Tweaks", "Small fixes: no auto-pause and no stray mouse scrolling while you play.", 1, "General"], ["Special Days", "Holiday events like Halloween and April Fools."], ["Optimizer", "Performance switches that cut stutter, memory use and GPU work."], ["Bug Fixes", "Fixes for game bugs: the editor's song pitch and Windows image paths."], ["Main Menu", "Mute or replace the menu music and change the menu rabbit's speeds."]]],
    ["Editor", "pencil", "editor", [["Editor", "Level editor helpers: selected tile readouts, BGA mode, flip and rotate, decoration previews.", 1, "Selected Tile Readout"]]],
    ["Others", "sparkles", "tuf", [["TUF", "Browse, download and play levels from TUF without leaving the game.", 1, "Levels"]]]
  ];
  function featuresPage() {
    const wrap = el("div", "qz-contents");
    const count = el("div", "qz-muted");
    const toolbar = el("div", "qz-toolbar");
    const fbox = inputRow({ label: "Filter features", icon: "search", noDot: true, onInput: () => apply() });
    const filter = fbox.input;
    let chip = "All";
    const tiles = [];
    const apply = () => {
      const q = filter.value.trim().toLowerCase();
      for (const t of tiles) t.hidden = ![t.dataset.name, tr(t.dataset.name)].some((n) => n.toLowerCase().includes(q)) || (chip === "On" && !t.on()) || (chip === "Off" && t.on());
      for (const c of wrap.querySelectorAll(".qz-fcard")) {
        const ts = [...c.querySelectorAll(".qz-tile")];
        c.hidden = !ts.some((t) => !t.hidden);
        c.querySelector(".qz-fcount").textContent = `${ts.filter((t) => t.on()).length} / ${ts.length}`;
      }
      count.textContent = `${tiles.filter((t) => t.on()).length} of ${tiles.length} on`;
    };
    toolbar.append(fbox, render(CH(["All", "On", "Off"], "All", { onChange: (v) => { chip = v; apply(); } })));
    wrap.append(count, el("div", "qz-muted", "Click a feature to turn it on or off. The gear opens its settings. Click a category name to show or hide it in the sidebar."), toolbar);
    for (const [title, icon, catKey, list] of FEATURES) {
      const card = el("div", "qz-fcard");
      const head = el("div", "qz-fhead");
      const pill = withTip(btn("qz-pill qz-ring on"), "Shows or hides this category in the sidebar. Its features stay as they are.");
      pill.setAttribute("aria-pressed", "true");
      pill.append(mask(`${icon}.svg`), el("span", null, title));
      pill.addEventListener("click", () => {
        const on = pill.classList.toggle("on");
        pill.setAttribute("aria-pressed", String(on));
        navButtons.get(catKey)?.toggleAttribute("hidden", !on);
      });
      head.append(pill, el("span", "qz-fcount"));
      const grid = el("div", "qz-tiles");
      for (const [name, desc, def = 1, page = name] of list) {
        const tile = withTip(btn("qz-tile qz-ring"), desc);
        tile.dataset.name = name;
        tile.setAttribute("role", "switch");
        tile.setAttribute("aria-checked", String(!!def));
        tile.on = () => tile.getAttribute("aria-checked") === "true";
        tile.append(el("span", null, name), mask("gear.svg", "qz-gear"));
        tile.addEventListener("click", (e) => {
          if (e.target.closest(".qz-gear") && tile.on()) {
            const cat = NAV.find((c) => c.key === catKey);
            return go(cat, Math.max(0, cat.pages.findIndex((p) => p.title === page)));
          }
          tile.setAttribute("aria-checked", String(!tile.on()));
          apply();
        });
        tiles.push(tile);
        grid.append(tile);
      }
      card.append(head, grid);
      wrap.append(card);
    }
    apply();
    return wrap;
  }

  /* TUF browser: a static sample of the list; buttons explain what they do in game. */
  const LEVELS = [
    [5, "U4", "Hello (BPM) 2021", "Camellia (かめりあ) · Nephrolepis | 2seehyun · ✓ 317 ♥ 47 · 12.0 MB", true, "#6b2a30,#d8c9c2 40%,#3b1a20"],
    [1617, "U2", "戦", "ルゼ · Tanishy · ✓ 210 ♥ 10", false, "#2a0910,#5a1020 50%,#1d0a12"],
    [11, "U1", "Mare Tranquillitatis", "Cinamoro · PLORALD · ✓ 165 ♥ 27", false, "#5c4846,#8d7a76 50%,#4a3a3a"],
    [1374, "U2", "Sub-Zer0", "Tanger · oceanic shipping and trade · ✓ 115 ♥ 4", false, "#050608,#10353a 45%,#050608"],
    [1221, "U6", "Saviour Of Speedcore", "XH · CCNekona | EviLiSdEaTh & MiFiTo · ✓ 161 ♥ 5", false, "#3a3a3e,#9a9aa0 50%,#2a2a2e"],
    [6299, "U6", "ASGORE (zsry Remix)", "Toby Fox & zsry · Isotm | YOON & 3 more · ✓ 109 ♥ 42 · 70.5 MB", true, "#7a5a20,#e0b060 50%,#5a2a10"],
    [237, "U6", "Dystopian Warriors", "Kurokotei / 黒皇帝 · CCNekona · ✓ 118 ♥ 3 · 10.0 MB", true, "#140a20,#4a2a6a 50%,#100818"],
    [52, "U4", "MAXIMUMBLASTER", "sasakure.UK · 꼴뚜 & Nephrolepis · ✓ 103 ♥ 18", false, "#1a1a2a,#5a5a8a 50%,#1a1a2a"]
  ];
  const PACKS = [
    ["community recommend levels(dcinside)", "242 levels · ♥ 11 · We Could Get More Machinegun Psystyle! (And More Genre Switches), Space of Justice", "#1a1418,#5a3a40 60%,#1a1418"],
    ["FAINT Full Collection", "24 levels · ♥ 15 · REBIRTH, humanity, the city with no wind", "#2a5a8a,#c03a7a 35%,#6a2ac0 65%,#3aa0a0"],
    ["TUFplay beta levels", "550 levels · ♥ 29 · Star Candy, LORELEI [Featured ver.], Too Spicy", "#3a2a5a,#9a7ac0 60%,#5a4a7a"],
    ["Reference Levels", "396 levels · ♥ 46 · A Dance of Fire and Ice (1-X), Diffusion (2-6), Love Letters (4-X)", "#141418,#3a3a44 60%,#18181c"],
    ["LOTY", "192 levels · ♥ 13 · BPM=RT, Blackmagik Blazing, Inferno (Nerfed)", "#0a0a0c,#2a2a30 60%,#0a0a0c"],
    ["Team AOL", "29 levels · ♥ 11 · Secret Message, S.SG, SOULBLADE", "#4a4a4c,#8a8a8c 60%,#5a5a5c"]
  ];
  function tufList(packs) {
    const wrap = el("div", "qz-contents");
    const head = el("div", "qz-tuf-head");
    head.append(el("span", "qz-h1", packs ? "Packs" : "TUF"), el("span", "qz-muted small", packs ? "Browse level packs, open one, then load its levels." : "Browse community levels, download them, then load them in the editor."));
    const bar = el("div", "qz-tuf-bar");
    bar.append(inputRow({ label: packs ? "Search packs…" : "Search levels…", icon: "search", noDot: true, compact: true }), buttonRow({ label: "Refresh", kind: "secondary", toast: "Fetches the list from TUF in game." }));
    const sorts = render(CH(packs ? ["Recent", "Name", "Levels"] : ["Recent", "Difficulty", "Clears", "Likes"], packs ? "Recent" : "Clears", { cls: "qz-tuf-sort" }));
    const dir = btn("qz-chip qz-ring", "");
    dir.append(mask("i-chevrondown.png"));
    dir.setAttribute("aria-label", "Sort direction");
    dir.addEventListener("click", () => dir.classList.toggle("flip"));
    const filters = el("div", "qz-tuf-filters");
    filters.append(sorts, dir);
    if (!packs) {
      for (const f of ["Installed", "Updates"]) {
        const b = btn("qz-chip qz-ring wide", f);
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", () => b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")));
        filters.append(b);
      }
      const gridB = btn("qz-chip qz-ring", "");
      gridB.append(mask("i-grid.png"));
      gridB.setAttribute("aria-label", "Grid view");
      gridB.addEventListener("click", () => toast("Grid view is in TUF's Settings tab in game."));
      filters.append(gridB, el("span", "qz-grow"));
      for (const f of ["Special", "Quantum"]) filters.append(buttonRow({ label: f, kind: "secondary qz-tuf-diff", toast: `Shows ${f} difficulties in game.` }));
    }
    wrap.append(head, bar, filters);
    if (!packs) {
      const range = el("div", "qz-tuf-range");
      const r1 = el("div", "qz-tuf-rlabel");
      r1.append(el("span", null, "Difficulty range"), el("span", null, "U1 — U20"));
      const track = el("div", "qz-tuf-track");
      track.append(el("i"), el("i"));
      range.append(r1, track);
      wrap.append(range);
    }
    const list = el("div", "qz-tuf-list");
    for (const item of packs ? PACKS : LEVELS) {
      const row = el("div", "qz-tuf-row");
      const bg = el("i", "bg");
      bg.style.background = `linear-gradient(90deg, ${packs ? item[2] : item[5]})`;
      const text = el("div", "txt");
      if (packs) {
        text.append(el("b", null, item[0]), el("small", null, item[1]));
      } else {
        const meta = el("div", "meta");
        meta.append(el("span", null, `#${item[0]}`), el("span", "diff", item[1]));
        if (item[4]) meta.append(el("span", "ok", "Up to date"));
        text.append(meta, el("b", null, item[2]), el("small", null, item[3]));
        const acts = el("div", "acts");
        if (item[4]) {
          const del = btn("qz-tuf-del qz-ring");
          del.setAttribute("aria-label", "Delete level");
          del.append(mask("i-trash.png"));
          del.addEventListener("click", () => toast("Deletes the downloaded level in game."));
          acts.append(del);
        }
        acts.append(buttonRow({ label: item[4] ? "Load" : "Download", toast: item[4] ? "Opens the level in the editor in game." : "Downloads the level from TUF in game." }));
        row.append(acts);
      }
      row.prepend(bg, text);
      list.append(row);
    }
    wrap.append(list);
    return wrap;
  }

  const TOURS = [
    ["Basics", "The essentials: the menu key, the sidebar, search and changing settings.", 0],
    ["Features", "Turn features on and off and open their settings.", 1],
    ["Settings & search", "Find any setting, change the menu key, language and size.", 1],
    ["Arrange overlays", "Move, resize and recover overlays on the arrange screen.", 1],
    ["Key Viewer", "Pick a layout, bind your keys and choose a look.", 1],
    ["Panels", "Show live stats like accuracy and BPM in boxes on screen.", 1],
    ["Combo", "Set up the combo counter and its pulse.", 1],
    ["Judgement", "Set up the per-hit judgement counts.", 1],
    ["Optimizer", "Switches that cut stutter and memory use.", 1],
    ["Profiles", "Keep separate sets of settings and switch between them.", 0],
    ["Import", "Copy your settings over from another mod.", 0],
    ["TUF", "Browse, download and play TUF levels in the game.", 1],
    ["Updates", "How Quartz updates itself, and how to pick a channel.", 0]
  ];
  function tourCards() {
    const g = el("div", "qz-tours");
    for (const [title, desc, done] of TOURS) {
      const c = el("div", "qz-card qz-tour");
      c.append(el("b", null, title), el("small", null, done ? "Done" : "Not taken yet"), el("small", null, desc), buttonRow({ label: "Start", toast: "Tours run in game." }));
      g.append(c);
    }
    return g;
  }

  function profileRows() {
    const wrap = el("div", "qz-contents");
    const line = (name, buttons, active) => {
      const r = el("div", `qz-prow${active ? " active" : ""}`);
      r.append(el("span", null, name));
      for (const [label, kind] of buttons) r.append(buttonRow({ label, kind, toast: `${label} works in game.` }));
      return r;
    };
    wrap.append(
      line("JeulGemi", [["Apply", "wide"]]),
      line("Refreshin", [["Apply", "wide"]]),
      el("i", "qz-gap"),
      line("Default", [["Select"], ["Export", "secondary"], ["Delete", "secondary"]]),
      line("Practice", [["Export", "secondary"]], true)
    );
    wrap.firstChild.before(el("div", "qz-h1", "Presets"));
    return wrap;
  }

  function creditsPage() {
    const box = el("div", "qz-credits");
    box.append(el("div", "qz-h1", "Credits"), el("div", "qz-muted", "In game, Credits closes the menu and rolls the credits over the title screen."));
    for (const [h, list] of [
      ["Developers", "sbrothers7 · kkitut · square3ang"],
      ["Ported work", "Decoration Preview from DecoPreview by rdzip · Settings window controls and scrolling from O5Kit and Overlayer · Tile Arc and three Optimizer patches from Iridium by Xbodwf"]
    ]) box.append(el("b", null, h), el("span", null, list));
    return box;
  }

  const KL_KEYS = ["Q", "Alpha3", "Alpha4", "T", "O", "Minus", "Equals", "Backslash", "Space", "B", "H", "Period", "A", "LeftShift", "UpArrow", "Return"];
  const OPTIMIZER = [
    ["Smooth GC", 1], ["Fix Game Memory Leaks", 1], ["Clean Heap On Load", 1], ["Boost Process Priority", 1], ["Run In Background", 1],
    ["Lossy Texture Compression", 1], ["Parallel Decoration Loading", 1], ["Show Decoration Load Progress", 1], ["Fast Bloom", 1],
    ["Skip No-Op Screen Filters", 1], ["Skip Redundant Screen Rescales", 1], ["Skip Idle Particle Updates", 1], ["Skip Idle Decoration Shader Updates", 0],
    ["Skip Idle Decoration Transform Updates", 0], ["Skip Idle Hold Updates", 0], ["Skip Empty Track Tweens", 1], ["Stop Idle Pause Camera", 1],
    ["Skip Drawing Invisible Tiles", 0], ["Low-Latency Frame Queue", 0], ["Pause Off-Screen Particles", 0], ["Cache Floor Mesh Keys", 1],
    ["Index Decoration Lookups", 1], ["Render All Hit Sounds", 1]
  ];
  const planet = (n) => [H(`Planet ${n}`), K(`Planet ${n} Color`, "ff0000"), S(`Planet ${n} Ball Opacity`, 100, 0, 100, 1, "0' %'", null, { v: 50 }), S(`Planet ${n} Tail Opacity`, 100, 0, 100, 1, "0' %'", null, { v: 0 })];

  const NAV = [
    { key: "home", title: "Home", icon: "house", group: 0, pages: [{ title: "Home", full: true, rows: [H("Home"), M(`Quartz — ${VERSION}`), X(homePage), M("Everything Quartz does is in the tabs on the left. The search box at the top finds any setting by name.")] }] },
    { key: "features", title: "Features", icon: "sparkles", group: 0, alwaysTabs: true, pages: [
      { title: "Features", full: true, rows: [H("Features"), X(featuresPage)] },
      { title: "Addons", sep: true, rows: [H("Addons"), M("Build a .qaddon with the QuartzAddon SDK and put it in UserData/Quartz/Addons, or use Add Addon. Quartz loads addons at launch. Reload reads the folder again."), X(() => {
        const r = el("div", "qz-btn-row auto");
        for (const l of ["Add Addon", "Reload Addons", "Open Folder"]) r.append(buttonRow({ label: l, toast: "Addons load in game." }));
        return r;
      }), M("No addons installed yet.")] }
    ] },
    { key: "overlay", title: "Overlay", icon: "monitor", group: 1, pages: [
      { title: "General", rows: [
        FEATURE(),
        H("General"),
        T("Overlays", true, "Master switch for every Quartz overlay: key viewer, progress bar, combo, judgements, song title and panels."),
        C("Pop-In Animation", [
          D("Direction", "Nearest Edge", ["Nearest Edge", "Left", "Right", "Top", "Bottom"]),
          D("Easing", "OutExpo", EASES),
          S("Duration", 0.5, 0.05, 2, 0.01, "0.00 s"),
          T("Slide Out on Death or Clear", true, "Overlays slide off screen when the run ends. Turn this off to keep them on screen.")
        ], { on: false, dim: true, tip: "Overlays slide in from the screen edge when a run starts, and back out when you die or clear." })
      ] },
      { title: "Key Viewer", rows: () => [X(kvPage)] },
      { title: "Progress Bar", rows: [
        FEATURE(),
        H("Progress Bar"),
        T("Pre-fill to Start Position", false, "If you start mid-chart (checkpoint or editor play), the bar starts filled up to that point.", { v: true }),
        T("Smooth Fill (Map Time)", true, "Move the bar by the chart's elapsed time, not tiles cleared. It fills smoothly instead of stepping on each tile.", { v: false }),
        D("Style", "Modern", ["Modern", "Bar", "Line"], "Modern is a floating rounded bar. Bar is split into segments. Line is a thin strip across the top or bottom of the screen."),
        H("Size"),
        S("Width", 800, 200, 1800, 1, "0 px", null, { v: 635 }),
        S("Height", 14, 2, 60, 1, "0 px", null, { v: 10 }),
        S("Top Offset", 10, 0, 200, 1, "0 px", null, { v: 14 }),
        S("Corner Rounding", 6, 0, 30, 1, "0 px", null, { v: 2 }),
        S("Outline Thickness", 1, 0, 8, 0.25, "0.## px"),
        H("Color"),
        T("Fill Color Gradient", false),
        K("Fill Color", "beffb3", null, { v: "ebcdf9" }),
        K("Background Color", "0d0d0f", null, { v: "ffffff" }),
        K("Outline Color", "6f6f6f", null, { v: "000000" }),
        ANCHOR(),
        RESET_POS()
      ] },
      { title: "Combo", rows: [
        FEATURE(),
        H("Combo"),
        T("Count Auto Hits", true, "Count auto-hit judgements (e.g. holds/repeats) toward the combo, not just manual key presses."),
        D("Break Combo On", "Non-Perfect", ["Non-Perfect", "Early / Late or worse", "Too Early / Too Late or worse", "Miss / Death"], "Choose which judgement breaks the combo. Hits better than this keep building the combo. XPerfect Combo (X Only) overrides this while active."),
        T("XPerfect Combo (X Only)", false, "Only XPerfect hits build the combo. Anything else breaks it."),
        ANCHOR(),
        FONT(),
        S("Font Size", 56, 24, 120, 1, "0 px", null, { v: 76 }),
        S("Master Size", 1, 0.25, 3, 0.01, "0.00 x"),
        H("Label"),
        T("Show Caption", true),
        I("Caption Label", "Combo", { value: "Perfect", placeholder: "Combo" }),
        S("Caption Size", 0.35, 0.1, 1.5, 0.01, "0.00 x", null, { v: 0.54 }),
        S("Caption Offset", -40, -200, 200, 1, "0 px", null, { v: -168 }),
        ...shadow("Caption", 10, -10, 0, "00000082"),
        H("Count"),
        S("Thickness", 0, -0.5, 0.5, 0.01, "0.00"),
        ...shadow("Count", 10, -10, 0, "00000082"),
        H("Animation"),
        T("No Pop Animation", false),
        S("Pulse Duration", 0.1, 0, 1, 0.01, "0.00 s", null, { v: 0.5 }),
        D("Pulse From", "Top", ["Top", "Center", "Bottom"], null, { v: "Center" }),
        S("Pop Share", 0.3, 0, 1, 0.01, "0.00", null, { v: 0 }),
        D("Pop Ease", "OutExpo", EASES, null, { v: "Linear" }),
        D("Settle Ease", "Linear", EASES, null, { v: "OutExpo" }),
        S("Count Pulse Scale", 0.2, 0, 1, 0.01, "0.00 x", null, { v: 0.38 }),
        S("Label Pulse Scale", 0.1, 0, 1, 0.01, "0.00 x", null, { v: 0.02 }),
        S("Label Pulse Offset Y", 0, -100, 100, 1, "0 px", null, { v: 35 }),
        H("Color"),
        S("Color Max Combo", 2000, 1, 5000, 1, "0"),
        T("Solid Color", false, null, { v: true }),
        T("Perfect Color (at Max)", false),
        K("Low Combo Color", "ffffff", null, { v: "dfb5ff" }),
        K("High Combo Color", "ff3838", null, { v: "b759ff" }),
        K("Perfect Color", "e2676d"),
        RESET_POS()
      ] },
      { title: "Judgement", rows: [
        FEATURE(),
        C("Judgement", [
          H("Layout"),
          ANCHOR(),
          FONT(),
          S("Font Size", 34, 11, 114, 1, "0 px"),
          S("Spacing", 5, -20, 80, 1, "0 px"),
          H("Shadow"),
          ...shadow("Text"),
          RESET_POS()
        ]),
        C("Judgement Popup Font", [FONT(), S("Font Size", 1, 0.25, 3, 0.01, "0.00 x")], { on: false, dim: true, tip: "Uses the selected font for the judgement popup on each hit (\"Perfect!\"/\"Early!\"). This is the rating text, not the counts above." })
      ] },
      { title: "Song Title", rows: [
        FEATURE(false),
        C("Song Title", [
          I("Format", "", { placeholder: "Format: use {artist} and {title}" }),
          T("Strip Rich Text", true, "Remove rich text tags (size, color, ...) and line breaks from the title."),
          ANCHOR(),
          FONT(),
          S("Font Size", 30, 8, 120, 1, "0 px"),
          S("Master Size", 1, 0.25, 3, 0.01, "0.00 x"),
          K("Text Color", "ffffff"),
          ...shadow("Title").map((d) => ({ ...d, label: d.label.replace("Title ", "") })),
          RESET_POS()
        ])
      ] },
      { title: "Panels", rows: [
        FEATURE(),
        H("Panels"),
        FONT(),
        B("Create Panel", "Adds a panel you can fill with stats in game."),
        ...["left", "right", "attempts", "timing scale"].map((name) => C(name, [
          I("Panel Name", name, { tip: "Shown on the panel while you rearrange, and as this section's title." }),
          I("Prefix", "", { tip: "Extra line shown at the top of the panel." }),
          B("+ Add Stat", "Pick a stat to add to this panel in game.", "Pick a stat to add to this panel."),
          S("Font Size", 30, 8, 120, 1, "0 px"),
          S("Line Spacing", 1, 0.5, 3, 0.01, "0.00 x"),
          T("Background Panel", false),
          T("Trim Trailing Zeros", true, "Drops trailing zeros from percentages: 95.50% shows as 95.5%, 100.00% as 100%."),
          T("Localize Stat Labels", false, "Off: this panel's stat labels stay English (X-Acc, Max X-Acc…). On: they follow the UI language."),
          ANCHOR(),
          BR(B("Reset Position", null, null, "secondary"), B("Delete Panel", "Hold to delete in game.", null, "secondary"))
        ], { grip: true, tip: "Drag to reorder. Panels higher in the list show on top when they overlap." }))
      ] }
    ] },
    { key: "gameplay", title: "Gameplay", icon: "gamepad", group: 1, pages: [
      { title: "Key Limiter", rows: [
        FEATURE(),
        H("Key Limiter"),
        T("Sync Keys to Key Limiter", true, "Replaces the Key Limiter's allowed keys with the keys shown here, and keeps them in sync when you rebind keys or switch styles."),
        D("Profile", "Profile 1", ["Profile 1"]),
        I("Profile Name", "Profile 1", { tip: "Name this profile, like \"12 Keys\"." }),
        B("Add Profile", "Adds a new key list profile in game.", null, "secondary"),
        B("Remove Profile", null, null, "secondary", { dim: true }),
        B("Add / Remove Key", null, "Press a key to add or remove it. Press Escape to cancel.", null, { dim: true }),
        B("Clear All", null, null, "secondary", { dim: true }),
        M("Key Viewer manages these keys (Sync Keys to Key Limiter is on)."),
        H("Allowed Keys"),
        ...KL_KEYS.map(P),
        H("Chart Key Limiter"),
        T("Chart Key Limiter", true, "Lets levels use a Key Limiter event and applies it while you play."),
        M("When a level has a Key Limiter event, only the keys it lists count until the next one. Your own list above still applies outside those events.")
      ] },
      { title: "Keyboard Chatter Blocker", rows: [FEATURE(), H("Keyboard Chatter Blocker"), S("Threshold (ms)", 35, 0, 100, 1, "0 ms", "A press that comes this soon after the same key was released is ignored.")] },
      { title: "Countdown", rows: [
        FEATURE(),
        H("Countdown"),
        M("Doubles or halves the countdown before a level or checkpoint until it ticks between these two tempos. The level itself keeps its timing."),
        S("Minimum Countdown Tempo", 200, 100, 1000, 1, "0 BPM"),
        S("Maximum Countdown Tempo", 350, 100, 1000, 1, "0 BPM")
      ] }
    ] },
    { key: "visuals", title: "Visuals", icon: "image", group: 1, pages: [
      { title: "Effect Remover", rows: [
        FEATURE(),
        H("Effect Remover"),
        D("Mode", "Enhanced", ["Enhanced", "Simple"]),
        T("Allow Saving in Editor", false, "The editor has the stripped chart, so saving overwrites the file and the removed effects are lost for good. Off blocks saving while Enhanced is on."),
        H("Non-DLC Events"),
        T("Filter", true), T("Advanced Filter", true), T("Decoration", false), T("Background", false), T("Camera", false), T("Repeat Event", false), T("Frame Rate", true), T("HitSound", true),
        C("Planet Events", [B("Toggle All"), T("Planet Orbit", false), T("Planet Scale", false), T("Planet Radius", false)]),
        C("Track Events", [B("Toggle All"), T("Animate Track", false), T("Move Track", false), T("Position Track", false), T("Track Color", false)]),
        H("DLC Events"),
        T("HoldSound", true), T("Hide Icon & Judgements", true),
        H("Misc"),
        T("Cap Track Opacity at 100%", true),
        T("Set Camera Zoom", false)
      ] },
      { title: "Visual Tweaks", rows: [
        FEATURE(),
        H("Visual Tweaks"),
        T("Remove All Checkpoints", false, null, { v: true }),
        T("Remove Ball Core Particles", false),
        T("Disable Tile Hit Glow", false),
        T("Remove Planet Glow", false),
        T("Show BPM On Speed Change Tiles", false, "Writes the new BPM (or speed) above or below every speed-change tile."),
        D("Speed Label Shows", "BPM", ["BPM", "Multiplier"], null, { dim: true }),
        D("Speed Label Position", "Above Tile", ["Above Tile", "Below Tile"], null, { dim: true })
      ] },
      { title: "Planet Colors", rows: [
        FEATURE(),
        H("Planet Colors"),
        T("Recolor Planets", true, null, { v: false }),
        T("Separate Tail Color", false),
        ...planet(1), ...planet(2), ...planet(3),
        H("Ring"),
        T("Recolor Ring", false, null, { v: true }),
        T("Separate Ring Color", false),
        K("Ring Color", "ffffff"),
        S("Ring Opacity", 100, 0, 100, 1, "0' %'", null, { v: 0 }),
        H("Overlay Image"),
        T("Use Overlay Image", false),
        ...[1, 2, 3].flatMap((n) => [M("No image set"), B(`Planet ${n} Overlay Image`, "Pick a PNG in game."), B(`Clear Planet ${n} Overlay`, null, null, "secondary")]),
        S("Overlay Size", 0.05, 0.01, 1, 0.001, "0.000 x")
      ] },
      { title: "Otto Icon", rows: [
        FEATURE(),
        H("Otto Icon"),
        M("Using the built-in cat"),
        B("Custom Otto Image", "Pick a PNG in game."),
        B("Use Built-in Image", null, null, "secondary"),
        T("Tint Custom Image", true),
        K("Otto Color", "ffffff", null, { v: "ff0000" }),
        T("Separate High BPM Color", false),
        S("Offset X", 0, -100, 100, 1, "0", null, { v: -10 }),
        S("Offset Y", 0, -100, 100, 1, "0", null, { v: 5 })
      ] },
      { title: "UI Hiding", rows: [
        FEATURE(),
        H("UI Hiding"),
        T("Recording Mode", false, "Switches to the Recording profile below, so you can hide more for a recording."),
        T("Use Recording Mode Shortcut", false),
        KB("Recording Mode Shortcut", "F8"),
        C("Playing Profile", ["Hide Title", "Hide Otto Icon", "Hide Level Name", "Hide Bottom Text", "Hide Progress", "Hide Judgement Text"].map((n) => T(n, false))),
        C("Recording Profile", ["Hide Title", "Hide Otto Icon", "Hide Level Name", "Hide Bottom Text", "Hide Progress", "Hide Judgement Text"].map((n) => T(n, true)))
      ] }
    ] },
    { key: "tweaks", title: "Tweaks", icon: "adjustmentshorizontal", group: 1, pages: [
      { title: "General", rows: [
        FEATURE(),
        H("General"),
        T("Disable Auto Pause", true, "With auto-play on, the game pauses by itself (e.g. when the window loses focus). This stops those auto pauses. You can still pause manually."),
        T("Block Scroll While Playing", true, "Ignores the mouse wheel while you play, so a stray scroll can't change anything mid-run.")
      ] },
      { title: "Special Days", rows: [
        FEATURE(),
        H("Special Days"),
        M("Turn the game's seasonal events on or off regardless of the date. Changes show after the next scene load."),
        D("Halloween", "By date", ["By date", "Always on", "Always off"]),
        D("April Fools", "By date", ["By date", "Always on", "Always off"])
      ] },
      { title: "Optimizer", rows: [FEATURE(), H("Optimizer"), ...OPTIMIZER.map(([n, on]) => T(n, false, null, { v: !!on }))] },
      { title: "Bug Fixes", rows: [
        FEATURE(),
        H("Bug Fixes"),
        T("Fix Editor Song Pitch", true, "When a playtest in the editor ends, for example when you die, the game resets the song pitch and drops everything after the hundreds, so 120% turns into 100% and 50% into 0%. This keeps your level's real pitch."),
        T("Fix Windows Image Paths", true, "Levels made on Windows sometimes point to images with \\ in the path, which macOS and Linux can't find, so decorations and backgrounds go missing. This reads \\ as / so they load.")
      ] },
      { title: "Main Menu", rows: [
        FEATURE(),
        H("Main Menu"),
        T("Disable Menu Music", false, null, { v: true }),
        M("Using the game's menu music"),
        B("Custom Menu Music", "Pick an audio file in game."),
        B("Use Default Music", null, null, "secondary"),
        T("Custom Menu BPM", false),
        S("Slow BPM", 100, 30, 600, 1, "0 BPM"),
        S("High BPM", 200, 30, 600, 1, "0 BPM")
      ] }
    ] },
    { key: "editor", title: "Editor", icon: "pencil", group: 1, pages: [
      { title: "Selected Tile Readout", rows: [FEATURE(), H("Selected Tile Readout"), T("Show selected tiles' angle", true), T("Show selected tiles' beats", false), T("Show selected tile count", false), T("Show selected tiles' duration (seconds)", false), T("Don't count the last tile in timing", false)] },
      { title: "BGA Mod", rows: [FEATURE(), H("BGA Mod"), T("Hide tiles and planets", false), T("Hide tile decorations", false, "Also hides decorations attached to tiles while BGA Mod hides the level. Background and camera-anchored decorations stay visible."), T("Hide planet decorations", false)] },
      { title: "Flip & Rotate Tiles", rows: [
        FEATURE(),
        H("Flip & Rotate Tiles"),
        T("Adjust Position Track when flipping", false),
        T("Adjust Position Track when rotating", false),
        T("Use a custom rotation angle", false, "The rotate shortcut turns the selected tiles by the angle below instead of 90°. The 180° shortcut always stays 180°."),
        S("Rotation angle", 90, 1, 359, 1, "0°", null, { dim: true }),
        H("Shortcuts"),
        ...["Ctrl + L — Flip selection horizontally", "Ctrl + Shift + L — Flip selection vertically", "Ctrl + , — Rotate selection counterclockwise", "Ctrl + . — Rotate selection clockwise", "Ctrl + / — Rotate selection 180°"].map((s) => M(s))
      ] },
      { title: "Decoration Preview", rows: [FEATURE(), H("Decoration Preview"), T("Preview decoration images in the list", false), M("Ported from DecoPreview by rdzip, licensed under the GNU GPL v3.")] }
    ] },
    { key: "tuf", title: "TUF", icon: "planet", group: 1, pages: [
      { title: "Levels", full: true, rows: [X(() => tufList(false))] },
      { title: "Packs", full: true, rows: [X(() => tufList(true))] },
      { title: "Settings", rows: [
        FEATURE(),
        H("Settings"),
        T("Level Previews", true),
        T("Grid View", false),
        H("Level Library"),
        M("30 level(s) · 1.9 GB", { small: true }),
        M("UserData/Quartz/TUF/Levels", { small: true }),
        B("Open Levels Folder", "Opens the folder in game.", null, "secondary"),
        B("Change Levels Folder", "Pick a folder in game.", null, "secondary"),
        B("Use the Default Folder", null, null, "secondary")
      ] }
    ] },
    { key: "profiles", title: "Profiles", icon: "users", group: 2, pages: [{ title: "Profiles", rows: [
      H("Profiles"),
      M("All your settings live in the active profile. Before updating the mod by hand, export your profile. If UserData gets replaced, import it back."),
      G(I("Profile Name", "", { icon: "users" }), B("Add Profile", "Adds a profile in game.")),
      X(() => {
        const r = el("div", "qz-btn-row auto");
        r.append(buttonRow({ label: "Import", toast: "Imports a profile file in game." }), buttonRow({ label: "Open Folder", kind: "secondary" }), buttonRow({ label: "Recalibrate Display", kind: "secondary" }));
        return r;
      }),
      X(profileRows)
    ] }] },
    { key: "import", title: "Import", icon: "book", group: 2, pages: [{ title: "Import", rows: [
      H("Import from other mods"),
      M("Bring your settings over from another ADOFAI mod. Quartz reads each supported mod loaded through Unity Mod Manager and copies what it can. Your other settings stay as they are."),
      G(X(() => el("div", "qz-gut-spacer")), B("Rescan", "Looks for supported mods in game.", null, "secondary", { w: 114 })),
      X(() => {
        const r = el("div", "qz-prow");
        r.append(el("span", null, "TUFReplay"), el("small", null, "Can't import"));
        return r;
      })
    ] }] },
    { key: "tutorial", title: "Tutorial", icon: "questionmarkcircle", group: 2, pages: [{ title: "Tutorial", full: true, rows: [
      H("Tutorial"),
      M("Short guided tours, one part of Quartz at a time. Skip or Esc ends a tour whenever you like."),
      X(() => {
        const r = el("div", "qz-gutpad");
        r.append(toggleRow(T("Show Page Tips", true, "The first time you open a page, a short tour of it starts by itself. Turn this off to stop them.", { v: false })));
        return r;
      }),
      X(tourCards)
    ] }] },
    { key: "settings", title: "Settings", icon: "gear", group: 2, pages: [{ title: "Settings", rows: [
      H("Language"),
      G(D(null, langName(LANG.langs[0]), LANG.langs.map(langName), null, { v: langName(LANG.langs.find(([c]) => c === lang) || LANG.langs[0]), onChange: (v) => setLang(LANG.langs.find((l) => langName(l) === v)[0]) }), B("Reload", "Reloads the translation files in game.", null, null, { w: 114 })),
      H("Quartz"),
      T("Show Quartz Settings at Startup", false),
      T("Block game inputs while menu is open", true),
      KB("Toggle Menu Keybind", "Alt + K"),
      M("Right-click a toggle to give it its own hotkey. Press Esc while binding to clear it."),
      T("Show Tooltip", true, "This is a tooltip.", { onChange: (v) => panel.classList.toggle("no-tips", !v) }),
      T("Middle-click to set as default", true, "Middle-click a setting to reset it to its default.\nSettings with a small dot at the top-left support this."),
      T("Wide color picker", false, "Puts the color picker side by side instead of stacked. Handy when the window is too short for the tall picker."),
      S("UI Scale", 1, 0.8, 1.6, 0.01, "0.00 x", null, { v: 0.85 }),
      S("Scroll Speed", 80, 20, 300, 1, "0 px"),
      S("Scroll Sensitivity", 1, 0.1, 3, 0.01, "0.00 x", "How far the page follows the mouse when you drag to scroll with Shift held."),
      T("Scroll Easing", true, "Glide to the new position when scrolling instead of jumping."),
      S("Window Opacity", 100, 20, 100, 1, "0' %'", "Transparency of the settings window.", { onChange: (v) => { panel.style.opacity = v / 100; } }),
      D("Sidebar", "Auto (Show on Hover)", ["Auto (Show on Hover)", "Show Always", "Hide Always"], null, { onChange: (v) => {
        panel.classList.toggle("rail-show", v === "Show Always");
        panel.classList.toggle("rail-hide", v === "Hide Always");
      } }),
      K("Accent Color", ACCENT, "Recolors the whole Quartz UI. Middle-click to reset.", { accent: true }),
      H("Updates"),
      D(null, "Alpha", ["Stable", "Beta", "Alpha"], "Which builds you get when updating. Alpha gets new builds first."),
      B("Check for Updates", null, null, null, { action: (b) => { b.nextSibling.textContent = "You're up to date."; } }),
      M(""),
      H("Network"),
      T("Use Proxy", false, "Sends every connection Quartz makes through an HTTP proxy."),
      I("Proxy Address", ""),
      I("Username (optional)", ""),
      I("Password (optional)", ""),
      M("HTTP proxies only, as host:port (for example 127.0.0.1:8080). The password is stored as plain text."),
      B("Test Connection", "Tests the connection in game."),
      H("Font"),
      D(null, "Default (Maplestory Bold)", ["Default (Maplestory Bold)", "godoMaum (ADOFAI)", "＋  Add custom font…"]),
      S("Font Size", 1, 0.5, 2, 0.01, "0.00 x"),
      S("Line Spacing", 1, 0.5, 2, 0.01, "0.00 x"),
      H("Settings Window Font"),
      D(null, "Default (SUIT)", ["Default (SUIT)", "Same as overlay font", "Default (Maplestory Bold)", "godoMaum (ADOFAI)"], "Font for Quartz's own settings window. Default is SUIT. \"Same as overlay font\" follows the Font picker above."),
      S("Font Size", 1, 0.5, 2, 0.01, "0.00 x"),
      S("Line Spacing", 1, 0.5, 2, 0.01, "0.00 x")
    ] }] },
    { key: "credits", title: "Credits", icon: "star", group: 2, pages: [{ title: "Credits", rows: [X(creditsPage)] }] }
  ];

  /* ---------- Key Viewer: Quick Setup, the live preview and the layout editor ----------
     Mirrors PageKeyViewer.* and Editor/Kv*.cs. A layout is a list of elements in
     layout pixels; tabs hold hand or foot layouts. */
  const hx = (r, g, b, a = 1) => [r, g, b, Math.round(a * 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
  const THEMES = {
    Quartz: [hx(255, 60, 60, 0.196), "ffffffff", "ff0000ff", "ffffffff", "ffffffff", "000000ff", "ff0000", "ffffff"],
    Purple: [hx(143, 60, 255, 0.196), "ffffffff", "8d3effff", "ffffffff", "ffffffff", "000000ff", "8320db", "ffffff"],
    Ocean: [hx(40, 140, 255, 0.2), hx(220, 240, 255), hx(60, 160, 255), "ffffffff", "ffffffff", hx(10, 30, 60), "3ca0ff", "bee3ff"],
    Mint: [hx(40, 210, 150, 0.2), hx(225, 255, 240), hx(50, 220, 160), "ffffffff", "ffffffff", hx(10, 50, 35), "32dca0", "c8ffe8"],
    Dark: [hx(46, 46, 47, 0.9), hx(121, 121, 121, 0.9), hx(113, 113, 113, 0.9), hx(255, 255, 255, 0.9), hx(121, 121, 121, 0.9), "ffffffff", "ffffff", "9a9a9a"],
    Light: [hx(255, 255, 255, 0.85), hx(40, 40, 40), hx(200, 200, 200), hx(40, 40, 40), hx(40, 40, 40), "ffffffff", "ffffff", "d0d0d0"]
  };
  const themeColors = (name, base) => THEMES[name] || [`${base}32`, "ffffffff", `${base}ff`, "ffffffff", "ffffffff", "000000ff", base, "ffffff"];
  const STYLE_KEYS = ["bg", "bgP", "bd", "bdP", "fc", "fcP"];
  const rgba = (h) => `#${h.length === 6 ? `${h}ff` : h}`;

  /* Stock layouts, KeyViewerOverlay.Layout.cs: 50 px keys, 4 px gaps, 54 px rows. */
  const UNITY = { 113: "KeyQ", 51: "Digit3", 52: "Digit4", 116: "KeyT", 111: "KeyO", 45: "Minus", 61: "Equal", 92: "Backslash", 32: "Space", 98: "KeyB", 104: "KeyH", 46: "Period", 97: "KeyA", 304: "ShiftLeft", 273: "ArrowUp", 13: "Enter", 44: "Comma", 303: "ShiftRight", 110: "KeyN", 103: "KeyG", 109: "KeyM", 107: "KeyK" };
  const SLOTS = {
    8: [113, 51, 52, 116, 111, 45, 61, 92],
    10: [113, 51, 52, 116, 111, 45, 61, 92, 32, 104],
    12: [113, 51, 52, 116, 111, 45, 61, 92, 32, 98, 104, 46],
    14: [113, 51, 52, 116, 111, 45, 61, 92, 32, 98, 104, 46, 97, 304],
    16: [113, 51, 52, 116, 111, 45, 61, 92, 32, 98, 104, 46, 97, 304, 273, 13],
    20: [113, 51, 52, 116, 111, 45, 61, 92, 32, 98, 104, 44, 97, 304, 303, 13, 110, 103, 109, 107]
  };
  const BACK16 = [12, 13, 9, 8, 10, 11, 14, 15];
  /* KvPresets.Generate24KeyTab: the 16 key layout, a third row of Z X C V N M G K
     under it (rain 3), and the stats pushed one row down. */
  const THIRD_ROW = ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyN", "KeyM", "KeyG", "KeyK"];
  /* KvPresets.Full108Slots: [code, column, row from the top, width in columns]. */
  const run = (row, col, codes) => codes.map((c) => {
    const [code, wu = 1] = [].concat(c);
    const slot = [code, col, row, wu];
    col += wu;
    return slot;
  });
  const keysOf = (prefix, chars) => chars.split("").map((c) => prefix + c);
  const FULL108 = [
    ...run(0, 0, ["Escape"]), ...run(0, 2, ["F1", "F2", "F3", "F4"]), ...run(0, 6.5, ["F5", "F6", "F7", "F8"]),
    ...run(0, 11, ["F9", "F10", "F11", "F12", "PrintScreen", "ScrollLock", "Pause"]),
    ...run(1, 0, ["Backquote", ...keysOf("Digit", "1234567890"), "Minus", "Equal", ["Backspace", 2]]),
    ...run(2, 0, [["Tab", 1.5], ...keysOf("Key", "QWERTYUIOP"), "BracketLeft", "BracketRight", ["Backslash", 1.5]]),
    ...run(3, 0, [["CapsLock", 1.75], ...keysOf("Key", "ASDFGHJKL"), "Semicolon", "Quote", ["Enter", 2.25]]),
    ...run(4, 0, [["ShiftLeft", 2.25], ...keysOf("Key", "ZXCVBNM"), "Comma", "Period", "Slash", ["ShiftRight", 2.75]]),
    ...run(5, 0, [["ControlLeft", 1.25], ["MetaLeft", 1.25], ["AltLeft", 1.25], ["Space", 6.25], ["AltRight", 1.25], ["MetaRight", 1.25], ["ContextMenu", 1.25], ["ControlRight", 1.25]]),
    ...run(1, 19, ["Insert", "Home", "PageUp"]), ...run(2, 19, ["Delete", "End", "PageDown"]), ...run(4, 20, ["ArrowUp"]), ...run(5, 19, ["ArrowLeft", "ArrowDown", "ArrowRight"]),
    ...run(1, 22, ["NumLock", "NumpadDivide", "NumpadMultiply", "NumpadSubtract"]), ...run(2, 22, ["Numpad7", "Numpad8", "Numpad9", "NumpadAdd"]),
    ...run(3, 22, ["Numpad4", "Numpad5", "Numpad6"]), ...run(4, 22, ["Numpad1", "Numpad2", "Numpad3"]), ...run(5, 22, [["Numpad0", 2], "NumpadDecimal"]), ...run(4, 25, ["NumpadEnter"])
  ];
  const TALL108 = new Set(["NumpadAdd", "NumpadEnter"]);
  const GAP108 = 6;

  let nextId = 0;
  const nid = () => `e${++nextId}`;
  const baseStyle = (theme) => {
    const c = themeColors(theme.name, theme.base);
    return { bg: c[0], bgP: c[1], bd: c[2], bdP: c[3], fc: c[4], fcP: c[5] };
  };
  const RAIN3 = "ff00ff";
  const mkKey = (x, y, w, h, code, theme, row = 0) => ({
    id: nid(), kind: "key", x, y, w, h, code, label: "", ...baseStyle(theme), radius: 8, bw: 2, fs: 18, cOn: true, cAlign: "bottom", cFs: 14, cGap: 6,
    rain: row === 2 ? RAIN3 : themeColors(theme.name, theme.base)[row ? 7 : 6], count: 0
  });
  const mkStat = (x, y, w, h, stat, theme) => ({
    id: nid(), kind: "stat", x, y, w, h, stat, label: stat === "kps" ? "KPS" : "Total", ...baseStyle(theme), radius: 8, bw: 2, fs: 16, cOn: true, cAlign: "right", cFs: 16, cGap: 6, count: 0
  });
  /* gap null = the preset's own spacing (4 px, or 6 px for 108 keys). */
  function stockLayout(n, gap, theme) {
    if (n === 108) return fullLayout(gap ?? GAP108, theme);
    gap ??= 4;
    const pitch = 50 + gap;
    const X = (c) => c * pitch;
    const span = (c) => 50 * c + gap * (c - 1);
    const els = [];
    const codeFor = (slot) => UNITY[(SLOTS[n] || SLOTS[16])[slot]];
    if (n === 24) {
      const base = stockLayout(16, gap, theme);
      for (const e of base) if (e.kind === "stat") e.y += pitch;
      return [...base, ...THIRD_ROW.map((code, i) => mkKey(X(i), pitch * 2, 50, 50, code, theme, 2))];
    }
    for (let i = 0; i < 8; i++) els.push(mkKey(X(i), 0, 50, 50, codeFor(i), theme));
    const row2 = (slots, cols, w = 50) => slots.forEach((s, i) => els.push(mkKey(X(cols[i]), pitch, w === 50 ? 50 : span(2), 50, codeFor(s), theme, 1)));
    const statsWide = (y) => els.push(mkStat(0, y, span(4), 30, "kps", theme), mkStat(X(4), y, span(4), 30, "total", theme));
    const statsSide = (y) => els.push(mkStat(0, y, span(2), 50, "kps", theme), mkStat(X(6), y, span(2), 50, "total", theme));
    const bottomCount = () => els.forEach((e) => { if (e.kind === "stat") e.cAlign = "bottom"; });
    if (n === 8) statsWide(pitch);
    if (n === 10) {
      row2([8, 9], [2, 4], 2);
      statsSide(pitch);
      bottomCount();
    }
    if (n === 12) {
      row2([9, 8, 10, 11], [2, 3, 4, 5]);
      statsSide(pitch);
      bottomCount();
    }
    if (n === 14) {
      row2([8, 9, 10, 11, 12, 13], [1, 2, 3, 4, 5, 6]);
      statsSide(pitch * 2);
    }
    if (n === 16 || n === 20) {
      row2(BACK16, [0, 1, 2, 3, 4, 5, 6, 7]);
      if (n === 16) statsWide(pitch * 2);
      else {
        [17, 16, 18, 19].forEach((s, i) => els.push(mkKey(X(2 + i), pitch * 2, 50, 50, codeFor(s), theme, 2)));
        statsSide(pitch * 2);
      }
    }
    return els;
  }
  /* KvPresets.Generate108KeyTab: no counters and no rain on the keys; the nav and
     numpad columns are pulled four columns left; KPS and Total sit under the board. */
  function fullLayout(gap, theme) {
    const p = 50 + gap;
    const els = FULL108.map(([code, col, row, wu]) => Object.assign(
      mkKey(col * p - (col >= 19 ? 4 * p : 0), row * p, wu * p - gap, TALL108.has(code) ? 2 * p - gap : 50, code, theme),
      { cOn: false, noRain: true }));
    const y = 5 * p + 50 + 12;
    els.push(mkStat(2 * p, y, 3 * p - gap, 30, "kps", theme), mkStat(5 * p, y, 3 * p - gap, 30, "total", theme));
    return els;
  }
  const FOOT_CODES = ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyN", "KeyM", "Comma", "Slash", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8"];
  function footLayout(n, hand, theme) {
    const b = bounds(hand);
    const row1 = Math.min(n, 8);
    const rowW = (k) => k * 30 + (k - 1) * 6;
    const els = [];
    for (let i = 0; i < n; i++) {
      const r = i < 8 ? 0 : 1;
      const inRow = r ? n - 8 : row1;
      const x0 = b.x + (b.w - rowW(inRow)) / 2;
      const k = mkKey(x0 + (i % 8) * 36, b.y + b.h + 12 + r * 40, 30, 30, FOOT_CODES[i], theme);
      Object.assign(k, { fs: 13, cFs: 10, countInTotal: false, noRain: true });
      els.push(k);
    }
    return els;
  }
  function bounds(els) {
    if (!els.length) return { x: 0, y: 0, w: 0, h: 0 };
    const x = Math.min(...els.map((e) => e.x));
    const y = Math.min(...els.map((e) => e.y));
    return { x, y, w: Math.max(...els.map((e) => e.x + e.w)) - x, h: Math.max(...els.map((e) => e.y + e.h)) - y };
  }
  const keyCount = (t) => t.els.filter((e) => e.kind === "key").length;

  const kv = {
    tabs: [],
    hand: "custom-quartz",
    foot: null,
    edit: "custom-quartz",
    theme: { name: "Quartz", base: "8d3eff" },
    gap: null,
    view: "quick",
    s: { outside: true, scale: 1, footScale: 1, rain: true, reverse: false, speed: 450, height: 200, fade: 60, counter: true, outline: true, kps: true, total: true }
  };
  kv.tabs.push({ id: "custom-quartz", name: "Quartz", n: 16, els: stockLayout(16, kv.gap, kv.theme) });
  const tabById = (id) => kv.tabs.find((t) => t.id === id);
  const editTab = () => tabById(kv.edit) || tabById(kv.hand);
  const shownEls = () => [...(tabById(kv.hand)?.els || []), ...(kv.foot ? tabById(kv.foot)?.els || [] : [])];
  const uniqueName = (name) => {
    let n = name;
    for (let i = 2; kv.tabs.some((t) => t.name === n); i++) n = `${name} ${i}`;
    return n;
  };
  const newTabId = () => `custom-${Date.now()}${kv.tabs.length}`;

  /* History: whole-document snapshots, 50 deep (KvHistory.cs). Bursts of the same
     edit (a slider drag, held arrow keys) coalesce into one step. */
  const hist = { undo: [], redo: [], key: null, t: 0 };
  const snapshot = () => JSON.stringify({ tabs: kv.tabs, hand: kv.hand, foot: kv.foot, edit: kv.edit, theme: kv.theme, gap: kv.gap });
  function record(key) {
    const now = performance.now();
    if (key && key === hist.key && now - hist.t < 600) {
      hist.t = now;
      return;
    }
    hist.key = key;
    hist.t = now;
    hist.undo.push(snapshot());
    if (hist.undo.length > 50) hist.undo.shift();
    hist.redo.length = 0;
  }
  function stepHistory(from, to) {
    if (!from.length) return false;
    to.push(snapshot());
    Object.assign(kv, JSON.parse(from.pop()));
    hist.key = null;
    for (const id of [...cv.sel]) if (!editTab().els.some((e) => e.id === id)) cv.sel.delete(id);
    refresh();
    return true;
  }
  const undo = () => stepHistory(hist.undo, hist.redo) || toast("Nothing to undo yet.");
  const redo = () => stepHistory(hist.redo, hist.undo);

  /* Element rendering, shared by the canvas and the preview (KvCanvasView.cs). */
  function paintEl(n, e, pressed, count) {
    const p = pressed && !n.ghost;
    const bg = p ? (e.actT ? "00000000" : e.bgP) : e.idleT ? "00000000" : e.bg;
    const s = n.style;
    s.left = `${e.x}px`;
    s.top = `${e.y}px`;
    s.width = `${e.w}px`;
    s.height = `${e.h}px`;
    s.background = e.bgGrad && !p ? `linear-gradient(${e.bgAngle ?? 90}deg, ${rgba(e.bg)}, ${rgba(e.bg2 || e.bgP)})` : rgba(bg);
    s.borderWidth = `${e.bw ?? 3}px`;
    s.borderColor = rgba(p ? e.bdP : e.bd);
    s.borderRadius = `${e.radius ?? 10}px`;
    s.color = rgba(p ? e.fcP : e.fc);
    s.fontSize = `${e.fs}px`;
    s.fontWeight = e.bold === false ? 500 : 800;
    s.fontStyle = e.italic ? "italic" : "";
    s.textDecoration = [e.underline && "underline", e.strike && "line-through"].filter(Boolean).join(" ");
    s.transform = p && e.pressScale && e.pressScale !== 100 ? `scale(${e.pressScale / 100})` : "";
    s.zIndex = "";
    n.classList.toggle("hid", !!e.hidden);
    n.dataset.align = e.cPlace === "outside" ? "out" : e.cAlign;
    s.setProperty("--gap", `${e.cGap ?? 6}px`);
    const label = n.firstChild;
    const ctr = n.lastChild;
    label.textContent = e.showLabel === false ? "" : (p && e.pressedText) || e.label || (e.kind === "key" ? (e.code ? keyName(e.code) : "?") : e.kind === "stat" ? e.stat : e.kind === "graph" ? "Graph" : "image");
    label.hidden = e.showLabel === false;
    const showCount = e.cOn !== false && kv.s.counter && (e.kind === "key" || e.kind === "stat");
    ctr.hidden = !showCount;
    ctr.textContent = count ?? 0;
    ctr.style.fontSize = `${e.cFs ?? 16}px`;
    ctr.style.color = e.cFill ? rgba(e.cFill) : "";
  }
  function drawEl(e, count, pressed) {
    const n = el("div", `qz-ke ${e.kind}`);
    n.append(el("span", "lbl"), el("span", "ctr"));
    n.dataset.id = e.id;
    paintEl(n, e, pressed, count);
    return n;
  }

  /* Live preview: lights keys, counts presses and drops rain (KvQuickPreview.cs). */
  const live = { counts: new Map(), down: new Set(), stamps: [], notes: [], bindAt: -1, bindOrder: [], boxes: [] };
  function previewBox(cls, withRain) {
    const well = el("div", cls);
    const content = el("div", "qz-pv-content");
    well.append(content);
    const box = { well, content, rain: withRain, nodes: new Map() };
    live.boxes.push(box);
    new ResizeObserver(() => layoutPreview(box)).observe(well);
    return box;
  }
  function layoutPreview(box) {
    const els = shownEls().filter((e) => !e.hidden);
    box.content.replaceChildren();
    box.nodes.clear();
    for (const e of els) {
      const n = drawEl(e, box.rain ? live.counts.get(e.id) || 0 : 0, box.rain && live.down.has(e.code));
      if (!box.rain) n.lastChild.hidden = true;
      box.content.append(n);
      box.nodes.set(e.id, n);
    }
    const b = bounds(els);
    const reserve = box.rain && kv.s.rain ? kv.s.height * 0.7 : 0;
    const W = box.well.offsetWidth;
    const Hh = box.well.offsetHeight;
    if (!W || !els.length) return;
    const k = Math.min((W - 16) / b.w, (Hh - 16) / (b.h + reserve), 3);
    box.k = k;
    box.content.style.transform = `translate(${(W - b.w * k) / 2 - b.x * k}px, ${(Hh - (b.h + reserve) * k) / 2 + reserve * k - b.y * k}px) scale(${k})`;
    markBind();
  }
  const refreshPreviews = () => live.boxes.forEach(layoutPreview);
  function markBind() {
    const id = live.bindOrder[live.bindAt];
    for (const box of live.boxes) for (const [eid, n] of box.nodes) n.classList.toggle("binding", eid === id);
  }

  const kvLive = () => kv.view === "quick" && current?.cat.key === "overlay" && current.i === 1 && cover.hidden && (stage.matches(":hover") || panel.contains(document.activeElement));
  window.addEventListener("keydown", (e) => {
    if (live.bindAt >= 0 && current?.cat.key === "overlay") return bindKey(e);
    if (!kvLive() || e.repeat || e.target.matches("input") || e.ctrlKey || e.metaKey) return;
    const hits = shownEls().filter((x) => (x.code === e.code || x.ghost === e.code) && !x.hidden);
    if (!hits.length) return;
    e.preventDefault();
    live.down.add(e.code);
    const now = performance.now();
    live.stamps.push(now);
    for (const x of hits) {
      if (x.kind !== "key" || x.code !== e.code) continue;
      live.counts.set(x.id, (live.counts.get(x.id) || 0) + 1);
      if (kv.s.rain && !x.noRain && x.rainOn !== false) live.notes.push({ e: x, t0: now, t1: 0, nodes: [] });
    }
    paintLive();
  });
  window.addEventListener("keyup", (e) => {
    if (!live.down.delete(e.code)) return;
    const now = performance.now();
    for (const n of live.notes) if (n.e.code === e.code && !n.t1) n.t1 = now;
    paintLive();
  });
  function paintLive() {
    const now = performance.now();
    while (live.stamps.length && live.stamps[0] < now - 1000) live.stamps.shift();
    const els = shownEls();
    let total = 0;
    for (const e of els) if (e.kind === "key" && e.countInTotal !== false) total += live.counts.get(e.id) || 0;
    for (const box of live.boxes) {
      if (!box.rain) continue;
      for (const e of els) {
        const n = box.nodes.get(e.id);
        if (!n) continue;
        const count = e.kind === "stat" ? (e.stat === "total" ? total : live.stamps.length) : live.counts.get(e.id) || 0;
        paintEl(n, e, live.down.has(e.code) || live.down.has(e.ghost), count);
      }
    }
  }
  /* Rain: each press is a bar whose top rises at Rain Speed; its bottom leaves on release. */
  function rainTick() {
    requestAnimationFrame(rainTick);
    if (!live.notes.length && !live.stamps.length) return;
    const now = performance.now();
    const v = kv.s.speed / 1000;
    const box = live.boxes.find((b) => b.rain);
    live.notes = live.notes.filter((n) => {
      const e = n.e;
      const top = e.y - (now - n.t0) * v;
      const bot = n.t1 ? e.y - (now - n.t1) * v : e.y;
      const ceil = e.y - kv.s.height;
      if (bot <= ceil || !box) {
        n.node?.remove();
        return false;
      }
      if (!n.node || !n.node.isConnected) {
        n.node = el("i", "qz-note");
        n.node.style.background = `#${e.rain || "ffffff"}`;
        box.content.prepend(n.node);
      }
      const t = Math.max(top, ceil);
      const s = n.node.style;
      s.left = `${e.x + 2}px`;
      s.width = `${e.w - 4}px`;
      s.top = `${t}px`;
      s.height = `${Math.max(0, bot - t)}px`;
      s.opacity = Math.min(1, (bot - ceil) / Math.max(1, kv.s.fade)) * 0.8;
      return true;
    });
    if (live.stamps.length) paintLive();
  }
  requestAnimationFrame(rainTick);

  /* Bind Keys: press one key per box, left to right, top to bottom; Esc stops. */
  function startBind(button, ids) {
    const els = editTab().els.filter((e) => e.kind === "key" && (!ids || ids.includes(e.id))).sort((a, b) => a.y - b.y || a.x - b.x);
    if (!els.length) return toast("This layout has no keys yet. Pick a layout first.");
    live.bindOrder = els.map((e) => e.id);
    live.bindAt = 0;
    live.bindButton = button;
    if (button) button.textContent = "Stop Binding";
    record();
    markBind();
    toast(`Press the key for the highlighted box (1 of ${els.length}). Esc stops.`);
  }
  function stopBind(msg) {
    live.bindAt = -1;
    if (live.bindButton) live.bindButton.textContent = "Bind Keys";
    live.bindButton = null;
    markBind();
    renderCanvas();
    renderInspector();
    if (msg) toast(msg);
  }
  function bindKey(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.code === "Escape") return stopBind("Stopped. The keys you pressed so far are kept.");
    const target = editTab().els.find((x) => x.id === live.bindOrder[live.bindAt]);
    if (target) target.code = e.code;
    live.bindAt++;
    refreshPreviews();
    renderCanvas();
    if (live.bindAt >= live.bindOrder.length) {
      return stopBind(live.bindOrder.length > 1 ? "All keys bound." : "Key set.");
    }
    markBind();
    toast(`Press the key for the highlighted box (${live.bindAt + 1} of ${live.bindOrder.length}). Esc stops.`);
  }

  /* Applying a look to every key of the shown layouts (KvQuickTheme.cs). */
  function applyTheme(name) {
    record();
    kv.theme.name = name;
    const c = themeColors(name, kv.theme.base);
    for (const t of kv.tabs) for (const e of t.els) {
      if (e.kind !== "key" && e.kind !== "stat") continue;
      STYLE_KEYS.forEach((k, i) => { e[k] = c[i]; });
      e.rain = c[e.y > bounds(t.els).y + 10 ? 7 : 6];
    }
    refresh();
  }
  function relayout(gap) {
    record("gap");
    kv.gap = gap;
    const t = tabById(kv.hand);
    const fresh = stockLayout(t.n, gap, kv.theme);
    t.els.forEach((e, i) => {
      if (!fresh[i]) return;
      Object.assign(e, { x: fresh[i].x, y: fresh[i].y, w: fresh[i].w, h: fresh[i].h });
    });
    if (kv.foot) {
      const f = tabById(kv.foot);
      const moved = footLayout(f.els.length, t.els, kv.theme);
      f.els.forEach((e, i) => Object.assign(e, { x: moved[i].x, y: moved[i].y }));
    }
    refresh();
  }
  function useLayout(n, stock) {
    let t = stock ? null : kv.tabs.find((x) => !x.foot && x.n === n && !x.stock);
    if (stock) t = kv.tabs.find((x) => x.stock && x.n === n);
    if (!t) {
      record();
      t = { id: newTabId(), name: stock ? `Stock ${n} Keys` : uniqueName(`${n} Keys`), n, stock, els: stockLayout(n, kv.gap, kv.theme) };
      kv.tabs.push(t);
    }
    kv.hand = kv.edit = t.id;
    if (kv.foot) setFoot(tabById(kv.foot).els.length, true);
    cv.sel.clear();
    refresh();
    toast(`Now using ${t.name}.`);
  }
  function setFoot(n, quiet) {
    if (!quiet) record();
    kv.tabs = kv.tabs.filter((t) => !t.foot);
    kv.foot = null;
    if (n) {
      const f = { id: newTabId(), name: `${n} Foot Keys`, foot: true, n, els: footLayout(n, tabById(kv.hand).els, kv.theme) };
      kv.tabs.push(f);
      kv.foot = f.id;
    }
    if (!tabById(kv.edit)) kv.edit = kv.hand;
    if (!quiet) refresh();
  }

  /* Quick Setup page */
  const quickRefs = {};
  function countChips() {
    const r = chipsRow({ options: [8, 10, 12, 14, 16, 20, 24, 108].map((n) => `${n} Keys`), def: "16 Keys", tip: "How many keys you play with. Ghost keys with no key bound are not counted.", cls: "qz-kvq-chips", onChange: (v) => useLayout(parseInt(v, 10)) });
    quickRefs.count = r;
    return r;
  }
  function layoutCards() {
    const r = el("div", "qz-lcards");
    quickRefs.cards = r;
    return r;
  }
  function paintCards() {
    const r = quickRefs.cards;
    if (!r) return;
    const hand = tabById(kv.hand);
    r.replaceChildren();
    const mini = (t) => {
      const m = el("div", "mini");
      const b = bounds(t.els);
      const k = Math.min(170 / b.w, 48 / b.h);
      for (const e of t.els) {
        const n = el("i", e.kind);
        n.style.cssText = `left:${(e.x - b.x) * k}px;top:${(e.y - b.y) * k}px;width:${Math.max(2, e.w * k - 2)}px;height:${Math.max(2, e.h * k - 2)}px`;
        m.append(n);
      }
      m.style.width = `${b.w * k}px`;
      m.style.height = `${b.h * k}px`;
      return m;
    };
    const card = (t, label, on, click, tipText) => {
      const c = withTip(btn(`qz-lcard qz-ring${on ? " on" : ""}`), tipText);
      c.append(t ? mini(t) : mask("i-plus.png", "plus"), el("span", null, label));
      c.addEventListener("click", click);
      return c;
    };
    for (const t of kv.tabs.filter((x) => !x.foot && x.n === hand.n)) r.append(card(t, t.name, t.id === kv.hand, () => {
      kv.hand = kv.edit = t.id;
      if (kv.foot) setFoot(tabById(kv.foot).els.length, true);
      cv.sel.clear();
      refresh();
      toast(`Now using ${t.name}.`);
    }));
    if (!kv.tabs.some((x) => x.stock && x.n === hand.n)) r.append(card({ els: stockLayout(hand.n, kv.gap, kv.theme) }, `Stock ${hand.n} Keys`, false, () => useLayout(hand.n, true)));
    r.append(card(null, "+ New Layout", false, () => {
      record();
      const t = { id: newTabId(), name: uniqueName("Layout"), n: hand.n, els: stockLayout(hand.n, kv.gap, kv.theme) };
      kv.tabs.push(t);
      kv.hand = kv.edit = t.id;
      refresh();
      toast(`Added ${t.name} as a new layout. Your other layouts are kept.`);
    }, "Adds another layout with this many keys. Your other layouts stay as they are, and you can switch between them here."));
  }
  function themeRow() {
    const r = withTip(el("div", "qz-themes"), "Colors for every key: the box, its outline, its text and the rain.");
    quickRefs.themes = r;
    for (const name of [...Object.keys(THEMES), "Custom"]) {
      const b = btn("qz-theme qz-ring", name);
      b.dataset.name = name;
      const c = themeColors(name, kv.theme.base);
      b.style.setProperty("--bd", rgba(c[2]));
      b.style.setProperty("--fc", name === "Light" ? "#282828" : name === "Dark" ? "#797979" : "#fff");
      b.style.setProperty("--fill", name === "Light" ? "#fff" : name === "Dark" ? "#2e2e2f" : `color-mix(in srgb, ${rgba(c[2]).slice(0, 7)} 72%, #000)`);
      b.addEventListener("click", () => applyTheme(name));
      r.append(b);
    }
    return r;
  }
  function paintQuick() {
    const hand = tabById(kv.hand);
    quickRefs.count?.set(`${hand.n} Keys`);
    if (quickRefs.your) quickRefs.your.textContent = `Your layout: ${keyCount(hand)} keys`;
    if (quickRefs.name && document.activeElement !== quickRefs.name.input) quickRefs.name.input.value = hand.name;
    quickRefs.foot?.set(kv.foot ? `${tabById(kv.foot).els.length} Keys` : "None");
    quickRefs.themes?.querySelectorAll(".qz-theme").forEach((b) => b.classList.toggle("on", b.dataset.name === kv.theme.name));
    if (quickRefs.themes) quickRefs.themes.lastChild.style.setProperty("--fill", `color-mix(in srgb, #${kv.theme.base} 72%, #000)`);
    paintCards();
  }

  const settingsRows = () => [
    H("Display"),
    T("Show Outside Gameplay", true, "Keeps the key viewer on screen in menus too, not just while playing a level.", { compact: true }),
    S("Scale", 1, 0.2, 4, 0.01, "0.00 x", null, { compact: true }),
    S("Foot Scale", 1, 0.2, 4, 0.01, "0.00 x", "Size of the foot keys, on top of the overall size.", { compact: true }),
    D("Anchor", "Closest", ANCHORS, "Which screen corner or edge the key viewer stays pinned to when the window size changes. Closest picks it for you."),
    RESET_POS(),
    H("Rain"),
    T("Reverse Rain", false, "Rain falls down from the keys instead of rising up.", { compact: true }),
    S("Fade (px)", 60, 0, 500, 1, "0", "How far the rain takes to fade out at its far end.", { compact: true, onChange: (v) => { kv.s.fade = v; } }),
    T("Dotted Ghost Rain", false, "Draws the rain of ghost keys as a dotted line, so you can tell it apart.", { compact: true }),
    S("Ghost Rain Dot Length", 10, 1, 60, 1, "0", null, { compact: true }),
    S("Ghost Rain Gap Length", 6, 1, 60, 1, "0", null, { compact: true }),
    H("Counters"),
    B("Reset Counts", null, "Clears every key's press count and the total.", "secondary", { action: () => { live.counts.clear(); paintLive(); toast("Counts cleared."); } }),
    C("Timing", [
      T("Delayed Notes", false),
      S("Short Note Threshold", 50, 0, 2000, 1, "0 ms"),
      S("Key Display Delay", 0, 0, 9999, 1, "0 ms"),
      T("Independent Key Input", true),
      S("Minimum Lit Time", 40, 0, 500, 1, "0 ms"),
      T("Sync Keys to Key Limiter", true, "Replaces the Key Limiter's allowed keys with the keys shown here, and keeps them in sync when you rebind keys or switch styles.")
    ]),
    C("Hide Your Pattern (Tabub)", [
      T("This Tabub Is Mine", false, "Turns the Tabub cover on: a picture slides over part of the key viewer so viewers can't copy your pattern."),
      S("Hide Tabub From", 50, 0, 100, 1, "0' %'", "How far down the key viewer the picture starts covering."),
      S("Tabub Image Size", 1, 0.1, 4, 0.05, "0.00 x"),
      M("Using the built-in picture"),
      B("Custom Tabub Image", "Pick a PNG in game."),
      B("Use Built-in Image", null, null, "secondary"),
      B("Reset Tabub Position", null, null, "secondary")
    ]),
    C("Custom CSS", [M("No custom CSS"), T("Custom CSS", false), B("Import Custom CSS", "Pick a .css file in game.", "Loads a DM Note style sheet and applies it to the key viewer."), B("Clear CSS", null, null, "secondary")])
  ];

  function quickRows() {
    return [
      G(M("Pick a layout, press your keys and choose a look. That's all most players need."),
        B("Customize Layout…", null, "Opens the full layout editor: move and resize single keys, add stats, graphs and images, use several tabs, import DM Note presets. Everything you set here carries over.", null, { w: 178, action: () => setView("advanced") }),
        B("Tour", "The page tour runs in game.", "Shows you around this page.", null, { w: 50, icon: "i-questionmarkcircle.png" })),
      M("The panel below shows your layout. Press your keys to try it.", { small: true }),
      H("1. Layout"),
      X(() => (quickRefs.your = el("div", "qz-muted small"))),
      X(countChips),
      X(layoutCards),
      SPLIT(
        X(() => (quickRefs.name = inputRow({ compact: true, label: "Layout name", value: tabById(kv.hand).name, tip: "The name of the layout you're using. Type a new one and press Enter to rename it.", onChange: (v) => {
          if (!v.trim()) return;
          record();
          tabById(kv.hand).name = v.trim();
          refresh();
          toast(`Renamed to ${v.trim()}.`);
        } }))),
        B("Delete Layout", null, "Hold to delete the layout you're using. Undo Last Change brings it back.", "danger", { compact: true, hold: true, action: () => {
          const hands = kv.tabs.filter((t) => !t.foot);
          if (hands.length < 2) return toast("This is your only layout, so it can't be deleted.");
          record();
          const gone = tabById(kv.hand);
          kv.tabs = kv.tabs.filter((t) => t !== gone);
          kv.hand = kv.edit = kv.tabs.find((t) => !t.foot).id;
          refresh();
          toast(`Deleted ${gone.name}.`);
        } })
      ),
      M("Foot Keys", { small: true }),
      X(() => (quickRefs.foot = chipsRow({ options: ["None", 2, 4, 6, 8, 10, 12, 14, 16].map((n) => (n === "None" ? n : `${n} Keys`)), def: "None", tip: "Adds a row of foot-pedal keys under your hand keys. Pick None to hide it; its press counts are kept.", cls: "qz-kvq-chips", onChange: (v) => setFoot(v === "None" ? 0 : parseInt(v, 10)) }))),
      H("2. Keys"),
      B("Bind Keys", null, "Click, then press your keys one by one, left to right and top to bottom, the way they sit in the preview. Esc stops early and keeps what you pressed so far.", null, { action: (b) => (live.bindAt >= 0 ? stopBind("Stopped. The keys you pressed so far are kept.") : startBind(b)) }),
      X(() => previewBox("qz-keymap", false).well),
      H("3. Look"),
      X(themeRow),
      K("Base Color", "8d3eff", "Pick one color and the whole scheme is made from it: the box, outline, rain and text. Fine-tune each part below.", { onChange: (h) => {
        kv.theme.base = h;
        if (kv.theme.name === "Custom") applyTheme("Custom");
        else paintQuick();
      } }),
      FONT(),
      SPLIT(
        ST("Size", 1, 0.2, 4, 0.05, "0.00 x", { tip: "How big the whole key viewer is on screen." }),
        ST("Gap Between Keys", 5, 0, 30, 1, "0 px", { v: kv.gap ?? 4, tip: "Space between neighbouring keys. Wide keys stretch so the rows stay lined up.", onChange: relayout })
      ),
      T("Key Outline", true, "Draws a border around every key.", { compact: true, onChange: (on) => {
        record();
        for (const t of kv.tabs) for (const e of t.els) e.bw = on ? 2 : 0;
        refresh();
      } }),
      H("4. Rain and Counters"),
      SPLIT(
        T("Note Rain", true, "A bar rises from each key while you hold it, like falling notes in reverse.", { compact: true, onChange: (v) => { kv.s.rain = v; refreshPreviews(); } }),
        T("Press Counters", true, "Shows how many times you pressed each key.", { compact: true, onChange: (v) => { kv.s.counter = v; refresh(); } })
      ),
      SPLIT(
        ST("Rain Speed", 1000, 10, 1000, 10, "0 px/s", { v: kv.s.speed, onChange: (v) => { kv.s.speed = v; } }),
        ST("Rain Height", 200, 0, 1000, 10, "0 px", { onChange: (v) => { kv.s.height = v; refreshPreviews(); } })
      ),
      SPLIT(
        T("KPS Box", true, "The box showing your keys per second.", { compact: true, onChange: (v) => setStat("kps", v) }),
        T("Total Box", true, "The box adding up every key press.", { compact: true, onChange: (v) => setStat("total", v) })
      ),
      T("Show Outside Gameplay", true, "Keeps the key viewer on screen in menus too, not just while playing a level.", { compact: true }),
      H("Finish"),
      B("Move It on Screen", "The arrange screen opens over the game in game.", "Opens the arrange screen. Drag the key viewer where you want it, or a corner to resize it."),
      SPLIT(
        B("Undo Last Change", null, "Takes back the last change made on this page, such as a new layout or theme. Ctrl+Z does the same.", "secondary", { action: undo }),
        B("Customize Layout…", null, "Opens the full layout editor: move and resize single keys, add stats, graphs and images, use several tabs, import DM Note presets. Everything you set here carries over.", "neutral", { action: () => setView("advanced") })
      ),
      C("Advanced Settings", [M("Fine-tuning most players never need. Everything here keeps working the same in the layout editor."), ...settingsRows()])
    ];
  }
  function setStat(stat, on) {
    record();
    for (const t of kv.tabs) for (const e of t.els) if (e.kind === "stat" && e.stat === stat) e.hidden = !on;
    refresh();
  }

  /* Bottom band: "Your Layout" live preview under the Quick Setup page. */
  const bandCard = el("div", "qz-pv-card");
  bandCard.append(el("span", "qz-pv-cap", "Your Layout: press your keys to try it"), previewBox("qz-pv-well", true).well);
  band.append(bandCard);

  /* ---------- Layout editor (advanced view) ---------- */
  const cv = { zoom: 1, px: 0, py: 0, sel: new Set(), snap: true, hover: false, centred: false, clip: null, style: null, side: "Element" };
  const view = el("div", "qz-cv");
  view.tabIndex = 0;
  view.setAttribute("aria-label", "Layout canvas");
  const content = el("div", "qz-cv-content");
  const over = el("div", "qz-cv-over");
  const zoomBadge = el("span", "qz-cv-zoom", "100%");
  const hint = el("span", "qz-cv-hint", "Scroll, or drag with the middle or right mouse button, to pan. + and - zoom, 0 resets. Arrows nudge (Shift: 10 px), Ctrl+A selects all, Ctrl+D duplicates, Delete removes.");
  const emptyMsg = el("div", "qz-cv-empty");
  view.append(content, over, zoomBadge, hint, emptyMsg);
  const vw = () => view.offsetWidth;
  const vh = () => view.offsetHeight;

  function applyView() {
    content.style.transform = `translate(${cv.px}px, ${cv.py}px) scale(${cv.zoom})`;
    let pitch = 5 * cv.zoom;
    while (pitch * scale() < 5) pitch *= 2;
    view.style.backgroundSize = `${pitch}px ${pitch}px`;
    view.style.backgroundPosition = `${cv.px}px ${cv.py}px`;
    zoomBadge.textContent = `${Math.round(cv.zoom * 100)}%`;
    drawOverlay();
  }
  function centreView() {
    const b = bounds(editTab().els.length ? editTab().els : shownEls());
    if (!vw()) return;
    cv.px = (vw() - b.w * cv.zoom) / 2 - b.x * cv.zoom;
    cv.py = 28 - b.y * cv.zoom;
    cv.centred = true;
    applyView();
  }
  function zoomAt(z, ax = vw() / 2, ay = vh() / 2) {
    z = Math.min(4, Math.max(0.3, Math.round(z * 10) / 10));
    cv.px = ax - ((ax - cv.px) / cv.zoom) * z;
    cv.py = ay - ((ay - cv.py) / cv.zoom) * z;
    cv.zoom = z;
    applyView();
  }
  function fitView() {
    const els = editTab().els.filter((e) => !cv.sel.size || cv.sel.has(e.id));
    if (!els.length) return;
    const b = bounds(els);
    const z = Math.min(4, Math.max(0.3, Math.min((vw() - 80) / b.w, (vh() - 80) / b.h)));
    cv.zoom = z;
    cv.px = (vw() - b.w * z) / 2 - b.x * z;
    cv.py = (vh() - b.h * z) / 2 - b.y * z;
    applyView();
  }
  const resetView = () => {
    cv.zoom = 1;
    centreView();
  };

  function renderCanvas() {
    if (!content.isConnected) return;
    const t = editTab();
    const other = t.foot ? tabById(kv.hand) : kv.foot && tabById(kv.foot);
    content.replaceChildren();
    if (other) for (const e of other.els) {
      const n = drawEl(e, 0, false);
      n.ghost = true;
      n.classList.add("ghost");
      content.append(n);
    }
    for (const e of t.els) content.append(drawEl(e, 0, false));
    emptyMsg.hidden = t.els.length > 0;
    status.textContent = `${t.els.length} elements on tab "${t.id}"`;
    drawOverlay();
  }
  const selEls = () => editTab().els.filter((e) => cv.sel.has(e.id));
  function drawOverlay(guides = []) {
    over.replaceChildren();
    const z = cv.zoom;
    const box = (cls, x, y, w, h) => {
      const n = el("i", cls);
      n.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
      over.append(n);
      return n;
    };
    const sel = selEls();
    for (const e of sel) box("qz-cv-sel", cv.px + e.x * z - 3, cv.py + e.y * z - 3, e.w * z + 6, e.h * z + 6).style.borderRadius = `${(e.radius ?? 10) * z + 3}px`;
    if (sel.length === 1) {
      const e = sel[0];
      const L = cv.px + e.x * z;
      const Tt = cv.py + e.y * z;
      const R = L + e.w * z;
      const Bm = Tt + e.h * z;
      const mx = (L + R) / 2;
      const my = (Tt + Bm) / 2;
      for (const [dir, x, y] of [["nw", L, Tt], ["n", mx, Tt], ["ne", R, Tt], ["e", R, my], ["se", R, Bm], ["s", mx, Bm], ["sw", L, Bm], ["w", L, my]]) {
        const h = box(`qz-cv-handle ${dir}`, x - 9, y - 9, 18, 18);
        h.dataset.dir = dir;
      }
    }
    for (const g of guides) box("qz-cv-guide", g.x ?? 0, g.y ?? 0, g.x != null ? 1 : vw(), g.y != null ? 1 : vh());
    if (cv.marquee) {
      const m = cv.marquee;
      box("qz-cv-marquee", Math.min(m.x0, m.x1), Math.min(m.y0, m.y1), Math.abs(m.x1 - m.x0), Math.abs(m.y1 - m.y0));
    }
  }
  const toLayout = (lx, ly) => [(lx - cv.px) / cv.zoom, (ly - cv.py) / cv.zoom];
  const hitEl = (x, y) => [...editTab().els].reverse().find((e) => x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h);
  const clamp = (v) => Math.max(-8000, Math.min(8000, v));
  function select(ids) {
    cv.sel = new Set(ids);
    drawOverlay();
    renderInspector();
    syncToolbar();
  }

  /* Pointer: click selects, drag moves (snapping to neighbours and the grid),
     drag on empty space box-selects, handles resize, right/middle drag pans. */
  let drag = null;
  view.addEventListener("contextmenu", (e) => e.preventDefault());
  view.addEventListener("pointerdown", (e) => {
    view.focus({ preventScroll: true });
    const [lx, ly] = local(e, view);
    view.setPointerCapture(e.pointerId);
    if (e.button === 1 || e.button === 2) {
      e.preventDefault();
      drag = { mode: "pan", lx, ly, px: cv.px, py: cv.py };
      view.classList.add("panning");
      return;
    }
    if (e.button !== 0) return;
    const add = e.shiftKey || e.ctrlKey || e.metaKey;
    if (e.target.closest(".qz-cv-empty")) return;
    const handle = e.target.closest(".qz-cv-handle");
    if (handle) {
      const t = selEls()[0];
      drag = { mode: "resize", dir: handle.dataset.dir, lx, ly, o: { ...t }, e: t, started: true };
      record();
      return;
    }
    const [x, y] = toLayout(lx, ly);
    const hit = hitEl(x, y);
    if (hit) {
      if (add) {
        cv.sel.has(hit.id) ? cv.sel.delete(hit.id) : cv.sel.add(hit.id);
        select(cv.sel);
      } else if (!cv.sel.has(hit.id)) select([hit.id]);
      drag = { mode: "move", lx, ly, primary: hit, orig: new Map(selEls().map((s) => [s.id, [s.x, s.y]])) };
    } else {
      drag = { mode: "marquee", lx, ly, add, base: add ? new Set(cv.sel) : new Set() };
    }
  });
  view.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const [lx, ly] = local(e, view);
    const dxs = lx - drag.lx;
    const dys = ly - drag.ly;
    if (drag.mode === "pan") {
      cv.px = drag.px + dxs;
      cv.py = drag.py + dys;
      return applyView();
    }
    if (!drag.started) {
      if (Math.hypot(dxs, dys) * scale() < 5) return;
      drag.started = true;
      if (drag.mode === "move") record();
    }
    if (drag.mode === "marquee") {
      cv.marquee = { x0: drag.lx, y0: drag.ly, x1: lx, y1: ly };
      const [ax, ay] = toLayout(Math.min(lx, drag.lx), Math.min(ly, drag.ly));
      const [bx, by] = toLayout(Math.max(lx, drag.lx), Math.max(ly, drag.ly));
      const ids = editTab().els.filter((t) => t.x < bx && t.x + t.w > ax && t.y < by && t.y + t.h > ay).map((t) => t.id);
      cv.sel = new Set([...drag.base, ...ids]);
      return drawOverlay();
    }
    if (drag.mode === "move") return moveDrag(dxs / cv.zoom, dys / cv.zoom, e);
    if (drag.mode === "resize") return resizeDrag(dxs / cv.zoom, dys / cv.zoom, e);
  });
  const endDrag = () => {
    if (!drag) return;
    view.classList.remove("panning");
    if (drag.mode === "marquee") {
      if (!drag.started && !drag.add) cv.sel.clear();
      cv.marquee = null;
      select(cv.sel);
    } else if (drag.started && drag.mode !== "pan") {
      drawOverlay();
      refreshPreviews();
      renderInspector();
    }
    drag = null;
  };
  view.addEventListener("pointerup", endDrag);
  view.addEventListener("pointercancel", endDrag);
  function moveDrag(dx, dy, e) {
    if (e.shiftKey) Math.abs(dx) >= Math.abs(dy) ? (dy = 0) : (dx = 0);
    const p = drag.primary;
    const [ox, oy] = drag.orig.get(p.id);
    let nx = ox + dx;
    let ny = oy + dy;
    const guides = [];
    if (cv.snap && !e.altKey) {
      const others = [...editTab().els.filter((o) => !cv.sel.has(o.id)), ...(kv.foot && kv.edit !== kv.foot ? tabById(kv.foot).els : [])];
      const snapAxis = (pos, size, key, sizeKey, centre) => {
        let best = null;
        const lines = [[pos, 0], [pos + size / 2, size / 2], [pos + size, size]];
        const targets = [centre, ...others.flatMap((o) => [o[key], o[key] + o[sizeKey] / 2, o[key] + o[sizeKey]])];
        for (const [v, off] of lines) for (const t of targets) {
          const d = t - v;
          if (Math.abs(d) <= 8 && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, at: t, off };
        }
        return best;
      };
      const step = Math.max(Math.round(5 / cv.zoom), 1);
      const bx = snapAxis(nx, p.w, "x", "w", 450);
      const by = snapAxis(ny, p.h, "y", "h", 195);
      if (bx) {
        nx = Math.round(nx + bx.d);
        guides.push({ x: cv.px + bx.at * cv.zoom });
      } else nx = Math.round(nx / step) * step;
      if (by) {
        ny = Math.round(ny + by.d);
        guides.push({ y: cv.py + by.at * cv.zoom });
      } else ny = Math.round(ny / step) * step;
    } else {
      nx = Math.round(nx);
      ny = Math.round(ny);
    }
    const ddx = nx - ox;
    const ddy = ny - oy;
    for (const s of selEls()) {
      const [sx, sy] = drag.orig.get(s.id) || [s.x, s.y];
      s.x = clamp(sx + ddx);
      s.y = clamp(sy + ddy);
    }
    paintCanvasEls();
    drawOverlay(guides);
  }
  function resizeDrag(dx, dy, e) {
    const o = drag.o;
    const t = drag.e;
    const d = drag.dir;
    let x = o.x;
    let y = o.y;
    let w = o.w;
    let h = o.h;
    if (d.includes("e")) w = o.w + dx;
    if (d.includes("w")) w = o.w - dx;
    if (d.includes("s")) h = o.h + dy;
    if (d.includes("n")) h = o.h - dy;
    if (e.shiftKey && d.length === 2) {
      const k = Math.max(w / o.w, h / o.h);
      w = o.w * k;
      h = o.h * k;
    }
    if (!e.altKey && cv.snap) {
      const sizes = editTab().els.filter((s) => s !== t);
      const match = (v, key) => sizes.map((s) => s[key]).find((s) => Math.abs(s - v) <= 4);
      w = match(w, "w") ?? Math.round(w / 5) * 5;
      h = match(h, "h") ?? Math.round(h / 5) * 5;
    }
    w = Math.max(10, Math.round(w));
    h = Math.max(10, Math.round(h));
    if (d.includes("w")) x = o.x + o.w - w;
    if (d.includes("n")) y = o.y + o.h - h;
    Object.assign(t, { x, y, w, h });
    paintCanvasEls();
    drawOverlay();
  }
  function paintCanvasEls() {
    const byId = new Map(editTab().els.map((e) => [e.id, e]));
    for (const n of content.children) if (!n.ghost && byId.has(n.dataset.id)) paintEl(n, byId.get(n.dataset.id), false, 0);
  }
  view.addEventListener("wheel", (e) => {
    e.preventDefault();
    const [lx, ly] = local(e, view);
    if (e.ctrlKey || e.metaKey) return zoomAt(cv.zoom - Math.sign(e.deltaY) * 0.1 * Math.min(Math.abs(e.deltaY) / 50, 1), lx, ly);
    const k = e.deltaMode === 1 ? 20 : 0.6;
    if (e.shiftKey && !e.deltaX) cv.px -= e.deltaY * k;
    else {
      cv.px -= e.deltaX * k;
      cv.py -= e.deltaY * k;
    }
    applyView();
  }, { passive: false });
  view.addEventListener("pointerenter", () => { cv.hover = true; });
  view.addEventListener("pointerleave", () => { cv.hover = false; });

  /* Element operations (KvCanvasEdit.cs, KvInspector.Toolbar.cs). */
  function freeSpot(w, h, x, y, skip = new Set()) {
    const els = editTab().els.filter((e) => !skip.has(e.id));
    const hits = (px) => els.some((e) => px < e.x + e.w && px + w > e.x && y < e.y + e.h && y + h > e.y);
    while (hits(x)) x += w + 5;
    return x;
  }
  function addElement(kind) {
    record();
    const [cx, cy] = toLayout(vw() / 2, vh() / 2);
    const size = { key: [60, 60], stat: [100, 30], graph: [200, 100], image: [120, 120] }[kind];
    let e;
    if (kind === "key") e = mkKey(0, 0, ...size, "", kv.theme);
    else if (kind === "stat") e = mkStat(0, 0, ...size, "kps", kv.theme);
    else e = { id: nid(), kind, w: size[0], h: size[1], bg: kind === "graph" ? hx(17, 17, 20, 0.9) : "00000000", bd: kind === "graph" ? hx(255, 255, 255, 0.1) : "00000000", fc: "ffffffff", radius: kind === "graph" ? 8 : 0, bw: kind === "graph" ? 2 : 0, fs: 16, cOn: false, label: "" };
    if (kind === "key") e.bw = 2;
    e.y = Math.round(cy - e.h / 2);
    e.x = freeSpot(e.w, e.h, Math.round(cx - e.w / 2), e.y);
    editTab().els.push(e);
    select([e.id]);
    refresh(true);
  }
  function duplicate() {
    const sel = selEls();
    if (!sel.length) return;
    record();
    const b = bounds(sel);
    let off = b.w + 5;
    const els = editTab().els;
    const clash = (o) => sel.some((s) => els.some((e) => !cv.sel.has(e.id) && s.x + o < e.x + e.w && s.x + o + s.w > e.x && s.y < e.y + e.h && s.y + s.h > e.y));
    while (clash(off)) off += b.w + 5;
    const copies = sel.map((s) => ({ ...JSON.parse(JSON.stringify(s)), id: nid(), x: s.x + off }));
    els.push(...copies);
    select(copies.map((c) => c.id));
    refresh(true);
  }
  function removeSel() {
    if (!cv.sel.size) return;
    record();
    const t = editTab();
    t.els = t.els.filter((e) => !cv.sel.has(e.id));
    select([]);
    refresh(true);
  }
  function zorder(dir) {
    const t = editTab();
    if (!cv.sel.size) return;
    record();
    const list = t.els;
    const idx = list.map((e, i) => (cv.sel.has(e.id) ? i : -1)).filter((i) => i >= 0);
    if (dir > 0) idx.reverse();
    for (const i of idx) {
      const j = i + dir;
      if (j < 0 || j >= list.length || cv.sel.has(list[j].id)) continue;
      [list[i], list[j]] = [list[j], list[i]];
    }
    refresh(true);
  }
  const STYLE_PROPS = [...STYLE_KEYS, "radius", "bw", "fs", "bold", "italic", "underline", "strike", "idleT", "actT", "pressScale", "cOn", "cAlign", "cFs", "cGap", "cPlace", "cFill", "rain", "bgGrad", "bg2", "bgAngle"];
  function copyStyle() {
    const s = selEls()[0];
    if (!s) return;
    cv.style = Object.fromEntries(STYLE_PROPS.map((k) => [k, s[k]]));
    syncToolbar();
    toast("Style copied.");
  }
  function pasteStyle() {
    if (!cv.style || !cv.sel.size) return;
    record();
    for (const s of selEls()) Object.assign(s, JSON.parse(JSON.stringify(cv.style)));
    refresh(true);
  }
  function nudge(dx, dy) {
    if (!cv.sel.size) return;
    record("nudge");
    for (const s of selEls()) {
      s.x = clamp(s.x + dx);
      s.y = clamp(s.y + dy);
    }
    paintCanvasEls();
    drawOverlay();
    refreshPreviews();
    renderInspector();
  }

  /* Keys: zoom keys work while the pointer is over the canvas; the rest need focus. */
  window.addEventListener("keydown", (e) => {
    if (kv.view !== "advanced" || !view.isConnected || live.bindAt >= 0 || cv.rebind) return;
    if (e.target.matches("input") || !(document.activeElement === view || cv.hover)) return;
    const ctrl = e.ctrlKey || e.metaKey;
    const k = e.key;
    let done = true;
    if (!ctrl && (k === "=" || k === "+")) zoomAt(cv.zoom + 0.1);
    else if (!ctrl && k === "-") zoomAt(cv.zoom - 0.1);
    else if (!ctrl && k === "0") resetView();
    else if (!ctrl && (k === "f" || k === "F")) fitView();
    else if (ctrl && (k === "z" || k === "Z") && !e.shiftKey) undo();
    else if (ctrl && (k === "y" || ((k === "z" || k === "Z") && e.shiftKey))) redo();
    else if (document.activeElement !== view) done = false;
    else if (k.startsWith("Arrow")) nudge(...{ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k].map((v) => v * (e.shiftKey ? 10 : 1)));
    else if (k === "Delete" || k === "Backspace") removeSel();
    else if (k === "Escape" && cv.sel.size) select([]);
    else if (k === "]") zorder(1);
    else if (k === "[") zorder(-1);
    else if (ctrl && (k === "a" || k === "A")) select(editTab().els.map((x) => x.id));
    else if (ctrl && (k === "d" || k === "D")) duplicate();
    else if (ctrl && e.shiftKey && (k === "c" || k === "C")) copyStyle();
    else if (ctrl && e.shiftKey && (k === "v" || k === "V")) pasteStyle();
    else if (ctrl && (k === "c" || k === "C")) {
      cv.clip = JSON.stringify(selEls());
    } else if (ctrl && (k === "v" || k === "V") && cv.clip) {
      record();
      const copies = JSON.parse(cv.clip).map((c) => ({ ...c, id: nid(), x: c.x + 20, y: c.y + 20 }));
      editTab().els.push(...copies);
      cv.clip = JSON.stringify(copies);
      select(copies.map((c) => c.id));
      refresh(true);
    } else done = false;
    if (done) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  /* Inspector (KvInspector*.cs): Element / Style / Rain / Counter / Settings. */
  const pane = el("div", "qz-kvi");
  const paneTabs = el("div", "qz-kvi-tabs");
  const paneBody = el("div", "qz-kvi-body");
  pane.append(paneTabs, paneBody);
  const edit = (prop, rerender) => (v) => {
    record(prop);
    for (const s of selEls()) s[prop] = v;
    paintCanvasEls();
    drawOverlay();
    refreshPreviews();
    if (rerender) renderInspector();
  };
  const val = (prop, fallback) => {
    const vals = selEls().map((s) => s[prop] ?? fallback);
    return vals.every((v) => v === vals[0]) ? vals[0] : fallback;
  };
  const kc = (label, prop, fallback, tipText) => K(label, fallback, tipText, { v: (val(prop, fallback) || fallback).slice(0, 8), onChange: (h) => {
    record(prop);
    for (const s of selEls()) s[prop] = h + (s[prop] || fallback).slice(6, 8);
    paintCanvasEls();
    refreshPreviews();
  } });
  const ks = (label, prop, def, min, max, step, fmt, tipText) => S(label, def, min, max, step, fmt, tipText, { v: val(prop, def), onChange: edit(prop) });
  const kt = (label, prop, def, tipText, rerender) => T(label, def, tipText, { v: !!val(prop, def), onChange: edit(prop, rerender) });
  const kseg = (options, prop, def, rerender) => CH(options, options.find((o) => o.toLowerCase() === String(val(prop, def)).toLowerCase()) || options[0], { onChange: (v) => edit(prop, rerender)(v.toLowerCase()) });
  const numField = (label, prop) => X(() => {
    const r = el("label", "qz-row qz-ring qz-num");
    const input = el("input", "qz-input");
    input.value = fmtNum(val(prop, 0), "0.##");
    input.inputMode = "decimal";
    input.setAttribute("aria-label", label);
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") input.blur();
    });
    input.addEventListener("change", () => {
      const v = parseFloat(input.value);
      if (Number.isNaN(v)) return;
      record();
      for (const s of selEls()) s[prop] = prop === "w" || prop === "h" ? Math.max(10, v) : prop === "count" ? Math.max(0, Math.round(v)) : clamp(v);
      if (prop === "count") selEls().forEach((s) => live.counts.set(s.id, s.count));
      refresh(true);
    });
    r.append(el("span", "cap", label), input);
    return r;
  });
  function renderInspector() {
    if (!pane.isConnected) return;
    const sel = selEls();
    const kinds = new Set(sel.map((s) => s.kind));
    const tabsFor = !sel.length ? ["Element", "Settings"] : kinds.has("key") ? ["Element", "Style", "Rain", "Counter", "Settings"] : kinds.has("stat") && kinds.size === 1 ? ["Element", "Style", "Counter", "Settings"] : ["Element", "Style", "Settings"];
    if (!tabsFor.includes(cv.side)) cv.side = "Element";
    paneTabs.replaceChildren();
    for (const name of tabsFor) {
      const b = btn(`qz-kvi-tab${name === cv.side ? " on" : ""}`, name);
      b.addEventListener("click", () => {
        cv.side = name;
        renderInspector();
      });
      paneTabs.append(b);
    }
    const scroll = paneBody.scrollTop;
    paneBody.replaceChildren();
    const col = el("div", "qz-col");
    let rows = [];
    const one = sel.length === 1 ? sel[0] : null;
    const title = (text) => el("div", "qz-kvi-title", text);
    if (cv.side === "Settings") rows = editorSettingsRows();
    else if (!sel.length) {
      paneBody.append(el("div", "qz-kvi-empty", "Select an element on the canvas to edit it. Drag a box around several to edit them together."));
      return;
    } else {
      col.append(title(cv.rebind ? "Press a key... (Esc cancels)" : live.bindAt >= 0 ? `Press the key for ${live.bindAt + 1} of ${live.bindOrder.length}... (Esc stops)` : one ? `Editing ${one.kind}` : `${sel.length} elements selected`));
      if (cv.side === "Element") rows = elementRows(sel, one, kinds);
      if (cv.side === "Style") rows = styleRows(kinds);
      if (cv.side === "Rain") rows = rainRows(one);
      if (cv.side === "Counter") rows = counterRows(kinds);
    }
    renderRows(rows, col);
    paneBody.append(col);
    paneBody.scrollTop = scroll;
  }
  function elementRows(sel, one, kinds) {
    const rows = [];
    const allKeys = kinds.size === 1 && kinds.has("key");
    if (one && one.kind === "key") {
      const clash = editTab().els.filter((e) => e !== one && e.code && e.code === one.code).length;
      rows.push(H("Key"), M(`Bound key: ${one.code ? keyName(one.code) : "none"}`));
      if (clash) rows.push(M(`${clash} other element(s) on this tab use this key too.`, { cls: "warn" }));
      rows.push(
        B("Rebind Key", null, "Click, then press the new key for this element. Esc cancels.", null, { action: () => rebind(one, "code") }),
        M(`Ghost key: ${one.ghost ? keyName(one.ghost) : "none"}`),
        B("Set Ghost Key", null, "Click, then press a second key. It lights up this element but doesn't count as a press. Esc cancels.", "neutral", { action: () => rebind(one, "ghost") }),
        B("Clear Ghost Key", null, null, "danger", { action: () => { record(); one.ghost = ""; renderInspector(); } })
      );
    } else if (allKeys) {
      rows.push(H("Key"), B("Bind Keys in Order", null, "Click, then press one key for each selected element in turn, left to right and top to bottom. The element waiting for its key is highlighted. Esc stops, keeping the keys you already pressed.", null, { action: () => { startBind(null, sel.map((s) => s.id)); renderInspector(); } }));
    }
    if (kinds.size === 1 && kinds.has("stat")) rows.push(H("Stat"), kseg(["KPS", "Avg", "Max", "Total"], "stat", "kps"));
    if (kinds.size === 1 && kinds.has("graph")) rows.push(H("Graph"), kseg(["Line", "Bar"], "graphType", "line"), kc("Graph Color", "graphColor", "86efacff"), ks("Graph Speed", "graphSpeed", 1000, 500, 5000, 50, "0 ms"), kt("Show Average Line", "avg", true));
    if (kinds.size === 1 && kinds.has("image")) rows.push(H("Image"), I("Image (path or URL)", ""), B("Pick Image File", "Files aren't available in the demo."), B("Clear Image", null, null, "danger"), kseg(["Cover", "Contain", "Stretch", "None"], "fit", "cover"));
    rows.push(kt("Disabled", "hidden", false, "Keeps the selected elements in the layout, but hides them in game and stops counting their presses. They show dimmed on the canvas, so you can still select them and turn them back on."));
    if (kinds.has("key") || kinds.has("stat")) {
      rows.push(H("Label"), kt("Show Label", "showLabel", true, "Shows this element's label. Turn it off and the counter fills the whole box. The box, border and rain stay the same.", true));
      if (val("showLabel", true) !== false) {
        rows.push(I("Label (empty = automatic)", val("label", ""), { max: 24, onInput: edit("label") }));
        if (kinds.size === 1 && kinds.has("key")) rows.push(I("Label While Pressed (empty = same)", val("pressedText", ""), { max: 24, onInput: edit("pressedText") }));
      }
    }
    if (allKeys) {
      rows.push(H("Press Count"), kt("Count Toward Total", "countInTotal", true, "Adds this key's presses to the Total stat. Turn it off for foot keys or anything you don't want counted."));
      if (one) rows.push(numField("Presses", "count"));
      rows.push(B("Reset Count", null, null, "danger", { action: () => { sel.forEach((s) => { s.count = 0; live.counts.delete(s.id); }); paintLive(); toast("Count reset."); } }));
    }
    if (one) rows.push(H("Position and Size"), numField("X", "x"), numField("Y", "y"), numField("Width", "w"), numField("Height", "h"));
    else {
      rows.push(ks("Width", "w", 60, 10, 500, 1, "0 px"), ks("Height", "h", 60, 10, 500, 1, "0 px"), H("Arrange"));
      const arrange = (fn) => () => {
        record();
        const b = bounds(selEls());
        selEls().forEach((s) => fn(s, b));
        refresh(true);
      };
      const spread = (axis, size) => () => {
        const list = selEls().sort((a, b) => a[axis] - b[axis]);
        if (list.length < 3) return toast("Pick three or more elements to space them out.");
        record();
        const b = bounds(list);
        const free = (axis === "x" ? b.w : b.h) - list.reduce((n, s) => n + s[size], 0);
        let at = list[0][axis];
        for (const s of list) {
          s[axis] = Math.round(at);
          at += s[size] + free / (list.length - 1);
        }
        refresh(true);
      };
      rows.push(
        BR(B("Left", null, "Line up the left edges of the selected elements.", "neutral", { action: arrange((s, b) => { s.x = b.x; }) }), B("Center", null, "Line up the selected elements on one vertical center line.", "neutral", { action: arrange((s, b) => { s.x = Math.round(b.x + b.w / 2 - s.w / 2); }) }), B("Right", null, "Line up the right edges of the selected elements.", "neutral", { action: arrange((s, b) => { s.x = b.x + b.w - s.w; }) })),
        BR(B("Top", null, "Line up the top edges of the selected elements.", "neutral", { action: arrange((s, b) => { s.y = b.y; }) }), B("Middle", null, "Line up the selected elements on one horizontal center line.", "neutral", { action: arrange((s, b) => { s.y = Math.round(b.y + b.h / 2 - s.h / 2); }) }), B("Bottom", null, "Line up the bottom edges of the selected elements.", "neutral", { action: arrange((s, b) => { s.y = b.y + b.h - s.h; }) })),
        BR(B("Space Across", null, null, "neutral", { action: spread("x", "w") }), B("Space Down", null, null, "neutral", { action: spread("y", "h") }))
      );
    }
    return rows;
  }
  const styleRows = (kinds) => [
    H("Colors"),
    kt("Background Gradient", "bgGrad", false, null, true),
    ...(val("bgGrad", false) ? [kc("Background (Start)", "bg", "2e2e2fe6"), kc("Background (End)", "bg2", "797979e6"), ks("Angle", "bgAngle", 90, 0, 360, 5, "0°")] : [kc("Background", "bg", "2e2e2fe6")]),
    kc("Background (Pressed)", "bgP", "797979e6"),
    kc("Border", "bd", "717171e6"),
    kc("Border (Pressed)", "bdP", "ffffffe6"),
    kc("Text", "fc", "797979e6"),
    kc("Text (Pressed)", "fcP", "ffffffff"),
    kt("Transparent When Idle", "idleT", false, "Hides the background while the key is up. The border and label stay, and your colour is saved."),
    kt("Transparent When Pressed", "actT", false, "Hides the background while the key is held. The border and label stay."),
    H("Shape"),
    ks("Corner Radius", "radius", 10, 0, 100, 1, "0 px"),
    ks("Border Width", "bw", 3, 0, 20, 0.5, "0.# px"),
    ks("Font Size", "fs", kinds.has("stat") ? 16 : 18, 1, 200, 1, "0"),
    ks("Press Scale", "pressScale", 100, 25, 200, 1, "0' %'"),
    H("Font Style"),
    kt("Bold", "bold", true), kt("Italic", "italic", false), kt("Underline", "underline", false), kt("Strikethrough", "strike", false),
    H("Image"),
    I("Image (path or URL)", ""),
    B("Pick Image File", "Files aren't available in the demo."),
    I("Image While Pressed (path or URL)", ""),
    B("Pick Pressed Image", "Files aren't available in the demo."),
    CH(["Cover", "Contain", "Stretch", "None"], "Cover"),
    H("Custom CSS"),
    kt("Inline Styles Priority", "inline", false, "When on, the colours set here win over your custom CSS for this element."),
    I("Class (custom CSS)", val("cls", ""), { max: 96, tip: "Gives this element a class name your custom CSS can target.", onInput: edit("cls") })
  ];
  const rainRows = (one) => [
    H("Rain"),
    kt("Rain Effect", "rainOn", true),
    ...(one ? [kt("Rain Gradient", "rainGrad", false, "Fades the rain between two colours, top to bottom, instead of one flat colour.")] : []),
    K("Rain Color", "ffffff", null, { v: val("rain", "ffffff").slice(0, 6), onChange: (h) => { record("rain"); selEls().forEach((s) => { s.rain = h; }); } }),
    ks("Rain Opacity", "rainOp", 80, 0, 100, 1, "0' %'"),
    ks("Corner Radius", "rainR", 0, 0, 30, 1, "0 px"),
    H("Glow"),
    kt("Rain Glow", "glow", false), ks("Glow Size", "glowSize", 20, 0, 50, 1, "0 px"), kt("Glow Gradient", "glowGrad", false, "Fades the glow between two colours, top to bottom, instead of one flat colour."), K("Glow Color", "ffffff"), ks("Glow Opacity", "glowOp", 70, 0, 100, 1, "0' %'"),
    H("Shadow"),
    kt("Rain Shadow", "shadow", false), K("Shadow Color", "00000080"), ks("Shadow Offset X", "shX", 3, -30, 30, 1, "0 px"), ks("Shadow Offset Y", "shY", -3, -30, 30, 1, "0 px"),
    H("Border"),
    ks("Border Width", "rbw", 0, 0, 20, 1, "0 px"), K("Border Color", "ffffff"), ks("Border Opacity", "rbo", 100, 0, 100, 1, "0' %'"), kseg(["All", "Vertical", "Horizontal"], "rbSide", "all"),
    H("Track"),
    ks("Rain Width", "rainW", one ? one.w : 50, 0, 500, 1, "0 px"),
    kseg(["Left", "Center", "Right"], "rainAlign", "center"),
    ks("Rain Offset X", "rainX", 0, -500, 500, 1, "0 px"), ks("Rain Offset Y", "rainY", 0, -500, 500, 1, "0 px"),
    kt("Align Rain To Track Top", "autoY", true, "Starts this element's rain at the top of the shared track, not at the element. Turn it off to give a lower element its own shorter track.")
  ];
  const counterRows = (kinds) => [
    H("Counter"),
    kt("Show Counter", "cOn", true, "Shows this element's press count. The Key Viewer's Show Counter setting also needs to be on."),
    ...(kinds.has("key") ? [kt("Per-Key KPS", "perKps", false, "Shows this key's own presses per second instead of its total. The total still counts."), kt("Show Counter While Pressing", "cWhile", true, "Keeps the counter visible while the key is held. Turn it off to hide it until you let go. Its space stays reserved, so the label won't move.")] : []),
    H("Placement"),
    kseg(["Inside", "Outside"], "cPlace", "inside"),
    kseg(["Top", "Bottom", "Left", "Right"], "cAlign", "top"),
    ks("Edge Spacing", "cGap", 6, 0, 128, 1, "0 px"),
    ks("Counter Font Size", "cFs", 16, 1, 200, 1, "0"),
    kt("Bold", "cBold", true), kt("Italic", "cItalic", false), kt("Underline", "cUnder", false), kt("Strikethrough", "cStrike", false),
    H("Animation"),
    kt("Press Animation", "cAnim", true), ks("Animation Scale", "cAnimS", 110, 100, 200, 1, "0' %'"), ks("Animation Duration", "cAnimD", 300, 50, 2000, 10, "0 ms"),
    H("Counter Colors"),
    kc("Counter Text", "cFill", "ffffffff"), kc("Counter Text (Pressed)", "cFillP", "000000ff"), kc("Counter Outline", "cStroke", "00000000"), kc("Counter Outline (Pressed)", "cStrokeP", "00000000")
  ];
  const editorSettingsRows = () => [
    H("Tab Name"),
    I("Name", editTab().name, { onChange: (v) => {
      if (!v.trim()) return;
      record();
      editTab().name = v.trim();
      refresh();
    } }),
    H("Display"),
    T("Show Outside Gameplay", true, "Keeps the key viewer on screen in menus too, not just while playing a level."),
    S("Scale", 1, 0.2, 4, 0.01, "0.00 x"),
    S("Foot Scale", 1, 0.2, 4, 0.01, "0.00 x", "Size of the foot keys, on top of the overall size."),
    D("Anchor", "Closest", ANCHORS, "Which screen corner or edge the key viewer stays pinned to when the window size changes. Closest picks it for you."),
    RESET_POS(),
    H("Rain"),
    T("Note Rain", true, null, { v: kv.s.rain, onChange: (v) => { kv.s.rain = v; } }),
    T("Reverse Rain", false, "Rain falls down from the keys instead of rising up."),
    S("Note Speed", 1000, 10, 1000, 1, "0 px/s", null, { v: kv.s.speed, onChange: (v) => { kv.s.speed = v; } }),
    S("Track Height", 200, 0, 1000, 1, "0 px", null, { v: kv.s.height, onChange: (v) => { kv.s.height = v; } }),
    S("Fade (px)", 60, 0, 500, 1, "0", "How far the rain takes to fade out at its far end."),
    T("Dotted Ghost Rain", false, "Draws the rain of ghost keys as a dotted line, so you can tell it apart."),
    S("Ghost Rain Dot Length", 10, 1, 60, 1, "0"),
    S("Ghost Rain Gap Length", 6, 1, 60, 1, "0"),
    H("Counters"),
    T("Show Counter", true, null, { v: kv.s.counter, onChange: (v) => { kv.s.counter = v; refresh(); } }),
    B("Reset Counts", null, "Clears every key's press count and the total.", "secondary", { action: () => { live.counts.clear(); paintLive(); toast("Counts cleared."); } }),
    C("Advanced Settings", settingsRows().slice(15))
  ];
  function rebind(e, prop) {
    cv.rebind = { e, prop };
    renderInspector();
  }
  window.addEventListener("keydown", (ev) => {
    if (!cv.rebind) return;
    ev.preventDefault();
    ev.stopPropagation();
    const { e, prop } = cv.rebind;
    cv.rebind = null;
    if (ev.code !== "Escape") {
      record();
      e[prop] = ev.code;
    }
    refresh(true);
  }, true);

  /* Toolbar (KvToolbar.cs + EditorTabs.cs). */
  const bar = el("div", "qz-kvbar");
  const pill = (...kids) => {
    const p = el("div", "qz-kvpill");
    p.append(...kids);
    bar.append(p);
    return p;
  };
  const ibtn = (icon, tipText, fn, cls = "") => {
    const b = withTip(btn(`qz-ib ${cls}`), tipText);
    b.setAttribute("aria-label", (tipText || icon).split(".")[0]);
    b.append(mask(icon));
    b.addEventListener("click", (e) => {
      if (b.dataset.held) return delete b.dataset.held;
      if (!b.classList.contains("blocked")) fn(b, e);
    });
    return b;
  };
  function holdBtn(b, fn) {
    let timer;
    const cancel = () => {
      clearTimeout(timer);
      b.classList.remove("holding");
    };
    b.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || b.classList.contains("blocked")) return;
      b.classList.add("holding");
      timer = setTimeout(() => {
        cancel();
        b.dataset.held = "1";
        fn();
      }, 700);
    });
    b.addEventListener("pointerup", cancel);
    b.addEventListener("pointerleave", cancel);
  }
  let popupEl = null;
  function popup(anchor, items) {
    const was = popupEl?.anchor === anchor;
    popupEl?.remove();
    popupEl = null;
    if (was) return;
    const p = el("div", "qz-kvpop");
    p.anchor = anchor;
    for (const [label, fn, cls] of items) {
      const b = btn(cls || "", label);
      b.addEventListener("click", () => {
        p.remove();
        popupEl = null;
        fn();
      });
      p.append(b);
    }
    card.append(p);
    const a = anchor.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    const s = scale();
    const left = (a.left - c.left + a.width / 2) / s - p.offsetWidth / 2;
    p.style.left = `${Math.max(8, Math.min(left, card.offsetWidth - p.offsetWidth - 8))}px`;
    p.style.top = `${(a.top - c.top) / s - p.offsetHeight - 9}px`;
    popupEl = p;
  }
  document.addEventListener("pointerdown", (e) => {
    if (popupEl && !popupEl.contains(e.target) && !popupEl.anchor.contains(e.target)) {
      popupEl.remove();
      popupEl = null;
    }
  });
  const handChips = el("div", "qz-kvchips");
  const footChips = el("div", "qz-kvchips");
  const presets = (foot) => (foot ? [2, 4, 6, 8, 10, 12, 14, 16] : [8, 10, 12, 14, 16, 20, 24, 108]);
  const addTabBtn = ibtn("i-plus.png", "Adds a hand-key tab with one of the Simple mode key layouts, ready to edit.", (b) => popup(b, presets(false).map((n) => [`${n} Keys`, () => {
    if (kv.tabs.length >= 31) return toast("You can have up to 30 tabs.");
    record();
    const t = { id: newTabId(), name: uniqueName(`${n} Keys`), n, els: stockLayout(n, kv.gap, kv.theme) };
    kv.tabs.push(t);
    kv.hand = kv.edit = t.id;
    cv.sel.clear();
    refresh();
    resetView();
  }])));
  const dupTabBtn = ibtn("i-layer.png", "Copies the hand tab you are editing, with every element on it, into a new tab.", () => dupTab(false));
  const delTabBtn = ibtn("i-minus.png", "Removes the hand tab you're editing and everything on it.", () => toast("Hold to delete this tab."), "danger");
  holdBtn(delTabBtn, () => {
    if (kv.tabs.filter((t) => !t.foot).length < 2) return toast("You need at least one hand tab.");
    record();
    kv.tabs = kv.tabs.filter((t) => t.id !== kv.hand);
    kv.hand = kv.edit = kv.tabs.find((t) => !t.foot).id;
    cv.sel.clear();
    refresh();
  });
  const addFootBtn = ibtn("i-plus.png", "Adds another foot-key tab, shown next to the hand tab you have open. Choose how many foot keys it starts with.", (b) => popup(b, presets(true).map((n) => [`${n} Keys`, () => {
    setFoot(n);
    kv.edit = kv.foot;
    cv.sel.clear();
    refresh();
  }])));
  const dupFootBtn = ibtn("i-layer.png", "Copies the foot tab you have open, with every element on it, into a new foot tab.", () => dupTab(true));
  const delFootBtn = ibtn("i-minus.png", "Hide the foot keys, or delete the foot tab you have open.", (b) => popup(b, [
    ["Hide foot keys", () => { record(); kv.foot = null; kv.edit = kv.hand; refresh(); }],
    ["Delete this foot tab", () => { setFoot(0); kv.edit = kv.hand; refresh(); }, "danger"]
  ]), "danger");
  function dupTab(foot) {
    const src = tabById(foot ? kv.foot : kv.hand);
    if (!src || !!src.foot !== foot) return;
    record();
    const t = { ...JSON.parse(JSON.stringify(src)), id: newTabId(), name: uniqueName(src.name), stock: false };
    t.els.forEach((e) => { e.id = nid(); });
    kv.tabs.push(t);
    if (foot) kv.foot = kv.edit = t.id;
    else kv.hand = kv.edit = t.id;
    cv.sel.clear();
    refresh();
  }
  pill(el("span", "qz-kvcap", "Hand"), handChips, addTabBtn, dupTabBtn, delTabBtn);
  pill(el("span", "qz-kvcap", "Foot"), footChips, addFootBtn, dupFootBtn, delFootBtn);
  pill(ibtn("i-layer.png", "Adds a key, readout, KPS graph or image to the middle of the view, next to anything already there.", (b) => popup(b, [["Add Key", () => addElement("key")], ["Add Stat", () => addElement("stat")], ["Add Graph", () => addElement("graph")], ["Add Image", () => addElement("image")]])));
  const dupBtn = ibtn("i-plusbold.png", "Copies the selected elements into the free space to their right, so pressing it again builds a row. Ctrl+D does the same.", duplicate);
  const copyBtn = ibtn("i-palette.png", "Copies the look of the selected element: colors, shape, text, notes and counter. Ctrl+Shift+C does the same.", copyStyle);
  const pasteBtn = ibtn("i-pencil.png", "Gives the selected elements the copied look. Position, size, key and label stay. Ctrl+Shift+V does the same.", pasteStyle);
  const upBtn = ibtn("i-chevrondown.png", "Moves the selected elements one step in front of what they overlap. The ] key does the same.", () => zorder(1), "up");
  const downBtn = ibtn("i-chevrondown.png", "Moves the selected elements one step behind what they overlap. The [ key does the same.", () => zorder(-1), "down");
  pill(dupBtn, copyBtn, pasteBtn, upBtn, downBtn);
  const snapBtn = ibtn("i-grid.png", "Snaps dragging and resizing to the grid and nearby edges. Turn it off to move and size one pixel at a time. Arrow keys always move one pixel, or ten with Shift. Hold Alt while dragging to skip snapping.", () => {
    cv.snap = !cv.snap;
    syncToolbar();
  });
  pill(snapBtn);
  const undoBtn = ibtn("i-turnarrow.png", "Step back through your edits. Ctrl+Z does the same.", undo);
  const redoBtn = ibtn("i-turnarrow.png", "Brings back the edits you undid. Ctrl+Y or Ctrl+Shift+Z does the same.", redo, "mirror");
  pill(undoBtn, redoBtn, ibtn("i-minus.png", "Zoom out. The - key does the same.", () => zoomAt(cv.zoom - 0.1)), ibtn("i-plus.png", "Zoom in. The + key does the same.", () => zoomAt(cv.zoom + 0.1)), ibtn("i-reset.png", "Resets the zoom and centers the view. The 0 key does the same.", resetView), ibtn("i-move.png", "Fits the view to the selection, or to everything. The F key does the same.", fitView));
  const eraseBtn = ibtn("i-eraser.png", "Removes the selected elements from this tab. Delete or Backspace does the same.", removeSel);
  pill(eraseBtn);
  bar.append(el("span", "qz-grow"));
  const fileBtn = ibtn("i-folder.png", "Import a DM Note preset, save this layout to a file, or rebuild it from your Simple mode settings.", (b) => popup(b, ["Import", "Export .qkv (Quartz)", "Export .json (DM Note)", "Open Presets Folder"].map((l) => [l, () => toast("Files aren't available in the demo.")])));
  pill(fileBtn, ibtn("i-questionmarkcircle.png", "Shows you around the editor, one part at a time.", () => toast("The editor tour runs in game.")));

  function chipsFor(strip, foot) {
    strip.replaceChildren();
    for (const t of kv.tabs.filter((x) => !!x.foot === foot)) {
      const shown = t.id === (foot ? kv.foot : kv.hand);
      const c = btn(`qz-kvchip${shown ? " shown" : ""}${t.id === kv.edit ? " edit" : ""}`, t.name);
      c.dataset.tab = t.id;
      c.addEventListener("click", () => {
        if (c.dataset.dragged) return delete c.dataset.dragged;
        if (foot) kv.foot = t.id;
        else kv.hand = t.id;
        kv.edit = t.id;
        cv.sel.clear();
        refresh();
        resetView();
      });
      c.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        c.setPointerCapture(e.pointerId);
        c.dragX = e.clientX;
      });
      c.addEventListener("pointermove", (e) => {
        if (c.dragX == null || Math.abs(e.clientX - c.dragX) < 12) return;
        const sib = e.clientX > c.dragX ? c.nextSibling : c.previousSibling;
        if (!sib) return;
        const r = sib.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right) return;
        record();
        const list = kv.tabs;
        const a = list.indexOf(t);
        const other = list.find((x) => x.id === sib.dataset.tab);
        const b = list.indexOf(other);
        [list[a], list[b]] = [list[b], list[a]];
        c.dataset.dragged = "1";
        c.dragX = null;
        syncToolbar();
      });
      c.addEventListener("pointerup", () => { c.dragX = null; });
      strip.append(c);
    }
  }
  function syncToolbar() {
    chipsFor(handChips, false);
    chipsFor(footChips, true);
    const none = !cv.sel.size;
    const block = (b, on) => {
      b.classList.toggle("blocked", on);
      b.setAttribute("aria-disabled", String(on));
    };
    block(delTabBtn, kv.tabs.filter((t) => !t.foot).length < 2);
    block(dupFootBtn, !kv.foot);
    block(delFootBtn, !kv.foot);
    [dupBtn, copyBtn, upBtn, downBtn, eraseBtn].forEach((b) => block(b, none));
    block(pasteBtn, none || !cv.style);
    block(undoBtn, !hist.undo.length);
    block(redoBtn, !hist.redo.length);
    snapBtn.classList.toggle("on", cv.snap);
  }

  /* Editor card: canvas + resizable inspector, status line, toolbar. */
  const card = el("div", "qz-kvcard");
  const split = el("div", "qz-kvsplit");
  const divider = el("div", "qz-kvdiv");
  divider.setAttribute("role", "separator");
  divider.setAttribute("aria-label", "Resize the side panel");
  const status = el("div", "qz-kvstatus");
  split.append(view, divider, pane);
  card.append(split, status, bar);
  let paneW = 280;
  const setPane = (w) => {
    paneW = Math.max(260, Math.min(w, (split.offsetWidth - 10) / 2 || 600));
    split.style.setProperty("--pane", `${paneW}px`);
  };
  setPane(280);
  divider.addEventListener("pointerdown", (e) => {
    divider.setPointerCapture(e.pointerId);
    divider.x0 = e.clientX;
    divider.w0 = paneW;
  });
  divider.addEventListener("pointermove", (e) => {
    if (divider.hasPointerCapture(e.pointerId)) setPane(divider.w0 - (e.clientX - divider.x0) / scale());
  });
  const addEmpty = btn("qz-row qz-ring qz-btn", "Add Key");
  addEmpty.addEventListener("click", () => addElement("key"));
  emptyMsg.append(el("span", null, "This tab has no elements yet. Start with a key, then press Ctrl+D to copy it along a row."), addEmpty);
  new ResizeObserver(() => {
    if (!view.offsetWidth) return;
    if (!cv.centred) centreView();
    else applyView();
  }).observe(view);

  function refresh(keepInspector) {
    paintQuick();
    refreshPreviews();
    renderCanvas();
    syncToolbar();
    if (!keepInspector || !drag) renderInspector();
  }

  /* The page: Quick Setup by default, Customize Layout… swaps in the editor. */
  let kvRoot = null;
  function setView(v) {
    kv.view = v;
    stopBind();
    const page = kvRoot.closest(".qz-page");
    kvRoot.quick.hidden = v !== "quick";
    kvRoot.adv.hidden = v !== "advanced";
    page.dataset.band = v === "quick" ? "1" : "";
    page.classList.toggle("kv-adv", v === "advanced");
    page.classList.toggle("kv-quick", v === "quick");
    page.scrollTop = 0;
    syncBand();
    if (v === "advanced") {
      cv.centred = false;
      refresh();
      requestAnimationFrame(() => {
        setPane(paneW);
        centreView();
      });
    } else refresh();
  }
  function kvPage() {
    const root = el("div", "qz-contents");
    const feat = render(FEATURE());
    const quick = el("div", "qz-contents");
    renderRows(quickRows(), quick);
    const adv = el("div", "qz-contents");
    adv.hidden = true;
    renderRows([G(FONT(), B("Back to Quick Setup", null, "Go back to the simple page: pick a layout, press your keys, choose a look. Your layout stays as it is.", null, { action: () => setView("quick") }))], adv);
    adv.append(card);
    root.append(feat, quick, adv);
    root.quick = quick;
    root.adv = adv;
    kvRoot = root;
    requestAnimationFrame(() => {
      const page = root.closest(".qz-page");
      if (page) page.dataset.band = kv.view === "quick" ? "1" : "";
      page?.classList.toggle("kv-quick", kv.view === "quick");
      syncBand();
      refresh();
    });
    return root;
  }

  /* Navigation */
  let current = null;
  const lastTab = new Map();
  const built = new Map();
  const navButtons = new Map();
  let group = -1;
  for (const cat of NAV) {
    if (group >= 0 && cat.group !== group) railList.append(el("div", "qz-sep"));
    group = cat.group;
    const b = btn("qz-nav");
    b.setAttribute("aria-label", cat.title);
    b.append(el("i", "bg"), mask(`${cat.icon}.svg`), el("span", null, cat.title));
    b.addEventListener("click", () => go(cat, lastTab.get(cat.key) ?? 0));
    railList.append(b);
    navButtons.set(cat.key, b);
  }

  function pageFor(cat, i) {
    const key = `${cat.key}/${i}`;
    if (!built.has(key)) {
      const def = cat.pages[i];
      const page = el("div", `qz-page${def.full ? " full" : ""}`);
      page.setAttribute("role", "tabpanel");
      const col = el("div", "qz-col");
      page.append(col);
      built.set(key, page);
      renderRows(typeof def.rows === "function" ? def.rows() : def.rows, col);
    }
    return built.get(key);
  }
  const syncBand = () => panel.classList.toggle("with-band", current?.page.dataset.band === "1");

  function buildTabs(cat) {
    tabs.replaceChildren();
    const has = cat.pages.length > 1 || cat.alwaysTabs;
    tabs.classList.toggle("empty", !has);
    pages.classList.toggle("no-tabs", !has);
    if (!has) return;
    cat.pages.forEach((p, i) => {
      if (p.sep) tabs.append(el("i", "qz-tab-sep"));
      const b = btn("qz-tab qz-ring", p.title);
      b.setAttribute("role", "tab");
      b.addEventListener("click", () => go(cat, i));
      tabs.append(b);
    });
  }

  function go(cat, i) {
    const prev = current;
    if (prev && prev.cat === cat && prev.i === i) return;
    lastTab.set(cat.key, i);
    for (const [k, b] of navButtons) {
      const sel = k === cat.key;
      b.classList.toggle("sel", sel);
      b.setAttribute("aria-current", sel ? "page" : "false");
      if (sel && (!prev || prev.cat !== cat)) {
        b.classList.remove("flash");
        void b.offsetWidth;
        b.classList.add("flash");
      }
    }
    if (!prev || prev.cat !== cat) buildTabs(cat);
    const tabButtons = tabs.querySelectorAll(".qz-tab");
    tabButtons.forEach((b, n) => {
      b.classList.toggle("sel", n === i);
      b.setAttribute("aria-selected", String(n === i));
    });
    const next = pageFor(cat, i);
    const old = prev && pageFor(prev.cat, prev.i);
    next.classList.remove("leave", "enter");
    pages.insertBefore(next, cover);
    current = { cat, i, page: next };
    syncBand();
    if (old && old !== next && !reduced.matches) {
      old.classList.add("leave");
      next.classList.add("enter");
      setTimeout(() => {
        old.classList.remove("leave");
        if (!old.classList.contains("enter") && current.page !== old) old.remove();
        next.classList.remove("enter");
      }, 450);
    } else if (old && old !== next) {
      old.remove();
    }
  }

  /* Power and close */
  turnOn.addEventListener("click", () => power.click());
  power.addEventListener("click", () => {
    const on = !power.classList.toggle("off");
    power.setAttribute("aria-pressed", String(on));
    power.setAttribute("aria-label", on ? "Turn Quartz off" : "Turn Quartz on");
    cover.hidden = on;
    panel.classList.toggle("is-off", !on);
  });
  close.addEventListener("click", () => {
    panel.animate([{ opacity: 1 }, { opacity: 0, transform: `scale(${scale() * 0.96})` }], { duration: reduced.matches ? 0 : 220, easing: "ease-in", fill: "forwards" }).finished.then(() => {
      const reopen = btn("button primary qz-reopen", "Open Quartz");
      reopen.addEventListener("click", () => {
        reopen.remove();
        panel.getAnimations().forEach((a) => a.cancel());
        panel.animate([{ opacity: 0, transform: `scale(${scale() * 0.96})` }, { opacity: 1 }], { duration: reduced.matches ? 0 : 320, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
        close.focus();
      });
      stage.append(reopen);
      reopen.focus();
    });
  });

  /* Search: index every labelled row; Enter or a click jumps there and rings it. */
  const index = [];
  const walk = (rows, cat, i, path) => {
    for (const d of rows.flat()) {
      if (!d) continue;
      if (d.label && ["toggle", "slider", "drop", "button", "color", "section", "stepper", "keybind", "input"].includes(d.t)) index.push({ label: d.label, cat, i, path });
      if (d.t === "buttons") walk(d.buttons, cat, i, path);
      if (d.t === "section") walk(d.rows, cat, i, [...path, d.label]);
      if (d.t === "split") walk(d.rows, cat, i, path);
      if (d.t === "gutter") walk([d.row, ...d.gut], cat, i, path);
    }
  };
  for (const cat of NAV) {
    cat.pages.forEach((p, i) => {
      if (cat.pages.length > 1) index.push({ label: p.title, cat, i, path: [], page: true });
      walk(typeof p.rows === "function" ? quickRows() : p.rows, cat, i, []);
    });
  }
  let hits = [];
  let selected = 0;
  function runSearch() {
    const q = searchInput.value.trim().toLowerCase();
    results.replaceChildren();
    const seen = new Set();
    const at = (h) => {
      const i = tr(h.label).toLowerCase().indexOf(q);
      return i >= 0 ? i : h.label.toLowerCase().includes(q) ? 999 : -1;
    };
    hits = q ? index.filter((h) => at(h) >= 0).sort((a, b) => at(a) - at(b)).filter((h) => {
      const k = `${h.label}|${h.cat.key}|${h.i}`;
      return !seen.has(k) && seen.add(k);
    }).slice(0, 8) : [];
    selected = 0;
    results.classList.toggle("open", q.length > 0);
    hits.forEach((h, n) => {
      const b = btn(n === 0 ? "sel" : "", h.label);
      b.append(el("small", null, [h.cat.title, h.cat.pages.length > 1 && !h.page ? h.cat.pages[h.i].title : null, ...h.path].filter(Boolean).map(tr).join(" › ")));
      b.addEventListener("pointerdown", (e) => e.preventDefault());
      b.addEventListener("click", () => jump(h));
      results.append(b);
    });
    results.append(el("p", null, hits.length ? "Enter jumps to the top result" : "No settings found"));
  }
  function jump(h) {
    searchInput.value = "";
    results.classList.remove("open");
    searchInput.blur();
    go(h.cat, h.i);
    if (h.page) return;
    if (h.cat.key === "overlay" && h.i === 1 && kv.view !== "quick") setView("quick");
    const page = current.page;
    for (const name of h.path) {
      const sec = [...page.querySelectorAll(".qz-section")].find((s) => s.dataset.find === name);
      if (sec && !sec.classList.contains("open")) sec.firstChild.click();
    }
    const target = [...page.querySelectorAll("[data-find]")].find((n) => n.dataset.find === h.label);
    if (!target) return;
    setTimeout(() => {
      const row = target.matches(".qz-row") ? target : target.querySelector(".qz-row") || target;
      const top = row.getBoundingClientRect().top - page.getBoundingClientRect().top;
      page.scrollTo({ top: Math.max(0, page.scrollTop + top / scale() - 120), behavior: reduced.matches ? "auto" : "smooth" });
      row.animate([{ boxShadow: "0 0 0 2px var(--qz-active)" }, { boxShadow: "0 0 0 2px transparent" }], { duration: 1400, easing: "ease-in" });
    }, reduced.matches ? 0 : 200);
  }
  searchInput.addEventListener("input", runSearch);
  searchInput.addEventListener("focus", runSearch);
  searchInput.addEventListener("blur", () => results.classList.remove("open"));
  searchInput.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Enter" && hits[selected]) jump(hits[selected]);
    else if (e.key === "Escape") {
      searchInput.value = "";
      runSearch();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      selected = (selected + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % Math.max(1, hits.length);
      [...results.querySelectorAll("button")].forEach((b, n) => b.classList.toggle("sel", n === selected));
    }
  });

  applyAccent(ACCENT);
  const start = new URLSearchParams(location.search).get("qz");
  const [startCat, startTab] = (start || "overlay/1").split("/");
  go(NAV.find((c) => c.key === startCat) || NAV[0], Number(startTab) || 0);
  if (start?.endsWith("/edit")) setView("advanced");
})();
