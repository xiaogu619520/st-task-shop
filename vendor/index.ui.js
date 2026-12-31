// 星尘系统 4.0 · Native UI 桥接控制器
var tasksPage = require("./task_shop_page.js");
var shared;
try {
  shared = require("../core/shared.js");
} catch (e) {
  shared = require("./core/shared.js");
}
var HTML = tasksPage.html || (tasksPage.getHtml ? tasksPage.getHtml() : "");

function Screen(ctx) {
  var pc = ctx.createWebViewController("task_shop_panel");
  var DIR = "/sdcard/Download/Operit/";
  var PATH = "/sdcard/Download/Operit/task_shop_data.json";
  var BACKUP_PATH = "/sdcard/Download/Operit/task_shop_data.json.bak";
  var CHAT_DIR = "/sdcard/Download/Operit/task_shop_chats/";
  var ACTIVE_CHAT_PATH = "/sdcard/Download/Operit/task_shop_active_chat.json";

  var __activeAtRead = "";
  var q = Promise.resolve();
  var __lastData = null;
  var __lastPushedJson = "";

  async function readActiveChatIdHost() {
    try {
      var raw = await Tools.Files.read(ACTIVE_CHAT_PATH);
      var text = String(shared.extractText(raw)).trim();
      if (!text) return "";
      var p = JSON.parse(text);
      return p && p.chatId ? String(p.chatId) : "";
    } catch (e) {
      return "";
    }
  }

  function chatFileForHost(id) {
    var safe = String(id || "").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
    return CHAT_DIR + "chat_" + safe + ".json";
  }

  async function readDataStrict() {
    if (Tools.Files && typeof Tools.Files.exists === "function") {
      try {
        var ex = await Tools.Files.exists(PATH);
        if (!ex) return shared.defaultData();
      } catch (eEx) {}
    }

    var raw;
    try {
      raw = await Tools.Files.read(PATH);
    } catch (eRead) {
      if (shared.isFileNotFoundError(eRead)) return shared.defaultData();
      throw new Error("系统数据读取异常: " + ((eRead && eRead.message) || String(eRead)));
    }

    var t = String(shared.extractText(raw)).trim();
    if (!t) return shared.defaultData();

    var parsed;
    try {
      parsed = JSON.parse(t);
    } catch (eParse) {
      throw new Error("task_shop_data.json 解析失败，已停止写入保护存档");
    }

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return shared.normalizeData(parsed);
    }
    throw new Error("task_shop_data.json 数据格式异常");
  }

  async function writeDataSafe(data) {
    if (!data || typeof data !== "object" || !data.world || !Array.isArray(data.tasks) || !Array.isArray(data.props) || !Array.isArray(data.shop_items) || !Array.isArray(data.ledger)) {
      throw new Error("写前校验失败：数据结构不完整");
    }
    shared.syncPropCategories(data);
    shared.syncTaskTypes(data);
    shared.syncProtagonists(data);

    var actNow = "";
    try { actNow = await readActiveChatIdHost(); } catch (eAct0) {}
    if (__activeAtRead && actNow && actNow !== __activeAtRead) {
      throw new Error("聊天已切换，本次写入已取消以防串档，请刷新后重试");
    }

    try {
      await Tools.Files.mkdir(DIR, true, "android");
    } catch (e) {
      try { await Tools.Files.mkdir(DIR, true); } catch (e2) {}
    }

    try {
      var oldRaw = await Tools.Files.read(PATH);
      var oldText = String(shared.extractText(oldRaw)).trim();
      if (oldText) {
        var parsedOld = JSON.parse(oldText);
        if (parsedOld && typeof parsedOld === "object" && Array.isArray(parsedOld.tasks)) {
          await Tools.Files.write(BACKUP_PATH, oldText, false, "android");
        }
      }
    } catch (eBak) {}

    var serialized = JSON.stringify(data, null, 2);
    await Tools.Files.write(PATH, serialized, false, "android");

    var targetChat = actNow || __activeAtRead;
    if (targetChat) {
      try {
        try { await Tools.Files.mkdir(CHAT_DIR, true, "android"); } catch (eMk) {
          try { await Tools.Files.mkdir(CHAT_DIR, true); } catch (eMk2) {}
        }
        await Tools.Files.write(chatFileForHost(targetChat), serialized, false, "android");
      } catch (eMirror) {}
    }
  }

  async function readDataSafe(allowInit) {
    try {
      var ex = (Tools.Files && typeof Tools.Files.exists === "function") ? await Tools.Files.exists(PATH) : true;
      var d = await readDataStrict();
      if (allowInit && !ex) {
        await writeDataSafe(d);
      }
      __lastData = d;
      return d;
    } catch (e) {
      return __lastData || shared.defaultData();
    }
  }

  function safeJsPayload(obj) {
    return JSON.stringify(obj)
      .replace(/</g, "\\u003c")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
  }

  function reply(r) {
    try {
      return pc.evaluateJavascript("if(window.__RESULT)window.__RESULT(" + safeJsPayload(r) + ")");
    } catch (e) {
      return Promise.resolve();
    }
  }

  function push(data) {
    try {
      var s = safeJsPayload(data);
      __lastPushedJson = JSON.stringify(data);
      pc.evaluateJavascript("(function(){try{if(window.renderAll)window.renderAll(" + s + ")}catch(e){}})()").catch(function () {});
    } catch (e) {}
  }

  async function loadAndPush() {
    var data = await readDataSafe(false);
    push(data);
  }

  function findIndexById(list, id) {
    var target = String(id || "").trim();
    if (!target || !Array.isArray(list)) return -1;
    for (var i = 0; i < list.length; i++) {
      if (String(list[i].id) === target) return i;
    }
    return -1;
  }

  function bridgeCategoriesOf(item, fallback) {
    var list = [];
    if (item && typeof shared.categoriesOf === "function") list = shared.categoriesOf(item);
    if (!Array.isArray(list) || !list.length) list = shared.normalizeCategoryList(fallback);
    return Array.isArray(list) ? list.slice() : [];
  }

  function bridgeSetCategories(item, value) {
    var cats = shared.normalizeCategoryList(value);
    if (!item) return cats;
    item.categories = cats.slice();
    item.category = cats.length ? cats[0] : "";
    if (item.player_fields && typeof item.player_fields === "object") {
      item.player_fields.categories = cats.slice();
      item.player_fields.category = item.category;
    }
    return cats;
  }

  function bridgeTaskTagValue(value, data) {
    var raw = String(value == null ? "" : value).trim();
    if (!raw) return "";
    var builtin = shared.builtinTaskType(raw);
    if (builtin) return builtin;
    var names = shared.taskTypeNames(data);
    for (var i = 0; i < names.length; i++) {
      var name = String(names[i] == null ? "" : names[i]).trim();
      if (name && name.toLowerCase() === raw.toLowerCase()) return name;
    }
    return raw;
  }

  function bridgeTaskTagsOf(task, fallback, data) {
    var list = task && task.categories != null ? shared.normalizeCategoryList(task.categories) : [];
    if (!list.length && task) list = shared.normalizeCategoryList(task.type);
    if (!list.length) list = shared.normalizeCategoryList(fallback);
    if (!list.length) list = ["main"];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var tag = bridgeTaskTagValue(list[i], data);
      if (tag && out.indexOf(tag) < 0) out.push(tag);
    }
    return out.length ? out : ["main"];
  }

  function bridgeSetTaskTags(task, value, data) {
    var list = shared.normalizeCategoryList(value);
    var tags = [];
    for (var i = 0; i < list.length; i++) {
      var tag = bridgeTaskTagValue(list[i], data);
      if (tag && tags.indexOf(tag) < 0) tags.push(tag);
    }
    if (!tags.length) tags = ["main"];
    if (!task) return tags;
    task.categories = tags.slice();
    task.type = tags[0];
    if (task.player_fields && typeof task.player_fields === "object") {
      task.player_fields.categories = tags.slice();
      task.player_fields.type = task.type;
    }
    return tags;
  }

  function bridgeTaskTagsFromPayload(payload, data) {
    var raw = payload && payload.categories != null ? payload.categories : "";
    if (!shared.normalizeCategoryList(raw).length && payload) raw = payload.type;
    return bridgeTaskTagsOf({ categories: raw }, "", data);
  }

  function bridgeRenameCategory(item, oldName, newName) {
    var cats = bridgeCategoriesOf(item);
    var changed = false;
    for (var i = 0; i < cats.length; i++) {
      if (String(cats[i]) === String(oldName)) {
        cats[i] = String(newName);
        changed = true;
      }
    }
    if (changed) bridgeSetCategories(item, cats);
    return changed;
  }

  function bridgeRemoveCategory(item, name) {
    var cats = bridgeCategoriesOf(item);
    var kept = [];
    var changed = false;
    for (var i = 0; i < cats.length; i++) {
      if (String(cats[i]) === String(name)) changed = true;
      else kept.push(cats[i]);
    }
    if (changed) bridgeSetCategories(item, kept);
    return changed;
  }

  function bridgeRenameTaskType(task, oldName, newName, data) {
    var tags = bridgeTaskTagsOf(task, task && task.type, data);
    var changed = false;
    for (var i = 0; i < tags.length; i++) {
      if (String(tags[i]).toLowerCase() === String(oldName).toLowerCase()) {
        tags[i] = String(newName);
        changed = true;
      }
    }
    if (changed) bridgeSetTaskTags(task, tags, data);
    return changed;
  }

  function bridgeRemoveTaskType(task, name, data) {
    var tags = bridgeTaskTagsOf(task, task && task.type, data);
    var kept = [];
    var changed = false;
    for (var i = 0; i < tags.length; i++) {
      if (String(tags[i]).toLowerCase() === String(name).toLowerCase()) changed = true;
      else kept.push(tags[i]);
    }
    if (changed) {
      if (!kept.length) kept = ["side"];
      bridgeSetTaskTags(task, kept, data);
    }
    return changed;
  }

  async function commitAndReply(data, message, extra) {
    await writeDataSafe(data);
    __lastData = data;
    __lastPushedJson = JSON.stringify(data);
    var res = { ok: true, message: message || "", data: data };
    if (extra && typeof extra === "object") {
      for (var k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) res[k] = extra[k];
      }
    }
    await reply(res);
  }

  function onBridgeMessage(jsonStr) {
    q = q.then(async function () {
      try {
        var msg = JSON.parse(jsonStr);
        var action = String(msg.action || "");
        var payload = msg.payload || {};
        __activeAtRead = await readActiveChatIdHost();
        var data = await readDataStrict();

        // 1. 刷新与基础同步
        if (action === "refresh") {
          var expNow = shared.expireOverdue(data);
          if (expNow.length) await writeDataSafe(data);
          __lastData = data;
          __lastPushedJson = JSON.stringify(data);
          await reply({
            ok: true,
            message: payload.notify ? "已同步最新系统数据" : "",
            data: data
          });
          return;
        }

        if (action === "refresh_if_changed") {
          var before = JSON.stringify(data);
          shared.expireOverdue(data);
          var serialized = JSON.stringify(data);
          if (serialized !== __lastPushedJson) {
            __lastData = data;
            if (serialized !== before) await writeDataSafe(data);
            __lastPushedJson = serialized;
            push(data);
          }
          return;
        }

        if (action === "get_prompt_preview") {
          var previewClone = JSON.parse(JSON.stringify(data));
          if (payload.custom_prompt !== undefined) {
            previewClone.world.custom_prompt = String(payload.custom_prompt || "");
          }
          await reply({ ok: true, prompt_preview: shared.buildBlock(previewClone) });
          return;
        }

        // 2. 世界设定、时间推进、提示词与定制指令
        if (action === "save_world") {
          var w = data.world;
          var sysName = payload.system_name != null ? String(payload.system_name).trim() : "";
          w.system_name = sysName || "系统";
          if (payload.genre !== undefined) w.genre = String(payload.genre || "").trim();
          if (payload.points_name !== undefined) w.points_name = String(payload.points_name || "").trim();
          if (payload.time_unit !== undefined) w.time_unit = String(payload.time_unit || "").trim();
          if (payload.story_label !== undefined) w.story_label = String(payload.story_label || "").trim();
          if (payload.theme !== undefined) w.theme = String(payload.theme || "stardust").trim() || "stardust";
          if (payload.story_time !== undefined && payload.story_time !== "") {
            var stVal = Number(payload.story_time);
            if (isFinite(stVal) && stVal >= 0) w.story_time = stVal;
          }
          if (payload.shop_refresh_interval !== undefined && payload.shop_refresh_interval !== "") {
            var sIv = Math.max(0, Number(payload.shop_refresh_interval) || 0);
            w.shop_refresh_interval = sIv;
            w.shop_refresh_at = sIv > 0 ? w.story_time + sIv : 0;
          }
          if (payload.task_refresh_interval !== undefined && payload.task_refresh_interval !== "") {
            var tIv = Math.max(0, Number(payload.task_refresh_interval) || 0);
            w.task_refresh_interval = tIv;
            w.task_refresh_at = tIv > 0 ? w.story_time + tIv : 0;
          }
          shared.expireOverdue(data);
          await commitAndReply(data, "系统与世界设定已保存");
          return;
        }

        if (action === "advance_time") {
          var delta = Number(payload.delta);
          if (!isFinite(delta) || isNaN(delta) || delta <= 0) throw new Error("推进时间必须大于 0");
          data.world.story_time = (Number(data.world.story_time) || 0) + delta;
          if (payload.label != null && String(payload.label).trim() !== "") {
            data.world.story_label = String(payload.label).trim();
          }
          var expList = shared.expireOverdue(data);
          shared.refreshShop(data);
          shared.refreshTasks(data);
          await commitAndReply(
            data,
            "已推进 +" + delta + shared.unitOf(data.world) + (expList.length ? "（" + expList.length + " 项任务超时）" : "")
          );
          return;
        }

        if (action === "save_prompt") {
          var cp = payload.custom_prompt != null ? String(payload.custom_prompt) : "";
          if (cp.length > 4000) cp = cp.slice(0, 4000);
          data.world.custom_prompt = cp.trim();
          data.world.prompt_enabled = payload.prompt_enabled !== false;
          await commitAndReply(data, data.world.prompt_enabled ? "提示词设定已保存，下一轮生效" : "已暂停提示词注入");
          return;
        }

        if (action === "save_directive") {
          var dirContent = payload.content != null ? String(payload.content).trim() : "";
          if (!dirContent) throw new Error("指令内容不能为空");
          var dirScope = shared.normalizeDirectiveScope(payload.scope);
          var dirId = payload.id != null ? String(payload.id).trim() : "";
          if (dirId) {
            var dIdx = findIndexById(data.directives, dirId);
            if (dIdx < 0) throw new Error("未找到该定制指令");
            data.directives[dIdx].scope = dirScope;
            data.directives[dIdx].content = dirContent;
            if (payload.enabled !== undefined) data.directives[dIdx].enabled = payload.enabled !== false;
            await commitAndReply(data, "已更新定制指令");
            return;
          }
          for (var dx = 0; dx < data.directives.length; dx++) {
            if (data.directives[dx].scope === dirScope && data.directives[dx].content === dirContent) {
              throw new Error("相同定制指令已存在");
            }
          }
          data.directives.push({
            id: shared.nextId("dir", data.directives, 3),
            scope: dirScope,
            content: dirContent,
            enabled: true,
            created_at: shared.nowStr()
          });
          await commitAndReply(data, "已添加 AI 定制指令");
          return;
        }

        if (action === "toggle_directive") {
          var tdIdx = findIndexById(data.directives, payload.id);
          if (tdIdx < 0) throw new Error("未找到该定制指令");
          data.directives[tdIdx].enabled = !data.directives[tdIdx].enabled;
          await commitAndReply(data, data.directives[tdIdx].enabled ? "指令已启用" : "指令已暂停");
          return;
        }

        if (action === "delete_directive") {
          var ddIdx = findIndexById(data.directives, payload.id);
          if (ddIdx < 0) throw new Error("未找到该定制指令");
          data.directives.splice(ddIdx, 1);
          await commitAndReply(data, "已删除定制指令");
          return;
        }

        // 2.5 道具/商城分类：分类名 + 给 AI 的生成备注
        if (action === "save_category") {
          var catName = String(payload.name || "").trim();
          if (!catName) throw new Error("分类名称不能为空");
          var catNote = payload.note != null ? String(payload.note).trim() : "";
          if (catNote.length > 300) catNote = catNote.slice(0, 300);
          var editCatId = String(payload.id || "").trim();
          if (editCatId) {
            var ecatIdx = findIndexById(data.prop_categories, editCatId);
            if (ecatIdx < 0) throw new Error("未找到该分类");
            for (var cdup = 0; cdup < data.prop_categories.length; cdup++) {
              if (cdup !== ecatIdx && String(data.prop_categories[cdup].name) === catName) {
                throw new Error("分类「" + catName + "」已存在");
              }
            }
            var oldCatName = String(data.prop_categories[ecatIdx].name || "");
            data.prop_categories[ecatIdx].name = catName;
            data.prop_categories[ecatIdx].note = catNote;
            data.prop_categories[ecatIdx].by_player = true;
            delete data.prop_categories[ecatIdx].ai_made;
            data.prop_categories[ecatIdx].player_fields = shared.playerFields({ name: catName, note: catNote });
            if (oldCatName && oldCatName !== catName) {
              data.props.forEach(function (p) { if (p) bridgeRenameCategory(p, oldCatName, catName); });
              data.shop_items.forEach(function (s) { if (s) bridgeRenameCategory(s, oldCatName, catName); });
            }
            await commitAndReply(data, "已更新分类「" + catName + "」");
            return;
          }
          for (var cdup2 = 0; cdup2 < data.prop_categories.length; cdup2++) {
            if (String(data.prop_categories[cdup2].name) === catName) {
              throw new Error("分类「" + catName + "」已存在，可直接点 ✎ 修改它的备注");
            }
          }
          data.prop_categories.push({
            id: shared.nextId("cat", data.prop_categories, 3),
            name: catName,
            note: catNote,
            by_player: true,
            player_fields: shared.playerFields({ name: catName, note: catNote })
          });
          await commitAndReply(data, "已添加分类「" + catName + "」");
          return;
        }

        if (action === "delete_category") {
          var dcatIdx = findIndexById(data.prop_categories, payload.id);
          if (dcatIdx < 0) throw new Error("未找到该分类");
          var dcatRemoved = data.prop_categories.splice(dcatIdx, 1)[0];
          var dcatName = String(dcatRemoved.name || "");
          var dcatTouched = 0;
          if (dcatName) {
            data.props.forEach(function (p) {
              if (p && bridgeRemoveCategory(p, dcatName)) dcatTouched++;
            });
            data.shop_items.forEach(function (s) {
              if (s && bridgeRemoveCategory(s, dcatName)) dcatTouched++;
            });
          }
          await commitAndReply(data, "已删除分类「" + dcatName + "」" + (dcatTouched ? "（" + dcatTouched + " 项已改为未分类）" : ""));
          return;
        }

        // 2.6 自定义任务类型：类型名 + 给 AI 的说明
        if (action === "save_task_type") {
          if (!Array.isArray(data.task_types)) data.task_types = [];
          var ttName = String(payload.name || "").trim();
          if (!ttName) throw new Error("任务类型名称不能为空");
          if (ttName.length > 20) throw new Error("任务类型名称不能超过 20 个字");
          if (shared.builtinTaskType(ttName)) throw new Error("「" + ttName + "」是内置任务类型，请换一个名称");
          var ttNote = payload.note != null ? String(payload.note).trim() : "";
          if (ttNote.length > 200) ttNote = ttNote.slice(0, 200);
          var editTtId = String(payload.id || "").trim();
          if (editTtId) {
            var ettIdx = findIndexById(data.task_types, editTtId);
            if (ettIdx < 0) throw new Error("未找到该任务类型");
            for (var tdup = 0; tdup < data.task_types.length; tdup++) {
              if (tdup !== ettIdx && String(data.task_types[tdup].name).toLowerCase() === ttName.toLowerCase()) {
                throw new Error("任务类型「" + ttName + "」已存在");
              }
            }
            var oldTtName = String(data.task_types[ettIdx].name || "");
            data.task_types[ettIdx].name = ttName;
            data.task_types[ettIdx].note = ttNote;
            data.task_types[ettIdx].by_player = true;
            delete data.task_types[ettIdx].ai_made;
            data.task_types[ettIdx].player_fields = shared.playerFields({ name: ttName, note: ttNote });
            if (oldTtName && oldTtName !== ttName) {
              data.tasks.forEach(function (t) { if (t) bridgeRenameTaskType(t, oldTtName, ttName, data); });
            }
            await commitAndReply(data, "已更新任务类型「" + ttName + "」");
            return;
          }
          for (var tdup2 = 0; tdup2 < data.task_types.length; tdup2++) {
            if (String(data.task_types[tdup2].name).toLowerCase() === ttName.toLowerCase()) {
              throw new Error("任务类型「" + ttName + "」已存在，可直接点 ✎ 修改它的说明");
            }
          }
          data.task_types.push({
            id: shared.nextId("tt", data.task_types, 3),
            name: ttName,
            note: ttNote,
            by_player: true,
            player_fields: shared.playerFields({ name: ttName, note: ttNote })
          });
          await commitAndReply(data, "已添加任务类型「" + ttName + "」");
          return;
        }

        if (action === "delete_task_type") {
          if (!Array.isArray(data.task_types)) data.task_types = [];
          var dttIdx = findIndexById(data.task_types, payload.id);
          if (dttIdx < 0) throw new Error("未找到该任务类型");
          var dttRemoved = data.task_types.splice(dttIdx, 1)[0];
          var dttName = String(dttRemoved.name || "");
          var dttTouched = 0;
          if (dttName) {
            data.tasks.forEach(function (t) {
              if (t && bridgeRemoveTaskType(t, dttName, data)) dttTouched++;
            });
          }
          await commitAndReply(data, "已删除任务类型「" + dttName + "」" + (dttTouched ? "（" + dttTouched + " 个任务已改为支线）" : ""));
          return;
        }

        // 2.7 固定 / 解除固定：玩家可把 AI 新建的分类 / 任务类型设为固定（by_player），或解除固定（回到 AI 生成）
        if (action === "toggle_category_lock") {
          if (!Array.isArray(data.prop_categories)) data.prop_categories = [];
          var lockCatIdx = findIndexById(data.prop_categories, payload.id);
          if (lockCatIdx < 0) throw new Error("未找到该分类");
          var lockCat = data.prop_categories[lockCatIdx];
          if (lockCat.by_player === true) {
            delete lockCat.by_player;
            delete lockCat.player_fields;
            lockCat.ai_made = true;
            await commitAndReply(data, "已解除分类「" + lockCat.name + "」的固定（标记为 AI 生成，清空 AI 生成时会被清掉）");
          } else {
            lockCat.by_player = true;
            delete lockCat.ai_made;
            lockCat.player_fields = shared.playerFields({ name: lockCat.name, note: lockCat.note || "" });
            await commitAndReply(data, "已把分类「" + lockCat.name + "」设为固定（AI 不能改名或删除，清空 AI 生成时保留）");
          }
          return;
        }
        if (action === "toggle_task_type_lock") {
          if (!Array.isArray(data.task_types)) data.task_types = [];
          var lockTtIdx = findIndexById(data.task_types, payload.id);
          if (lockTtIdx < 0) throw new Error("未找到该任务类型");
          var lockTt = data.task_types[lockTtIdx];
          if (lockTt.by_player === true) {
            delete lockTt.by_player;
            delete lockTt.player_fields;
            lockTt.ai_made = true;
            await commitAndReply(data, "已解除任务类型「" + lockTt.name + "」的固定（标记为 AI 生成，清空 AI 生成时会被清掉）");
          } else {
            lockTt.by_player = true;
            delete lockTt.ai_made;
            lockTt.player_fields = shared.playerFields({ name: lockTt.name, note: lockTt.note || "" });
            await commitAndReply(data, "已把任务类型「" + lockTt.name + "」设为固定（AI 不能改名或删除，清空 AI 生成时保留）");
          }
          return;
        }
        // 3. 存档导入、导出与清空
        if (action === "export_data") {
          await reply({
            ok: true,
            export_json: JSON.stringify(data, null, 2),
            message: "已生成当前存档 JSON"
          });
          return;
        }

        if (action === "import_data") {
          var rawImport = payload.json_text != null ? String(payload.json_text).trim() : "";
          if (!rawImport) throw new Error("粘贴的 JSON 内容不能为空");
          var parsedImport;
          try {
            parsedImport = JSON.parse(rawImport);
          } catch (eImp) {
            throw new Error("JSON 格式不合法，请检查括号与引号");
          }
          if (!parsedImport || typeof parsedImport !== "object" || Array.isArray(parsedImport)) {
            throw new Error("存档内容必须是 JSON 对象");
          }
          var normalizedImport = shared.normalizeData(parsedImport);
          await commitAndReply(normalizedImport, "存档导入成功！");
          return;
        }

        if (action === "reset_all") {
          var scopeAll = String(payload.scope || "") === "all";
          if (scopeAll) {
            try {
              var ls = await Tools.Files.list(CHAT_DIR, "android");
              var entries = (ls && ls.entries) || [];
              for (var e0 = 0; e0 < entries.length; e0++) {
                if (!entries[e0] || entries[e0].isDirectory) continue;
                try { await Tools.Files.deleteFile(CHAT_DIR + entries[e0].name, false, "android"); } catch (eDel) {}
              }
            } catch (eLs) {}
            try { await Tools.Files.deleteFile(ACTIVE_CHAT_PATH, false, "android"); } catch (eDel2) {}
            __activeAtRead = "";
          }
          var fresh = shared.defaultData();
          await writeDataSafe(fresh);
          __lastData = fresh;
          __lastPushedJson = JSON.stringify(fresh);
          push(fresh);
          await reply({
            ok: true,
            message: scopeAll ? "已清空所有聊天的系统数据" : "已清空当前聊天的系统数据",
            data: fresh
          });
          return;
        }

        // 3.5 清空 AI 生成：保留玩家手动添加的设定，只清掉 AI 生成的内容
        if (action === "clear_ai_generated") {
          var clearReport = shared.clearAiGenerated(data);
          await commitAndReply(data, shared.clearAiReportText(clearReport));
          return;
        }

        // 4. 任务管理（一步完成、发布/编辑、接取、删除、清归档）
        if (action === "save_task") {
          var tTitle = String(payload.title || "").trim();
          if (!tTitle) throw new Error("任务标题不能为空");
          var tReward = Math.max(0, Number(payload.reward) || 0);
          var tLimit = Math.max(0, Number(payload.time_limit) || 0);
          var tPenalty = Math.max(0, Number(payload.penalty) || 0);
          var tType = shared.normalizeTaskType(payload.type, shared.taskTypeNames(data));
          var tTags = bridgeTaskTagsFromPayload(payload, data);
          if (tTags.length) tType = tTags[0];
          var tRes = shared.resolveResourceCosts(data, payload.reward_resources || "", true);
          var tProps = shared.parseRewardPropsSpec(payload.reward_props || "");
          var stNow = Number(data.world.story_time) || 0;
          var editTaskId = String(payload.id || "").trim();

          if (editTaskId) {
            var etIdx = findIndexById(data.tasks, editTaskId);
            if (etIdx < 0) throw new Error("未找到对应任务");
            var et = data.tasks[etIdx];
            et.title = tTitle;
            et.description = String(payload.description || "").trim();
            et.type = tType;
            et.categories = tTags.slice();
            et.reward = tReward;
            et.time_limit = tLimit;
            et.expires_story_time = tLimit > 0 ? stNow + tLimit : 0;
            et.penalty = tPenalty;
            et.reward_resources = tRes.list;
            et.reward_props = tProps;
            if (payload.note !== undefined) et.note = String(payload.note || "").trim();
            et.by_player = true;
            et.player_fields = shared.playerFields({
              title: et.title, description: et.description, type: et.type, categories: et.categories, reward: et.reward,
              reward_resources: et.reward_resources, reward_props: et.reward_props, note: et.note,
              time_limit: et.time_limit, penalty: et.penalty
            });
            await commitAndReply(data, "已修改任务「" + tTitle + "」");
            return;
          }

          var newTaskRec = {
            id: shared.nextId("task", data.tasks, 3),
            title: tTitle,
            description: String(payload.description || "").trim(),
            reward: tReward,
            status: "pending",
            type: tType,
            categories: tTags.slice(),
            reward_resources: tRes.list,
            reward_props: tProps,
            note: String(payload.note || "").trim(),
            time_limit: tLimit,
            created_story_time: stNow,
            expires_story_time: tLimit > 0 ? stNow + tLimit : 0,
            penalty: tPenalty,
            penalty_applied: false,
            penalty_applied_amount: 0,
            completed_at: "",
            created_at: shared.nowStr(),
            by_player: true
          };
          newTaskRec.player_fields = shared.playerFields({
            title: newTaskRec.title, description: newTaskRec.description, type: newTaskRec.type, categories: newTaskRec.categories,
            reward: newTaskRec.reward, reward_resources: newTaskRec.reward_resources,
            reward_props: newTaskRec.reward_props, note: newTaskRec.note,
            time_limit: newTaskRec.time_limit, penalty: newTaskRec.penalty
          });
          data.tasks.push(newTaskRec);
          await commitAndReply(data, "已发布任务「" + tTitle + "」");
          return;
        }

        if (action === "accept_task") {
          shared.expireOverdue(data);
          var acIdx = findIndexById(data.tasks, payload.task_id);
          if (acIdx < 0) throw new Error("未找到对应任务");
          var acHit = data.tasks[acIdx];
          var acTags = bridgeTaskTagsOf(acHit, acHit.type, data);
          var acAvailable = false;
          for (var acTagIdx = 0; acTagIdx < acTags.length; acTagIdx++) {
            if (shared.builtinTaskType(acTags[acTagIdx]) === "available") { acAvailable = true; break; }
          }
          if (!acAvailable) throw new Error("该任务不是可接取任务");
          if (acHit.status !== "pending") throw new Error("该任务当前状态不可接取");
          var acAs = shared.normalizeTaskType(payload.accept_as || "side", shared.taskTypeNames(data));
          if (acAs === "available") acAs = "side";
          var acRemainTags = [];
          for (var acKeepIdx = 0; acKeepIdx < acTags.length; acKeepIdx++) {
            if (shared.builtinTaskType(acTags[acKeepIdx]) !== "available") acRemainTags.push(acTags[acKeepIdx]);
          }
          acRemainTags.unshift(acAs);
          bridgeSetTaskTags(acHit, acRemainTags, data);
          await commitAndReply(data, "已接取为" + shared.taskTypeLabel(acAs) + "任务");
          return;
        }

        if (action === "complete_task") {
          shared.expireOverdue(data);
          var cpIdx = findIndexById(data.tasks, payload.task_id);
          if (cpIdx < 0) throw new Error("未找到对应任务");
          var cpTask = data.tasks[cpIdx];
          if (cpTask.status === "completed") throw new Error("该任务已完成");
          if (cpTask.status === "expired" || cpTask.status === "failed") throw new Error("该任务已过期或失败");
          var cpTags = bridgeTaskTagsOf(cpTask, cpTask.type, data);
          var cpRemainTags = [];
          for (var cpTagIdx = 0; cpTagIdx < cpTags.length; cpTagIdx++) {
            if (shared.builtinTaskType(cpTags[cpTagIdx]) !== "available") cpRemainTags.push(cpTags[cpTagIdx]);
          }
          cpRemainTags.unshift("side");
          bridgeSetTaskTags(cpTask, cpRemainTags, data);
          var settled = shared.settleTaskCompletion(data, cpTask, payload.note);
          var curName = shared.currencyOf(data.world);
          var bonusParts = [];
          if (settled.rewardPts > 0) bonusParts.push("+" + settled.rewardPts + " " + curName);
          if (settled.grantedResources.length) bonusParts.push(settled.grantedResources.join("、"));
          if (settled.grantedProps.length) bonusParts.push(settled.grantedProps.join("、"));
          await commitAndReply(
            data,
            "任务完成！" + (bonusParts.length ? "获得 " + bonusParts.join(" + ") : "已归档")
          );
          return;
        }

        if (action === "delete_task") {
          var dtIdx = findIndexById(data.tasks, payload.task_id);
          if (dtIdx < 0) throw new Error("未找到对应任务");
          var dtRemoved = data.tasks.splice(dtIdx, 1)[0];
          await commitAndReply(data, "已删除任务「" + dtRemoved.title + "」");
          return;
        }

        if (action === "clear_archived_tasks") {
          var beforeLen = data.tasks.length;
          data.tasks = data.tasks.filter(function (t) { return t && t.status === "pending"; });
          var clearedCnt = beforeLen - data.tasks.length;
          await commitAndReply(data, "已清理 " + clearedCnt + " 条归档任务");
          return;
        }

        // 5. 道具背包（新增/编辑、使用、穿戴、删除）
        if (action === "save_prop") {
          var pName = String(payload.name || "").trim();
          if (!pName) throw new Error("道具名称不能为空");
          var pQty = Math.max(1, parseInt(payload.quantity, 10) || 1);
          var editPropId = String(payload.id || "").trim();
          var pCats = shared.normalizeCategoryList(payload.categories, payload.category);
          if (editPropId) {
            var epIdx = findIndexById(data.props, editPropId);
            if (epIdx < 0) throw new Error("未找到对应道具");
            var ep = data.props[epIdx];
            ep.name = pName;
            bridgeSetCategories(ep, pCats);
            ep.effect = String(payload.effect || "").trim();
            ep.description = String(payload.description || "").trim();
            ep.quantity = pQty;
            ep.icon = String(payload.icon || "").trim() || "🎁";
            ep.by_player = true;
            ep.player_fields = shared.playerFields({
              name: ep.name, category: ep.category, categories: ep.categories, effect: ep.effect,
              description: ep.description, quantity: ep.quantity, icon: ep.icon
            });
            ep.updated_at = shared.nowStr();
            await commitAndReply(data, "已修改道具「" + pName + "」");
            return;
          }
          var savedProp = shared.addOrStackProp(data, {
            name: pName,
            categories: pCats,
            category: pCats[0] || "",
            effect: String(payload.effect || "").trim(),
            description: String(payload.description || "").trim(),
            quantity: pQty,
            icon: String(payload.icon || "").trim() || "🎁",
            by_player: true
          });
          if (savedProp) savedProp.by_player = true;
          if (savedProp) savedProp.player_fields = shared.playerFields({
            name: savedProp.name, category: savedProp.category, categories: savedProp.categories, effect: savedProp.effect,
            description: savedProp.description, quantity: savedProp.quantity, icon: savedProp.icon
          });
          await commitAndReply(data, "已放入背包：「" + pName + "」×" + pQty);
          return;
        }

        if (action === "use_prop") {
          var upIdx = findIndexById(data.props, payload.prop_id);
          if (upIdx < 0) throw new Error("未找到对应道具");
          var prop = data.props[upIdx];
          var propCats = bridgeCategoriesOf(prop, prop.category);
          var useQty = Math.max(1, parseInt(payload.quantity, 10) || 1);
          var curQty = Number(prop.quantity) || 0;
          if (curQty < useQty) throw new Error("道具数量不足");
          prop.quantity = curQty - useQty;
          prop.updated_at = shared.nowStr();
          var exhausted = prop.quantity <= 0;
          if (exhausted) data.props.splice(upIdx, 1);

          if (!Array.isArray(data.user.used_props)) data.user.used_props = [];
          data.user.used_props.push({
             name: prop.name,
             categories: propCats,
             category: propCats.length ? propCats[0] : "",
            effect: prop.effect || "",
            icon: prop.icon || "🎁",
            quantity: useQty,
            used_at: shared.nowStr()
          });
          if (data.user.used_props.length > shared.MAX_USED_PROPS) {
            data.user.used_props = data.user.used_props.slice(-shared.MAX_USED_PROPS);
          }
          data.user.updated_at = shared.nowStr();
          await commitAndReply(
            data,
            exhausted ? "已使用「" + prop.name + "」×" + useQty + "（已用完）" : "已使用「" + prop.name + "」×" + useQty + "，剩余 " + prop.quantity
          );
          return;
        }

        if (action === "equip_prop") {
          var eqpIdx = findIndexById(data.props, payload.prop_id);
          if (eqpIdx < 0) throw new Error("未找到对应道具");
          var eqProp = data.props[eqpIdx];
          var eqCats = bridgeCategoriesOf(eqProp, eqProp.category);
          if ((Number(eqProp.quantity) || 0) <= 0) throw new Error("道具数量不足");
          eqProp.quantity = (Number(eqProp.quantity) || 0) - 1;
          if (eqProp.quantity <= 0) data.props.splice(eqpIdx, 1);
          var slotName = String(payload.slot || "").trim() || (eqCats.length ? eqCats[0] : "") || "装备";
          data.user.equipment.push({
            id: shared.nextId("equip", data.user.equipment, 3),
            name: eqProp.name,
             slot: slotName,
             categories: eqCats,
             category: eqCats.length ? eqCats[0] : "",            effect: eqProp.effect || "",
            description: eqProp.description || "",
            icon: eqProp.icon || "🎽",
            equipped_at: shared.nowStr()
          });
          data.user.updated_at = shared.nowStr();
          await commitAndReply(data, "已穿戴「" + eqProp.name + "」至 [" + slotName + "]");
          return;
        }

        if (action === "delete_prop") {
          var dpIdx = findIndexById(data.props, payload.prop_id);
          if (dpIdx < 0) throw new Error("未找到对应道具");
          var dpRemoved = data.props.splice(dpIdx, 1)[0];
          await commitAndReply(data, "已丢弃道具「" + dpRemoved.name + "」");
          return;
        }

        // 6. 商城（上架/编辑、购买支持多件、下架）
        if (action === "save_shop_item") {
          var siName = String(payload.name || "").trim();
          if (!siName) throw new Error("商品名称不能为空");
          var siCost = Math.max(0, Number(payload.cost) || 0);
          var siStock = payload.stock !== undefined && payload.stock !== "" ? parseInt(payload.stock, 10) : -1;
          if (isNaN(siStock) || siStock < -1) siStock = -1;
          var siMax = payload.stock_max !== undefined && payload.stock_max !== "" ? parseInt(payload.stock_max, 10) : -1;
          if (isNaN(siMax) || siMax < -1) siMax = -1;
          var siRes = shared.resolveResourceCosts(data, payload.cost_resources || "", true);
          var siCats = shared.normalizeCategoryList(payload.categories, payload.category);
          var editShopId = String(payload.id || "").trim();

          if (editShopId) {
            var esIdx = findIndexById(data.shop_items, editShopId);
            if (esIdx < 0) throw new Error("未找到对应商品");
            var es = data.shop_items[esIdx];
            es.name = siName;
            bridgeSetCategories(es, siCats);
            es.cost = siCost;
            es.cost_resources = siRes.list;
            es.stock = siStock;
            es.stock_max = siMax;
            es.effect = String(payload.effect || "").trim();
            es.description = String(payload.description || "").trim();
            es.icon = String(payload.icon || "").trim() || "🎁";
            es.by_player = true;
            es.player_fields = shared.playerFields({
              name: es.name, category: es.category, categories: es.categories, effect: es.effect, description: es.description,
              cost: es.cost, cost_resources: es.cost_resources, stock: es.stock,
              stock_max: es.stock_max, icon: es.icon
            });
            await commitAndReply(data, "已更新商品「" + siName + "」");
            return;
          }

          var newShopRec = {
            id: shared.nextId("item", data.shop_items, 3),
            name: siName,
            categories: siCats,
            category: siCats[0] || "",
            effect: String(payload.effect || "").trim(),
            description: String(payload.description || "").trim(),
            cost: siCost,
            cost_resources: siRes.list,
            stock: siStock,
            stock_max: siMax,
            icon: String(payload.icon || "").trim() || "🎁",
            by_player: true
          };
          newShopRec.player_fields = shared.playerFields({
             name: newShopRec.name, category: newShopRec.category, categories: newShopRec.categories, effect: newShopRec.effect,
            description: newShopRec.description, cost: newShopRec.cost,
            cost_resources: newShopRec.cost_resources, stock: newShopRec.stock,
            stock_max: newShopRec.stock_max, icon: newShopRec.icon
          });
          data.shop_items.push(newShopRec);
          await commitAndReply(data, "已上架商品「" + siName + "」");
          return;
        }

        if (action === "buy_item") {
          var biIdx = findIndexById(data.shop_items, payload.item_id);
          if (biIdx < 0) throw new Error("该商品已下架或不存在");
          var itemHit = data.shop_items[biIdx];
          var buyQty = Math.max(1, parseInt(payload.quantity, 10) || 1);
          var stock = itemHit.stock == null ? -1 : Number(itemHit.stock);
          if (stock !== -1 && stock < buyQty) throw new Error("该商品库存不足（剩余 " + Math.max(0, stock) + "）");

          var totalCost = (Number(itemHit.cost) || 0) * buyQty;
          var curPoints = Number(data.points) || 0;
          var ptsLabel = shared.currencyOf(data.world);
          if (curPoints < totalCost) throw new Error("当前" + ptsLabel + "不足（需要 " + totalCost + "）");

          var hostResNeeds = [];
          var hostCostRes = Array.isArray(itemHit.cost_resources) ? itemHit.cost_resources : [];
          for (var hc = 0; hc < hostCostRes.length; hc++) {
            var hNeed = (Number(hostCostRes[hc].amount) || 0) * buyQty;
            var hRes = null;
            for (var hr = 0; hr < data.resources.length; hr++) {
              if (String(data.resources[hr].id) === String(hostCostRes[hc].resource_id) || String(data.resources[hr].name) === String(hostCostRes[hc].name)) {
                hRes = data.resources[hr];
                break;
              }
            }
            if (!hRes) throw new Error("缺少商品所需资源「" + (hostCostRes[hc].name || hostCostRes[hc].resource_id) + "」");
            if ((Number(hRes.amount) || 0) < hNeed) {
              throw new Error("资源「" + hRes.name + "」不足（可用 " + hRes.amount + "，需要 " + hNeed + "）");
            }
            hostResNeeds.push({ res: hRes, amount: hNeed });
          }

          data.points = curPoints - totalCost;
          if (stock !== -1) itemHit.stock = stock - buyQty;
          if (totalCost > 0) {
            shared.pushLedger(data, "expense", totalCost, "商城兑换 · " + itemHit.name + (buyQty > 1 ? " ×" + buyQty : ""), itemHit.id);
          }
          for (var hd = 0; hd < hostResNeeds.length; hd++) {
            hostResNeeds[hd].res.amount = (Number(hostResNeeds[hd].res.amount) || 0) - hostResNeeds[hd].amount;
            hostResNeeds[hd].res.updated_at = shared.nowStr();
            shared.pushResourceLedger(data, hostResNeeds[hd].res, -hostResNeeds[hd].amount, "商城兑换 · " + itemHit.name + (buyQty > 1 ? " ×" + buyQty : ""));
          }

          shared.addOrStackProp(data, {
             name: itemHit.name,
             categories: bridgeCategoriesOf(itemHit, itemHit.category),
             category: itemHit.category || "",            effect: itemHit.effect || "",
            description: itemHit.description || "",
            quantity: buyQty,
            icon: itemHit.icon || "🎁",
            source_item_id: itemHit.id
          });

          await commitAndReply(data, "兑换成功：「" + itemHit.name + "」×" + buyQty + " 已放入背包");
          return;
        }

        if (action === "delete_shop_item") {
          var dsIdx = findIndexById(data.shop_items, payload.item_id);
          if (dsIdx < 0) throw new Error("未找到该商品");
          var dsRemoved = data.shop_items.splice(dsIdx, 1)[0];
          await commitAndReply(data, "已下架商品「" + dsRemoved.name + "」");
          return;
        }

        // 7. 货币与自定义资源管理
        if (action === "adjust_points") {
          var ptDelta = Number(payload.amount);
          if (!isFinite(ptDelta) || isNaN(ptDelta) || ptDelta === 0) throw new Error("变动数值不能为 0");
          var curBal = Number(data.points) || 0;
          if (curBal + ptDelta < 0) throw new Error(shared.currencyOf(data.world) + "不能扣减至负数");
          data.points = curBal + ptDelta;
          shared.pushLedger(data, ptDelta > 0 ? "income" : "expense", ptDelta, String(payload.reason || "手动调整").trim(), "");
          await commitAndReply(data, shared.currencyOf(data.world) + "已调整 " + (ptDelta > 0 ? "+" : "") + ptDelta);
          return;
        }

        if (action === "save_resource") {
          var rName = String(payload.name || "").trim();
          if (!rName) throw new Error("资源名称不能为空");
          var rAmt = Math.max(0, Number(payload.amount) || 0);
          var editResId = String(payload.id || "").trim();
          if (editResId) {
            var erIdx = findIndexById(data.resources, editResId);
            if (erIdx < 0) throw new Error("未找到对应资源");
            var er = data.resources[erIdx];
            var oldRName = er.name;
            er.name = rName;
            er.icon = String(payload.icon || "").trim() || "🧪";
            er.unit = String(payload.unit || "").trim();
            er.description = String(payload.description || "").trim();
            var rDiff = rAmt - (Number(er.amount) || 0);
            er.amount = rAmt;
            er.by_player = true;
            er.player_fields = shared.playerFields({
              name: er.name, icon: er.icon, amount: er.amount, unit: er.unit, description: er.description
            });
            er.updated_at = shared.nowStr();
            if (rDiff !== 0) shared.pushResourceLedger(data, er, rDiff, "手动修改数量");
            if (oldRName !== rName) {
              data.shop_items.forEach(function (s) {
                (s.cost_resources || []).forEach(function (c) { if (c.resource_id === er.id || c.name === oldRName) c.name = rName; });
              });
              data.tasks.forEach(function (t) {
                (t.reward_resources || []).forEach(function (c) { if (c.resource_id === er.id || c.name === oldRName) c.name = rName; });
              });
            }
            await commitAndReply(data, "已更新资源「" + rName + "」");
            return;
          }
          for (var rx = 0; rx < data.resources.length; rx++) {
            if (String(data.resources[rx].name) === rName) throw new Error("资源「" + rName + "」已存在");
          }
          var newRes = {
            id: shared.nextId("res", data.resources, 3),
            name: rName,
            icon: String(payload.icon || "").trim() || "🧪",
            amount: rAmt,
            unit: String(payload.unit || "").trim(),
            description: String(payload.description || "").trim(),
            updated_at: shared.nowStr(),
            by_player: true
          };
          newRes.player_fields = shared.playerFields({
            name: newRes.name, icon: newRes.icon, amount: newRes.amount, unit: newRes.unit, description: newRes.description
          });
          data.resources.push(newRes);
          if (rAmt > 0) shared.pushResourceLedger(data, newRes, rAmt, "初始建档");
          await commitAndReply(data, "已添加资源「" + rName + "」");
          return;
        }

        if (action === "adjust_resource") {
          var arIdx = findIndexById(data.resources, payload.resource_id);
          if (arIdx < 0) throw new Error("未找到对应资源");
          var adjRes = data.resources[arIdx];
          var adjDelta = Number(payload.delta);
          if (!isFinite(adjDelta) || isNaN(adjDelta) || adjDelta === 0) throw new Error("调整数量不能为 0");
          var adjBefore = Number(adjRes.amount) || 0;
          var adjAfter = Math.max(0, adjBefore + adjDelta);
          var adjActual = adjAfter - adjBefore;
          if (adjActual === 0) throw new Error("资源已为 0，无法再减少");
          adjRes.amount = adjAfter;
          adjRes.updated_at = shared.nowStr();
          shared.pushResourceLedger(data, adjRes, adjActual, String(payload.reason || "手动调整").trim());
          await commitAndReply(data, "资源「" + adjRes.name + "」" + (adjActual > 0 ? "+" : "") + adjActual + (adjRes.unit || ""));
          return;
        }

        if (action === "delete_resource") {
          var drIdx = findIndexById(data.resources, payload.resource_id);
          if (drIdx < 0) throw new Error("未找到对应资源");
          var drRemoved = data.resources.splice(drIdx, 1)[0];
          var drId = drRemoved && drRemoved.id != null ? String(drRemoved.id) : "";
          var drName = drRemoved && drRemoved.name != null ? String(drRemoved.name) : "";
          var keptResourceLedger = [];
          var drLedger = Array.isArray(data.resource_ledger) ? data.resource_ledger : [];
          for (var drl = 0; drl < drLedger.length; drl++) {
            var drEntry = drLedger[drl];
            if (!drEntry) continue;
            if ((drId && String(drEntry.resource_id) === drId) || (drName && String(drEntry.resource_name) === drName)) continue;
            keptResourceLedger.push(drEntry);
          }
          data.resource_ledger = keptResourceLedger;
          await commitAndReply(data, "已删除资源「" + drRemoved.name + "」");
          return;
        }

        if (action === "clear_ledgers") {
          var tgt = String(payload.target || "all");
          if (tgt === "points" || tgt === "all") data.ledger = [];
          if (tgt === "resources" || tgt === "all") data.resource_ledger = [];
          await commitAndReply(data, "已清空流水记录");
          return;
        }
        // 8. 主角名单（只能由玩家手动添加）、穿戴装备、已用道具与多维档案表
        if (action === "save_protagonist") {
          if (!Array.isArray(data.protagonists)) data.protagonists = [];
          var pHeroName = String(payload.name || "").trim();
          if (!pHeroName) throw new Error("主角姓名不能为空");
          if (pHeroName.length > 20) throw new Error("主角姓名不能超过 20 字");
          var pHeroId = String(payload.id || "").trim();
          var pHeroStatus = String(payload.status || "").trim();
          var pHeroLoc = String(payload.location || "").trim();
          var pHeroNotes = String(payload.notes || "").trim();
          var pDup = false;
          for (var pj = 0; pj < data.protagonists.length; pj++) {
            var ph0 = data.protagonists[pj];
            if (pHeroId && String(ph0.id) === pHeroId) continue;
            if (String(ph0.name || "").toLowerCase() === pHeroName.toLowerCase()) { pDup = true; break; }
          }
          if (pDup) throw new Error("已存在同名主角「" + pHeroName + "」");
          if (pHeroId) {
            var pHIdx = findIndexById(data.protagonists, pHeroId);
            if (pHIdx < 0) throw new Error("未找到对应主角");
            var phEdit = data.protagonists[pHIdx];
            phEdit.name = pHeroName;
            phEdit.status = pHeroStatus;
            phEdit.location = pHeroLoc;
            phEdit.notes = pHeroNotes;
            phEdit.by_player = true;
            phEdit.player_fields = shared.playerFields({
              name: phEdit.name, status: phEdit.status, location: phEdit.location, notes: phEdit.notes
            });
            phEdit.updated_at = shared.nowStr();
            if (String(data.user.active_id || "") === pHeroId) {
              data.user.name = pHeroName;
              data.user.status = pHeroStatus;
              data.user.location = pHeroLoc;
              data.user.notes = pHeroNotes;
              data.user.updated_at = phEdit.updated_at;
            }
            await commitAndReply(data, "已更新主角「" + pHeroName + "」");
            return;
          }
          var phNew = {
            id: shared.nextId("hero", data.protagonists, 3),
            name: pHeroName,
            status: pHeroStatus,
            location: pHeroLoc,
            notes: pHeroNotes,
            created_at: shared.nowStr(),
            updated_at: shared.nowStr(),
            by_player: true
          };
          phNew.player_fields = shared.playerFields({
            name: phNew.name, status: phNew.status, location: phNew.location, notes: phNew.notes
          });
          data.protagonists.push(phNew);
          if (!String(data.user.active_id || "").trim()) {
            data.user.active_id = phNew.id;
            data.user.name = phNew.name;
            data.user.status = phNew.status;
            data.user.location = phNew.location;
            data.user.notes = phNew.notes;
            data.user.updated_at = phNew.updated_at;
          }
          await commitAndReply(data, "已添加主角「" + pHeroName + "」");
          return;
        }
        if (action === "set_active_protagonist") {
          if (!Array.isArray(data.protagonists)) data.protagonists = [];
          var sHeroIdx = findIndexById(data.protagonists, String(payload.id || "").trim());
          if (sHeroIdx < 0) throw new Error("未找到对应主角");
          var sHero = data.protagonists[sHeroIdx];
          data.user.active_id = sHero.id;
          data.user.name = sHero.name;
          data.user.status = sHero.status;
          data.user.location = sHero.location;
          data.user.notes = sHero.notes;
          data.user.updated_at = shared.nowStr();
          await commitAndReply(data, "当前主角已切换为「" + sHero.name + "」");
          return;
        }
        if (action === "delete_protagonist") {
          if (!Array.isArray(data.protagonists)) data.protagonists = [];
          var dHeroIdx = findIndexById(data.protagonists, String(payload.id || "").trim());
          if (dHeroIdx < 0) throw new Error("未找到对应主角");
          var dHero = data.protagonists.splice(dHeroIdx, 1)[0];
          if (String(data.user.active_id || "") === String(dHero.id)) {
            if (data.protagonists.length) {
              var nextHero = data.protagonists[0];
              data.user.active_id = nextHero.id;
              data.user.name = nextHero.name;
              data.user.status = nextHero.status;
              data.user.location = nextHero.location;
              data.user.notes = nextHero.notes;
            } else {
              data.user.active_id = "";
              data.user.name = "";
              data.user.status = "";
              data.user.location = "";
              data.user.notes = "";
            }
            data.user.updated_at = shared.nowStr();
          }
          await commitAndReply(data, "已删除主角「" + dHero.name + "」" + (data.protagonists.length ? "，当前主角切换为「" + (data.user.name || "未设定") + "」" : ""));
          return;
        }


        if (action === "save_equipment") {
          var eqName = String(payload.name || "").trim();
          if (!eqName) throw new Error("装备名称不能为空");
          var editEqId = String(payload.id || "").trim();
          if (editEqId) {
            var eeqIdx = findIndexById(data.user.equipment, editEqId);
            if (eeqIdx < 0) throw new Error("未找到对应装备");
            var eeq = data.user.equipment[eeqIdx];
            eeq.name = eqName;
            eeq.slot = String(payload.slot || "").trim();
            eeq.effect = String(payload.effect || "").trim();
            eeq.icon = String(payload.icon || "").trim() || "🎽";
            eeq.by_player = true;
            eeq.player_fields = shared.playerFields({
              name: eeq.name, slot: eeq.slot, category: eeq.category, effect: eeq.effect,
              description: eeq.description, icon: eeq.icon
            });
            data.user.updated_at = shared.nowStr();
            await commitAndReply(data, "已更新装备「" + eqName + "」");
            return;
          }
          var newEqRec = {
            id: shared.nextId("equip", data.user.equipment, 3),
            name: eqName,
            slot: String(payload.slot || "").trim(),
            category: String(payload.slot || "").trim(),
            effect: String(payload.effect || "").trim(),
            description: "",
            icon: String(payload.icon || "").trim() || "🎽",
            equipped_at: shared.nowStr(),
            by_player: true
          };
          newEqRec.player_fields = shared.playerFields({
            name: newEqRec.name, slot: newEqRec.slot, category: newEqRec.category,
            effect: newEqRec.effect, description: newEqRec.description, icon: newEqRec.icon
          });
          data.user.equipment.push(newEqRec);
          data.user.updated_at = shared.nowStr();
          await commitAndReply(data, "已穿戴装备「" + eqName + "」");
          return;
        }

        if (action === "unequip_item") {
          var ueqIdx = findIndexById(data.user.equipment, payload.equipment_id);
          if (ueqIdx < 0) throw new Error("未找到对应装备");
          var ueqRemoved = data.user.equipment.splice(ueqIdx, 1)[0];
          data.user.updated_at = shared.nowStr();
          shared.addOrStackProp(data, {
            name: ueqRemoved.name,
            category: ueqRemoved.category || ueqRemoved.slot || "装备",
            effect: ueqRemoved.effect || "",
            description: ueqRemoved.description || "",
            quantity: 1,
            icon: ueqRemoved.icon || "🎽"
          });
          await commitAndReply(data, "已卸下「" + ueqRemoved.name + "」并放回道具背包");
          return;
        }

        if (action === "delete_equipment") {
          var deqIdx = findIndexById(data.user.equipment, payload.equipment_id);
          if (deqIdx < 0) throw new Error("未找到对应装备");
          var deqRemoved = data.user.equipment.splice(deqIdx, 1)[0];
          data.user.updated_at = shared.nowStr();
          await commitAndReply(data, "已移除装备「" + deqRemoved.name + "」");
          return;
        }

        if (action === "clear_used_props") {
          data.user.used_props = [];
          data.user.updated_at = shared.nowStr();
          await commitAndReply(data, "已清空已用道具历史");
          return;
        }

        if (action === "save_record") {
          var rType = String(payload.type || "");
          var rId = String(payload.id || "").trim();
          var vals = payload.values && typeof payload.values === "object" ? payload.values : {};

          if (rType === "char") {
            var chName = String(vals.name || "").trim();
            if (!chName) throw new Error("角色名不能为空");
            var chRec = null;
            if (rId) {
              var chIdx = findIndexById(data.characters, rId);
              if (chIdx < 0) throw new Error("未找到该角色记录");
              chRec = data.characters[chIdx];
            } else {
              for (var cd = 0; cd < data.characters.length; cd++) {
                if (String(data.characters[cd].name) === chName) { chRec = data.characters[cd]; break; }
              }
              if (!chRec) {
                chRec = { id: shared.nextId("char", data.characters, 3) };
                data.characters.push(chRec);
              }
            }
            chRec.name = chName;
            for (var cfi = 0; cfi < shared.CHARACTER_FIELDS.length; cfi++) {
              var ck = shared.CHARACTER_FIELDS[cfi];
              chRec[ck] = vals[ck] != null ? String(vals[ck]).trim() : "";
            }
            var chSnapshot = { name: chRec.name };
            for (var cpf = 0; cpf < shared.CHARACTER_FIELDS.length; cpf++) {
              chSnapshot[shared.CHARACTER_FIELDS[cpf]] = chRec[shared.CHARACTER_FIELDS[cpf]];
            }
            chRec.player_fields = shared.playerFields(chSnapshot);
            chRec.by_player = true;
            chRec.updated_at = shared.nowStr();
            await commitAndReply(data, "已保存角色档案「" + chName + "」");
            return;
          }

          if (rType === "body") {
            var bdChar = String(vals.character || "").trim();
            if (!bdChar) throw new Error("人物名不能为空");
            var bdRec = null;
            if (rId) {
              var bdIdx = findIndexById(data.body_states, rId);
              if (bdIdx < 0) throw new Error("未找到该身体状态记录");
              bdRec = data.body_states[bdIdx];
            } else {
              for (var bd = 0; bd < data.body_states.length; bd++) {
                if (String(data.body_states[bd].character) === bdChar) { bdRec = data.body_states[bd]; break; }
              }
              if (!bdRec) {
                bdRec = { id: shared.nextId("body", data.body_states, 3) };
                data.body_states.push(bdRec);
              }
            }
            bdRec.character = bdChar;
            for (var bfi = 0; bfi < shared.BODY_FIELDS.length; bfi++) {
              var bk = shared.BODY_FIELDS[bfi];
              bdRec[bk] = vals[bk] != null ? String(vals[bk]).trim() : "";
            }
            var bdSnapshot = { character: bdRec.character };
            for (var bpf = 0; bpf < shared.BODY_FIELDS.length; bpf++) {
              bdSnapshot[shared.BODY_FIELDS[bpf]] = bdRec[shared.BODY_FIELDS[bpf]];
            }
            bdRec.player_fields = shared.playerFields(bdSnapshot);
            bdRec.by_player = true;
            bdRec.updated_at = shared.nowStr();
            await commitAndReply(data, "已保存「" + bdChar + "」的身体状态");
            return;
          }

          if (rType === "imp") {
            var imName = String(vals.name || "").trim();
            if (!imName) throw new Error("物品名不能为空");
            var imRec = null;
            if (rId) {
              var imIdx = findIndexById(data.important_items, rId);
              if (imIdx < 0) throw new Error("未找到该重要物品记录");
              imRec = data.important_items[imIdx];
            } else {
              imRec = { id: shared.nextId("imp", data.important_items, 3) };
              data.important_items.push(imRec);
            }
            imRec.name = imName;
            imRec.owner = String(vals.owner || "").trim();
            imRec.description = String(vals.description || "").trim();
            imRec.reason = String(vals.reason || "").trim();
            imRec.player_fields = shared.playerFields({
              name: imRec.name, owner: imRec.owner, description: imRec.description, reason: imRec.reason
            });
            imRec.by_player = true;
            imRec.updated_at = shared.nowStr();
            await commitAndReply(data, "已保存重要物品「" + imName + "」");
            return;
          }

          if (rType === "skill") {
            var skName = String(vals.name || "").trim();
            if (!skName) throw new Error("技能名称不能为空");
            var skRec = null;
            if (rId) {
              var skIdx = findIndexById(data.skills, rId);
              if (skIdx < 0) throw new Error("未找到该技能记录");
              skRec = data.skills[skIdx];
            } else {
              skRec = { id: shared.nextId("skill", data.skills, 3) };
              data.skills.push(skRec);
            }
            skRec.name = skName;
            skRec.character = String(vals.character || "").trim();
            skRec.effect = String(vals.effect || "").trim();
            skRec.side_effect = String(vals.side_effect || "").trim();
            skRec.note = String(vals.note || "").trim();
            skRec.player_fields = shared.playerFields({
              name: skRec.name, character: skRec.character, effect: skRec.effect,
              side_effect: skRec.side_effect, note: skRec.note
            });
            skRec.by_player = true;
            skRec.updated_at = shared.nowStr();
            await commitAndReply(data, "已保存技能「" + skName + "」");
            return;
          }

          if (rType === "custom_row") {
            var ctIdx = findIndexById(data.custom_tables, payload.table_id);
            if (ctIdx < 0) throw new Error("未找到对应自定义表格");
            var ct = data.custom_tables[ctIdx];
            if (!Array.isArray(ct.rows)) ct.rows = [];
            var mapped = {};
            var ctCols = Array.isArray(ct.columns) ? ct.columns : [];
            for (var c = 0; c < ctCols.length; c++) {
              var v = vals[ctCols[c].id];
              if (v === undefined) v = vals[ctCols[c].name];
              mapped[ctCols[c].id] = v != null ? String(v).trim() : "";
            }
            if (rId) {
              var crIdx = findIndexById(ct.rows, rId);
              if (crIdx < 0) throw new Error("未找到该行记录");
              ct.rows[crIdx].values = mapped;
              ct.rows[crIdx].player_fields = shared.playerFields(mapped);
              ct.rows[crIdx].by_player = true;
            } else {
              ct.rows.push({ id: shared.nextId("row", ct.rows, 3), values: mapped, player_fields: shared.playerFields(mapped), by_player: true });
            }
            ct.updated_at = shared.nowStr();
            await commitAndReply(data, "已保存「" + ct.name + "」记录");
            return;
          }

          throw new Error("未知记录类型: " + rType);
        }

        if (action === "delete_record") {
          var drType = String(payload.type || "");
          var drId = String(payload.id || "").trim();
          var targetArr = null;
          if (drType === "char") targetArr = data.characters;
          else if (drType === "body") targetArr = data.body_states;
          else if (drType === "imp") targetArr = data.important_items;
          else if (drType === "skill") targetArr = data.skills;
          else if (drType === "custom_row") {
            var dctIdx = findIndexById(data.custom_tables, payload.table_id);
            if (dctIdx < 0) throw new Error("未找到对应表格");
            targetArr = data.custom_tables[dctIdx].rows;
            data.custom_tables[dctIdx].updated_at = shared.nowStr();
          }
          if (!targetArr) throw new Error("未知记录类型");
          var recIdx = findIndexById(targetArr, drId);
          if (recIdx < 0) throw new Error("未找到要删除的记录");
          targetArr.splice(recIdx, 1);
          await commitAndReply(data, "已删除记录");
          return;
        }

        if (action === "save_custom_table") {
          var tbName = String(payload.name || "").trim();
          if (!tbName) throw new Error("表格名称不能为空");
          var colNames = shared.parseCustomColumnNames(payload.columns);
          if (!colNames.length) throw new Error("请至少填写一个列名");
          var editTbId = String(payload.id || "").trim();

          if (editTbId) {
            var etbIdx = findIndexById(data.custom_tables, editTbId);
            if (etbIdx < 0) throw new Error("未找到对应表格");
            for (var dup = 0; dup < data.custom_tables.length; dup++) {
              if (dup !== etbIdx && String(data.custom_tables[dup].name) === tbName) {
                throw new Error("表格「" + tbName + "」已存在");
              }
            }
            var targetTb = data.custom_tables[etbIdx];
            var oldCols = Array.isArray(targetTb.columns) ? targetTb.columns : [];
            var oldIdByName = {};
            var maxCol = 0;
            for (var oc = 0; oc < oldCols.length; oc++) {
              oldIdByName[oldCols[oc].name] = oldCols[oc].id;
              var m = /^col_(\d+)$/.exec(String(oldCols[oc].id || ""));
              if (m) { var numc = parseInt(m[1], 10); if (numc > maxCol) maxCol = numc; }
            }
            var newCols = [];
            var usedIds = {};
            for (var ni = 0; ni < colNames.length; ni++) {
              var nid = oldIdByName[colNames[ni]];
              if (!nid || usedIds[nid]) {
                maxCol++;
                nid = "col_" + maxCol;
                while (usedIds[nid]) { maxCol++; nid = "col_" + maxCol; }
              }
              usedIds[nid] = true;
              newCols.push({ id: nid, name: colNames[ni] });
            }
            var oldRows = Array.isArray(targetTb.rows) ? targetTb.rows : [];
            for (var rr = 0; rr < oldRows.length; rr++) {
              var oldVals = oldRows[rr].values || {};
              var newVals = {};
              for (var nc = 0; nc < newCols.length; nc++) {
                var cn = newCols[nc].name;
                var oid = oldIdByName[cn];
                var val = (oid && oldVals[oid] !== undefined) ? oldVals[oid] : oldVals[cn];
                if (val !== undefined && val !== null) newVals[newCols[nc].id] = String(val).trim();
              }
              oldRows[rr].values = newVals;
            }
            targetTb.name = tbName;
            targetTb.columns = newCols;
            targetTb.player_fields = shared.playerFields({ name: tbName, columns: newCols });
            targetTb.by_player = true;
            targetTb.updated_at = shared.nowStr();
            await commitAndReply(data, "已更新表格「" + tbName + "」");
            return;
          }

          for (var tbd = 0; tbd < data.custom_tables.length; tbd++) {
            if (String(data.custom_tables[tbd].name) === tbName) throw new Error("表格「" + tbName + "」已存在");
          }
          var tbCols = [];
          for (var tbc = 0; tbc < colNames.length; tbc++) tbCols.push({ id: "col_" + (tbc + 1), name: colNames[tbc] });
          data.custom_tables.push({
            id: shared.nextId("tbl", data.custom_tables, 3),
            name: tbName,
            columns: tbCols,
            rows: [],
            updated_at: shared.nowStr(),
            by_player: true,
            player_fields: shared.playerFields({ name: tbName, columns: tbCols })
          });
          await commitAndReply(data, "已创建表格「" + tbName + "」");
          return;
        }

        if (action === "delete_custom_table") {
          var dtbIdx = findIndexById(data.custom_tables, payload.table_id);
          if (dtbIdx < 0) throw new Error("未找到对应表格");
          var dtbRemoved = data.custom_tables.splice(dtbIdx, 1)[0];
          await commitAndReply(data, "已删除表格「" + dtbRemoved.name + "」");
          return;
        }

        throw new Error("未知操作: " + action);
      } catch (err) {
        await reply({ ok: false, error: String((err && err.message) || err) });
      }
    }).catch(function () {});
    return true;
  }

  pc.addJavascriptInterface("NativeTasksShop", {
    postMessage: onBridgeMessage
  });

  return readDataSafe(true).then(function (initialData) {
    var rawJson = safeJsPayload(initialData);
    __lastPushedJson = JSON.stringify(initialData);
    var injectedHtml = HTML.replace("__TASKS_INIT_DATA__", rawJson);

    return ctx.UI.WebView({
      html: injectedHtml,
      baseUrl: "file:///sdcard/Download/Operit/plugins/com.operit.task_shop/",
      javaScriptEnabled: true,
      domStorageEnabled: true,
      controller: pc,
      onPageFinished: function () {
        loadAndPush();
        setTimeout(function () { loadAndPush(); }, 300);
        setTimeout(function () { loadAndPush(); }, 1000);
      }
    });
  });
}

exports.default = Screen;