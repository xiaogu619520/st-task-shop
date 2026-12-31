// 星尘系统 4.0 · 统一数据模型、迁移、结算与提示词引擎
var SCHEMA_VERSION = 4;
var MAX_LEDGER = 100;
var MAX_USED_PROPS = 50;
var MARK_BEGIN = "<<<STARDUST-SYSTEM v4.0.0 BEGIN>>>";
var MARK_END = "<<<STARDUST-SYSTEM v4.0.0 END>>>";

var CHARACTER_FIELDS = [
  "body_features", "personality", "occupation", "pubic_hair",
  "fetishes", "hobbies", "likes", "residence", "other_info"
];

var CHARACTER_LABELS = {
  body_features: "身体特征",
  personality: "性格",
  occupation: "职业",
  pubic_hair: "阴毛",
  fetishes: "特殊癖好",
  hobbies: "爱好",
  likes: "喜欢的事物",
  residence: "住所",
  other_info: "其他"
};

var BODY_FIELDS = [
  "pussy", "mons", "vagina", "uterus", "uterine_semen",
  "lower_abdomen", "nipples", "anus", "intestines", "tattoos"
];

var BODY_LABELS = {
  pussy: "小穴",
  mons: "阴阜",
  vagina: "阴道",
  uterus: "子宫",
  uterine_semen: "子宫内精液",
  lower_abdomen: "小腹",
  nipples: "乳头",
  anus: "屁眼",
  intestines: "肠道内",
  tattoos: "纹身"
};

function nowStr() {
  var d = new Date();
  var p = function (n) { return n < 10 ? "0" + n : String(n); };
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " +
         p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
}

function extractText(raw) {
  if (raw == null) return "";
  if (typeof raw === "string") return raw;
  if (typeof raw.content === "string") return raw.content;
  if (typeof raw.text === "string") return raw.text;
  if (typeof raw.data === "string") return raw.data;
  if (raw.data && typeof raw.data === "object") {
    if (typeof raw.data.content === "string") return raw.data.content;
    if (typeof raw.data.text === "string") return raw.data.text;
  }
  return "";
}

function isFileNotFoundError(e) {
  if (!e) return false;
  var msg = String((e && e.message) || e).toLowerCase();
  return msg.indexOf("enoent") >= 0 ||
         msg.indexOf("not exist") >= 0 ||
         msg.indexOf("no such file") >= 0 ||
         msg.indexOf("not found") >= 0 ||
         msg.indexOf("filenotfound") >= 0;
}

function currencyOf(world) {
  var n = world && world.points_name != null ? String(world.points_name).trim() : "";
  return n || "积分";
}

function unitOf(world) {
  var u = world && world.time_unit != null ? String(world.time_unit).trim() : "";
  return u || "天";
}

function defaultWorld() {
  return {
    system_name: "系统",
    genre: "",
    points_name: "",
    time_unit: "",
    story_time: 0,
    story_label: "",
    theme: "stardust",
    custom_prompt: "",
    prompt_enabled: true,
    shop_refresh_interval: 0,
    shop_refresh_at: 0,
    task_refresh_interval: 0,
    task_refresh_at: 0,
    shop_refresh_pending: false,
    task_refresh_pending: false
  };
}

function defaultUser() {
  return {
    name: "",
    status: "",
    location: "",
    notes: "",
    used_props: [],
    equipment: [],
    updated_at: "",
    active_id: ""
  };
}

function defaultData() {
  return {
    schema: SCHEMA_VERSION,
    world: defaultWorld(),
    user: defaultUser(),
    protagonists: [],
    directives: [],
    resources: [],
    resource_ledger: [],
    characters: [],
    important_items: [],
    body_states: [],
    skills: [],
    custom_tables: [],
    points: 0,
    stats_totals: { earned: 0, spent: 0 },
    tasks: [],
    task_types: [],
    prop_categories: [],
    props: [],
    shop_items: [],
    ledger: []
  };
}

function nextId(prefix, list, minDigits) {
  var digits = minDigits || 3;
  var maxNum = 0;
  var existing = {};
  var arr = Array.isArray(list) ? list : [];
  var re = new RegExp("^" + prefix + "_(\\d+)$");
  for (var i = 0; i < arr.length; i++) {
    var id = String((arr[i] && arr[i].id) || "");
    if (id) existing[id] = true;
    var m = re.exec(id);
    if (m) {
      var n = parseInt(m[1], 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  }
  var num = maxNum + 1;
  var padNum = function (v) {
    var s = String(v);
    while (s.length < digits) s = "0" + s;
    return s;
  };
  var candidate = prefix + "_" + padNum(num);
  while (existing[candidate]) {
    num += 1;
    candidate = prefix + "_" + padNum(num);
  }
  return candidate;
}

function normalizeWorld(w) {
  var d = defaultWorld();
  if (!w || typeof w !== "object" || Array.isArray(w)) return d;
  var st = Number(w.story_time);
  return {
    system_name: w.system_name != null && String(w.system_name).trim() !== "" ? String(w.system_name).trim() : "系统",
    genre: w.genre != null ? String(w.genre).trim() : "",
    points_name: w.points_name != null ? String(w.points_name).trim() : "",
    time_unit: w.time_unit != null ? String(w.time_unit).trim() : "",
    story_time: isFinite(st) && !isNaN(st) ? st : 0,
    story_label: w.story_label != null ? String(w.story_label).trim() : "",
    theme: w.theme != null && String(w.theme).trim() !== "" ? String(w.theme).trim() : "stardust",
    custom_prompt: w.custom_prompt != null ? String(w.custom_prompt) : "",
    prompt_enabled: w.prompt_enabled !== false,
    shop_refresh_interval: Math.max(0, Number(w.shop_refresh_interval) || 0),
    shop_refresh_at: Math.max(0, Number(w.shop_refresh_at) || 0),
    task_refresh_interval: Math.max(0, Number(w.task_refresh_interval) || 0),
    task_refresh_at: Math.max(0, Number(w.task_refresh_at) || 0),
    shop_refresh_pending: w.shop_refresh_pending === true,
    task_refresh_pending: w.task_refresh_pending === true
  };
}

function normalizeUser(u) {
  u = u && typeof u === "object" ? u : {};
  var used = [];
  if (Array.isArray(u.used_props)) {
    for (var i = 0; i < u.used_props.length; i++) {
      var r = u.used_props[i] && typeof u.used_props[i] === "object" ? u.used_props[i] : {};
      var nm = r.name != null ? String(r.name).trim() : "";
      if (!nm) continue;
      var usedCats = categoriesOf(r);
      used.push({
        name: nm,
        categories: usedCats,
        category: usedCats.length ? usedCats[0] : "",
        effect: r.effect != null ? String(r.effect).trim() : "",
        icon: r.icon != null && String(r.icon).trim() ? String(r.icon).trim() : "🎁",
        quantity: Math.max(1, parseInt(r.quantity, 10) || 1),
        used_at: r.used_at != null ? String(r.used_at) : ""
      });
    }
  }
  if (used.length > MAX_USED_PROPS) used = used.slice(-MAX_USED_PROPS);

  var eq = [];
  if (Array.isArray(u.equipment)) {
    for (var j = 0; j < u.equipment.length; j++) {
      var e = u.equipment[j] && typeof u.equipment[j] === "object" ? u.equipment[j] : {};
      var enm = e.name != null ? String(e.name).trim() : "";
      if (!enm) continue;
      var eqCats = categoriesOf(e);
      eq.push({
        id: e.id != null && String(e.id).trim() ? String(e.id).trim() : ("equip_" + (j + 1)),
        name: enm,
        slot: e.slot != null ? String(e.slot).trim() : "",
        categories: eqCats,
        category: eqCats.length ? eqCats[0] : "",
        effect: e.effect != null ? String(e.effect).trim() : "",
        description: e.description != null ? String(e.description).trim() : "",
        icon: e.icon != null && String(e.icon).trim() ? String(e.icon).trim() : "🎽",
        equipped_at: e.equipped_at != null ? String(e.equipped_at) : "",
        by_player: playerFlag(e),
        player_fields: pfFrom(e)
      });
    }
  }
  return {
    name: u.name != null ? String(u.name).trim() : "",
    status: u.status != null ? String(u.status).trim() : "",
    location: u.location != null ? String(u.location).trim() : "",
    notes: u.notes != null ? String(u.notes).trim() : "",
    used_props: used,
    equipment: eq,
    updated_at: u.updated_at != null ? String(u.updated_at) : "",
    active_id: u.active_id != null ? String(u.active_id).trim() : ""
  };
}

/* 玩家手动添加标记：by_player=true 的条目由玩家在插件界面维护，AI 不得覆盖或删除 */
function isPlayerItem(x) {
  return !!(x && x.by_player === true);
}
function playerFlag(x) {
  return x && x.by_player === true ? true : undefined;
}
/* 分类提示：AI 可以按剧情自行新建道具/商城分类（新建的分类带 ai_made 标记，玩家可在界面把它设为固定）
   分类已存在或为空时返回空串；新建时返回一句提示，附在工具回执后面。 */
function newCategoryHint(data, cat) {
  var list = normalizeCategoryList(cat);
  if (!list.length) return "";
  var arr = data && Array.isArray(data.prop_categories) ? data.prop_categories : [];
  var hints = [];
  for (var li = 0; li < list.length; li++) {
    var c = list[li];
    var exists = false;
    for (var i = 0; i < arr.length; i++) {
      if (!arr[i]) continue;
      var nm = arr[i].name != null ? String(arr[i].name).trim() : "";
      if (nm && nm.toLowerCase() === c.toLowerCase()) { exists = true; break; }
    }
    if (!exists) hints.push("（分类「" + c + "」为 AI 新建，已标记为 AI 生成；玩家可在「06 设定 · 分类与生成备注」把它设为固定）");
  }
  return hints.join("");
}
/* 任务类型提示：AI 可以按剧情新建自定义任务类型（新建的带 ai_made 标记，玩家可在界面把它设为固定） */
function newTaskTypeHint(data, rawType) {
  var list = normalizeCategoryList(rawType);
  if (!list.length) return "";
  var arr = data && Array.isArray(data.task_types) ? data.task_types : [];
  var hints = [];
  for (var li = 0; li < list.length; li++) {
    var s = list[li];
    if (!s || builtinTaskType(s)) continue;
    var exists = false;
    for (var i = 0; i < arr.length; i++) {
      if (!arr[i]) continue;
      var nm = arr[i].name != null ? String(arr[i].name).trim() : "";
      if (nm && nm.toLowerCase() === s.toLowerCase()) { exists = true; break; }
    }
    if (!exists) hints.push("（任务类型「" + s + "」为 AI 新建，已标记为 AI 生成；玩家可在「01 任务 · 类型管理」把它设为固定）");
  }
  return hints.join("");
}
/* 多主角名单：由玩家在插件界面手动添加，AI 只能更新名单中已有角色，不能新增 */
function normalizeProtagonists(list, user) {
  var out = [];
  var seen = {};
  if (Array.isArray(list)) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i] && typeof list[i] === "object" ? list[i] : {};
      var nm = r.name != null ? String(r.name).trim() : "";
      if (!nm) continue;
      var key = nm.toLowerCase();
      if (seen[key]) continue;
      seen[key] = true;
      out.push({
        id: r.id != null && String(r.id).trim() ? String(r.id).trim() : nextId("hero", out, 3),
        name: nm,
        status: r.status != null ? String(r.status).trim() : "",
        location: r.location != null ? String(r.location).trim() : "",
        notes: r.notes != null ? String(r.notes).trim() : "",
        by_player: playerFlag(r),
        player_fields: pfFrom(r),
        created_at: r.created_at != null ? String(r.created_at) : "",
        updated_at: r.updated_at != null ? String(r.updated_at) : ""
      });
    }
  }
  // 旧存档迁移：user 里已有的主角信息转成第一条手动名单，不丢数据
  if (!out.length && user && user.name) {
    out.push({
      id: "hero_001",
      name: String(user.name).trim(),
      status: user.status || "",
      location: user.location || "",
      notes: user.notes || "",
      by_player: true,
      created_at: user.updated_at || "",
      updated_at: user.updated_at || ""
    });
  }
  return out;
}

function syncProtagonists(data) {
  if (!data || typeof data !== "object") return;
  if (!data.user || typeof data.user !== "object") data.user = defaultUser();
  var u = data.user;
  var list = normalizeProtagonists(data.protagonists, u);
  data.protagonists = list;
  var activeId = u.active_id != null ? String(u.active_id).trim() : "";
  var active = null;
  for (var i = 0; i < list.length; i++) {
    if (String(list[i].id) === activeId) { active = list[i]; break; }
  }
  if (!active && list.length) {
    active = list[0];
    activeId = String(active.id);
  }
  if (!active) {
    u.active_id = "";
    return;
  }
  u.active_id = activeId;
  u.name = active.name;
  u.status = active.status;
  u.location = active.location;
  u.notes = active.notes;
  if (active.updated_at) u.updated_at = active.updated_at;
}

function normalizeDirectiveScope(raw) {
  var s = String(raw || "").trim().toLowerCase();
  if (s === "shop" || s === "商城") return "shop";
  if (s === "task" || s === "任务") return "task";
  if (s === "rule" || s === "规则" || s === "剧情") return "rule";
  return "prop";
}

function directiveScopeLabel(scope) {
  if (scope === "shop") return "商城方向";
  if (scope === "task") return "任务方向";
  if (scope === "rule") return "剧情规则";
  return "道具方向";
}

function normalizeDirective(d, idx) {
  d = d && typeof d === "object" ? d : {};
  var content = d.content != null ? String(d.content).trim() : (d.note != null ? String(d.note).trim() : "");
  return {
    id: d.id != null && String(d.id).trim() ? String(d.id).trim() : ("dir_" + (idx + 1)),
    scope: normalizeDirectiveScope(d.scope),
    content: content,
    enabled: d.enabled !== false,
    created_at: d.created_at != null ? String(d.created_at) : ""
  };
}

function normalizeResourceCostList(list) {
  var out = [];
  if (!Array.isArray(list)) return out;
  for (var i = 0; i < list.length; i++) {
    var r = list[i] && typeof list[i] === "object" ? list[i] : {};
    var amt = Number(r.amount);
    if (!isFinite(amt) || isNaN(amt) || amt <= 0) continue;
    var nm = r.name != null ? String(r.name).trim() : "";
    var rid = r.resource_id != null ? String(r.resource_id).trim() : "";
    if (!nm && !rid) continue;
    out.push({
      resource_id: rid,
      name: nm || rid,
      amount: amt
    });
  }
  return out;
}

function normalizeRewardPropsList(list) {
  var out = [];
  if (!Array.isArray(list)) return out;
  for (var i = 0; i < list.length; i++) {
    var p = list[i] && typeof list[i] === "object" ? list[i] : {};
    var nm = p.name != null ? String(p.name).trim() : "";
    if (!nm) continue;
    var qty = parseInt(p.quantity, 10);
    if (isNaN(qty) || qty < 1) qty = 1;
    var cats = categoriesOf(p);
    out.push({
      name: nm,
      categories: cats,
      category: cats.length ? cats[0] : "",
      effect: p.effect != null ? String(p.effect).trim() : "",
      icon: p.icon != null && String(p.icon).trim() ? String(p.icon).trim() : "🎁",
      quantity: qty
    });
  }
  return out;
}

function normalizeCategoryList(value, fallback) {
  var raw = [];
  var add = function (v) {
    if (v == null) return;
    if (Array.isArray(v)) {
      for (var i = 0; i < v.length; i++) add(v[i]);
      return;
    }
    var s = String(v).trim();
    if (!s) return;
    var parts = s.split(/[,，、;；|\n\r]+/);
    for (var j = 0; j < parts.length; j++) {
      var part = String(parts[j] || "").trim();
      if (part) raw.push(part);
    }
  };
  add(value);
  if (!raw.length && fallback !== undefined) add(fallback);
  var out = [];
  var seen = {};
  for (var k = 0; k < raw.length; k++) {
    var item = raw[k];
    var key = item.toLowerCase();
    if (seen[key]) continue;
    seen[key] = true;
    out.push(item);
  }
  return out;
}

function categoriesOf(item) {
  item = item && typeof item === "object" ? item : {};
  var list = normalizeCategoryList(item.categories);
  if (!list.length) list = normalizeCategoryList(item.category);
  return list;
}

function categoriesText(item, fallback) {
  var list = categoriesOf(item);
  if (list.length) return list.join("|");
  return fallback != null ? String(fallback) : "";
}

function taskTagList(task) {
  task = task && typeof task === "object" ? task : {};
  var list = normalizeCategoryList(task.categories);
  if (!list.length) list = normalizeCategoryList(task.type);
  if (!list.length) list = ["main"];
  var typeRaw = task.type != null && String(task.type).trim() ? String(task.type).trim() : list[0];
  var builtin = builtinTaskType(typeRaw);
  if (builtin) list[0] = taskTypeLabel(builtin);
  return list;
}

function taskTagText(task) {
  return taskTagList(task).join("|");
}

function builtinTaskType(raw) {
  var s = String(raw == null ? "" : raw).trim().toLowerCase();
  if (s === "main" || s === "主线" || s === "主线任务") return "main";
  if (s === "side" || s === "支线" || s === "支线任务") return "side";
  if (s === "available" || s === "可接取" || s === "可接取任务") return "available";
  return "";
}

function normalizeTaskType(raw, customNames) {
  var b = builtinTaskType(raw);
  if (b) return b;
  var s = String(raw == null ? "" : raw).trim();
  if (s && Array.isArray(customNames)) {
    for (var i = 0; i < customNames.length; i++) {
      var nm = customNames[i] != null ? String(customNames[i]).trim() : "";
      if (nm && nm.toLowerCase() === s.toLowerCase()) return nm;
    }
  }
  return "main";
}

function taskTypeLabel(type) {
  if (type === "side") return "支线";
  if (type === "available") return "可接取";
  if (type === "main") return "主线";
  var s = type != null ? String(type).trim() : "";
  return s || "主线";
}

function taskTypeNames(data) {
  var out = [];
  var arr = data && Array.isArray(data.task_types) ? data.task_types : [];
  for (var i = 0; i < arr.length; i++) {
    var nm = arr[i] && arr[i].name != null ? String(arr[i].name).trim() : "";
    if (nm) out.push(nm);
  }
  return out;
}

function syncTaskTypes(data) {
  var out = [];
  var seen = {};
  var addType = function (nm, existingId, note, byPlayer, aiMade, pf) {
    var clean = nm != null ? String(nm).trim() : "";
    if (!clean || builtinTaskType(clean)) return;
    var key = clean.toLowerCase();
    if (seen[key]) return;
    seen[key] = true;
    var tid = existingId != null && String(existingId).trim() ? String(existingId).trim() : nextId("tt", out, 3);
    var rec = {
      id: tid,
      name: clean,
      note: note != null ? String(note).trim() : ""
    };
    if (byPlayer === true) rec.by_player = true;
    else if (aiMade === true) rec.ai_made = true;
    if (pf && typeof pf === "object") rec.player_fields = pf;
    out.push(rec);
  };
  if (Array.isArray(data.task_types)) {
    for (var i = 0; i < data.task_types.length; i++) {
      var c = data.task_types[i];
      if (c && c.name) addType(c.name, c.id, c.note, c.by_player === true, c.ai_made === true, c.player_fields);
    }
  }
  if (Array.isArray(data.tasks)) {
    for (var j = 0; j < data.tasks.length; j++) {
      var t = data.tasks[j];
      if (!t) continue;
      var tags = normalizeCategoryList(t.categories);
      if (tags.length) {
        for (var tj = 0; tj < tags.length; tj++) addType(tags[tj], null, null, false, true);
      } else if (t.type) addType(t.type, null, null, false, true);
    }
  }
  data.task_types = out;
  return out;
}

function normalizeTask(t, idx, customNames) {
  t = t && typeof t === "object" ? t : {};
  var rawSt = String(t.status || "pending").trim().toLowerCase();
  var st = "pending";
  if (rawSt === "completed" || rawSt === "approved" || rawSt === "done") st = "completed";
  else if (rawSt === "expired") st = "expired";
  else if (rawSt === "failed") st = "failed";
  else st = "pending"; // v3 submitted / rejected 无缝迁移为待完成

  var rawTags = normalizeCategoryList(t.categories);
  if (!rawTags.length) rawTags = normalizeCategoryList(t.type);
  var type = normalizeTaskType(rawTags.length ? rawTags[0] : t.type, customNames);
  var tags = rawTags.length ? rawTags : [type];
  tags[0] = type;
  var tl = Number(t.time_limit);
  if (!isFinite(tl) || isNaN(tl) || tl < 0) tl = 0;
  var cs = Number(t.created_story_time);
  if (!isFinite(cs) || isNaN(cs) || cs < 0) cs = 0;
  var es = Number(t.expires_story_time);
  if (!isFinite(es) || isNaN(es) || es < 0) es = tl > 0 ? cs + tl : 0;
  var pn = Number(t.penalty);
  if (!isFinite(pn) || isNaN(pn) || pn < 0) pn = 0;
  var rw = Number(t.reward);
  if (!isFinite(rw) || isNaN(rw) || rw < 0) rw = 0;

  return {
    id: t.id != null && String(t.id).trim() ? String(t.id).trim() : ("task_" + (idx + 1)),
    title: t.title != null ? String(t.title).trim() : "未命名任务",
    description: t.description != null ? String(t.description).trim() : "",
    reward: rw,
    status: st,
    categories: tags,
    type: type,
    reward_resources: normalizeResourceCostList(t.reward_resources),
    reward_props: normalizeRewardPropsList(t.reward_props),
    note: t.note != null ? String(t.note).trim() : "",
    time_limit: tl,
    created_story_time: cs,
    expires_story_time: es,
    penalty: pn,
    penalty_applied: t.penalty_applied === true,
    penalty_applied_amount: Number(t.penalty_applied_amount) || 0,
    completed_at: t.completed_at != null ? String(t.completed_at) : "",
    by_player: playerFlag(t),
    player_fields: pfFrom(t),
    created_at: t.created_at != null ? String(t.created_at) : ""
  };
}

function normalizeResource(r, idx) {
  r = r && typeof r === "object" ? r : {};
  var amt = Number(r.amount);
  if (!isFinite(amt) || isNaN(amt) || amt < 0) amt = 0;
  var bp = playerFlag(r);
  var out = {
    id: r.id != null && String(r.id).trim() ? String(r.id).trim() : ("res_" + (idx + 1)),
    name: r.name != null ? String(r.name).trim() : "",
    icon: r.icon != null && String(r.icon).trim() ? String(r.icon).trim() : "🧪",
    amount: amt,
    unit: r.unit != null ? String(r.unit).trim() : "",
    description: r.description != null ? String(r.description).trim() : "",
    by_player: bp,
    player_fields: pfFrom(r),
    updated_at: r.updated_at != null ? String(r.updated_at) : ""
  };
  if (r.ai_made === true && bp !== true) out.ai_made = true;
  return out;
}
function normalizeResourceLedger(l, idx) {
  l = l && typeof l === "object" ? l : {};
  var d = Number(l.delta);
  if (!isFinite(d) || isNaN(d)) d = 0;
  return {
    id: l.id != null && String(l.id).trim() ? String(l.id).trim() : ("rled_" + (idx + 1)),
    resource_id: l.resource_id != null ? String(l.resource_id) : "",
    resource_name: l.resource_name != null ? String(l.resource_name) : "",
    delta: d,
    reason: l.reason != null ? String(l.reason) : "",
    created_at: l.created_at != null ? String(l.created_at) : ""
  };
}

function normalizeCharacter(c, idx) {
  c = c && typeof c === "object" ? c : {};
  var out = {
    id: c.id != null && String(c.id).trim() ? String(c.id).trim() : ("char_" + (idx + 1)),
    name: c.name != null && String(c.name).trim() ? String(c.name).trim() : "未命名角色",
    updated_at: c.updated_at != null ? String(c.updated_at) : ""
  };
  for (var i = 0; i < CHARACTER_FIELDS.length; i++) {
    var k = CHARACTER_FIELDS[i];
    out[k] = c[k] != null ? String(c[k]).trim() : "";
  }
  if (c.by_player === true) out.by_player = true;
  var cpf2 = pfFrom(c);
  if (cpf2) out.player_fields = cpf2;
  return out;
}
function normalizeImportantItem(i, idx) {
  i = i && typeof i === "object" ? i : {};
  return {
    id: i.id != null && String(i.id).trim() ? String(i.id).trim() : ("imp_" + (idx + 1)),
    owner: i.owner != null ? String(i.owner).trim() : "",
    name: i.name != null && String(i.name).trim() ? String(i.name).trim() : "未命名物品",
    description: i.description != null ? String(i.description).trim() : "",
    reason: i.reason != null ? String(i.reason).trim() : "",
    by_player: playerFlag(i),
    player_fields: pfFrom(i),
    updated_at: i.updated_at != null ? String(i.updated_at) : ""
  };
}

function normalizeBodyState(b, idx) {
  b = b && typeof b === "object" ? b : {};
  var out = {
    id: b.id != null && String(b.id).trim() ? String(b.id).trim() : ("body_" + (idx + 1)),
    character: b.character != null ? String(b.character).trim() : "",
    updated_at: b.updated_at != null ? String(b.updated_at) : ""
  };
  for (var i = 0; i < BODY_FIELDS.length; i++) {
    var k = BODY_FIELDS[i];
    out[k] = b[k] != null ? String(b[k]).trim() : "";
  }
  if (b.by_player === true) out.by_player = true;
  var bpf2 = pfFrom(b);
  if (bpf2) out.player_fields = bpf2;
  return out;
}

function normalizeSkill(s, idx) {
  s = s && typeof s === "object" ? s : {};
  return {
    id: s.id != null && String(s.id).trim() ? String(s.id).trim() : ("skill_" + (idx + 1)),
    character: s.character != null ? String(s.character).trim() : "",
    name: s.name != null && String(s.name).trim() ? String(s.name).trim() : "未命名技能",
    effect: s.effect != null ? String(s.effect).trim() : "",
    side_effect: s.side_effect != null ? String(s.side_effect).trim() : "",
    note: s.note != null ? String(s.note).trim() : "",
    by_player: playerFlag(s),
    player_fields: pfFrom(s),
    updated_at: s.updated_at != null ? String(s.updated_at) : ""
  };
}
function normalizeCustomTable(t, idx) {
  t = t && typeof t === "object" ? t : {};
  var cols = [];
  var seenId = {};
  var seenName = {};
  var rawCols = Array.isArray(t.columns) ? t.columns : [];
  for (var i = 0; i < rawCols.length; i++) {
    var rc = rawCols[i];
    var nm = "";
    var cid = "";
    if (typeof rc === "string") nm = rc.trim();
    else if (rc && typeof rc === "object") {
      nm = rc.name != null ? String(rc.name).trim() : "";
      cid = rc.id != null ? String(rc.id).trim() : "";
    }
    if (!nm || seenName[nm]) continue;
    if (!cid || seenId[cid]) cid = "col_" + (cols.length + 1);
    while (seenId[cid]) cid = cid + "_x";
    seenName[nm] = true;
    seenId[cid] = true;
    cols.push({ id: cid, name: nm });
  }
  var rows = [];
  var rawRows = Array.isArray(t.rows) ? t.rows : [];
  for (var r = 0; r < rawRows.length; r++) {
    var rr = rawRows[r];
    if (!rr || typeof rr !== "object") continue;
    var vals = rr.values && typeof rr.values === "object" ? rr.values : {};
    var mapped = {};
    for (var c = 0; c < cols.length; c++) {
      var col = cols[c];
      var v = vals[col.id];
      if (v === undefined) v = vals[col.name];
      if (v !== undefined && v !== null) mapped[col.id] = String(v).trim();
    }
    rows.push({
      id: rr.id != null && String(rr.id).trim() !== "" ? String(rr.id).trim() : ("row_" + (rows.length + 1)),
      values: mapped,
      by_player: playerFlag(rr),
      player_fields: pfFrom(rr)
    });
  }
  return {
    id: t.id != null && String(t.id).trim() ? String(t.id).trim() : ("tbl_" + ((idx || 0) + 1)),
    name: t.name != null ? String(t.name).trim() : "",
    columns: cols,
    rows: rows,
    by_player: playerFlag(t),
    player_fields: pfFrom(t),
    updated_at: t.updated_at != null ? String(t.updated_at) : ""
  };
}
function normalizeProp(p, idx) {
  p = p && typeof p === "object" ? p : {};
  var q = parseInt(p.quantity, 10);
  if (isNaN(q) || q < 0) q = 1;
  return {
    id: p.id != null && String(p.id).trim() ? String(p.id).trim() : ("prop_" + (idx + 1)),
    name: p.name != null && String(p.name).trim() ? String(p.name).trim() : "未命名道具",
    categories: categoriesOf(p),
    category: categoriesOf(p).length ? categoriesOf(p)[0] : "",
    effect: p.effect != null ? String(p.effect).trim() : "",
    description: p.description != null ? String(p.description).trim() : "",
    quantity: q,
    icon: p.icon != null && String(p.icon).trim() ? String(p.icon).trim() : "🎁",
    source_item_id: p.source_item_id != null ? String(p.source_item_id) : "",
    by_player: playerFlag(p),
    player_fields: pfFrom(p),
    created_at: p.created_at != null ? String(p.created_at) : "",
    updated_at: p.updated_at != null ? String(p.updated_at) : ""
  };
}

function normalizeShopItem(s, idx) {
  s = s && typeof s === "object" ? s : {};
  var cost = Number(s.cost);
  if (!isFinite(cost) || isNaN(cost) || cost < 0) cost = 0;
  var stock = parseInt(s.stock, 10);
  if (isNaN(stock) || stock < -1) stock = -1;
  var stockMax = parseInt(s.stock_max, 10);
  if (isNaN(stockMax) || stockMax < -1) stockMax = -1;
  return {
    id: s.id != null && String(s.id).trim() ? String(s.id).trim() : ("item_" + (idx + 1)),
    name: s.name != null && String(s.name).trim() ? String(s.name).trim() : (s.title != null && String(s.title).trim() ? String(s.title).trim() : "未命名商品"),
    categories: categoriesOf(s),
    category: categoriesOf(s).length ? categoriesOf(s)[0] : "",
    effect: s.effect != null ? String(s.effect).trim() : "",
    description: s.description != null ? String(s.description).trim() : "",
    cost: cost,
    cost_resources: normalizeResourceCostList(s.cost_resources),
    stock: stock,
    stock_max: stockMax,
    icon: s.icon != null && String(s.icon).trim() ? String(s.icon).trim() : "🎁",
    by_player: playerFlag(s),
    player_fields: pfFrom(s)
  };
}

function normalizeLedger(l, idx) {
  l = l && typeof l === "object" ? l : {};
  var amt = Number(l.amount);
  if (!isFinite(amt) || isNaN(amt)) amt = 0;
  return {
    id: l.id != null && String(l.id).trim() ? String(l.id).trim() : ("led_" + (idx + 1)),
    kind: String(l.kind || (amt < 0 ? "expense" : "income")) === "expense" ? "expense" : "income",
    amount: Math.abs(amt),
    reason: l.reason != null ? String(l.reason) : "",
    ref_id: l.ref_id != null ? String(l.ref_id) : "",
    created_at: l.created_at != null ? String(l.created_at) : ""
  };
}

function syncPropCategories(data) {
  var seen = {};
  var out = [];
  var addCat = function (nm, existingId, note, byPlayer, aiMade, pf) {
    var clean = nm != null ? String(nm).trim() : "";
    if (!clean || seen[clean]) return;
    seen[clean] = true;
    var cid = existingId != null && String(existingId).trim() ? String(existingId).trim() : nextId("cat", out, 3);
    var rec = {
      id: cid,
      name: clean,
      note: note != null ? String(note).trim() : ""
    };
    if (byPlayer === true) rec.by_player = true;
    else if (aiMade === true) rec.ai_made = true;
    if (pf && typeof pf === "object") rec.player_fields = pf;
    out.push(rec);
  };
  if (Array.isArray(data.prop_categories)) {
    for (var i = 0; i < data.prop_categories.length; i++) {
      var c = data.prop_categories[i];
      if (c && c.name) addCat(c.name, c.id, c.note, c.by_player === true, c.ai_made === true, c.player_fields);
    }
  }
  if (Array.isArray(data.props)) {
    for (var j = 0; j < data.props.length; j++) {
      var propCats = categoriesOf(data.props[j]);
      for (var pj = 0; pj < propCats.length; pj++) addCat(propCats[pj], null, null, false, true);
    }
  }
  if (Array.isArray(data.shop_items)) {
    for (var k = 0; k < data.shop_items.length; k++) {
      var shopCats = categoriesOf(data.shop_items[k]);
      for (var sk = 0; sk < shopCats.length; sk++) addCat(shopCats[sk], null, null, false, true);
    }
  }
  data.prop_categories = out;
  return out;
}

/* ===== 「清空 AI生成」：保留玩家手动设定，只清除 AI生成的内容 ===== */
/* 读取已有快照的副本（用于 normalize 时原样带过） */
function pfFrom(src) {
  if (!src || !src.player_fields || typeof src.player_fields !== "object") return undefined;
  var out = {};
  for (var k in src.player_fields) {
    if (Object.prototype.hasOwnProperty.call(src.player_fields, k)) out[k] = src.player_fields[k];
  }
  return out;
}
/* 玩家在界面上亲手填写的字段快照：只记录非空字段 */
function playerFields(obj) {
  var out = {};
  if (!obj || typeof obj !== "object") return out;
  for (var k in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, k)) continue;
    var v = obj[k];
    if (v === undefined || v === null) continue;
    if (typeof v === "string") {
      if (v.trim() === "") continue;
      out[k] = v.trim();
    } else if (v && typeof v === "object") {
      out[k] = JSON.parse(JSON.stringify(v));
    } else {
      out[k] = v;
    }
  }
  return out;
}
function sameFieldValue(a, b) {
  if (a === b) return true;
  var x = a === undefined || a === null ? "" : a;
  var y = b === undefined || b === null ? "" : b;
  if (typeof x === "object" || typeof y === "object") return JSON.stringify(x) === JSON.stringify(y);
  return String(x) === String(y);
}
/* 把玩家条目里 AI 补充的字段还原成玩家填写时的内容 */
function stripToPlayerFields(rec, fieldNames, defaults) {
  if (!rec || typeof rec !== "object") return 0;
  if (!rec.player_fields || typeof rec.player_fields !== "object") return 0;
  var changed = 0;
  for (var i = 0; i < fieldNames.length; i++) {
    var k = fieldNames[i];
    var want = Object.prototype.hasOwnProperty.call(rec.player_fields, k)
      ? rec.player_fields[k]
      : (defaults && Object.prototype.hasOwnProperty.call(defaults, k) ? defaults[k] : "");
    if (sameFieldValue(rec[k], want)) continue;
    rec[k] = want && typeof want === "object" ? JSON.parse(JSON.stringify(want)) : want;
    changed++;
  }
  return changed;
}
var CLEAR_AI_FIELDS = {
  protagonist: ["name", "status", "location", "notes"],
  prop: ["name", "categories", "category", "effect", "description", "quantity", "icon"],
  shop: ["name", "categories", "category", "effect", "description", "cost", "cost_resources", "stock", "stock_max", "icon"],
  task: ["title", "categories", "description", "type", "reward", "reward_resources", "reward_props", "note", "time_limit", "penalty"],
  resource: ["name", "icon", "amount", "unit", "description"],
  equipment: ["name", "slot", "categories", "category", "effect", "description", "icon"],
  character: ["name"].concat(CHARACTER_FIELDS),
  body: ["character"].concat(BODY_FIELDS),
  imp: ["name", "owner", "description", "reason"],
  skill: ["name", "character", "effect", "side_effect", "note"],
  category: ["name", "note"],
  taskType: ["name", "note"]
};
var CLEAR_AI_DEFAULTS = {
  prop: { categories: [], category: "", quantity: 1, icon: "🎁" },
  shop: { categories: [], category: "", cost: 0, cost_resources: [], stock: -1, stock_max: -1, icon: "🎁" },
  task: { categories: ["side"], type: "side", reward: 0, reward_resources: [], reward_props: [], time_limit: 0, penalty: 0 },
  resource: { amount: 0, icon: "🧪" },
  equipment: { categories: [], category: "", icon: "🎽" }
};
function clearAiGenerated(data) {
  var report = {
    removed: { props: 0, shop_items: 0, tasks: 0, resources: 0, resource_ledger: 0, equipment: 0, characters: 0, body_states: 0, important_items: 0, skills: 0, custom_tables: 0, table_rows: 0, ai_categories: 0, ai_task_types: 0, protagonists: 0 },
    cleared_fields: 0,
    kept: { protagonists: 0, categories: 0, task_types: 0 }
  };
  if (!data || typeof data !== "object") return report;
  var R = report.removed;

  if (Array.isArray(data.props)) {
    var keepProps = [];
    for (var i = 0; i < data.props.length; i++) {
      var p = data.props[i];
      if (p && p.by_player === true) {
        report.cleared_fields += stripToPlayerFields(p, CLEAR_AI_FIELDS.prop, CLEAR_AI_DEFAULTS.prop);
        keepProps.push(p);
      } else R.props++;
    }
    data.props = keepProps;
  }

  if (Array.isArray(data.shop_items)) {
    var keepShop = [];
    for (var s = 0; s < data.shop_items.length; s++) {
      var sh = data.shop_items[s];
      if (sh && sh.by_player === true) {
        report.cleared_fields += stripToPlayerFields(sh, CLEAR_AI_FIELDS.shop, CLEAR_AI_DEFAULTS.shop);
        keepShop.push(sh);
      } else R.shop_items++;
    }
    data.shop_items = keepShop;
  }

  if (Array.isArray(data.tasks)) {
    var keepTasks = [];
    for (var t = 0; t < data.tasks.length; t++) {
      var tk = data.tasks[t];
      if (tk && tk.by_player === true) {
        report.cleared_fields += stripToPlayerFields(tk, CLEAR_AI_FIELDS.task, CLEAR_AI_DEFAULTS.task);
        keepTasks.push(tk);
      } else R.tasks++;
    }
    data.tasks = keepTasks;
  }

  var removedResourceKeys = {};
  if (Array.isArray(data.resources)) {
    var keepRes = [];
    for (var r = 0; r < data.resources.length; r++) {
      var rs = data.resources[r];
      if (rs && rs.by_player === true) {
        report.cleared_fields += stripToPlayerFields(rs, CLEAR_AI_FIELDS.resource, CLEAR_AI_DEFAULTS.resource);
        keepRes.push(rs);
      } else {
        R.resources++;
        if (rs && rs.id) removedResourceKeys["id:" + String(rs.id)] = true;
        if (rs && rs.name) removedResourceKeys["n:" + String(rs.name)] = true;
      }
    }
    data.resources = keepRes;
  }
  if (Array.isArray(data.resource_ledger)) {
    var keepResourceLedger = [];
    for (var rli = 0; rli < data.resource_ledger.length; rli++) {
      var rl = data.resource_ledger[rli];
      if (!rl) continue;
      var rlDeadById = rl.resource_id && removedResourceKeys["id:" + String(rl.resource_id)];
      var rlDeadByName = rl.resource_name && removedResourceKeys["n:" + String(rl.resource_name)];
      if (rlDeadById || rlDeadByName) R.resource_ledger++;
      else keepResourceLedger.push(rl);
    }
    data.resource_ledger = keepResourceLedger;
  }

  if (data.user && Array.isArray(data.user.equipment)) {
    var keepEq = [];
    for (var e = 0; e < data.user.equipment.length; e++) {
      var eq = data.user.equipment[e];
      if (eq && eq.by_player === true) {
        report.cleared_fields += stripToPlayerFields(eq, CLEAR_AI_FIELDS.equipment, CLEAR_AI_DEFAULTS.equipment);
        keepEq.push(eq);
      } else R.equipment++;
    }
    data.user.equipment = keepEq;
  }

  if (Array.isArray(data.characters)) {
    var keepCh = [];
    for (var c = 0; c < data.characters.length; c++) {
      var ch = data.characters[c];
      if (ch && ch.by_player === true) {
        report.cleared_fields += stripToPlayerFields(ch, CLEAR_AI_FIELDS.character, null);
        keepCh.push(ch);
      } else R.characters++;
    }
    data.characters = keepCh;
  }

  if (Array.isArray(data.body_states)) {
    var keepBd = [];
    for (var b = 0; b < data.body_states.length; b++) {
      var bd = data.body_states[b];
      if (bd && bd.by_player === true) {
        report.cleared_fields += stripToPlayerFields(bd, CLEAR_AI_FIELDS.body, null);
        keepBd.push(bd);
      } else R.body_states++;
    }
    data.body_states = keepBd;
  }

  if (Array.isArray(data.important_items)) {
    var keepImp = [];
    for (var m = 0; m < data.important_items.length; m++) {
      var im = data.important_items[m];
      if (im && im.by_player === true) {
        report.cleared_fields += stripToPlayerFields(im, CLEAR_AI_FIELDS.imp, null);
        keepImp.push(im);
      } else R.important_items++;
    }
    data.important_items = keepImp;
  }

  if (Array.isArray(data.skills)) {
    var keepSk = [];
    for (var k = 0; k < data.skills.length; k++) {
      var sk = data.skills[k];
      if (sk && sk.by_player === true) {
        report.cleared_fields += stripToPlayerFields(sk, CLEAR_AI_FIELDS.skill, null);
        keepSk.push(sk);
      } else R.skills++;
    }
    data.skills = keepSk;
  }

  if (Array.isArray(data.custom_tables)) {
    var keepTb = [];
    for (var tb = 0; tb < data.custom_tables.length; tb++) {
      var table = data.custom_tables[tb];
      if (table && table.by_player === true) {
        report.cleared_fields += stripToPlayerFields(table, ["name", "columns"], null);
        var keepRows = [];
        var rowsArr = Array.isArray(table.rows) ? table.rows : [];
        for (var rr = 0; rr < rowsArr.length; rr++) {
          var row = rowsArr[rr];
          if (row && row.by_player === true) {
            if (row.player_fields && typeof row.player_fields === "object" && !sameFieldValue(row.values || {}, row.player_fields)) {
              row.values = JSON.parse(JSON.stringify(row.player_fields));
              report.cleared_fields++;
            }
            keepRows.push(row);
          } else R.table_rows++;
        }
        table.rows = keepRows;
        keepTb.push(table);
      } else R.custom_tables++;
    }
    data.custom_tables = keepTb;
  }

  if (Array.isArray(data.prop_categories)) {
    var keepCat = [];
    for (var ci = 0; ci < data.prop_categories.length; ci++) {
      var ct = data.prop_categories[ci];
      if (!ct) continue;
      if (ct.by_player === true) {
        report.cleared_fields += stripToPlayerFields(ct, CLEAR_AI_FIELDS.category, null);
        report.kept.categories++;
        keepCat.push(ct);
      } else if (ct.ai_made === true) R.ai_categories++;
      else { report.kept.categories++; keepCat.push(ct); }
    }
    data.prop_categories = keepCat;
  }

  if (Array.isArray(data.task_types)) {
    var keepTT = [];
    for (var ti = 0; ti < data.task_types.length; ti++) {
      var tt = data.task_types[ti];
      if (!tt) continue;
      if (tt.by_player === true) {
        report.cleared_fields += stripToPlayerFields(tt, CLEAR_AI_FIELDS.taskType, null);
        report.kept.task_types++;
        keepTT.push(tt);
      } else if (tt.ai_made === true) R.ai_task_types++;
      else { report.kept.task_types++; keepTT.push(tt); }
    }
    data.task_types = keepTT;
  }

  /* 主角名单：保留玩家手动添加的（并还原 AI 补充字段），清掉纯 AI 新增的 */
  if (Array.isArray(data.protagonists)) {
    var keptHeroes = [];
    for (var pi = 0; pi < data.protagonists.length; pi++) {
      var hero = data.protagonists[pi];
      if (!hero) continue;
      if (hero.by_player === true) {
        report.cleared_fields += stripToPlayerFields(hero, CLEAR_AI_FIELDS.protagonist, null);
        keptHeroes.push(hero);
        report.kept.protagonists++;
      } else {
        R.protagonists++;
      }
    }
    data.protagonists = keptHeroes;
  }

  /* 清掉已删除资源在玩家商品/任务里的悬空引用 */
  var aliveRes = {};
  var resArr = Array.isArray(data.resources) ? data.resources : [];
  for (var ar = 0; ar < resArr.length; ar++) {
    if (!resArr[ar]) continue;
    if (resArr[ar].id) aliveRes["id:" + String(resArr[ar].id)] = true;
    if (resArr[ar].name) aliveRes["n:" + String(resArr[ar].name)] = true;
  }
  var pruneResList = function (list) {
    if (!Array.isArray(list)) return list;
    var kept = [];
    for (var q = 0; q < list.length; q++) {
      var it = list[q];
      if (!it) continue;
      if ((it.resource_id && aliveRes["id:" + String(it.resource_id)]) || (it.name && aliveRes["n:" + String(it.name)])) kept.push(it);
    }
    return kept;
  };
  if (Array.isArray(data.shop_items)) {
    for (var ps = 0; ps < data.shop_items.length; ps++) {
      var shp = data.shop_items[ps];
      if (!shp) continue;
      shp.cost_resources = pruneResList(shp.cost_resources);
      if (shp.player_fields && shp.player_fields.cost_resources) shp.player_fields.cost_resources = pruneResList(shp.player_fields.cost_resources);
    }
  }
  if (Array.isArray(data.tasks)) {
    for (var pt = 0; pt < data.tasks.length; pt++) {
      var tkp = data.tasks[pt];
      if (!tkp) continue;
      tkp.reward_resources = pruneResList(tkp.reward_resources);
      if (tkp.player_fields && tkp.player_fields.reward_resources) tkp.player_fields.reward_resources = pruneResList(tkp.player_fields.reward_resources);
    }
  }

  syncPropCategories(data);
  syncTaskTypes(data);
  syncProtagonists(data);
  return report;
}
function clearAiReportText(report) {
  if (!report || !report.removed) return "已清空 AI 生成。";
  var R = report.removed;
  var parts = [];
  if (R.props) parts.push("道具 " + R.props + " 件");
  if (R.shop_items) parts.push("商城商品 " + R.shop_items + " 件");
  if (R.tasks) parts.push("任务 " + R.tasks + " 个");
  if (R.resources) parts.push("资源 " + R.resources + " 种");
  if (R.resource_ledger) parts.push("资源流水 " + R.resource_ledger + " 条");
  if (R.equipment) parts.push("装备 " + R.equipment + " 件");
  if (R.characters) parts.push("角色档案 " + R.characters + " 条");
  if (R.body_states) parts.push("身体状态 " + R.body_states + " 条");
  if (R.important_items) parts.push("重要物品 " + R.important_items + " 条");
  if (R.skills) parts.push("技能 " + R.skills + " 条");
  if (R.custom_tables) parts.push("自定义表 " + R.custom_tables + " 张");
  if (R.table_rows) parts.push("表格行 " + R.table_rows + " 条");
  if (R.ai_categories) parts.push("AI 自建分类 " + R.ai_categories + " 个");
  if (R.ai_task_types) parts.push("AI 自建任务类型 " + R.ai_task_types + " 个");
  var keptParts = [];
  if (report.kept && report.kept.protagonists) keptParts.push("主角 " + report.kept.protagonists + " 位");
  if (report.kept && report.kept.categories) keptParts.push("分类 " + report.kept.categories + " 个");
  if (report.kept && report.kept.task_types) keptParts.push("任务类型 " + report.kept.task_types + " 个");
  return "已清空 AI 生成：" + (parts.length ? parts.join("、") : "当前没有 AI 生成的条目") +
    (keptParts.length ? "；保留玩家设定（" + keptParts.join("、") + "）" : "") +
    (report.cleared_fields ? "，并把 " + report.cleared_fields + " 处 AI 补充的字段还原成你填写时的内容" : "") + "。";
}
function normalizeData(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return defaultData();

  var out = defaultData();
  out.world = normalizeWorld(parsed.world);
  out.user = normalizeUser(parsed.user);
  out.protagonists = normalizeProtagonists(parsed.protagonists, out.user);
  syncProtagonists(out);

  var dirs = [];
  var seenDir = {};
  if (Array.isArray(parsed.directives)) {
    for (var di = 0; di < parsed.directives.length; di++) {
      var nd = normalizeDirective(parsed.directives[di], dirs.length);
      if (nd.content && !seenDir[nd.scope + "::" + nd.content]) {
        seenDir[nd.scope + "::" + nd.content] = true;
        dirs.push(nd);
      }
    }
  }
  // 无缝迁移旧版 v3 prop_notes 到 directives
  if (Array.isArray(parsed.prop_notes)) {
    for (var pni = 0; pni < parsed.prop_notes.length; pni++) {
      var pn = parsed.prop_notes[pni];
      var noteTxt = pn && pn.note != null ? String(pn.note).trim() : "";
      if (noteTxt && !seenDir["prop::" + noteTxt]) {
        seenDir["prop::" + noteTxt] = true;
        dirs.push({
          id: nextId("dir", dirs, 3),
          scope: "prop",
          content: noteTxt,
          enabled: true,
          created_at: ""
        });
      }
    }
  }
  out.directives = dirs;

  if (Array.isArray(parsed.resources)) {
    for (var ri = 0; ri < parsed.resources.length; ri++) {
      var rr = normalizeResource(parsed.resources[ri], out.resources.length);
      if (rr.name) out.resources.push(rr);
    }
  }
  if (Array.isArray(parsed.resource_ledger)) {
    for (var rli = 0; rli < parsed.resource_ledger.length; rli++) {
      out.resource_ledger.push(normalizeResourceLedger(parsed.resource_ledger[rli], rli));
    }
    if (out.resource_ledger.length > MAX_LEDGER) out.resource_ledger = out.resource_ledger.slice(-MAX_LEDGER);
  }
  if (Array.isArray(parsed.characters)) {
    for (var ci = 0; ci < parsed.characters.length; ci++) out.characters.push(normalizeCharacter(parsed.characters[ci], ci));
  }
  if (Array.isArray(parsed.important_items)) {
    for (var ii = 0; ii < parsed.important_items.length; ii++) out.important_items.push(normalizeImportantItem(parsed.important_items[ii], ii));
  }
  if (Array.isArray(parsed.body_states)) {
    for (var bi = 0; bi < parsed.body_states.length; bi++) out.body_states.push(normalizeBodyState(parsed.body_states[bi], bi));
  }
  if (Array.isArray(parsed.skills)) {
    for (var ski = 0; ski < parsed.skills.length; ski++) out.skills.push(normalizeSkill(parsed.skills[ski], ski));
  }
  if (Array.isArray(parsed.custom_tables)) {
    for (var cti = 0; cti < parsed.custom_tables.length; cti++) {
      var ctn = normalizeCustomTable(parsed.custom_tables[cti], out.custom_tables.length);
      if (ctn.name && ctn.columns.length) out.custom_tables.push(ctn);
    }
  }

  var pts = Number(parsed.points);
  out.points = isFinite(pts) && !isNaN(pts) ? pts : 0;

  var customTaskNames = [];
  var seenTaskTypeNames = {};
  var collectTaskTypeName = function (raw) {
    var nm = raw != null ? String(raw).trim() : "";
    if (!nm || builtinTaskType(nm)) return;
    var key = nm.toLowerCase();
    if (seenTaskTypeNames[key]) return;
    seenTaskTypeNames[key] = true;
    customTaskNames.push(nm);
  };
  if (Array.isArray(parsed.task_types)) {
    for (var tti = 0; tti < parsed.task_types.length; tti++) {
      if (parsed.task_types[tti]) collectTaskTypeName(parsed.task_types[tti].name);
    }
  }
  if (Array.isArray(parsed.tasks)) {
    for (var tti2 = 0; tti2 < parsed.tasks.length; tti2++) {
      if (!parsed.tasks[tti2]) continue;
      var rawTaskTags = normalizeCategoryList(parsed.tasks[tti2].categories);
      if (rawTaskTags.length) {
        for (var rtti = 0; rtti < rawTaskTags.length; rtti++) collectTaskTypeName(rawTaskTags[rtti]);
      } else collectTaskTypeName(parsed.tasks[tti2].type);
    }
  }
  if (Array.isArray(parsed.tasks)) {
    for (var ti = 0; ti < parsed.tasks.length; ti++) out.tasks.push(normalizeTask(parsed.tasks[ti], ti, customTaskNames));
  }
  if (Array.isArray(parsed.props)) {
    for (var pi = 0; pi < parsed.props.length; pi++) {
      var np = normalizeProp(parsed.props[pi], out.props.length);
      if (np.quantity > 0) out.props.push(np);
    }
  }
  if (Array.isArray(parsed.shop_items)) {
    for (var si = 0; si < parsed.shop_items.length; si++) out.shop_items.push(normalizeShopItem(parsed.shop_items[si], si));
  }
  if (Array.isArray(parsed.prop_categories)) {
    out.prop_categories = parsed.prop_categories;
  }
  if (Array.isArray(parsed.task_types)) {
    out.task_types = parsed.task_types;
  }
  syncPropCategories(out);
  syncTaskTypes(out);

  var fullLedger = [];
  if (Array.isArray(parsed.ledger)) {
    for (var li = 0; li < parsed.ledger.length; li++) fullLedger.push(normalizeLedger(parsed.ledger[li], li));
  }
  var calcEarned = 0;
  var calcSpent = 0;
  for (var fl = 0; fl < fullLedger.length; fl++) {
    if (fullLedger[fl].kind === "expense") calcSpent += fullLedger[fl].amount;
    else calcEarned += fullLedger[fl].amount;
  }
  var stObj = parsed.stats_totals && typeof parsed.stats_totals === "object" ? parsed.stats_totals : null;
  out.stats_totals = {
    earned: stObj && isFinite(Number(stObj.earned)) ? Math.max(calcEarned, Number(stObj.earned)) : calcEarned,
    spent: stObj && isFinite(Number(stObj.spent)) ? Math.max(calcSpent, Number(stObj.spent)) : calcSpent
  };
  out.ledger = fullLedger.length > MAX_LEDGER ? fullLedger.slice(-MAX_LEDGER) : fullLedger;
  out.schema = SCHEMA_VERSION;
  return out;
}

function pushLedger(data, kind, amount, reason, refId) {
  var val = Math.abs(Number(amount) || 0);
  if (val <= 0) return;
  var k = kind === "expense" ? "expense" : "income";
  if (!data.stats_totals || typeof data.stats_totals !== "object") {
    data.stats_totals = { earned: 0, spent: 0 };
  }
  if (k === "expense") data.stats_totals.spent = (Number(data.stats_totals.spent) || 0) + val;
  else data.stats_totals.earned = (Number(data.stats_totals.earned) || 0) + val;

  if (!Array.isArray(data.ledger)) data.ledger = [];
  data.ledger.push({
    id: nextId("led", data.ledger, 3),
    kind: k,
    amount: val,
    reason: reason || "",
    ref_id: refId || "",
    created_at: nowStr()
  });
  if (data.ledger.length > MAX_LEDGER) data.ledger = data.ledger.slice(-MAX_LEDGER);
}

function pushResourceLedger(data, res, delta, reason) {
  var val = Number(delta) || 0;
  if (val === 0) return;
  if (!Array.isArray(data.resource_ledger)) data.resource_ledger = [];
  data.resource_ledger.push({
    id: nextId("rled", data.resource_ledger, 3),
    resource_id: res.id,
    resource_name: res.name,
    delta: val,
    reason: reason || "",
    created_at: nowStr()
  });
  if (data.resource_ledger.length > MAX_LEDGER) data.resource_ledger = data.resource_ledger.slice(-MAX_LEDGER);
}

function parseResourceSpec(input) {
  var entries = [];
  if (input == null) return entries;
  if (Array.isArray(input)) {
    for (var i = 0; i < input.length; i++) {
      var item = input[i];
      if (item && typeof item === "object") {
        var nm = item.name != null ? String(item.name).trim() : (item.resource_id != null ? String(item.resource_id).trim() : "");
        var am = Number(item.amount);
        if (nm && isFinite(am) && !isNaN(am) && am > 0) entries.push({ name: nm, amount: am });
      } else if (typeof item === "string") {
        entries = entries.concat(parseResourceSpec(item));
      }
    }
    return entries;
  }
  var text = String(input).trim();
  if (!text) return entries;
  var parts = text.split(/[,，;；\n]+/);
  for (var p = 0; p < parts.length; p++) {
    var part = String(parts[p] || "").trim();
    if (!part) continue;
    var pieces = part.split(/[:：=×xX*]/);
    var name = String(pieces[0] || "").trim();
    var amount = pieces.length > 1 ? Number(pieces[1]) : 1;
    if (!name || !isFinite(amount) || isNaN(amount) || amount <= 0) continue;
    entries.push({ name: name, amount: amount });
  }
  return entries;
}

function resolveResourceCosts(data, input, autoCreate) {
  var entries = parseResourceSpec(input);
  var list = [];
  if (!Array.isArray(data.resources)) data.resources = [];
  for (var i = 0; i < entries.length; i++) {
    var hit = null;
    for (var j = 0; j < data.resources.length; j++) {
      if (String(data.resources[j].id) === entries[i].name || String(data.resources[j].name) === entries[i].name) {
        hit = data.resources[j];
        break;
      }
    }
    if (!hit) {
      if (autoCreate !== false) {
        hit = {
          id: nextId("res", data.resources, 3),
          name: entries[i].name,
          icon: "🧪",
          amount: 0,
          unit: "",
          description: "",
          ai_made: true,
          updated_at: nowStr()
        };
        data.resources.push(hit);
      } else {
        return { ok: false, error: "未找到资源「" + entries[i].name + "」" };
      }
    }
    list.push({ resource_id: String(hit.id), name: String(hit.name), amount: entries[i].amount });
  }
  return { ok: true, list: list };
}

function parseRewardPropsSpec(input) {
  var out = [];
  if (input == null) return out;
  if (Array.isArray(input)) {
    for (var i = 0; i < input.length; i++) {
      var it = input[i];
      if (it && typeof it === "object") {
        var nm = it.name != null ? String(it.name).trim() : "";
        if (!nm) continue;
        var q = Math.max(1, parseInt(it.quantity, 10) || 1);
        var itemCats = categoriesOf(it);
        out.push({
          name: nm,
          categories: itemCats,
          category: itemCats.length ? itemCats[0] : "",
          effect: it.effect != null ? String(it.effect).trim() : "",
          icon: it.icon != null && String(it.icon).trim() ? String(it.icon).trim() : "🎁",
          quantity: q
        });
      } else if (typeof it === "string") {
        out = out.concat(parseRewardPropsSpec(it));
      }
    }
    return out;
  }
  var text = String(input).trim();
  if (!text) return out;
  if (text.charAt(0) === "[") {
    try { return parseRewardPropsSpec(JSON.parse(text)); } catch (e) {}
  }
  var parts = text.split(/[,，;；\n]+/);
  for (var p = 0; p < parts.length; p++) {
    var part = String(parts[p] || "").trim();
    if (!part) continue;
    var pieces = part.split(/[:：=×xX*]/);
    var name = String(pieces[0] || "").trim();
    var qty = pieces.length > 1 ? Math.max(1, parseInt(pieces[1], 10) || 1) : 1;
    if (name) out.push({ name: name, categories: [], category: "", effect: "", icon: "🎁", quantity: qty });
  }
  return out;
}

function resourceListText(list) {
  if (!Array.isArray(list) || !list.length) return "";
  var parts = [];
  for (var i = 0; i < list.length; i++) {
    parts.push(String(list[i].name || list[i].resource_id || "资源") + "×" + (Number(list[i].amount) || 0));
  }
  return parts.join(" + ");
}

function rewardPropsText(list) {
  if (!Array.isArray(list) || !list.length) return "";
  var parts = [];
  for (var i = 0; i < list.length; i++) {
    parts.push(String(list[i].name) + "×" + (Number(list[i].quantity) || 1));
  }
  return parts.join(" + ");
}

function addOrStackProp(data, propSpec) {
  if (!Array.isArray(data.props)) data.props = [];
  propSpec = propSpec && typeof propSpec === "object" ? propSpec : {};
  var nm = String(propSpec.name || "").trim();
  var cats = normalizeCategoryList(propSpec.categories, propSpec.category);
  var cat = cats.length ? cats[0] : "";
  var srcId = String(propSpec.source_item_id || "").trim();
  var qty = Math.max(1, parseInt(propSpec.quantity, 10) || 1);
  var sameCats = function (a, b) {
    if (!a.length || !b.length) return true;
    if (a.length !== b.length) return false;
    var aa = {}, bb = {};
    for (var ai = 0; ai < a.length; ai++) aa[a[ai].toLowerCase()] = true;
    for (var bi = 0; bi < b.length; bi++) bb[b[bi].toLowerCase()] = true;
    for (var ak in aa) if (!bb[ak]) return false;
    return true;
  };
  var hit = null;
  for (var i = 0; i < data.props.length; i++) {
    var p = data.props[i];
    if (srcId && String(p.source_item_id || "") === srcId) { hit = p; break; }
    if (!srcId && String(p.name) === nm && sameCats(categoriesOf(p), cats)) { hit = p; break; }
  }
  if (hit) {
    hit.quantity = (Number(hit.quantity) || 0) + qty;
    if (propSpec.effect && !hit.effect) hit.effect = String(propSpec.effect).trim();
    if (propSpec.description && !hit.description) hit.description = String(propSpec.description).trim();
    if (cats.length && !categoriesOf(hit).length) {
      hit.categories = cats.slice();
      hit.category = cat;
    }
    hit.updated_at = nowStr();
  } else {
    hit = {
      id: propSpec.id || nextId("prop", data.props, 3),
      name: nm,
      categories: cats,
      category: cat,
      effect: propSpec.effect != null ? String(propSpec.effect).trim() : "",
      description: propSpec.description != null ? String(propSpec.description).trim() : "",
      quantity: qty,
      icon: propSpec.icon != null && String(propSpec.icon).trim() ? String(propSpec.icon).trim() : "🎁",
      source_item_id: srcId,
      by_player: propSpec.by_player === true ? true : undefined,
      created_at: nowStr(),
      updated_at: nowStr()
    };
    data.props.push(hit);
  }
  syncPropCategories(data);
  return hit;
}

function settleTaskCompletion(data, task, note) {
  task.status = "completed";
  if (note != null && String(note).trim() !== "") task.note = String(note).trim();
  task.completed_at = nowStr();

  var rewardPts = Number(task.reward) || 0;
  if (rewardPts > 0) {
    data.points = (Number(data.points) || 0) + rewardPts;
    pushLedger(data, "income", rewardPts, "完成任务 · " + task.title, task.id);
  }

  var grantedResources = [];
  if (!Array.isArray(data.resources)) data.resources = [];
  var rList = Array.isArray(task.reward_resources) ? task.reward_resources : [];
  for (var i = 0; i < rList.length; i++) {
    var need = rList[i];
    var amt = Number(need.amount) || 0;
    if (amt <= 0) continue;
    var hit = null;
    for (var j = 0; j < data.resources.length; j++) {
      if (String(data.resources[j].id) === String(need.resource_id) || String(data.resources[j].name) === String(need.name)) {
        hit = data.resources[j];
        break;
      }
    }
    if (!hit) {
      hit = {
        id: nextId("res", data.resources, 3),
        name: String(need.name || need.resource_id || "资源"),
        icon: "🧪",
        amount: 0,
        unit: "",
        description: "",
        ai_made: true,
        updated_at: nowStr()
      };
      data.resources.push(hit);
    }
    hit.amount = (Number(hit.amount) || 0) + amt;
    hit.updated_at = nowStr();
    pushResourceLedger(data, hit, amt, "完成任务 · " + task.title);
    grantedResources.push(hit.name + "×" + amt);
  }

  var grantedProps = [];
  var pList = Array.isArray(task.reward_props) ? task.reward_props : [];
  for (var k = 0; k < pList.length; k++) {
    var added = addOrStackProp(data, pList[k]);
    grantedProps.push(added.name + "×" + (Number(pList[k].quantity) || 1));
  }

  return {
    rewardPts: rewardPts,
    grantedResources: grantedResources,
    grantedProps: grantedProps
  };
}

function expireOverdue(data) {
  var list = [];
  var st = Number(data.world && data.world.story_time) || 0;
  var tasks = Array.isArray(data.tasks) ? data.tasks : [];
  for (var i = 0; i < tasks.length; i++) {
    var t = tasks[i];
    var exp = Number(t.expires_story_time) || 0;
    if (exp <= 0 || t.status !== "pending") continue;
    if (st > exp) {
      t.status = "expired";
      var pen = Number(t.penalty) || 0;
      if (pen > 0 && t.penalty_applied !== true) {
        var cur = Number(data.points) || 0;
        var actual = Math.min(pen, Math.max(0, cur));
        if (actual > 0) {
          data.points = cur - actual;
          pushLedger(data, "expense", actual, "任务超时惩罚「" + (t.title || t.id) + "」", t.id);
        }
        t.penalty_applied = true;
        t.penalty_applied_amount = actual;
      }
      list.push(t);
    }
  }
  return list;
}

function refreshShop(data) {
  var w = data.world || {};
  var iv = Number(w.shop_refresh_interval) || 0;
  if (iv <= 0) return null;
  var st = Number(w.story_time) || 0;
  var at = Number(w.shop_refresh_at) || 0;
  if (at <= 0) { w.shop_refresh_at = st + iv; return null; }
  if (st < at) return null;
  var restocked = [];
  var items = Array.isArray(data.shop_items) ? data.shop_items : [];
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var mx = Number(it.stock_max);
    if (!isFinite(mx) || isNaN(mx) || mx < 0) continue;
    if (Number(it.stock) !== mx) {
      it.stock = mx;
      restocked.push(String(it.name || it.id));
    }
  }
  var next = at;
  while (next <= st) next += iv;
  w.shop_refresh_at = next;
  w.shop_refresh_pending = true;
  return { at: at, next: next, restocked: restocked };
}

function refreshTasks(data) {
  var w = data.world || {};
  var iv = Number(w.task_refresh_interval) || 0;
  if (iv <= 0) return null;
  var st = Number(w.story_time) || 0;
  var at = Number(w.task_refresh_at) || 0;
  if (at <= 0) { w.task_refresh_at = st + iv; return null; }
  if (st < at) return null;
  var cleared = [];
  for (var i = data.tasks.length - 1; i >= 0; i--) {
    var t = data.tasks[i];
    if (t && t.type === "available" && t.status === "pending") {
      cleared.push(t);
      data.tasks.splice(i, 1);
    }
  }
  var next = at;
  while (next <= st) next += iv;
  w.task_refresh_at = next;
  w.task_refresh_pending = true;
  return { at: at, next: next, cleared: cleared };
}

function parseCustomColumnNames(raw) {
  var out = [];
  var seen = {};
  var parts = [];
  if (Array.isArray(raw)) parts = raw;
  else if (raw != null) parts = String(raw).split(/[,，;；\n]+/);
  for (var i = 0; i < parts.length; i++) {
    var nm = parts[i] != null ? String(parts[i]).trim() : "";
    if (!nm || seen[nm]) continue;
    seen[nm] = true;
    out.push(nm);
  }
  return out;
}

function parseCustomRowValues(table, raw) {
  var out = {};
  if (raw == null || raw === "") return { ok: true, values: out };
  var src = raw;
  if (typeof raw === "string") {
    var str = raw.trim();
    if (!str) return { ok: true, values: out };
    if (str.charAt(0) === "{") {
      try { src = JSON.parse(str); } catch (e1) { return { ok: false, error: "values 不是合法 JSON" }; }
    } else {
      var pairs = str.split(/\n|;|；/);
      src = {};
      for (var pi = 0; pi < pairs.length; pi++) {
        var pair = pairs[pi].trim();
        if (!pair) continue;
        var idx = -1;
        var seps = ["=", "：", ":"];
        for (var si = 0; si < seps.length; si++) {
          var pos = pair.indexOf(seps[si]);
          if (pos >= 0 && (idx < 0 || pos < idx)) idx = pos;
        }
        if (idx <= 0) return { ok: false, error: "行内容格式应为「列名=值」: " + pair };
        src[pair.slice(0, idx).trim()] = pair.slice(idx + 1).trim();
      }
    }
  }
  if (!src || typeof src !== "object" || Array.isArray(src)) return { ok: false, error: "values 格式错误" };
  var cols = Array.isArray(table.columns) ? table.columns : [];
  for (var key in src) {
    if (!Object.prototype.hasOwnProperty.call(src, key)) continue;
    var colHit = null;
    for (var c = 0; c < cols.length; c++) {
      if (String(cols[c].id) === String(key) || String(cols[c].name) === String(key)) { colHit = cols[c]; break; }
    }
    if (!colHit) return { ok: false, error: "表格「" + table.name + "」没有列: " + key };
    out[colHit.id] = src[key] != null ? String(src[key]).trim() : "";
  }
  return { ok: true, values: out };
}

function stripBlock(text) {
  var source = String(text || "");
  // 同时兼容移除 v3.0.0 与 v4.0.0 注入块
  var cleaned = source.replace(/<<<STARDUST-SYSTEM v[\d.]+ BEGIN>>>[\s\S]*?<<<STARDUST-SYSTEM v[\d.]+ END>>>/g, "");
  return cleaned.replace(/\n{3,}/g, "\n\n").trim();
}

function clip(s, n) {
  var t = String(s || "").replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  return t.slice(0, n) + "…";
}

function taskStatusLabel(s) {
  if (s === "pending") return "进行中";
  if (s === "completed" || s === "approved") return "已完成";
  if (s === "expired") return "已过期";
  if (s === "failed") return "已失败";
  return String(s || "未知");
}

function taskTimeText(t, w) {
  var exp = Number(t.expires_story_time) || 0;
  var tl = Number(t.time_limit) || 0;
  if (!exp || tl <= 0) return "无时限";
  var unit = unitOf(w);
  var rem = exp - (Number(w.story_time) || 0);
  if (t.status === "expired" || rem < 0) return "限时" + tl + unit + "(已超时)";
  return "剩余" + rem + unit;
}

function buildBlock(data) {
  var w = (data && data.world) ? normalizeWorld(data.world) : defaultWorld();
  var ptsName = currencyOf(w);
  var unit = unitOf(w);
  var uninitialized = (w.system_name === "系统" && !w.genre && !w.points_name);
  var lines = [];

  lines.push(MARK_BEGIN);
  lines.push("【当前系统】" + w.system_name + "｜题材：" + (w.genre || "未定") + "｜货币：" + (w.points_name || "未设定") + "｜剧情时间：" + w.story_time + (w.time_unit || "天") + (w.story_label ? "「" + w.story_label + "」" : "") + "｜余额：" + (Number(data && data.points) || 0));

  var shopIv = Number(w.shop_refresh_interval) || 0;
  var taskIv = Number(w.task_refresh_interval) || 0;
  if (shopIv > 0 || taskIv > 0) {
    var rfParts = [];
    if (shopIv > 0) rfParts.push("商城每" + shopIv + unit + "刷新(剩" + Math.max(0, (Number(w.shop_refresh_at) || 0) - w.story_time) + unit + ")");
    if (taskIv > 0) rfParts.push("任务池每" + taskIv + unit + "刷新(剩" + Math.max(0, (Number(w.task_refresh_at) || 0) - w.story_time) + unit + ")");
    lines.push("【刷新周期】" + rfParts.join("；"));
  }
  if (w.shop_refresh_pending) lines.push("【待办】商城已到刷新时间：请结合剧情用 manage_shop 上新或调整商品（可先 clear 清掉过期的 AI 商品，玩家手动上架的不受影响；设了 stock_max 的商品已自动补货回上限）。");
  if (w.task_refresh_pending) lines.push("【待办】任务池已到刷新时间：请结合剧情用 manage_task(publish) 发布新的可接取任务。");
  if (uninitialized) lines.push("【待初始化】当前系统尚未设定题材与货币，请先按当前剧情调用 set_system_identity 设定系统名、题材、货币名、时间单位与剧情标签。");

  var activeDirs = [];
  var dirs = Array.isArray(data && data.directives) ? data.directives : [];
  for (var di = 0; di < dirs.length; di++) {
    if (dirs[di] && dirs[di].enabled !== false && dirs[di].content) activeDirs.push(dirs[di]);
  }
  if (w.custom_prompt || activeDirs.length) {
    lines.push("【玩家定制指令（最高优先级）】");
    if (w.custom_prompt) lines.push(String(w.custom_prompt).trim());
    for (var adi = 0; adi < activeDirs.length && adi < 20; adi++) {
      lines.push("- [" + directiveScopeLabel(activeDirs[adi].scope) + "] " + clip(activeDirs[adi].content, 80));
    }
  }

  var catList = Array.isArray(data && data.prop_categories) ? data.prop_categories : [];
  var catNoteLines = [];
  for (var cni = 0; cni < catList.length; cni++) {
    var catItem = catList[cni];
    if (!catItem || !catItem.name) continue;
    var catNote = catItem.note != null ? String(catItem.note).trim() : "";
    catNoteLines.push("- " + catItem.name + (catNote ? "：" + clip(catNote, 80) : ""));
  }
  if (catNoteLines.length) {
    lines.push("【分类与生成备注】以下为已有分类（分类名：该分类应生成什么）；用 manage_prop / manage_shop 生成道具或商品时，优先原样使用以下分类名并按备注方向生成内容；剧情需要时也可以自行新建分类（新建的分类自动标为 AI 生成，玩家可在界面把它设为固定），不要改写已有分类的备注，不要清空或覆盖玩家上架的商品：");
    for (var cnj = 0; cnj < catNoteLines.length && cnj < 24; cnj++) lines.push(catNoteLines[cnj]);
  }

  var ttList = Array.isArray(data && data.task_types) ? data.task_types : [];
  var ttLines = [];
  for (var ttli = 0; ttli < ttList.length; ttli++) {
    var ttItem = ttList[ttli];
    if (!ttItem || !ttItem.name) continue;
    var ttNote = ttItem.note != null ? String(ttItem.note).trim() : "";
    ttLines.push("- " + ttItem.name + (ttNote ? "：" + clip(ttNote, 80) : ""));
  }
  if (ttLines.length) {
    lines.push("【自定义任务类型】以下为已有任务类型（类型名：这类任务一般是什么）；用 manage_task 发布或修改任务时优先原样填对应类型名并按说明设计任务；剧情需要时也可以新建类型（新建类型自动标为 AI 生成，玩家可在界面把它设为固定）：");
    for (var ttlj = 0; ttlj < ttLines.length && ttlj < 24; ttlj++) lines.push(ttLines[ttlj]);
  }

  lines.push("【系统工具规则（task_shop）】");
  lines.push("1. 身份与时间：剧情切换题材/系统时用 set_system_identity；时间流逝/过夜/换章时用 advance_story_time（自动结算超时任务与刷新周期）。");
  lines.push("2. 任务闭环：用 manage_task 执行 publish(发布 main/side/available 或上方自定义类型的任务，支持限时、超时扣分、资源与道具奖励) / accept(接取) / complete(达成条件直接完成并发放奖励，无需分步审核) / fail / update / remove。");
  lines.push("3. 经济与背包：剧情奖惩货币用 adjust_points，特殊资源用 manage_resource；背包道具用 manage_prop(add/update/consume/equip/remove)，商城用 manage_shop(add/update/remove/buy)。");
  lines.push("4. 档案实时同步：主角状态、位置与备注用 update_user_info 实时更新（默认自动关联酒馆 {{user}}；若剧情出现主角姓名或多位主角，直接传 character / name 即可自动建档或更新，玩家手动锁定的主角姓名不会被覆盖），装备用 manage_equipment；人物与剧情档案用 manage_character / manage_body_state / manage_important_item / manage_skill / manage_custom_table 实时更新（同名自动合并更新）。");
  lines.push("5. 玩家设定保护：玩家在界面手动添加的条目（道具/商城分类、任务类型、主角、角色档案、商城商品、任务等）是固定设定——不要覆盖、改名或删除它们；AI 需要新内容时请新建自己的条目（分类与任务类型也可按剧情新建，新建的自动标为 AI 生成，玩家可一键设为固定），不要用 clear 清空或重新生成覆盖玩家内容。");
  lines.push("6. 自主决策：以上工具 AI 都可按剧情自行判断并直接调用——花货币买商品（manage_shop buy）、使用或消耗或穿戴道具（manage_prop consume/equip）、接取与完成任务并领奖（manage_task accept/complete）、发放或扣减货币（adjust_points）、增减资源（manage_resource adjust）、推进时间（advance_story_time）；不必等玩家点名或先征求同意，这些操作本身就是推动剧情走向的手段。");
  lines.push("7. 道具数量与商城刷新：道具用掉就少——剧情里消耗/使用/给出道具必须调用 manage_prop(consume)并按实际数量填 quantity，扣到 0 会自动移出背包并记入【近期已用道具】，之后不能再当它还在；AI 自己用道具同样要扣数量，用前先看【道具背包】的 ×N，不够就先 add 或改剧情，别硬用。equip 穿戴同样从背包扣 1 件。商城按刷新周期自动刷新：advance_story_time 会把设了 stock_max 的商品补货回上限并报「商城已刷新」，看到【待办】就按剧情用 manage_shop 上新或调整（可先 clear 清掉过期的 AI 商品，玩家手动上架的不受影响）；buy 会扣余额/资源与库存，库存 0 就买不了。");

  var u = (data && data.user) || defaultUser();
  lines.push("【主角信息】姓名：" + (u.name || "未设定") + "｜状态：" + (u.status || "未设定") + "｜位置：" + (u.location || "未设定") + (u.notes ? "｜备注：" + clip(u.notes, 80) : ""));

  var heroes = Array.isArray(data && data.protagonists) ? data.protagonists : [];
  if (heroes.length > 1) {
    lines.push("【主角名单】（共 " + heroes.length + " 位；当前主角为「" + (u.name || "未设定") + "」；更新或新增主角用 update_user_info 并传 character=角色名）");
    for (var hi = 0; hi < heroes.length && hi < 24; hi++) {
      var hh = heroes[hi];
      var isCur = String(hh.id) === String(u.active_id || "");
      lines.push("- " + clip(hh.name, 20) + (isCur ? "（当前）" : "") + "：状态「" + (hh.status || "未设定") + "」｜位置「" + (hh.location || "未设定") + "」" + (hh.notes ? "｜备注：" + clip(hh.notes, 60) : ""));
    }
  }

  var equipment = Array.isArray(u.equipment) ? u.equipment : [];
  if (equipment.length) {
    lines.push("【穿戴装备】");
    for (var ei = 0; ei < equipment.length && ei < 12; ei++) {
      var eq = equipment[ei];
      lines.push("- " + eq.id + " [" + (eq.slot || "装备") + "] " + clip(eq.name, 20) + (eq.effect ? " → " + clip(eq.effect, 36) : ""));
    }
  }

  var usedProps = Array.isArray(u.used_props) ? u.used_props : [];
  if (usedProps.length) {
    lines.push("【近期已用道具】");
    for (var ui = Math.max(0, usedProps.length - 5); ui < usedProps.length; ui++) {
      var up = usedProps[ui];
      lines.push("- " + clip(up.name, 20) + " ×" + (Number(up.quantity) || 1) + (up.effect ? " → " + clip(up.effect, 30) : ""));
    }
  }

  var resources = Array.isArray(data && data.resources) ? data.resources : [];
  if (resources.length) {
    lines.push("【自定义资源】");
    for (var ri = 0; ri < resources.length && ri < 15; ri++) {
      var res = resources[ri];
      lines.push("- " + res.id + " " + res.name + "：" + (Number(res.amount) || 0) + (res.unit || "") + (res.description ? "（" + clip(res.description, 30) + "）" : ""));
    }
  }

  var characters = Array.isArray(data && data.characters) ? data.characters : [];
  if (characters.length) {
    lines.push("【角色特征】");
    for (var chi = 0; chi < characters.length && chi < 10; chi++) {
      var ch = characters[chi];
      var cParts = [];
      for (var cfi = 0; cfi < CHARACTER_FIELDS.length; cfi++) {
        var cKey = CHARACTER_FIELDS[cfi];
        if (ch[cKey]) cParts.push(CHARACTER_LABELS[cKey] + "：" + clip(ch[cKey], 40));
      }
      lines.push("- " + ch.id + " " + clip(ch.name, 20) + (cParts.length ? "｜" + cParts.join("｜") : ""));
    }
  }

  var bodyStates = Array.isArray(data && data.body_states) ? data.body_states : [];
  if (bodyStates.length) {
    lines.push("【身体状态】");
    for (var bsi = 0; bsi < bodyStates.length && bsi < 10; bsi++) {
      var bs = bodyStates[bsi];
      var bParts = [];
      for (var bfi = 0; bfi < BODY_FIELDS.length; bfi++) {
        var bKey = BODY_FIELDS[bfi];
        if (bs[bKey]) bParts.push(BODY_LABELS[bKey] + " " + clip(bs[bKey], 28));
      }
      lines.push("- " + bs.id + " " + clip(bs.character || "未知", 16) + (bParts.length ? "：" + bParts.join("；") : ""));
    }
  }

  var importantItems = Array.isArray(data && data.important_items) ? data.important_items : [];
  if (importantItems.length) {
    lines.push("【重要物品】");
    for (var imi = 0; imi < importantItems.length && imi < 12; imi++) {
      var im = importantItems[imi];
      lines.push("- " + im.id + (im.owner ? " [" + clip(im.owner, 12) + "] " : " ") + clip(im.name, 20) + (im.description ? " → " + clip(im.description, 36) : "") + (im.reason ? "｜原因：" + clip(im.reason, 36) : ""));
    }
  }

  var skills = Array.isArray(data && data.skills) ? data.skills : [];
  if (skills.length) {
    lines.push("【人物技能】");
    for (var ski = 0; ski < skills.length && ski < 12; ski++) {
      var sk = skills[ski];
      var skParts = [];
      if (sk.effect) skParts.push("效果：" + clip(sk.effect, 36));
      if (sk.side_effect) skParts.push("副作用：" + clip(sk.side_effect, 32));
      if (sk.note) skParts.push("备注：" + clip(sk.note, 32));
      lines.push("- " + sk.id + " " + (sk.character ? clip(sk.character, 12) + "·" : "") + clip(sk.name, 20) + (skParts.length ? "（" + skParts.join("｜") + "）" : ""));
    }
  }

  var customTables = Array.isArray(data && data.custom_tables) ? data.custom_tables : [];
  if (customTables.length) {
    lines.push("【自定义表格】");
    for (var cti = 0; cti < customTables.length && cti < 8; cti++) {
      var ct = customTables[cti];
      var ctCols = Array.isArray(ct.columns) ? ct.columns : [];
      var ctRows = Array.isArray(ct.rows) ? ct.rows : [];
      lines.push("- " + ct.id + "「" + clip(ct.name, 24) + "」[" + ctCols.map(function (c) { return c.name; }).join(",") + "]" + (ctRows.length ? "" : "（空）"));
      for (var ctr = 0; ctr < ctRows.length && ctr < 10; ctr++) {
        var rowVals = ctRows[ctr].values && typeof ctRows[ctr].values === "object" ? ctRows[ctr].values : {};
        var parts = [];
        for (var ctc = 0; ctc < ctCols.length && ctc < 10; ctc++) {
          var cv = rowVals[ctCols[ctc].id];
          if (cv === undefined) cv = rowVals[ctCols[ctc].name];
          if (cv != null && String(cv).trim() !== "") parts.push(ctCols[ctc].name + "：" + clip(cv, 28));
        }
        if (parts.length) lines.push("  · " + ctRows[ctr].id + " " + parts.join("｜"));
      }
    }
  }

  var openTasks = ((data && data.tasks) || []).filter(function (t) { return t && t.status === "pending"; });
  if (openTasks.length) {
    lines.push("【活跃任务】");
    for (var i = 0; i < openTasks.length && i < 12; i++) {
      var t = openTasks[i];
      var trText = resourceListText(t.reward_resources);
      var tpText = rewardPropsText(t.reward_props);
      var rwStr = "+" + (Number(t.reward) || 0) + ptsName + (trText ? "+" + trText : "") + (tpText ? "+" + tpText : "");
      lines.push("- [" + taskTagText(t) + "] " + t.id + "「" + clip(t.title, 26) + "」" + rwStr + (Number(t.penalty) > 0 ? "｜超时罚" + t.penalty + ptsName : "") + "｜" + taskTimeText(t, w));
    }
  }

  var props = (data && data.props) || [];
  if (props.length) {
    lines.push("【道具背包】");
    for (var j = 0; j < props.length && j < 15; j++) {
      var p = props[j];
      lines.push("- " + p.id + " [" + categoriesText(p, "未分类") + "] " + clip(p.name, 20) + (p.effect ? " → " + clip(p.effect, 32) : "") + " ×" + (Number(p.quantity) || 0));
    }
  }

  var shop = (data && data.shop_items) || [];
  if (shop.length) {
    lines.push("【商城在售】");
    for (var k = 0; k < shop.length && k < 12; k++) {
      var s = shop[k];
      var stock = s.stock === -1 ? "无限" : String(Number(s.stock) || 0);
      var crText = resourceListText(s.cost_resources);
      lines.push("- " + s.id + " [" + categoriesText(s, "未分类") + "] " + clip(s.name, 20) + (s.effect ? " → " + clip(s.effect, 30) : "") + "（" + (Number(s.cost) || 0) + ptsName + (crText ? "+" + crText : "") + "，库存" + stock + (Number(s.stock_max) >= 0 ? "，刷新补到" + Number(s.stock_max) : "") + "）");
    }
  }

  lines.push(MARK_END);
  return lines.join("\n");
}

if (typeof exports !== "undefined" && exports) {
  exports.SCHEMA_VERSION = SCHEMA_VERSION;
  exports.MAX_LEDGER = MAX_LEDGER;
  exports.MAX_USED_PROPS = MAX_USED_PROPS;
  exports.MARK_BEGIN = MARK_BEGIN;
  exports.MARK_END = MARK_END;
  exports.CHARACTER_FIELDS = CHARACTER_FIELDS;
  exports.CHARACTER_LABELS = CHARACTER_LABELS;
  exports.BODY_FIELDS = BODY_FIELDS;
  exports.BODY_LABELS = BODY_LABELS;
  exports.nowStr = nowStr;
  exports.extractText = extractText;
  exports.isFileNotFoundError = isFileNotFoundError;
  exports.currencyOf = currencyOf;
  exports.unitOf = unitOf;
  exports.defaultWorld = defaultWorld;
  exports.defaultUser = defaultUser;
  exports.defaultData = defaultData;
  exports.nextId = nextId;
  exports.normalizeWorld = normalizeWorld;
  exports.normalizeUser = normalizeUser;
  exports.isPlayerItem = isPlayerItem;
  exports.playerFlag = playerFlag;
  exports.newCategoryHint = newCategoryHint;
  exports.newTaskTypeHint = newTaskTypeHint;
  exports.playerFields = playerFields;
  exports.stripToPlayerFields = stripToPlayerFields;
  exports.clearAiGenerated = clearAiGenerated;
  exports.clearAiReportText = clearAiReportText;
  exports.normalizeProtagonists = normalizeProtagonists;
  exports.syncProtagonists = syncProtagonists;
  exports.normalizeDirectiveScope = normalizeDirectiveScope;
  exports.directiveScopeLabel = directiveScopeLabel;
  exports.normalizeDirective = normalizeDirective;
  exports.normalizeCategoryList = normalizeCategoryList;
  exports.categoriesOf = categoriesOf;
  exports.categoriesText = categoriesText;
  exports.taskTagList = taskTagList;
  exports.taskTagText = taskTagText;
  exports.builtinTaskType = builtinTaskType;
  exports.normalizeTaskType = normalizeTaskType;
  exports.taskTypeLabel = taskTypeLabel;
  exports.taskTypeNames = taskTypeNames;
  exports.syncTaskTypes = syncTaskTypes;
  exports.normalizeTask = normalizeTask;
  exports.normalizeCustomTable = normalizeCustomTable;
  exports.syncPropCategories = syncPropCategories;
  exports.normalizeData = normalizeData;
  exports.pushLedger = pushLedger;
  exports.pushResourceLedger = pushResourceLedger;
  exports.parseResourceSpec = parseResourceSpec;
  exports.resolveResourceCosts = resolveResourceCosts;
  exports.parseRewardPropsSpec = parseRewardPropsSpec;
  exports.resourceListText = resourceListText;
  exports.rewardPropsText = rewardPropsText;
  exports.addOrStackProp = addOrStackProp;
  exports.settleTaskCompletion = settleTaskCompletion;
  exports.expireOverdue = expireOverdue;
  exports.refreshShop = refreshShop;
  exports.refreshTasks = refreshTasks;
  exports.parseCustomColumnNames = parseCustomColumnNames;
  exports.parseCustomRowValues = parseCustomRowValues;
  exports.stripBlock = stripBlock;
  exports.buildBlock = buildBlock;
}
