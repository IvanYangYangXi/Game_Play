"use strict";
var ShanqueCloud = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // packages/shanque-cloud/src/client.ts
  var client_exports = {};
  __export(client_exports, {
    ServiceError: () => ServiceError,
    cloudModules: () => cloudModules,
    createGameClient: () => createGameClient
  });
  function cloudModules(request) {
    return {
      leaderboard: {
        submit: async (board, score) => (await request("rank/submit", { board, score })).entry,
        top: (board, limit = 20) => request("rank/top", { board, limit }),
        me: async (board) => (await request("rank/me", { board })).entry
      },
      rewards: { checkIn: () => request("checkin", {}) },
      profile: {
        get: () => request("profile"),
        set: (nickname, avatar = "\u{1F426}") => request("profile", { nickname, avatar })
      },
      friends: {
        list: () => request("friends"),
        add: (id) => request("friends", { id }),
        remove: (id) => request("friends", { id, remove: true })
      },
      achievements: {
        list: () => request("achievements"),
        unlock: (badge) => request("achievements", { badge })
      },
      stats: {
        get: () => request("stats"),
        track: (metric, amount = 1) => request("stats", { metric, amount })
      }
    };
  }
  var ServiceError = class extends Error {
    constructor(status, message, code) {
      super(message);
      this.status = status;
      this.code = code;
    }
    status;
    code;
  };
  function createGameClient(resolveBase, getWindow = () => window) {
    let owner;
    function request(route,body,keepalive=false) {
      const usage=getWindow().SQUsage;
      const name=route.startsWith('save/')?(body?'save':'load'):route.replaceAll('/','.');
      return usage?usage.measure('game-api',name,()=>send(route,body,keepalive)):send(route,body,keepalive);
    }
    async function send(route, body, keepalive) {
      const prefix = typeof resolveBase === "string" ? resolveBase : resolveBase();
      const w = getWindow();
      if (owner && body && !["login", "register", "verify", "resend", "guest", "logout"].includes(route)) body = { ...body, owner };
      const res = await w.fetch(prefix + "/" + route, {
        credentials: "include",
        cache: "no-store",
        keepalive,
        signal: w.AbortSignal.timeout(12e3),
        ...body === void 0 ? {} : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json) throw new ServiceError(res.status, json?.error ?? "\u8D26\u53F7\u670D\u52A1\u4E0D\u53EF\u7528", json?.code);
      if (route === "me") owner = json.user?.id;
      if (["login", "register", "verify", "guest"].includes(route)) owner = json.id;
      if (route === "logout") owner = void 0;
      return json;
    }
    return {
      ...cloudModules(request),
      auth: {
        current: () => request("me").then((r) => r.user),
        register: (name, password, confirmPath) => request("register", { name, password, confirmPath }),
        verifySignup: (name, otp) => request("verify", { name, otp: otp.trim() }),
        resendSignup: (name, confirmPath) => request("resend", { name, confirmPath }),
        login: (name, password) => request("login", { name, password }),
        guest: () => request("guest", {}),
        logout: () => request("logout", {})
      },
      cloud: {
        load: (slot = "main") => request("save/" + encodeURIComponent(slot)),
        save: (data, revision, slot = "main", keepalive = false) => request("save/" + encodeURIComponent(slot), { data, revision, owner }, keepalive)
      }
    };
  }
  return __toCommonJS(client_exports);
})();
