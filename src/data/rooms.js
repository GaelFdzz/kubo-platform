import { INV_KEY, PROFILE_KEY, ROOMS_KEY, THEME_KEY, readJSON, stateKey, writeJSON } from "../data/storage.js";
import { DEFAULT_ROOMS, INVITES, SEEDS, m } from "../data/seeds.js";

  function getRooms() {
    var r = readJSON(ROOMS_KEY);
    if (!Array.isArray(r)) { r = DEFAULT_ROOMS.slice(); writeJSON(ROOMS_KEY, r); }
    return r;
  }
  function getInvites() {
    var r = readJSON(INV_KEY);
    if (!Array.isArray(r)) { r = Object.keys(INVITES); writeJSON(INV_KEY, r); }
    return r;
  }
  function newState(id) {
    var s = SEEDS[id];
    return {
      v: 2,
      members: s ? JSON.parse(JSON.stringify(s.members)) : [m("VR", "Valeria", "a", true, "Creadora")],
      msgs: s ? JSON.parse(JSON.stringify(s.msgs)) : [],
      files: s ? s.files.slice() : [],
      extra: [],
      qa: s ? JSON.parse(JSON.stringify(s.qa)) : [],
      replyIx: 0,
      pin: s && s.pin != null ? s.pin : null,
      off: [],
      cards: [],
      guide: !s,
      read: s && s.read != null ? s.read : (s ? s.msgs.length : 0),
      ambient: !(s && s.ambient),
      code: Math.random().toString(36).slice(2, 8),
      settings: defaultSettings(),
      requests: s && s.requests ? JSON.parse(JSON.stringify(s.requests)) : [],
      archived: false,
      ui: { rail: "open", ai: "open" }
    };
  }
  /* Ajustes de acceso de cada sala: enlace activo, aprobación al entrar y quién invita */
  function defaultSettings() { return { linkOn: true, approval: true, who: "admins" }; }
  function roomTone(r) {
    if (r.tone) return r.tone;
    var h = 0;
    for (var i = 0; i < r.id.length; i++) h = (h * 31 + r.id.charCodeAt(i)) >>> 0;
    return ["a", "b", "c"][h % 3];
  }
  function loadState(id) {
    var s = readJSON(stateKey(id));
    s = s && s.v === 2 ? s : newState(id);
    s.off = s.off || [];
    s.cards = s.cards || [];
    s.settings = s.settings || defaultSettings();
    s.requests = s.requests || [];
    return s;
  }
  function resetAll() {
    try {
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf("kubo:") === 0 && k !== THEME_KEY && k !== PROFILE_KEY) localStorage.removeItem(k); });
    } catch (e) { /* ignorar */ }
  }

export { getRooms, getInvites, newState, defaultSettings, roomTone, loadState, resetAll };
