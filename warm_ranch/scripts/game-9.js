"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // aige-sdk:sdk
  var require_sdk = __commonJS({
    "aige-sdk:sdk"(exports, module) {
      module.exports = __aige_sdk;
    }
  });

  // scripts/main.ts
  var import_sdk2 = __toESM(require_sdk());

  // scripts/rules.ts
  var goods = [
    ["🧅", "甜洋葱", 42, 15, 2],
    ["🥕", "脆胡萝卜", 68, 25, 3],
    ["🥬", "翡翠甘蓝", 112, 40, 4],
    ["🍓", "蜜糖草莓", 78, 65, 4],
    ["🎃", "黄金南瓜", 245, 90, 5],
    ["🥚", "散养鲜蛋", 52],
    ["🍯", "金合欢蜜", 98],
    ["🍳", "洋葱滑蛋卷", 155],
    ["🍯", "蜂蜜烤胡萝卜", 225],
    ["🥗", "田园鲜蔬盘", 235],
    ["🥧", "蜂蜜草莓甜派", 320]
  ];
  var recipes = [[0, 5], [1, 6], [2, 1], [3, 3, 6]];
  var buildings = [
    ["🟢", "高压水罐长水管", 60, 3, 0, "按住动作键连续浇灌周围菜地，无需装水。"],
    ["🏠", "高脚木制鸡舍", 130, 5, 3, "送一只小白鸡，每天清晨在鸡舍旁产蛋。"],
    ["🐝", "生态花香蜂箱", 160, 4, 2, "蜜蜂每天清晨酿出一罐金合欢蜜。"],
    ["🍳", "红砖田园料理台", 180, 4, 5, "把收获加工成美食，交付餐厅订单。"],
    ["🪧", "南侧沃土 C", 220, 0, 0, "移除木牌，永久解锁 3×3 菜畦。"],
    ["🪧", "阳光果园 D", 420, 0, 0, "移除木牌，永久解锁 3×3 菜畦。"]
  ];
  var requests = [
    ["旅馆老板娘", 1, 2, 175, 6],
    ["面包师波波", 0, 2, 115, 5],
    ["星光晚宴", 10, 1, 430, 15],
    ["山谷食堂", 2, 2, 285, 8],
    ["风车咖啡馆", 7, 1, 205, 6],
    ["秋日集市", 4, 1, 310, 9],
    ["花店小满", 3, 2, 210, 7],
    ["旅行商人", 8, 1, 299, 9],
    ["晨曦旅社", 9, 1, 315, 9]
  ];
  function orders(day) {
    return [0, 1, 2].map((i) => requests[((day - 1) * 2 + i) % requests.length]);
  }
  __name(orders, "orders");
  function fresh() {
    return {
      version: 1,
      day: 1,
      minutes: 510,
      coins: 160,
      rating: 420,
      wood: 2,
      stone: 1,
      energy: 100,
      water: 12,
      seeds: [6, 3, 0, 0, 0],
      bag: goods.map(() => 0),
      built: buildings.map(() => false),
      crop: 0,
      beds: Array.from({ length: 36 }, () => ({ dug: false, wet: false, plant: -1, age: 0 })),
      depleted: {},
      eggs: 0,
      honey: 0,
      sold: 0,
      harvests: 0,
      actions: 0,
      seconds: 0,
      dug: 0,
      watered: false,
      delivered: [false, false, false],
      x: 0,
      z: 0,
      history: []
    };
  }
  __name(fresh, "fresh");
  var unlocked = /* @__PURE__ */ __name((s, i) => i < 18 || s.built[2 + Math.floor(i / 9)], "unlocked");
  var mature = /* @__PURE__ */ __name((b) => b.plant >= 0 && b.age >= (goods[b.plant][4] ?? 99), "mature");
  var rain = /* @__PURE__ */ __name((day) => day % 6 === 4 || day % 11 === 0, "rain");
  var season = /* @__PURE__ */ __name((day) => ["春", "夏", "秋", "冬"][Math.floor((day - 1) / 14) % 4], "season");
  function sleep(s) {
    s.day++;
    s.minutes = 390;
    s.energy = 100;
    s.delivered.fill(false);
    for (const b of s.beds) {
      if (b.wet && b.plant >= 0 && !mature(b)) b.age++;
      b.wet = rain(s.day) && b.dug;
    }
    if (s.built[1]) s.eggs++;
    if (s.built[2]) s.honey++;
    return "第 " + s.day + " 天 · " + (rain(s.day) ? "雨水润泽了菜园" : "又是美好的一天");
  }
  __name(sleep, "sleep");
  function till(s, i, tool) {
    const b = s.beds[i];
    if (!b || !unlocked(s, i)) return;
    if (mature(b)) {
      const id = b.plant;
      s.bag[id]++;
      s.harvests++;
      if (id === 3) b.age = 2;
      else {
        b.age = 0;
        b.plant = -1;
      }
      return "收获 " + goods[id][0] + goods[id][1] + " +1";
    }
    if (s.energy < 2) return;
    if (tool === 0 && !b.dug) {
      b.dug = true;
      b.wet = rain(s.day);
      s.energy -= 2;
      s.dug++;
      return "翻好松土了，选种子播种";
    }
    if (tool === 1 && b.dug && b.plant < 0 && s.seeds[s.crop] > 0) {
      b.plant = s.crop;
      s.seeds[s.crop]--;
      s.energy--;
      if (b.wet) s.watered = true;
      return "播下" + goods[s.crop][1] + (b.wet ? "" : "，记得每天浇水");
    }
    if ((tool === 2 && s.water > 0 || tool === 3 && s.built[0]) && b.dug && !b.wet) {
      if (tool === 2) {
        s.water--;
        s.energy--;
      }
      b.wet = true;
      if (b.plant >= 0) s.watered = true;
      return "已浇水";
    }
  }
  __name(till, "till");
  function costs(i) {
    return [...new Set(recipes[i])].map((id) => ({ id, n: recipes[i].filter((v) => v === id).length }));
  }
  __name(costs, "costs");
  function trade(s, op, i) {
    if (op === "buy" && i >= 0 && i < 5) {
      const price = goods[i][3];
      if (s.coins < price) return;
      s.coins -= price;
      s.seeds[i]++;
      s.crop = i;
      return "买到 " + goods[i][1] + "种子";
    }
    if (op === "sell" && s.bag[i] > 0) {
      const gain = goods[i][2] * s.bag[i];
      s.bag[i] = 0;
      s.coins += gain;
      s.sold += gain;
      return "出货成功，金币 +" + gain;
    }
    if (op === "build" && buildings[i] && !s.built[i]) {
      const [, name, c, w, r] = buildings[i];
      if (s.coins < c || s.wood < w || s.stone < r) return;
      s.coins -= c;
      s.wood -= w;
      s.stone -= r;
      s.built[i] = true;
      return "已建成 " + name;
    }
    if (op === "cook" && s.built[3] && recipes[i]) {
      if (costs(i).some((c) => s.bag[c.id] < c.n)) return;
      for (const id of recipes[i]) s.bag[id]--;
      s.bag[7 + i]++;
      return "做好了 " + goods[7 + i][1];
    }
    if (op === "deliver" && !s.delivered[i] && orders(s.day)[i]) {
      const [, id, n, coins, score] = orders(s.day)[i];
      if (s.bag[id] < n) return;
      s.bag[id] -= n;
      s.coins += coins;
      s.rating = Math.min(500, s.rating + score);
      s.delivered[i] = true;
      return "交付成功，金币 +" + coins;
    }
  }
  __name(trade, "trade");

  // scripts/valley.ts
  var import_sdk = __toESM(require_sdk());
  function valley(host, world) {
    const T = host.three, scene = host.scene, cam = host.camera();
    const root = new T.Group();
    scene.add(root);
    const anchor = /* @__PURE__ */ __name((name) => world.find(name).get(import_sdk.Transform).pos, "anchor");
    const actor = world.find("Fox").get(import_sdk.Transform);
    const targets = [];
    for (const e of world.query([import_sdk.Transform])) {
      const m = /^(Garden|Tree|Rock|Coop|Hive|Kitchen|Tank|Chest|Cottage)(\d*)$/.exec(e.name);
      if (!m) continue;
      const [x, , z] = anchor(e.name), i = Number(m[2]);
      if (m[1] === "Garden") for (let j = 0; j < 9; j++) targets.push({ name: e.name, x: x + (j % 3 - 1) * 1.32, z: z + (Math.floor(j / 3) - 1) * 1.32, i: i * 9 + j, kind: "bed" });
      else targets.push({ name: e.name, x, z, i, kind: m[1] });
    }
    const shapes = {
      box: new T.BoxGeometry(),
      ball: new T.DodecahedronGeometry(0.5, 1),
      rock: new T.DodecahedronGeometry(0.5),
      log: new T.CylinderGeometry(0.5, 0.53, 1, 10),
      cone: new T.ConeGeometry(0.5, 1, 9),
      slab: new T.CylinderGeometry(0.49, 0.52, 1, 7)
    };
    const mat = new T.MeshStandardMaterial({ roughness: 0.94, flatShading: true });
    const batches = {}, temp = new T.Object3D(), color = new T.Color();
    for (const key of Object.keys(shapes)) {
      const mesh = new T.InstancedMesh(shapes[key], mat, 1800);
      mesh.count = 0;
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.setColorAt(0, color);
      root.add(mesh);
      batches[key] = mesh;
    }
    function part(k, c, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0) {
      const b = batches[k], n = b.count++;
      temp.position.set(x, y, z);
      temp.rotation.set(rx, ry, rz);
      temp.scale.set(w, h, d);
      temp.updateMatrix();
      b.setMatrixAt(n, temp.matrix);
      b.setColorAt(n, color.set(c));
    }
    __name(part, "part");
    const box = part.bind(null, "box"), ball = part.bind(null, "ball"), log = part.bind(null, "log"), cone = part.bind(null, "cone"), rock = part.bind(null, "rock");
    const cream = "#fff0cb", oak = "#995431", bark = "#805032", pine = "#529851", rose = "#e66043", ink = "#462c2b";
    const rand = /* @__PURE__ */ __name((n) => {
      const x = Math.sin(n * 712.43 + 44) * 9304;
      return x - Math.floor(x);
    }, "rand");
    function tree(x, z, i, k = 1) {
      log(oak, x, k, z, 0.43 * k, 2 * k, 0.43 * k);
      if (i % 3 === 1) for (let j = 0; j < 3; j++) cone(["#3e925c", "#59ae61", "#81c755"][j], x, (1.65 + j * 0.66) * k, z, (2.32 - j * 0.46) * k, 1.94 * k, (2.32 - j * 0.46) * k);
      else {
        const c = ["#7abc43", "#90ce4a", "#5aac4d", "#a5cf47"][i % 4];
        ball(c, x, 2.48 * k, z, 2.36 * k, 2.43 * k, 2.29 * k);
        ball(c, x + 0.65 * k, 2.27 * k, z + 0.34 * k, 1.42 * k);
        if (i % 2 === 0) for (let j = 0; j < 5; j++) ball("#ff9338", x + Math.sin(j * 2) * k, (2.24 + rand(j) * 0.65) * k, z + Math.cos(j * 2) * 1.07 * k, 0.22 * k);
      }
    }
    __name(tree, "tree");
    function house(x, z, k, raised) {
      function a(c, dx, y, dz, w, h, d, r = 0) {
        box(c, x + dx * k, raised + y * k, z + dz * k, w * k, h * k, d * k, 0, 0, r);
      }
      __name(a, "a");
      if (raised) for (const dx of [-1.25, 1.25]) for (const dz of [-0.91, 0.91]) box(bark, x + dx * k, raised / 2, z + dz * k, 0.13, raised, 0.13);
      a("#ffe0a0", 0, 1.15, 0, 3.2, 2.3, 2.55);
      a(oak, 0, 0.12, 0, 3.44, 0.24, 2.72);
      a("#ffcf80", 0, 2.22, 0, 2.22, 2.22, 2.52, Math.PI / 4);
      for (const side of [-1, 1]) {
        a("#a34029", side * 0.95, 2.88, 0, 2.38, 0.23, 3.25, -side * 0.61);
        for (let j = 0; j < 6; j++) a(j % 2 ? "#db5531" : "#e46639", side * 0.95, 2.99, -1.41 + 0.56 * j, 2.34, 0.16, 0.54, -side * 0.61);
        a(oak, side * 1.5, 1.2, 1.28, 0.15, 2.34, 0.12);
        a(oak, side * 1, 1.26, 1.31, 0.76, 0.89, 0.07);
        a("#93dded", side * 1, 1.26, 1.36, 0.61, 0.72, 0.05);
        a(cream, side * 1, 1.26, 1.4, 0.06, 0.78, 0.04);
        a(cream, side * 1, 1.26, 1.4, 0.67, 0.06, 0.04);
        a("#b55738", side * 1, 0.83, 1.43, 0.9, 0.15, 0.28);
      }
      a(oak, 0, 0.96, 1.33, 0.86, 1.86, 0.14);
      a("#95512e", 0, 1, 1.42, 0.66, 1.42, 0.06);
      ball("#ffd249", x + 0.27 * k, raised + 0.94 * k, z + 1.49 * k, 0.125 * k);
      a(cream, 0, 0.07, 1.7, 1.18, 0.14, 0.69);
      a("#a94d37", 0.94, 3.28, -0.55, 0.45, 1.56, 0.43);
      a("#733527", 0.94, 4.04, -0.55, 0.59, 0.17, 0.57);
      a("#ffc15d", 0, 3.69, 0, 0.22, 0.2, 3.46);
    }
    __name(house, "house");
    function plant(x, z, id, age, ripe) {
      const h = ripe ? 0.58 : 0.18 + age * 0.07;
      log("#55963b", x, 0.16 + h * 0.4, z, 0.064, h, 0.064);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566;
        ball(i % 2 ? "#76bd2d" : "#43933a", x + 0.16 * Math.sin(a), 0.14 + h * 0.68, z + 0.16 * Math.cos(a), 0.18, h * 0.88, 0.17, Math.cos(a) * 0.97, 0, -Math.sin(a) * 0.97);
      }
      if (age > 0 || ripe) {
        const c = ["#f5b04a", "#ff711e", "#93d847", "#ee3442", "#ff8a18"][id], r = (ripe ? 1 : 0.58) * (id === 4 ? 0.72 : 0.47);
        if (id === 3) for (let j = 0; j < 4; j++) ball(c, x + 0.23 * Math.sin(j * 1.57), 0.31, z + 0.23 * Math.cos(j * 1.57), r * 0.54, r * 0.68, r * 0.54);
        else ball(c, x, 0.14 + r * 0.34, z, r, r * 0.9, r);
      }
    }
    __name(plant, "plant");
    function refresh(s) {
      for (const b of Object.values(batches)) b.count = 0;
      const autumn = season(s.day) === "秋", winter = season(s.day) === "冬";
      for (let i = 0; i < 34; i++) {
        const a = i * 0.185, r = 20 + rand(i) * 6;
        ball(winter ? "#cbe4d9" : autumn ? "#c7bb56" : i % 2 ? "#7cc569" : "#91cb62", r * Math.cos(a), -0.6, r * Math.sin(a), 11 + rand(i) * 7, 8 + rand(i + 99) * 8, 12);
        tree(14 * Math.cos(a), 14 * Math.sin(a), i, 0.8 + rand(i) * 0.74);
      }
      for (let i = 0; i < 230; i++) {
        const x = rand(i + 35) * 26 - 13, z = rand(300 + i) * 26 - 13;
        if (Math.abs(x) < 5.85 && Math.abs(z) < 5.85) continue;
        const h = 0.15 + rand(761 + i) * 0.34;
        cone(i % 3 ? "#73b838" : "#60a03e", x, h / 2, z, 0.19, h, 0.16, 0.16, 0, 0.28);
        if (i % 3 === 0) {
          ball(i % 2 ? "#fff7cd" : "#ffd034", x, h, z, 0.16);
          ball("#fff5da", x + 0.16, h * 0.7, z + 0.07, 0.128);
        }
      }
      for (let j = 0; j < 4; j++) {
        const [x, , z] = anchor("Garden" + j);
        for (let side = 0; side < 4; side++) for (let k = 0; k < 12; k++) {
          const a = side * Math.PI / 2, p = (k - 6) * 0.36;
          part("slab", k % 3 ? "#deb373" : "#f3c886", x + Math.cos(a) * p - Math.sin(a) * 2.16, 0.064, z + Math.cos(a) * 2.16 + Math.sin(a) * p, 0.34, 0.13, 0.31, 0, rand(k) * 3);
        }
        if (j > 1 && !s.built[j + 2]) {
          box(oak, x, 0.53, z, 0.12, 1.06, 0.12);
          box(cream, x, 1, z, 1.15, 0.58, 0.1);
          box(rose, x, 1, z + 0.06, 1, 0.16, 0.025);
          box(rose, x, 1, z - 0.06, 1, 0.16, 0.025);
          for (const sign of [-1, 1]) ball(oak, x + sign * 0.45, 1.18, z + 0.058, 0.055);
        }
      }
      for (const { x, z, i, name, kind } of targets) {
        if (kind === "bed") {
          if (!unlocked(s, i)) continue;
          const b = s.beds[i];
          box(b.wet ? "#75452d" : b.dug ? "#b76d3f" : "#ffe5a4", x, 0.069, z, 1.255, 0.09, 1.255);
          if (b.dug) for (let j = -1; j < 2; j++) box(b.wet ? "#865337" : "#c98249", x + j * 0.35, 0.126, z, 0.27, 0.042, 1.11);
          if (b.plant >= 0) plant(x, z, b.plant, b.age, mature(b));
        } else if (kind === "Tree") {
          if (s.depleted[name] > s.day) log(oak, x, 0.19, z, 0.48, 0.38, 0.48);
          else tree(x, z, i, 0.9 + rand(i + 53) * 0.21);
        } else if (kind === "Rock" && !(s.depleted[name] > s.day)) {
          rock("#9dabb0", x, 0.36, z, 1.2, 0.98, 1.08, 0.3, i, 0.5);
          rock("#ccd0c1", x + 0.48, 0.16, z + 0.31, 0.56, 0.46, 0.45);
        } else if (kind === "Tank") {
          box(oak, x, 0.18, z, 1.66, 0.36, 1.58);
          log("#59a5ce", x, 0.9, z, 1.31, 1.36, 1.31);
          for (const y of [0.37, 1.45]) log("#afd5ec", x, y, z, 1.38, 0.105, 1.38);
          log("#ffb63f", x, 1.62, z, 0.9, 0.16, 0.9);
          log("#4785ab", x + 1, 0.48, z, 0.18, 0.96, 0.18);
          box("#649fbe", x + 1.2, 0.95, z, 0.63, 0.12, 0.15);
          box("#649fbe", x + 1.46, 0.87, z, 0.12, 0.2, 0.15);
        } else if (kind === "Chest") {
          box(oak, x, 0.5, z, 1.48, 1, 1);
          box("#d28b41", x, 1, z, 1.57, 0.24, 1.08);
          box("#f9bd44", x, 0.86, z + 0.54, 0.23, 0.26, 0.09);
        } else if (kind === "Cottage") house(x, z, 1, 0);
        else if (kind === "Coop" && s.built[1]) {
          house(x, z, 0.58, 0.64);
          box("#ce914f", x, 0.38, z + 1.37, 0.64, 0.1, 1.38, 0.51);
          if (s.eggs) ball(cream, x + 0.74, 0.21, z + 0.76, 0.31, 0.43, 0.31);
        } else if (kind === "Hive" && s.built[2]) {
          for (let j = 0; j < 5; j++) box(j % 2 ? "#f2a129" : "#ffd357", x, 0.19 + j * 0.26, z, 1.08, 0.235, 0.94);
          box("#a2542f", x, 1.4, z, 1.32, 0.2, 1.18);
          box(ink, x, 0.42, z + 0.48, 0.48, 0.08, 0.05);
          if (s.honey) log("#ffae11", x, 0.24, z + 0.92, 0.41, 0.45, 0.41);
        } else if (kind === "Kitchen" && s.built[3]) {
          box("#bb4d31", x, 0.44, z, 1.32, 0.88, 1.16);
          box("#f4c394", x, 0.97, z, 1.52, 0.18, 1.3);
          log("#4b6170", x, 1.26, z, 0.79, 0.42, 0.79);
          log("#ffb135", x, 1.48, z, 0.64, 0.05, 0.64);
        }
      }
      for (const b of Object.values(batches)) {
        b.instanceMatrix.needsUpdate = true;
        b.instanceColor.needsUpdate = true;
      }
    }
    __name(refresh, "refresh");
    const materials = /* @__PURE__ */ new Map();
    function piece(g, k, c, x, y, z, w, h = w, d = w, rz = 0) {
      if (!materials.has(c)) materials.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.88, flatShading: true }));
      const obj = new T.Mesh(shapes[k], materials.get(c));
      obj.scale.set(w, h, d);
      obj.position.set(x, y, z);
      obj.rotation.z = rz;
      obj.castShadow = true;
      g.add(obj);
      return obj;
    }
    __name(piece, "piece");
    function group(parent = root) {
      const g = new T.Group();
      parent.add(g);
      return g;
    }
    __name(group, "group");
    const fox = group(host.object(world.find("Fox").id)), fur = "#fa9f38", coat = "#209f87";
    const legs = [], arms = [];
    for (const a of [-1, 1]) {
      legs.push(piece(fox, "log", coat, a * 0.128, 0.234, 0, 0.185, 0.45, 0.185));
      piece(fox, "ball", "#694435", a * 0.128, 0.1, 0.047, 0.22, 0.2, 0.32);
      arms.push(piece(fox, "log", cream, a * 0.31, 0.66, 0.04, 0.13, 0.51, 0.14, a * 0.14));
    }
    piece(fox, "log", coat, 0, 0.64, 0, 0.55, 0.65, 0.5);
    piece(fox, "log", "#83ead2", 0, 0.94, 0, 0.64, 0.13, 0.57);
    piece(fox, "ball", fur, 0, 1.29, 0, 0.99, 0.86, 0.9);
    for (const a of [-1, 1]) {
      piece(fox, "cone", fur, a * 0.289, 1.705, 0, 0.32, 0.49, 0.31, -a * 0.2);
      piece(fox, "cone", "#ffb489", a * 0.293, 1.718, 0.089, 0.17, 0.3, 0.18, -a * 0.2);
      piece(fox, "ball", ink, a * 0.17, 1.31, 0.419, 0.085, 0.105, 0.07);
      piece(fox, "ball", cream, a * 0.115, 1.174, 0.39, 0.35, 0.221, 0.24);
      piece(fox, "ball", "#f37e4e", a * 0.31, 1.19, 0.321, 0.106, 0.065, 0.063);
    }
    piece(fox, "ball", ink, 0, 1.215, 0.515, 0.115, 0.094, 0.085);
    const tail = piece(fox, "ball", fur, 0, 0.56, -0.41, 0.29, 0.32, 0.73);
    tail.rotation.x = 0.53;
    piece(fox, "ball", cream, 0, 0.726, -0.71, 0.23, 0.23, 0.31);
    const hand = group(fox);
    hand.position.set(-0.345, 0.65, 0.1);
    const haft = piece(hand, "log", oak, 0, 0, 0.33, 0.055, 0.83, 0.055);
    haft.rotation.x = Math.PI * 0.51;
    const head = piece(hand, "box", "#72889e", 0, 0, 0.77, 0.34, 0.126, 0.132);
    const can = piece(hand, "log", "#5eace0", 0, 0, 0.22, 0.36, 0.33, 0.36);
    const bird = group(), bee = group();
    piece(bird, "ball", "#fff9df", 0, 0.36, 0, 0.59, 0.56, 0.58);
    piece(bird, "ball", "#fffdf4", 0, 0.65, 0.15, 0.41);
    piece(bird, "ball", "#df4135", 0, 0.87, 0.15, 0.13, 0.21, 0.24);
    piece(bird, "cone", "#ffac30", 0, 0.62, 0.4, 0.18, 0.18, 0.18).rotation.x = 1.57;
    for (const a of [-1, 1]) piece(bird, "ball", ink, a * 0.108, 0.69, 0.31, 0.056);
    piece(bee, "ball", "#ffc426", 0, 0, 0, 0.28, 0.25, 0.43);
    piece(bee, "log", ink, 0, 0, 0, 0.285, 0.12, 0.285).rotation.x = 1.57;
    for (const a of [-1, 1]) piece(bee, "ball", cream, a * 0.13, 0.12, 0, 0.21, 0.09, 0.2);
    const ring = new T.Mesh(new T.RingGeometry(0.64, 0.706, 36), new T.MeshBasicMaterial({ color: "#ffffce", side: T.DoubleSide }));
    ring.rotation.x = -Math.PI / 2;
    root.add(ring);
    const hose = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: "#229354" }));
    root.add(hose);
    const drops = Array.from({ length: 17 }, () => piece(root, "ball", "#69e1ff", 0, 0, 0, 0.067));
    const [tx, , tz] = anchor("Tank"), [cx, , cz] = anchor("Coop"), [hx, , hz] = anchor("Hive");
    const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), -0.1);
    function pick(e) {
      const r = host.canvas.getBoundingClientRect();
      ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam);
      return ray.ray.intersectPlane(ground, new T.Vector3());
    }
    __name(pick, "pick");
    let previous = "", weather = "";
    const sun = host.object(world.find("Sun").id).children.find((o) => o.isDirectionalLight);
    function frame(s, t, moving, angle, near, close, tool, swing) {
      const { x, z } = s, a = -0.69, ratio = host.canvas.clientWidth / Math.max(1, host.canvas.clientHeight);
      actor.pos = [x, 0.096, z];
      actor.rot[1] = angle * 180 / Math.PI;
      fox.position.y = moving ? Math.abs(Math.sin(t * 11)) * 0.07 : Math.sin(t * 2.4) * 0.012;
      legs[0].rotation.x = moving ? Math.sin(t * 12) * 0.7 : 0;
      legs[1].rotation.x = -legs[0].rotation.x;
      arms[1].rotation.x = legs[0].rotation.x * 0.54;
      hand.rotation.x = Math.sin(swing * Math.PI) * -0.96;
      can.visible = tool === 2;
      head.visible = tool !== 2 && tool !== 1 && tool !== 3;
      haft.visible = tool !== 1 && tool !== 2;
      head.scale.set(tool === 4 ? 0.13 : 0.4, tool === 4 ? 0.32 : 0.11, tool === 5 ? 0.09 : 0.16);
      const dist = (close ? 4.55 : 11.45) * Math.max(1, Math.min(1.67, 1.23 / ratio));
      cam.position.set(x + Math.sin(a) * dist, close ? 2.52 : dist * 0.91, z + Math.cos(a) * dist);
      cam.lookAt(x, close ? 0.97 : 0.38, z);
      cam.updateMatrixWorld();
      ring.visible = !!near;
      if (near) ring.position.set(near.x, 0.165, near.z);
      bird.visible = s.built[1];
      bird.position.set(cx + 1.48 + Math.sin(t) * 0.39, 0.07 + Math.abs(Math.sin(t * 4)) * 0.085, cz + 0.66 + Math.cos(t) * 0.57);
      bird.rotation.y = t + 1.55;
      bee.visible = s.built[2];
      bee.position.set(hx + Math.sin(t * 3), 1.46 + Math.sin(t * 4) * 0.3, hz + Math.cos(t * 3));
      hose.visible = tool === 3 && s.built[0];
      const key = x.toFixed(1) + "," + z.toFixed(1) + "," + angle.toFixed(1);
      if (hose.visible && previous !== key) {
        previous = key;
        hose.geometry.dispose();
        hose.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([
          new T.Vector3(tx, 0.81, tz),
          new T.Vector3(tx + 0.9, 0.16, tz + 0.95),
          new T.Vector3((tx + x) / 2, 0.18, (tz + z) / 2 + 0.55),
          new T.Vector3(x - 0.36, 0.19, z - 0.16),
          new T.Vector3(x - 0.32 * Math.cos(angle), 0.75, z + 0.32 * Math.sin(angle))
        ]), 28, 0.048, 6, false);
      }
      drops.forEach((o, j) => {
        o.visible = (tool === 3 || tool === 2) && swing > 0;
        if (o.visible) {
          const f = (t * 2 + j / 17) % 1, b = angle + Math.sin(j * 51) * 0.66;
          o.position.set(x + Math.sin(b) * f * 2, 0.72 + 2.1 * f - 2.65 * f * f, z + Math.cos(b) * f * 2);
        }
      });
      const evening = s.minutes >= 1080, wet = rain(s.day), sky = evening ? "#736797" : wet ? "#94b7cd" : "#a6e2ff";
      if (weather !== sky) {
        weather = sky;
        scene.background = new T.Color(sky);
        if (sun) sun.intensity = evening ? 0.44 : wet ? 0.88 : 1.68;
        scene.fog = new T.Fog(sky, close ? 13 : 23, close ? 34 : 49);
      }
    }
    __name(frame, "frame");
    function dispose() {
      root.removeFromParent();
      fox.removeFromParent();
      scene.fog = null;
      for (const mesh of Object.values(batches)) mesh.dispose();
      for (const g of Object.values(shapes)) g.dispose();
      for (const m of materials.values()) m.dispose();
      for (const m of [hose, ring]) {
        m.geometry.dispose();
        m.material.dispose();
      }
      mat.dispose();
    }
    __name(dispose, "dispose");
    return { targets, pick, refresh, frame, dispose };
  }
  __name(valley, "valley");

  // scripts/skin.ts
  var css = `.farm{position:absolute;inset:0;z-index:12;pointer-events:none;color:#593d2c;font:600 14px/1.45 "Microsoft YaHei",system-ui,sans-serif;container-type:size;--paper:#fff9eaf5;--edge:2px solid #fff;--shadow:0 4px 14px #54331829;--mint:#319889;--sand:#e3d1ae}
.farm *{box-sizing:border-box}
.farm [hidden]{display:none!important}
.farm :is(button,input){font:inherit;color:inherit;pointer-events:auto}
.farm button{touch-action:manipulation;cursor:pointer;border:var(--edge);border-radius:13px;padding:7px 12px;background:var(--paper);box-shadow:var(--shadow);font-weight:750;transition:filter .15s,transform .15s}
.farm button:hover{filter:brightness(1.06);transform:translateY(-2px)}
.farm button:active{transform:translateY(1px)}
.farm button:disabled{cursor:default;filter:saturate(.45);opacity:.54;transform:none}
.farm button:focus-visible,.farm input:focus{outline:3px solid #e9a839;outline-offset:2px}
.farm .shade,.farm .sky{position:absolute;inset:0;pointer-events:auto;display:flex;align-items:center;justify-content:center;background:#382e234d;backdrop-filter:blur(3px);padding:12px}
.farm .sky{background:linear-gradient(155deg,#8bd3ed,#aee3d3 53%,#d5f3b7);overflow:auto;touch-action:pan-y;backdrop-filter:none}
.farm .card{background:#fcf6e9;box-shadow:0 14px 42px #51452c36;border:4px solid #fffefa;border-radius:25px;padding:22px;width:min(572px,96%);max-height:96%;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}
.farm .login{width:364px;max-width:100%;max-height:none;margin:auto;padding:23px 22px;text-align:center}
.farm h2{font-size:21px;margin:0;letter-spacing:-.5px;display:flex;gap:8px;align-items:center;justify-content:center}
.farm p{font-size:12px;color:#856b54;font-weight:500;margin:6px 0 16px;line-height:1.6}
.farm .tabs{display:flex;gap:8px;margin:14px 0}
.farm .tabs button{flex:1;background:#fff;border:2px solid #ddcda9;box-shadow:none;padding:9px 3px}
.farm button.green,.farm .tabs .active{background:#69b443;border-color:#508b2f;color:white}
.farm label{display:block;text-align:left;font-size:13px;margin:10px 0}
.farm input{display:block;width:100%;border:2px solid #ddcda9;border-radius:13px;background:white;padding:11px 12px;margin-top:4px;font-size:14px;font-weight:400;user-select:text}
.farm button.enter{width:100%;padding:11px 5px;box-shadow:0 3px #508b2f;font-size:16px;margin:5px 0 7px}
.farm button.link{background:none;border:0;box-shadow:none;color:#548134;text-decoration:underline;font-size:12px;padding:8px}
.farm .legal{font-size:11px;margin:10px 0 0}
.farm .error{font-size:12px;min-height:19px;color:#b45037}
.farm .tl,.farm .tr,.farm .actions,.farm .tools,.farm .go,.farm .stick,.farm .toast{position:absolute}
.farm .tl{left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top))}
.farm .tr{right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));text-align:right}
.farm .row{display:flex;gap:6px;align-items:center}
.farm .pill,.farm .guide,.farm .date,.farm .tools,.farm .toast{border:var(--edge);background:var(--paper);box-shadow:var(--shadow);border-radius:16px}
.farm .pill{padding:5px 10px;display:flex;align-items:center;gap:5px;height:33px}
.farm .money{background:#925a34;color:#ffe39a;border-color:#744227}
.farm .stars{background:#e1f4ff;color:#3378a6}
.farm .bar{width:76px;background:#e3d9bc;border-radius:12px;overflow:hidden}
.farm .bar i{display:block;height:11px;background:linear-gradient(90deg,#68bf30,#9dde47);border-radius:12px}
.farm .guide{width:max-content;margin-top:7px;padding:9px 11px;font-size:12px;line-height:1.8}
.farm .guide button{padding:1px 10px;border:0;background:var(--mint);color:white;font-size:12px;box-shadow:none}
.farm .done{color:#548437;text-decoration:line-through}
.farm .date{display:inline-block;min-width:128px;overflow:hidden;text-align:center;padding-bottom:5px}
.farm .date b{display:block;background:#ec858e;color:white;font-size:12px;padding:2px 7px}
.farm .date strong{font-size:16px}.farm .date small{display:block;color:#90684e}
.farm .tr button{font-size:12px;padding:6px 9px;max-width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.farm .actions{right:max(12px,env(safe-area-inset-right));bottom:calc(10% + 90px)}
.farm .actions button{border-color:#f5dfb9;background:linear-gradient(#bd8652,#945831);color:white;font-size:13px}
.farm .actions button:last-child{background:linear-gradient(#77b1eb,#3c7ac3)}
.farm .go{bottom:10%;right:max(13px,env(safe-area-inset-right));width:80px;height:80px;border:3px solid white;border-radius:50%;background:radial-gradient(at 40% 28%,#9cde56,#4c992a);color:white;touch-action:none;font-size:12px}
.farm .go span{display:block;font-size:23px}
.farm .stick{bottom:10%;left:max(13px,env(safe-area-inset-left));pointer-events:auto;width:108px;height:108px;display:grid;place-items:center;border:2px solid #ffffffa6;background:#fff8e345;border-radius:50%;box-shadow:var(--shadow);touch-action:none}
.farm .stick i{border:var(--edge);border-radius:50%;width:44px;height:44px;background:radial-gradient(at 30% 20%,#fff8e9,#e0c296);box-shadow:0 4px 11px #552b1740}
.farm .stick small{position:absolute;top:102%;color:white;text-shadow:0 1px 4px #674e2a}
.farm .tools,.farm .toast{bottom:max(10px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);padding:6px;background:#ecddc4d9}
.farm .tools button{position:relative;padding:3px;width:53px;height:54px;font-size:11px;background:#ffffff4d;box-shadow:none;white-space:nowrap}
.farm .tools button.selected{background:#fffae0;border-color:#ef9e1d;transform:translateY(-4px);box-shadow:0 3px 5px #d4933752}
.farm .tools span{display:block;font-size:21px}
.farm .tools i{position:absolute;right:-4px;top:-5px;border-radius:12px;color:white;background:#523522;font:700 10px/16px system-ui;padding:0 6px}
.farm .toast{bottom:24%;padding:6px 15px;background:#503823dc;color:white;font-size:13px;border:1px solid #fff9;text-align:center;max-width:80%;width:max-content;z-index:30}
.farm .title,.farm .item{display:flex;justify-content:space-between;align-items:center;gap:9px}
.farm .title{font-size:18px;font-weight:800}
.farm .title button{padding:3px 9px;box-shadow:none;border:0;background:#f1e4cd}
.farm .summary{padding:8px;background:#f0e3cb;border-radius:10px;text-align:center;font-size:13px}
.farm .item{border-bottom:1px dashed #d8c49e;padding:12px 0;font-size:14px}
.farm .item small{display:block;color:#8c7155;font-size:12px;font-weight:500;margin-top:3px}
.farm .item button{flex:none;box-shadow:none;padding:8px;font-size:13px}
.farm .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.farm .stats div{text-align:center;color:#987955;font-size:12px;border-radius:10px;background:#f4e8ce;padding:8px}
.farm .stats b{display:block;color:#704728;font-size:17px}
.farm .records{padding:4px 0 12px;line-height:1.8;font-size:13px;max-height:28cqh;overflow:auto;color:#88684d;font-weight:500}
.farm .sync{display:block;color:#5e714b;font-size:11px;margin:4px 0;text-shadow:0 1px 2px #fff}
.farm .rain{position:absolute;inset:-50%;background:repeating-linear-gradient(103deg,transparent 0 19px,#fff6 20px 21px,transparent 22px 53px);mask-image:repeating-linear-gradient(0deg,#000 0 15px,transparent 15px 90px);opacity:.52;animation:drizzle .6s infinite linear}
@keyframes drizzle{to{transform:translate(-20px,90px)}}
@container (max-height:560px){.farm .guide{font-size:10px}.farm .stick{width:82px;height:82px;bottom:14%}.farm .tr,.farm .tl{zoom:.88}.farm .actions{bottom:107px;right:12px}.farm .go{width:66px;height:66px;bottom:22px}.farm .tools{zoom:.87}.farm .toast{bottom:46%}}
@container (max-width:700px){.farm .pill{font-size:12px;padding:3px 6px;height:29px}.farm .bar{width:48px}.farm .guide{font-size:10px;padding:5px 8px}.farm .date{min-width:100px}.farm .tr .row{flex-direction:column;align-items:flex-end;gap:4px}.farm .tr button{padding:5px}.farm .actions{bottom:188px;right:12px;gap:4px}.farm .actions button{font-size:11px;padding:7px}.farm .stick{width:89px;height:89px;bottom:89px}.farm .go{bottom:89px;width:72px;height:72px}.farm .tools{gap:3px;padding:4px}.farm .tools button{width:min(14.3cqw,50px);height:51px}.farm .toast{bottom:39%}.farm .card{padding:16px}.farm .title{font-size:16px}.farm .item,.farm .summary{font-size:12px}}
@container (max-height:490px) and (max-width:700px){.farm .actions{bottom:93px;right:12px}.farm .go,.farm .stick{bottom:12px}.farm .tr .row{flex-direction:row}.farm .guide div{display:none}}
`;

  // scripts/ui.ts
  var markup = `<style>${css}</style>
<div class="hud" hidden>
<div class="rain" hidden></div>
<div class="tl"><div class="row"><div class="pill">⚡<div class="bar"><i></i></div></div><div class="pill money"></div><div class="pill stars"></div></div>
<div class="guide"><button data-do="guide">📋 牧场起步指南 ▾</button><div></div></div></div>
<div class="tr"><div class="date"></div><div class="row">
<button data-do="view">🎥 斜俯视</button><button data-do="sound" title="开关音效">🔊</button><button data-do="profile"></button></div><small class="sync"></small></div>
<div class="stick"><i></i><small>拖动行走</small></div>
<div class="actions row"><button data-do="shop">🛒 商店</button><button data-do="buildings">🔨 建造</button><button data-do="orders">🍳 订单</button><button data-do="sleep">🛌 睡觉</button></div>
<button class="go" title="空格 / E"></button><div class="tools row"></div></div>
<div class="shade" hidden><div class="card panel"></div></div>
<div class="sky"><form class="card login">
<h2>🦊🌱 暖阳牧场物语 3D</h2><p>登录后自动同步存档，并记录你的牧场日常</p>
<div class="tabs"><button type="button" class="active" data-do="login">登录</button><button type="button" data-do="register">注册</button></div>
<label>邮箱<input type="email" name="account" placeholder="请输入邮箱地址" required autocomplete="email" inputmode="email" maxlength="254"></label>
<label class="password">密码<input name="password" type="password" required placeholder="至少 6 位" autocomplete="current-password" minlength="6" maxlength="128"></label>
<div class="confirmation" hidden>
<button type="button" class="link" data-do="resend">重新发送确认邮件</button></div>
<button class="green enter" type="submit">进入牧场</button>
<button type="button" class="link" data-do="confirm" hidden>未收到确认邮件？</button>
<button type="button" class="link" data-do="guest">免登录游玩</button>
<div class="error" role="status"></div>
<p class="legal">山雀云 · 邮箱账号可跨设备续玩。<br>免登录进度与邮箱存档分开。</p>
</form></div>
<div class="toast" hidden></div>`;
  var btn = /* @__PURE__ */ __name((op, label, ok = true, style = "green") => '<button class="' + style + '" data-do="' + op + '" ' + (ok ? "" : "disabled") + ">" + label + "</button>", "btn");
  var item = /* @__PURE__ */ __name((name, desc, action) => '<div class="item"><div>' + name + "<small>" + desc + "</small></div>" + action + "</div>", "item");
  var tag = /* @__PURE__ */ __name((i) => goods[i][0] + " " + goods[i][1], "tag");
  var escape = /* @__PURE__ */ __name((text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;"), "escape");
  var pad = /* @__PURE__ */ __name((n) => String(Math.floor(n)).padStart(2, "0"), "pad");
  function panel(s, user, what, flags) {
    let title = "", body = "", tabs = "";
    const pair = /* @__PURE__ */ __name((a, b, one, two) => '<div class="tabs">' + btn(a, one, true, what === a ? "active" : "") + btn(b, two, true, what === b ? "active" : "") + "</div>", "pair");
    if (what === "shop" || what === "ship") {
      title = "🛒 暖阳种子店与出货箱";
      tabs = pair("shop", "ship", "🌱 购买种子", "📦 农场出货");
      if (what === "shop") goods.slice(0, 5).forEach((g, i) => body += item(tag(i) + "种子（持有 " + s.seeds[i] + "）", g[4] + " 天成熟 · " + (i === 3 ? "可持续采摘 · " : "") + "果实售价 🪙" + g[2], btn("buy:" + i, "🪙 " + g[3] + " 买1包", s.coins >= g[3])));
      else {
        s.bag.forEach((n, i) => {
          if (n) body += item(tag(i) + " ×" + n, "单价 🪙" + goods[i][2], btn("sell:" + i, "全部出货 +" + n * goods[i][2]));
        });
        body ||= "<p>背包里还没有农产或料理，快去菜园收获吧！</p>";
      }
    } else if (what === "buildings" || what === "land") {
      title = "🔨 牧场建造与土地扩建";
      tabs = pair("buildings", "land", "🏡 牧场设施", "🪧 扩建菜园");
      buildings.forEach(([icon, name, c, w, r, desc], i) => {
        if (i >= 4 !== (what === "land")) return;
        const price = "🪙" + c + (w ? " 🪵" + w : "") + (r ? " 🪨" + r : "");
        body += item(icon + " " + name, desc, btn("build:" + i, s.built[i] ? "已建成" : price, !s.built[i] && s.coins >= c && s.wood >= w && s.stone >= r));
      });
    } else if (what === "orders" || what === "kitchen") {
      title = "🍳 农场餐厅订单与料理";
      tabs = pair("orders", "kitchen", "📋 今日订单", "🥘 田园烹饪");
      if (what === "orders") orders(s.day).forEach(([who, id, n, c, score], i) => body += item(who + "：" + tag(id) + " ×" + n, "持有 " + s.bag[id] + " · 奖励 🪙" + c + " + ★" + score / 100, btn("deliver:" + i, s.delivered[i] ? "已交付" : "交付订单", !s.delivered[i] && s.bag[id] >= n)));
      else {
        if (!s.built[3]) body += item("🔒 尚未建造红砖田园料理台", "先建料理台，再把农产加工为美食。", btn("buildings", "去建造"));
        recipes.forEach((_, i) => body += item(tag(7 + i) + " · 🪙" + goods[7 + i][2], costs(i).map((c) => tag(c.id) + " " + s.bag[c.id] + "/" + c.n).join(" + "), btn("cook:" + i, "烹饪", s.built[3] && costs(i).every((c) => s.bag[c.id] >= c.n))));
      }
    } else if (what === "seeds") {
      title = "🌱 选择种子";
      goods.slice(0, 5).forEach((g, i) => body += item(tag(i), g[4] + " 天成熟 · 剩余 " + s.seeds[i], s.seeds[i] ? btn("seed:" + i, "选用") : btn("shop", "去商店")));
    } else if (what === "board") {
      title = "🏆 牧场排行榜";
      body = '<div class="tabs">' + btn("ranks:wealth", "财富榜") + btn("ranks:harvest", "收获榜") + '</div><p>按个人最高纪录排名 · 同分并列</p><div class="scores"></div>';
    } else if (what === "profile") {
      title = "📊 我的牧场数据";
      body = "<p>" + escape(user.name) + " · " + (user.guest ? "游客牧场" : "账号牧场") + " · " + (flags?.saves ? "服务器存档" : "本机存档") + '</p><div class="row">' + (flags?.leaderboard ? btn("board", "🏆 排行榜") : "") + (flags?.rewards ? btn("checkin", "📅 每日签到", true, "") : "") + '</div><br><div class="stats">' + ["游戏天数", "金币", "收获次数", "操作总数", "游玩时长", "记录条数"].map((k, i) => "<div><b>" + ["第 " + s.day + " 天", s.coins, s.harvests, s.actions, Math.floor(s.seconds / 60) + " 分", s.history.length][i] + "</b>" + k + "</div>").join("") + '</div><h4>最近动态</h4><div class="records">' + s.history.slice(0, 12).map(([ts, msg]) => {
        const d = new Date(ts);
        return d.getMonth() + 1 + "/" + d.getDate() + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + " · " + escape(msg);
      }).join("<br>") + '</div><div class="row">' + btn("close", "继续经营") + btn("save", "立即保存", true, "") + (flags ? (!user.guest && user.nickname ? btn("alias","游戏昵称") : "") + btn("logout", user.guest ? "返回登录页" : "退出登录", true, "") : "") + "</div>";
    } else if (what === "sleep") {
      title = "🌙 结束这一天";
      body = "<p>已浇水的作物会生长一天，体力将恢复，今日订单会刷新。还有 " + s.beds.filter((b) => b.plant >= 0 && !b.wet).length + ' 块种植地没浇水。</p><div class="row">' + btn("next", "睡到明天") + btn("close", "再逛逛", true, "") + "</div>";
    } else if (what === "conflict") {
      title = "存档版本已变化";
      body = "<p>当前账号已切换或其他窗口已保存。为避免覆盖，新进度尚未写入。请重新载入服务器存档。</p>" + btn("reload", "重新载入");
    }
    return '<div class="title">' + title + (what === "conflict" ? "" : btn("close", "✕", true, "")) + "</div>" + tabs + (tabs ? '<div class="summary">🪙 ' + s.coins + "　🪵 " + s.wood + "　🪨 " + s.stone + "　★ " + s.rating / 100 + "</div>" : "") + body;
  }
  __name(panel, "panel");

  // scripts/main.ts
  function start(host, world) {
    const w = host.window, doc = w.document, root = doc.createElement("div"), baseServices = (0, import_sdk2.gameServices)(), { auth, cloud } = baseServices;
    let services = baseServices;
    const domestic = w.workshop?.domestic;
    const flags = domestic ? {guests:true,saves:true,leaderboard:true,rewards:true} : host.cloud?.features, offline = !flags;
    let staticOnly = false;
    let local = offline || !flags?.saves, localGuest = false;
    const localSlot = /* @__PURE__ */ __name((id) => {
      const key = "farm:" + w.location.pathname + ":" + (host.cloud?.gameId ?? "local") + ":" + id;
      const read = /* @__PURE__ */ __name(() => JSON.parse(w.localStorage.getItem(key) ?? "null") ?? { revision: 0, updatedAt: 0, data: null }, "read");
      return { load: /* @__PURE__ */ __name(async () => read(), "load"), save: /* @__PURE__ */ __name(async (data, revision) => {
        if (read().revision !== revision) throw { status: 409 };
        const r = { revision: revision + 1, updatedAt: import_sdk2.clock.now() };
        w.localStorage.setItem(key, JSON.stringify({ ...r, data }));
        return r;
      }, "save") };
    }, "localSlot");
    root.className = "farm";
    root.innerHTML = markup;
    host.container.append(root);
    const $ = /* @__PURE__ */ __name((q) => root.querySelector(q), "$");
    const form = $("form"), abort = new w.AbortController(), opt = { signal: abort.signal };
    const view = valley(host, world);
    const confirmPath = new URL("../confirm/", w.location.href).pathname;
    let supportsEmail = false;
    async function checkEmailSupport() {
      const cfg = host.cloud;
      if (domestic || !cfg?.endpoint?.endsWith("/functions/v1/shanque-cloud")) return;
      try {
        const res = await w.fetch(cfg.endpoint + "/api/game/" + cfg.gameId + "/health", { cache: "no-store", signal: w.AbortSignal.timeout(1e4) });
        const health = res.ok ? await res.json() : null;
        supportsEmail = health?.gameId === cfg.gameId && health.emailVerification === true;
        $("[data-do=confirm]").hidden = !supportsEmail || confirming || staticOnly;
      } catch {
      }
    }
    __name(checkEmailSupport, "checkEmailSupport");
    const resend = $("[data-do=resend]");
    const emailField = form.elements.namedItem("account");
    const passField = form.elements.namedItem("password");
    let confirming = false, nextSend = 0, cancelTick = /* @__PURE__ */ __name(() => {
    }, "cancelTick");
    function countdown() {
      cancelTick();
      const seconds = Math.ceil((nextSend - import_sdk2.clock.now()) / 1e3);
      resend.disabled = seconds > 0;
      resend.textContent = seconds > 0 ? "重新发送（" + seconds + " 秒）" : "重新发送确认邮件";
      if (seconds > 0) cancelTick = import_sdk2.clock.after(1e3, countdown);
    }
    __name(countdown, "countdown");
    function authMode(mode, tip = "") {
      if(domestic){
        for(const field of form.querySelectorAll(".tabs,label,.enter"))field.hidden=true;
        $(".login p").textContent="使用山雀游戏工坊账号登录";
        $(".legal").textContent="账号进度同步至山雀云，游客进度留在本机。";
        return;
      }
      confirming = mode === "confirm";
      register = mode === "register";
      for (const b of form.querySelectorAll(".tabs button")) b.classList.toggle("active", b.dataset.do === mode);
      $(".confirmation").hidden = !confirming;
      $(".password").hidden = confirming;
      
      passField.disabled = confirming;
      passField.autocomplete = register ? "new-password" : "current-password";
      $("[data-do=confirm]").hidden = !supportsEmail || confirming || staticOnly;
      $(".enter").textContent = confirming ? "已确认，去登录" : register ? (supportsEmail ? '发送确认邮件' : '注册并进入牧场') : "进入牧场";
      $(".error").textContent = tip;
      if (confirming) {
        passField.value = "";
        emailField.focus();
        countdown();
      }
    }
    __name(authMode, "authMode");
    async function sendAgain() {
      if (busy || import_sdk2.clock.now() < nextSend || !emailField.reportValidity()) return;
      busy = true;
      resend.disabled = true;
      $(".error").textContent = "正在重新发送…";
      try {
        await auth.resendSignup(emailField.value.trim(), confirmPath);
        
        nextSend = import_sdk2.clock.now() + 6e4;
        $(".error").textContent = "若邮箱仍待确认，请查收最新邮件。已确认可点「登录」。";
      } catch (e) {
        $(".error").textContent = e.message;
        if (e.status === 429) nextSend = import_sdk2.clock.now() + 6e4;
      } finally {
        busy = false;
        countdown();
      }
    }
    __name(sendAgain, "sendAgain");
    let s = fresh(), user = null, busy = false, conflict = false, ready = false, register = false;
    let modal = "", tool = 0, close = false, sound = true, angle = 0, elapsed = 0, swing = 0, held = false, timeAt = 0;
    let dest = null, stick = [0, 0], audio;
    let clearToast = /* @__PURE__ */ __name(() => {
    }, "clearToast"), file;
    const sync = /* @__PURE__ */ __name((message) => $(".sync").textContent = message, "sync");
    function toast(message) {
      clearToast();
      $(".toast").textContent = message;
      $(".toast").hidden = false;
      clearToast = import_sdk2.clock.after(2300, () => $(".toast").hidden = true);
    }
    __name(toast, "toast");
    function tone(freq = 540) {
      if (!sound || !w.AudioContext) return;
      audio ??= new w.AudioContext();
      if (audio.state === "suspended") void audio.resume();
      const o = audio.createOscillator(), g = audio.createGain(), now = audio.currentTime;
      o.frequency.setValueAtTime(freq, now);
      o.frequency.linearRampToValueAtTime(freq * 1.5, now + 0.12);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.21);
      o.connect(g).connect(audio.destination);
      o.start();
      o.stop(now + 0.22);
    }
    __name(tone, "tone");
    function show(key = "") {
      if (conflict) key = "conflict";
      modal = key;
      held = false;
      dest = null;
      stick = [0, 0];
      $(".stick i").style.transform = "";
      $(".shade").hidden = !key;
      if (key && user) $(".panel").innerHTML = panel(s, user, key, localGuest ? {} : flags);
      if (key === "board") void rankings("wealth");
    }
    __name(show, "show");
    let requestId = 0;
    async function rankings(board) {
      const request = ++requestId;
      const container = $(".scores");
      container.textContent = "加载排行榜…";
      try {
        const score = board === "wealth" ? s.coins : s.harvests;
        const me = await services.leaderboard.submit(board, score);
        const top = await services.leaderboard.top(board, 20);
        if (modal !== "board" || requestId !== request || !container.isConnected) return;
        container.textContent = "我的最高纪录：第 " + me.rank + " 名 · " + me.score;
        for (const row of top) {
          const div = doc.createElement("div");
          div.className = "item";
          div.textContent = "#" + row.rank + "　" + row.avatar + " " + row.nickname + (row.mine || user?.id === row.id ? "（我）" : "") + "　" + row.score;
          container.append(div);
        }
      } catch {
        container.textContent = "排行榜暂时不可用，请稍后再试";
      }
    }
    __name(rankings, "rankings");
    async function checkIn() {
      try {
        const account = user, result = await services.rewards.checkIn();
        if (!ready || user !== account) return;
        const msg = (result.claimed ? "签到成功" : "今天已签到") + " · 共 " + result.days + " 天";
        if (result.claimed) record(msg);
        toast(msg);
      } catch {
        toast("签到失败，请稍后重试");
      }
    }
    __name(checkIn, "checkIn");
    function record(msg) {
      s.history.unshift([import_sdk2.clock.now(), msg]);
      s.history.length = Math.min(200, s.history.length);
      file?.changed();
    }
    __name(record, "record");
    function save(keep = false) {
      if (!file || conflict || !ready) return Promise.resolve(false);
      file.changed();
      return file.flush(keep);
    }
    __name(save, "save");
    async function enter(mode) {
      if (busy) return;
      busy = true;
      $(".error").textContent = "正在连接牧场…";
      const data = new w.FormData(form), name = String(data.get("account")), password = String(data.get("password"));
      try {
        let account;
        localGuest = false;
        if (offline) account = { id: "offline", name: "本机玩家", guest: false };
        else if (mode === "guest") {
          try {
            if (domestic || staticOnly) throw new Error("本机存档");
            account = await auth.guest();
          } catch {
            localGuest = true;
            account = { id: "device", name: "本机游客", guest: true };
          }
        } else if (domestic) account = await w.workshop.current();
        else if (mode === "resume") account = await auth.current();
        else {
          account = register ? await auth.register(name, password, confirmPath) : await auth.login(name, password);
          if ((await auth.current())?.id !== account.id) throw new Error("浏览器未能保留登录状态，请在系统浏览器中打开游戏。");
        }
        if (!offline && !domestic && account && !account.guest && w.workshop) {
          const named = await w.workshop.current();
          if (named?.id !== account.id) throw Error("账号已变化，请刷新");
          account = named;
        }
        local = localGuest || offline || !flags?.saves;
        if (!account) {
          $(".error").textContent = "";
          return;
        }
        services = domestic && !local ? w.workshop.servicesFor(account.id) : baseServices;
        const loaded = await (0, import_sdk2.openSave)(fresh, { service: local ? localSlot(account.id) : services.cloud, onState(state) {
          if (state === "conflict" || state === "expired" || state === "rejected") {
            conflict = true;
            show("conflict");
            return;
          }
          sync(state === "pending" ? "保存中…" : state === "saved" ? local ? "✓ 已保存到本机" : "✓ 已同步" : "未同步 · 将重试");
        } });
        if (abort.signal.aborted) {
          loaded.dispose();
          return;
        }
        if (loaded.data && (loaded.data.version !== 1 || loaded.data.beds?.length !== 36)) throw new Error("存档版本不兼容，未覆盖原存档");
        user = account;
        file = loaded;
        s = loaded.data;
        form.reset();
        ready = true;
        timeAt = import_sdk2.clock.now();
        $(".sky").hidden = true;
        $(".hud").hidden = false;
        $("[data-do=profile]").textContent = "👤 " + (user.guest ? "游客" : user.name);
        record("登录牧场");
        view.refresh(s);
        hud();
        view.frame(s, 0, false, angle, nearest(), close, tool, 0);
        host.canvas.focus();
        toast(s.history.length > 1 ? "欢迎回来！" : "点击菜地开垦 · WASD 行走，空格互动");
      } catch (err) {
        const code = err.code;
        if (code === "email_pending" || code === "email_unconfirmed") {
          if (code === "email_pending") nextSend = import_sdk2.clock.now() + 6e4;
          authMode('confirm','请点击最新邮件中的确认链接，再回到游戏用邮箱和密码登录。');
          return;
        }
        if (mode === "resume" && !host.cloud?.endpoint && [404, 405].includes(err.status ?? 0)) {
          staticOnly = true;
          for (const field of form.querySelectorAll(".tabs,label,.enter")) field.hidden = true;
          $(".login p").textContent = "当前为单机版，进度保存在此浏览器";
          $(".legal").textContent = "连接山雀云后可使用邮箱账号跨设备续玩。";
          $(".error").textContent = "";
          return;
        }
        $(".error").textContent = mode === "resume" ? "暂时无法连接，仍可免登录游玩" : err instanceof Error && err.name !== "TypeError" ? err.message : "连接失败，请稍后重试";
      } finally {
        busy = false;
      }
    }
    __name(enter, "enter");
    async function logout() {
      if (busy) return;
      busy = true;
      try {
        if (!await save()) {
          toast("进度尚未同步，请稍后重试");
          return;
        }
        if (!localGuest) await (domestic ? w.workshop : auth).logout();
        authMode("login");
        file?.dispose();
        file = void 0;
        ready = false;
        user = null;
        show();
        clearToast();
        $(".toast").hidden = true;
        $(".sky").hidden = false;
        $(".hud").hidden = true;
        $(".error").textContent = "";
        tool = 0;
        close = false;
        angle = 0;
        periodic = 0;
        lastGo = "";
        register = false;
        $("[data-do=view]").textContent = "🎥 斜俯视";
        $("[data-do=login]").classList.add("active");
        $("[data-do=register]").classList.remove("active");
        $("[name=password]").setAttribute("autocomplete", "current-password");
        $(".enter").textContent = "进入牧场";
      } catch {
        toast("退出失败，请重试");
      } finally {
        busy = false;
      }
    }
    __name(logout, "logout");
    const dist = /* @__PURE__ */ __name((p) => Math.hypot(s.x - p.x, s.z - p.z), "dist");
    function priority(p) {
      if (p.kind === "bed") {
        const b = s.beds[p.i];
        if (!unlocked(s, p.i)) return 8;
        if (mature(b)) return 0;
        if (tool === 0 && !b.dug || tool === 1 && b.dug && b.plant < 0 || (tool === 2 || tool === 3) && b.dug && !b.wet) return 1;
        return 4;
      }
      if ((p.kind === "Rock" || p.kind === "Tree") && s.depleted[p.name] > s.day) return 10;
      if (p.kind === "Tree" && tool === 4 || p.kind === "Rock" && tool === 5 || p.kind === "Tank" && tool === 2) return 0;
      if (p.kind === "Coop" && !s.built[1] || p.kind === "Hive" && !s.built[2] || p.kind === "Kitchen" && !s.built[3]) return 10;
      return 2;
    }
    __name(priority, "priority");
    function nearest() {
      let best, rank = 99;
      for (const p of view.targets) {
        const d = dist(p);
        if (d > (p.kind === "bed" ? 1.82 : 2.1)) continue;
        const k = priority(p);
        if (k < 9 && d + k * 2 < rank) {
          rank = d + k * 2;
          best = p;
        }
      }
      return best;
    }
    __name(nearest, "nearest");
    function changed(msg) {
      if (!localGuest && flags?.stats) void services.stats.track("actions").catch(() => {
      });
      if (!localGuest && flags?.achievements && s.harvests === 1 && msg.startsWith("收获")) void services.achievements.unlock("first-harvest").catch(() => {
      });
      if (!localGuest && flags?.leaderboard) {
        if (msg.includes("金币 +")) void services.leaderboard.submit("wealth", s.coins).catch(() => {
        });
        if (msg.startsWith("收获") || msg.startsWith("散养鲜蛋") || msg.startsWith("金合欢蜜")) void services.leaderboard.submit("harvest", s.harvests).catch(() => {
        });
      }
      s.actions++;
      record(msg);
      view.refresh(s);
      hud();
      tone(490 + tool * 38);
      toast(msg);
    }
    __name(changed, "changed");
    function act(p = nearest()) {
      if (!ready || busy || modal) return;
      if (!p) {
        toast("走近菜地、树木或石块再试试");
        return;
      }
      angle = Math.atan2(p.x - s.x, p.z - s.z);
      swing = 1;
      if (p.kind === "bed") {
        if (!unlocked(s, p.i)) {
          show("land");
          return;
        }
        if (tool === 3 && s.built[0]) {
          let n = 0;
          for (const q of view.targets) if (q.kind === "bed" && dist(q) < 3.1 && !mature(s.beds[q.i]) && till(s, q.i, 3)) n++;
          if (n) changed("长水管浇灌 " + n + " 格");
          return;
        }
        const result = till(s, p.i, tool);
        if (result) {
          changed(result);
          return;
        }
        const b = s.beds[p.i];
        toast(s.energy < 2 ? "体力不足，睡一觉吧" : !b.dug ? "先选锄头开垦" : tool === 2 && !s.water ? "到蓝色水罐补水" : b.plant < 0 ? tool === 1 ? "种子用完了，去商店补货" : "选择种子播种" : goods[b.plant][1] + " · 还需 " + (goods[b.plant][4] - b.age) + " 天 · " + (b.wet ? "已浇水" : "需要浇水"));
        return;
      }
      if (p.kind === "Tree" || p.kind === "Rock") {
        const tree = p.kind === "Tree";
        if (tool !== (tree ? 4 : 5)) {
          toast(tree ? "选斧头砍树" : "选十字镐采石");
          return;
        }
        if (s.energy < 5) {
          toast("体力不足，睡一觉吧");
          return;
        }
        if (s.depleted[p.name] > s.day) return;
        s.depleted[p.name] = s.day + 3;
        s.energy -= 5;
        if (tree) s.wood += 3;
        else s.stone += 2;
        changed(tree ? "获得木材 ×3" : "获得石材 ×2");
        return;
      }
      if (p.kind === "Tank") {
        s.water = 12;
        changed("水壶已装满");
      }
      if (p.kind === "Cottage") show("sleep");
      if (p.kind === "Chest") show("ship");
      if (p.kind === "Kitchen") show("kitchen");
      if (p.kind === "Coop" || p.kind === "Hive") {
        const egg = p.kind === "Coop", k = egg ? "eggs" : "honey", i = egg ? 5 : 6;
        if (!s[k]) {
          toast("明天清晨再来吧");
          return;
        }
        const n = s[k];
        s.bag[i] += n;
        s.harvests += n;
        s[k] = 0;
        changed(goods[i][1] + " +" + n);
      }
    }
    __name(act, "act");
    function select(n) {
      if (n === 3 && !s.built[0]) {
        toast("在「建造」中解锁高压长水管");
        return;
      }
      if (n === 1 && tool === 1) {
        show("seeds");
        return;
      }
      tool = n;
      dest = null;
      hud();
      tone(370);
      if (n === 1) toast("再次点击种子格可换种子");
      if (n === 4 || n === 5) toast(n === 4 ? "点树干或走近树木砍伐" : "点石块或走近岩石采集");
    }
    __name(select, "select");
    function date() {
      const m = Math.floor(s.minutes / 5) * 5;
      $(".date").innerHTML = "<b>" + season(s.day) + "季 · 第 " + s.day + " 天</b><strong>" + (rain(s.day) ? "🌧️" : m >= 1080 ? "🌙" : "🌤️") + " " + pad(m / 60) + ":" + pad(m % 60) + "</strong><small>🪵 " + s.wood + "　🪨 " + s.stone + "</small>";
    }
    __name(date, "date");
    function hud() {
      date();
      $(".rain").hidden = !rain(s.day);
      $(".bar i").style.width = s.energy + "%";
      $(".bar").title = "体力 " + s.energy + "/100";
      $(".money").textContent = "🪙 " + s.coins;
      $(".stars").textContent = "★ " + s.rating / 100;
      const goals = [s.dug >= 3, s.watered, s.harvests > 0, s.built[0], s.built[1]];
      $(".guide div").innerHTML = ["用锄头开垦 3 块菜地", "播下种子并浇水湿润", "睡觉推进天数并收获作物", "砍树建造【高压长水管】", "建造【高脚鸡舍】养小白鸡"].map((v, i) => '<div class="' + (goals[i] ? "done" : "") + '">' + (goals[i] ? "☑ " : "☐ ") + v + "</div>").join("");
      $(".tools").innerHTML = [["⛏️", "锄头", ""], [goods[s.crop][0], goods[s.crop][1], "×" + s.seeds[s.crop]], ["🚿", "水壶", s.water], ["🟢", "长水管", s.built[0] ? "" : "🔒"], ["🪓", "斧头", ""], ["🔨", "十字镐", ""]].map(([a, b, c], i) => '<button data-do="tool:' + i + '" class="' + (tool === i ? "selected" : "") + '" title="' + (i + 1) + " · " + b + '"><span>' + a + "</span>" + b + (c !== "" ? "<i>" + c + "</i>" : "") + "</button>").join("");
    }
    __name(hud, "hud");
    form.onsubmit = (e) => {
      e.preventDefault();
      if(busy)return; if(confirming){authMode('login');passField.focus();return;} void enter('form');
    };
    root.onclick = (e) => {
      const button = e.target.closest("button");
      if (e.target === $(".shade")) show();
      if (!button || !button.dataset.do || busy) return;
      const [op, arg] = button.dataset.do.split(":"), i = Number(arg);
      if (op === "confirm") {
        authMode(op, "填写注册邮箱，选择「重新发送确认邮件」。");
        return;
      }
      if (op === "resend") {
        void sendAgain();
        return;
      }
      if (op === "login" || op === "register") {
        authMode(op);
        return;
      }
      if (op === "guest") {
        void enter("guest");
        return;
      }
      if (!ready) return;
      if (op === "guide") {
        $(".guide div").hidden = !$(".guide div").hidden;
        button.textContent = "📋 牧场起步指南 " + ($(".guide div").hidden ? "▸" : "▾");
        return;
      }
      if (op === "view") {
        close = !close;
        button.textContent = close ? "🎥 第三人称" : "🎥 斜俯视";
        return;
      }
      if (op === "sound") {
        sound = !sound;
        button.textContent = sound ? "🔊" : "🔇";
        tone();
        return;
      }
      if (op === "close") {
        show();
        return;
      }
      if (op === "reload") {
        w.location.reload();
        return;
      }
      if (op === "alias") {
        const before=user;
        void w.workshop.editName(user).then(named=>{
          if(user!==before)return;
          user=named;
          $("[data-do=profile]").textContent="👤 "+user.name;
          show("profile");
        });
        return;
      }
      if (op === "logout") {
        void logout();
        return;
      }
      if (op === "checkin") {
        void checkIn();
        return;
      }
      if (op === "ranks") {
        void rankings(arg);
        return;
      }
      if (op === "save") {
        void save().then((ok) => toast(ok ? local ? "已保存到本机" : "已同步到服务器" : "未同步，请稍后重试"));
        return;
      }
      if (op === "tool") {
        select(i);
        return;
      }
      if (op === "seed") {
        s.crop = i;
        tool = 1;
        show();
        hud();
        file?.changed();
        return;
      }
      if (op === "next") {
        show();
        changed(sleep(s));
        return;
      }
      if (["buy", "sell", "build", "deliver", "cook"].includes(op)) {
        const result = trade(s, op, i);
        if (result) {
          if (op === "buy") tool = 1;
          changed(result);
          show(modal);
        }
        return;
      }
      show(op);
    };
    const joy = $(".stick"), go = $(".go");
    function drag(e) {
      const rect = joy.getBoundingClientRect(), x = e.clientX - rect.left - rect.width / 2, y = e.clientY - rect.top - rect.height / 2;
      const k = Math.max(1, Math.hypot(x, y), rect.width * 0.34);
      stick = [x / k, -y / k];
      $(".stick i").style.transform = "translate(" + stick[0] * rect.width * 0.28 + "px," + -stick[1] * rect.width * 0.28 + "px)";
    }
    __name(drag, "drag");
    joy.onpointerdown = (e) => {
      joy.setPointerCapture(e.pointerId);
      drag(e);
    };
    joy.onpointermove = (e) => {
      if (joy.hasPointerCapture(e.pointerId)) drag(e);
    };
    joy.onlostpointercapture = () => {
      stick = [0, 0];
      $(".stick i").style.transform = "";
    };
    go.onpointerdown = (e) => {
      go.setPointerCapture(e.pointerId);
      dest = null;
      held = true;
      act();
    };
    go.onlostpointercapture = () => {
      held = false;
    };
    w.addEventListener("blur", () => {
      held = false;
      stick = [0, 0];
    }, opt);
    w.addEventListener("keydown", (e) => {
      if (!ready || e.repeat || busy) return;
      if (e.code === "Escape") {
        show();
        return;
      }
      if (modal) return;
      if (/^Digit[1-6]$/.test(e.code)) select(Number(e.key) - 1);
      if (e.code === "KeyC") $("[data-do=view]").click();
      if (e.code === "KeyE" || e.code === "Space") {
        e.preventDefault();
        dest = null;
        held = true;
        act();
      }
    }, opt);
    w.addEventListener("keyup", (e) => {
      if (e.code === "Space" || e.code === "KeyE") held = false;
    }, opt);
    host.canvas.addEventListener("pointerdown", (e) => {
      if (!ready || modal || e.button !== 0) return;
      const pos = view.pick(e);
      if (!pos) return;
      let rank = Infinity, target;
      for (const p of view.targets) {
        if (priority(p) >= 9) continue;
        const d = Math.hypot(p.x - pos.x, p.z - pos.z);
        const radius = p.kind === "bed" ? 0.92 : p.kind === "Tree" || p.kind === "Cottage" ? 2.25 : 1.18;
        if (d < radius && d < rank) {
          target = p;
          rank = d;
        }
      }
      dest = target ? { ...target, target } : { x: Math.max(-12, Math.min(12, pos.x)), z: Math.max(-12, Math.min(12, pos.z)) };
    }, opt);
    function flush() {
      if (ready && !conflict) {
        void save(true);
      }
    }
    __name(flush, "flush");
    w.addEventListener("pagehide", flush, opt);
    doc.addEventListener("visibilitychange", () => {
      if (doc.hidden) flush();
      timeAt = import_sdk2.clock.now();
    }, opt);
    let periodic = 0, lastGo = "", lastMinute = -1;
    function step(dt) {
      if (!ready || busy || conflict) return;
      const now = import_sdk2.clock.now(), delta = Math.min(1, (now - timeAt) / 1e3);
      timeAt = now;
      if (!doc.hidden) {
        s.seconds += Math.max(0, delta);
        periodic += delta;
      }
      if (periodic > 30) {
        periodic = 0;
        record("在线");
      }
      if (modal) return;
      elapsed += dt;
      s.minutes += dt * 5;
      if (s.minutes >= 1440) changed(sleep(s));
      if (Math.floor(s.minutes / 5) !== lastMinute) {
        date();
        lastMinute = Math.floor(s.minutes / 5);
      }
      let [right, up] = import_sdk2.input.axis2("move");
      if (stick[0] || stick[1]) [right, up] = stick;
      if (up || right) dest = null;
      let dx = right * 0.771 + up * 0.637, dz = right * 0.637 - up * 0.771;
      if (dest) {
        const d = dist(dest);
        if (d < (dest.target ? 1.24 : 0.09)) {
          const p = dest.target;
          dest = null;
          if (p) act(p);
        } else {
          dx = (dest.x - s.x) / d;
          dz = (dest.z - s.z) / d;
        }
      }
      const moving = Math.hypot(dx, dz) > 0.065;
      if (moving) {
        angle = Math.atan2(dx, dz);
        s.x = Math.max(-12, Math.min(12, s.x + dx * dt * 4.6));
        s.z = Math.max(-12, Math.min(12, s.z + dz * dt * 4.6));
      }
      const near = nearest();
      swing = Math.max(0, swing - dt * 3.45);
      if (held && tool === 3 && !swing) act();
      const label = near?.kind === "bed" ? mature(s.beds[near.i]) ? "🌾 收获" : !unlocked(s, near.i) ? "🪧 扩建" : ["⛏️ 耕作", "🌱 播种", "🚿 浇水", "💦 喷洒", "✨ 互动", "✨ 互动"][tool] : { Tree: "🪓 砍树", Rock: "🔨 采石", Tank: "💧 补水", Coop: "🥚 拾蛋", Hive: "🍯 采蜜", Chest: "📦 出货", Kitchen: "🍳 料理", Cottage: "🛌 睡觉" }[near?.kind ?? ""] ?? "✨ 互动";
      if (lastGo !== label) {
        lastGo = label;
        go.innerHTML = "<span>" + label.split(" ")[0] + "</span>" + label.split(" ")[1];
      }
      view.frame(s, elapsed, moving, angle, near, close, tool, swing);
    }
    __name(step, "step");
    $("[data-do=guest]").hidden = !flags?.guests;
    if (local) $(".login p").textContent = "游戏进度保存在本机";
    authMode("login");
    void checkEmailSupport();
    if(w.workshop){
      const link=doc.createElement("a");
      link.href=domestic?"../#account":"../#forgot";
      link.textContent=domestic?"前往工坊登录或注册":"忘记密码？";
      link.style.color="inherit";
      form.insertBefore(link,$("[data-do=guest]"));
    }
    void enter("resume");
    return { step, dispose() {
      cancelTick();
      file?.dispose();
      clearToast();
      abort.abort();
      void audio?.close();
      view.dispose();
      root.remove();
    } };
  }
  __name(start, "start");
  (0, import_sdk2.defineSystem)({
    name: "homestead",
    phase: "logic",
    init(world) {
      const host = import_sdk2.web.current();
      if (host) world.runtimeData.set("farm", start(host, world));
    },
    update({ world, dt }) {
      world.runtimeData.get("farm")?.step(dt);
    },
    dispose(world) {
      world.runtimeData.get("farm")?.dispose();
      world.runtimeData.delete("farm");
    }
  });
})();
