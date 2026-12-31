import {
    eventSource,
    event_types,
    saveSettingsDebounced,
    saveChatDebounced,
    updateMessageBlock,
    generateQuietPrompt,
    setExtensionPrompt,
    extension_prompt_types,
    extension_prompt_roles,
} from '../../../../script.js';
import { extension_settings, getContext } from '../../../extensions.js';

const EXTENSION_NAME = 'st-task-shop';
const VERSION = '4.2.0';
const PROMPT_TAG = 'st_task_shop_system';
const TAIL_PROMPT_TAG = 'st_task_shop_tail_protocol';
const DATA_PATH = '/sdcard/Download/Operit/task_shop_data.json';
const BACKUP_PATH = '/sdcard/Download/Operit/task_shop_data.json.bak';
const CHAT_DIR = '/sdcard/Download/Operit/task_shop_chats/';
const ACTIVE_CHAT_PATH = '/sdcard/Download/Operit/task_shop_active_chat.json';
const BALL_POS_STORAGE_KEY = 'st_task_shop_ball_pos_v3';
const MAX_STORED_CHAT_BACKUPS = 8;
const MAX_FLOOR_SNAPSHOTS = 3;

const BASE_URL = new URL('.', import.meta.url).href;

let sharedMod = null;
let toolsMod = null;
let uiScreenMod = null;
let uiPageMod = null;
let globalToolsShim = null;
let vendorReadyPromise = null;

let activeIframe = null;
let panelInitialized = false;
let panelBridgeHandler = null;
let panelLoadAndPush = null;

let activeChatIdCache = '';
let fileListeners = [];

// Concurrency-safe serial tool execution mutex
let activeComplete = null;
let toolInvokeQueue = Promise.resolve();
let allowedUpdateTools = new Set();

// Generation & rollback tracking
let quietExtractionBusy = false;
let nativeToolCalledInTurn = false;
let lastUndoSnapshot = null; // { chatKey, data, label }
let latestFloorSnapshot = null; // { chatKey, mesId, data }
let pendingUpdatesPayload = null;

// Regexes for capturing & stripping <task_shop_updates>...</task_shop_updates>
const FENCED_TAG_GLOBAL_RE = /```(?:xml|json|html|text)?\s*<task_shop_updates\b[^>]*>[\s\S]*?<\/task_shop_updates>\s*```/gi;
const TAG_GLOBAL_RE = /<task_shop_updates\b[^>]*>([\s\S]*?)<\/task_shop_updates>/gi;
const TAG_TEST_RE = /<task_shop_updates\b[^>]*>[\s\S]*?<\/task_shop_updates>/i;
const INNER_CODE_FENCE_RE = /```(?:json|javascript|js|xml|text)?\s*([\s\S]*?)\s*```/i;

const TOOL_SCHEMA_CHEATSHEET = [
    '可用工具与参数说明（name 填工具名，params 填对应 JSON 对象）：',
    '- set_system_identity: {system_name*(必填), genre, points_name, time_unit, theme("stardust|xianxia|romance|fantasy|modern"), story_label, shop_refresh_interval, task_refresh_interval}',
    '- advance_story_time: {delta*(推进量,0仅改阶段标签), label(新阶段标签)}',
    '- manage_task: {action*("publish|accept|complete|fail|update|remove"), task_id(ID或标题), title(publish必填), description, type("main|side|available"或自定义类型), reward(数字), reward_resources("资源名:数量"), reward_props("道具名:数量"), time_limit(数字,0不限时), penalty(数字), note}',
    '- adjust_points: {amount*(正数增加/负数扣减), reason}',
    '- manage_resource: {action*("add|update|adjust|set|remove"), resource_id(ID或资源名), name, amount(数字), unit, icon, description, reason}',
    '- manage_prop: {action*("add|update|consume|equip|remove"), prop_id(ID或道具名), name(add必填), category, effect, description, quantity(正整数,默认1), slot(equip部位), icon}',
    '- manage_shop: {action*("add|update|remove|buy|clear"), item_id(ID或商品名), name(add必填), category, effect, description, cost(数字), cost_resources("资源名:数量"), stock(-1无限), stock_max(-1不补货), quantity(buy数量), icon}',
    '- update_user_info: {character(主角名,省略则当前酒馆{{user}},不存在会自动建档), name(主角姓名), status, location, notes}',
    '- manage_equipment: {action*("add|update|unequip|remove"), equipment_id(ID/名称/部位), name, slot, effect, icon}',
    '- manage_character: {action*("add|update|remove"), character_id, name, occupation, personality, body_features, pubic_hair, fetishes, hobbies, likes, residence, other_info}',
    '- manage_body_state: {action*("add|update|remove"), body_id, character, pussy, mons, vagina, uterus, uterine_semen, lower_abdomen, nipples, anus, intestines, tattoos}',
    '- manage_important_item: {action*("add|update|remove"), item_id, owner, name, description, reason}',
    '- manage_skill: {action*("add|update|remove"), skill_id, character, name, effect, side_effect, note}',
    '- manage_custom_table: {action*("add_table|update_table|remove_table|add_row|update_row|remove_row"), table_id(ID或表名), name, columns("列1,列2"), row_id, values("列名=值"或JSON字符串)}',
].join('\n');

const TAIL_PROTOCOL_DEFAULT = [
    '【星尘系统 · 末尾状态同步协议】',
    '1. 请先正常完成本轮剧情正文回复（不要在正文中提及同步标签或 JSON）。',
    '2. 在正文最末尾，检查本轮剧情是否触发了星尘系统的状态变化（任务发布/接取/完成/失败、时间流逝、货币或资源增减、道具获取/消耗/穿戴、商城上新/购买、主角状态/位置变更、装备变更、人物特征/身体状态/技能/重要物品/自定义表格变更）。',
    '3. 若有变化，必须在回复最末尾附加且仅附加一个 <task_shop_updates> 标签块（系统会自动捕获更新并从界面隐藏剥离）；若无任何变化，则不要输出该标签。',
    '4. 标签格式严格为合法 JSON（禁止注释与尾随逗号）：',
    '<task_shop_updates>{"operations":[{"name":"工具名","params":{"参数名":"参数值"}}]}</task_shop_updates>',
    TOOL_SCHEMA_CHEATSHEET,
].join('\n');

const QUIET_EXTRACT_PROMPT_DEFAULT = [
    '根据当前【星尘系统】状态与下方本轮最新剧情回复，检查是否需要同步更新星尘系统数据。',
    '若需要更新，仅输出一个 <task_shop_updates>{"operations":[{"name":"工具名","params":{...}}]}</task_shop_updates> JSON 块，禁止输出任何解释文字。',
    '若无需任何更新，仅输出 NO_UPDATE。',
    TOOL_SCHEMA_CHEATSHEET,
].join('\n');

const RUNTIME_CRITICAL_CSS = `
.mes_text task_shop_updates { display: none !important; }
#st_task_shop_modal {
    position: fixed !important; inset: 0 !important;
    width: 100vw !important; height: 100vh !important; height: 100dvh !important;
    max-width: none !important; max-height: none !important;
    margin: 0 !important; padding: 0 !important; border: 0 !important;
    background: transparent !important; z-index: 2147483000 !important;
    display: none; align-items: center; justify-content: center; overflow: hidden !important;
}
#st_task_shop_modal[open], #st_task_shop_modal.open { display: flex !important; }
#st_task_shop_floating_ball {
    position: fixed !important;
    inset: auto !important;
    left: auto !important;
    top: auto !important;
    margin: 0 !important;
    padding: 0 !important;
    z-index: 2147483640 !important;
    width: 50px !important;
    height: 50px !important;
    border: 1.5px solid rgba(255, 220, 150, 0.78) !important;
    border-radius: 50% !important;
    background: radial-gradient(circle at 32% 28%, #ffe9b3, #c98236 58%, #4d2327) !important;
    color: #fff8e8 !important;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5), 0 0 18px rgba(255, 180, 75, 0.38) !important;
    cursor: grab !important;
    font-size: 20px !important;
    align-items: center !important;
    justify-content: center !important;
    overflow: visible !important;
    user-select: none !important;
    -webkit-user-select: none !important;
    touch-action: none !important;
}
@media (max-width: 640px) {
    #st_task_shop_floating_ball {
        width: 46px !important;
        height: 46px !important;
        font-size: 18px !important;
    }
}
#st_task_shop_ball_badge {
    position: absolute !important;
    top: -4px !important;
    right: -4px !important;
    min-width: 18px !important;
    height: 18px !important;
    padding: 0 5px !important;
    border-radius: 999px !important;
    background: #e05247 !important;
    border: 1.5px solid #181c28 !important;
    color: #fff !important;
    font-size: 11px !important;
    font-weight: 700 !important;
    line-height: 15px !important;
    text-align: center !important;
    pointer-events: none !important;
}
#st_task_shop_ball_badge.ok { background: #2f9e66 !important; }
#st_task_shop_update_card {
    position: fixed !important;
    inset: auto !important;
    right: 14px !important;
    bottom: 144px !important;
    margin: 0 !important;
    z-index: 2147483641 !important;
    width: min(430px, calc(100vw - 28px)) !important;
    max-height: min(68vh, 600px) !important;
    overflow: auto !important;
    padding: 14px !important;
    color: #f3efe8 !important;
    background: rgba(18, 22, 34, 0.98) !important;
    border: 1px solid rgba(255, 200, 130, 0.42) !important;
    border-radius: 14px !important;
    box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65) !important;
    font-size: 13px !important;
}
.st-task-shop-pill-open {
    margin-left: auto;
    border: 1px solid rgba(240, 184, 101, 0.42);
    background: rgba(240, 184, 101, 0.14);
    color: #f6d59d;
    border-radius: 6px;
    padding: 2px 8px;
    font-size: 11px;
    line-height: 1.4;
    cursor: pointer;
    flex-shrink: 0;
}
.st-task-shop-pill-open:hover {
    background: rgba(240, 184, 101, 0.28);
}
`;

function ensureRuntimeCss() {
    let style = document.getElementById('st_task_shop_runtime_css');
    if (!style) {
        style = document.createElement('style');
        style.id = 'st_task_shop_runtime_css';
        document.head.appendChild(style);
    }
    style.textContent = RUNTIME_CRITICAL_CSS;
}

function getSettings() {
    if (!extension_settings[EXTENSION_NAME]) {
        extension_settings[EXTENSION_NAME] = {};
    }
    const s = extension_settings[EXTENSION_NAME];
    if (s.enabled === undefined) s.enabled = true;
    if (!s.chatBackups || typeof s.chatBackups !== 'object') s.chatBackups = {};
    // updateMode: 'inline' (MVU tail tag capture & strip) | 'hybrid' (inline + function calling) | 'toolcall' (function calling only)
    if (!['inline', 'hybrid', 'toolcall'].includes(s.updateMode)) s.updateMode = 'inline';
    // Migrate to MVU auto-apply by default once on v4.1+
    if (!s.v41Migrated) {
        s.autoApplyUpdates = true;
        s.fallbackQuietExtract = false;
        s.v41Migrated = true;
    }
    // Refresh built-in tail/quiet schema cheatsheet once on v4.2+ if still using v4.1 default wording
    if (!s.v42Migrated) {
        if (typeof s.tailProtocolPrompt === 'string' && s.tailProtocolPrompt.includes('character(主角名,省略则当前主角)')) {
            s.tailProtocolPrompt = TAIL_PROTOCOL_DEFAULT;
        }
        if (typeof s.quietExtractPrompt === 'string' && s.quietExtractPrompt.includes('character(主角名,省略则当前主角)')) {
            s.quietExtractPrompt = QUIET_EXTRACT_PROMPT_DEFAULT;
        }
        s.v42Migrated = true;
    }
    if (s.autoApplyUpdates === undefined) s.autoApplyUpdates = true;
    if (s.fallbackQuietExtract === undefined) s.fallbackQuietExtract = false;
    if (s.showFloatingBall === undefined) s.showFloatingBall = true;
    if (s.showFloorBadge === undefined) s.showFloorBadge = true;
    if (!s.tailProtocolPrompt) s.tailProtocolPrompt = TAIL_PROTOCOL_DEFAULT;
    if (!s.quietExtractPrompt) s.quietExtractPrompt = QUIET_EXTRACT_PROMPT_DEFAULT;
    return s;
}

function deepClone(obj) {
    if (obj === null || obj === undefined) return obj;
    return JSON.parse(JSON.stringify(obj));
}

function notifyToast(type, message, title = '星尘系统') {
    try {
        if (window.toastr && typeof window.toastr[type] === 'function') {
            window.toastr[type](message, title, { timeOut: 2800 });
            return;
        }
    } catch {}
    console.log(`[st-task-shop] [${type}] ${title}: ${message}`);
}

function getCurrentChatKey() {
    const ctx = getContext();
    const chatId = ctx?.chatId || ctx?.getCurrentChatId?.() || '';
    if (!chatId) return '';
    const charId = ctx?.characterId ?? ctx?.groupId ?? 'global';
    return `${charId}__${chatId}`;
}

function getChatStoreObject() {
    const ctx = getContext();
    const hasActiveChat = Boolean(ctx && (ctx.chatId || ctx.getCurrentChatId?.()) && ctx.chatMetadata);
    if (hasActiveChat) {
        if (!ctx.chatMetadata.st_task_shop || typeof ctx.chatMetadata.st_task_shop !== 'object') {
            ctx.chatMetadata.st_task_shop = {};
        }
        return { store: ctx.chatMetadata.st_task_shop, isChat: true, ctx };
    }
    const settings = getSettings();
    return { store: settings, isChat: false, ctx };
}

function saveStore(isChat, ctx) {
    if (isChat) {
        ctx?.saveMetadataDebounced?.();
    } else {
        saveSettingsDebounced();
    }
}

function getSillyTavernUserInfo() {
    try {
        const ctx = getContext();
        const name = String(ctx?.name1 || '').trim();
        const rawDesc = String(ctx?.powerUserSettings?.persona_description || '').replace(/\s+/g, ' ').trim();
        const notes = rawDesc ? rawDesc.slice(0, 120) : '';
        return { name, notes };
    } catch {
        return { name: '', notes: '' };
    }
}

function ensureProtagonistSeeded(data, { persist = false } = {}) {
    if (!data || !sharedMod) return data;
    if (!Array.isArray(data.protagonists)) data.protagonists = [];
    const { store, isChat, ctx } = getChatStoreObject();
    if (data.protagonists.length === 0 && !store.userSeeded) {
        const stUser = getSillyTavernUserInfo();
        if (stUser.name) {
            const now = sharedMod.nowStr();
            const hero = {
                id: 'hero_001',
                name: stUser.name,
                status: '',
                location: '',
                notes: stUser.notes,
                created_at: now,
                updated_at: now,
            };
            data.protagonists.push(hero);
            if (!data.user || typeof data.user !== 'object') data.user = sharedMod.defaultUser();
            data.user.active_id = hero.id;
            data.user.name = hero.name;
            data.user.notes = hero.notes;
            data.user.updated_at = now;
            if (persist && isChat) {
                store.userSeeded = true;
                store.data = deepClone(data);
                saveStore(isChat, ctx);
            }
        }
    }
    return data;
}

function readCurrentRawData() {
    const { store, isChat } = getChatStoreObject();
    const val = isChat ? store.data : store.fallbackData;
    if (!val) return null;
    if (typeof val === 'string') {
        try { return JSON.parse(val); } catch { return null; }
    }
    return deepClone(val);
}

function readCurrentNormalizedData({ seedUser = true } = {}) {
    if (!sharedMod) return null;
    const raw = readCurrentRawData();
    const data = raw ? sharedMod.normalizeData(raw) : sharedMod.defaultData();
    if (seedUser) {
        ensureProtagonistSeeded(data, { persist: false });
    }
    return data;
}

async function writeNormalizedDataDirect(dataObj) {
    if (!sharedMod || !globalToolsShim) return;
    const normalized = sharedMod.normalizeData(deepClone(dataObj));
    await globalToolsShim.Files.write(DATA_PATH, JSON.stringify(normalized, null, 2));
}

function pruneChatBackups(chatBackups) {
    const keys = Object.keys(chatBackups || {});
    if (keys.length <= MAX_STORED_CHAT_BACKUPS) return;
    const toRemove = keys.slice(0, keys.length - MAX_STORED_CHAT_BACKUPS);
    for (const k of toRemove) {
        delete chatBackups[k];
    }
}

function normalizeVirtualPath(path) {
    return String(path || '').replace(/\\/g, '/');
}

function createToolsShim() {
    return {
        Files: {
            async exists(path) {
                const p = normalizeVirtualPath(path);
                const { store, isChat } = getChatStoreObject();
                if (p === DATA_PATH) {
                    return isChat ? Boolean(store.data) : Boolean(store.fallbackData);
                }
                if (p === BACKUP_PATH) {
                    return isChat ? Boolean(store.backup) : Boolean(store.fallbackBackup);
                }
                if (p === ACTIVE_CHAT_PATH) {
                    return Boolean(getCurrentChatKey() || activeChatIdCache);
                }
                if (p.startsWith(CHAT_DIR)) {
                    const name = p.slice(CHAT_DIR.length);
                    const settings = getSettings();
                    return Boolean(settings.chatBackups[name]);
                }
                return false;
            },
            async read(path) {
                const p = normalizeVirtualPath(path);
                const { store, isChat } = getChatStoreObject();
                if (p === DATA_PATH) {
                    const val = isChat ? store.data : store.fallbackData;
                    if (!val) throw new Error('ENOENT: not found');
                    return typeof val === 'string' ? val : JSON.stringify(val);
                }
                if (p === BACKUP_PATH) {
                    const val = isChat ? store.backup : store.fallbackBackup;
                    if (!val) throw new Error('ENOENT: not found');
                    return typeof val === 'string' ? val : JSON.stringify(val);
                }
                if (p === ACTIVE_CHAT_PATH) {
                    const id = getCurrentChatKey() || activeChatIdCache || 'global';
                    return JSON.stringify({ chatId: id, updated_at: Date.now() });
                }
                if (p.startsWith(CHAT_DIR)) {
                    const name = p.slice(CHAT_DIR.length);
                    const settings = getSettings();
                    const val = settings.chatBackups[name];
                    if (!val) throw new Error('ENOENT: not found');
                    return typeof val === 'string' ? val : JSON.stringify(val);
                }
                throw new Error('ENOENT: not found');
            },
            async write(path, content) {
                const p = normalizeVirtualPath(path);
                const { store, isChat, ctx } = getChatStoreObject();
                let parsed = null;
                try {
                    parsed = JSON.parse(String(content));
                } catch {
                    parsed = String(content);
                }
                if (p === DATA_PATH) {
                    if (isChat) {
                        store.data = parsed;
                        if (Array.isArray(parsed?.protagonists) && parsed.protagonists.length > 0) {
                            store.userSeeded = true;
                        }
                    } else {
                        store.fallbackData = parsed;
                    }
                    saveStore(isChat, ctx);
                    syncPromptInjection(parsed);
                    fileListeners.forEach((fn) => {
                        try { fn(parsed); } catch {}
                    });
                    return true;
                }
                if (p === BACKUP_PATH) {
                    if (isChat) store.backup = parsed;
                    else store.fallbackBackup = parsed;
                    saveStore(isChat, ctx);
                    return true;
                }
                if (p === ACTIVE_CHAT_PATH) {
                    if (parsed && parsed.chatId) activeChatIdCache = String(parsed.chatId);
                    return true;
                }
                if (p.startsWith(CHAT_DIR)) {
                    const name = p.slice(CHAT_DIR.length);
                    const settings = getSettings();
                    settings.chatBackups[name] = parsed;
                    pruneChatBackups(settings.chatBackups);
                    saveSettingsDebounced();
                    return true;
                }
                return true;
            },
            async mkdir() {
                return true;
            },
            async list(dir) {
                const p = normalizeVirtualPath(dir);
                if (p.startsWith(CHAT_DIR.slice(0, -1))) {
                    const settings = getSettings();
                    return {
                        entries: Object.keys(settings.chatBackups).map((name) => ({ name })),
                    };
                }
                return { entries: [] };
            },
            async deleteFile(path) {
                const p = normalizeVirtualPath(path);
                const { store, isChat, ctx } = getChatStoreObject();
                if (p === DATA_PATH) {
                    if (isChat) delete store.data;
                    else delete store.fallbackData;
                    saveStore(isChat, ctx);
                } else if (p === ACTIVE_CHAT_PATH) {
                    activeChatIdCache = '';
                } else if (p.startsWith(CHAT_DIR)) {
                    const name = p.slice(CHAT_DIR.length);
                    const settings = getSettings();
                    delete settings.chatBackups[name];
                    saveSettingsDebounced();
                }
                return true;
            },
        },
    };
}

async function fetchText(relPath) {
    const resp = await fetch(`${BASE_URL}${relPath}?v=${VERSION}`);
    if (!resp.ok) throw new Error(`Failed to load ${relPath}: ${resp.status}`);
    return await resp.text();
}

function evalCjs(code, filename, requireMap, globals = {}) {
    const module = { exports: {} };
    const exports = module.exports;
    const customRequire = (id) => {
        if (requireMap[id]) return requireMap[id];
        const clean = id.replace(/^\.\//, '').replace(/^\.\.\//, '');
        if (requireMap[clean]) return requireMap[clean];
        throw new Error(`Module not found in ${filename}: ${id}`);
    };
    const argNames = ['require', 'module', 'exports', ...Object.keys(globals)];
    const argVals = [customRequire, module, exports, ...Object.values(globals)];
    const fn = new Function(...argNames, `${code}\n//# sourceURL=${BASE_URL}${filename}`);
    fn(...argVals);
    return module.exports;
}

function parseToolMetadata(sourceCode) {
    const m = sourceCode.match(/\/\*\s*METADATA\s*([\s\S]*?)\*\//);
    if (!m) return [];
    try {
        const meta = JSON.parse(m[1]);
        return Array.isArray(meta.tools) ? meta.tools : [];
    } catch (e) {
        console.error('[st-task-shop] Failed to parse METADATA:', e);
        return [];
    }
}

function toJsonSchema(paramsList) {
    const properties = {};
    const required = [];
    for (const p of paramsList || []) {
        const desc = typeof p.description === 'object' ? (p.description.zh || p.description.en || '') : String(p.description || '');
        properties[p.name] = {
            type: p.type || 'string',
            description: desc,
        };
        if (p.required) required.push(p.name);
    }
    return {
        type: 'object',
        properties,
        required,
    };
}

function syncPromptInjection(explicitData = null) {
    const settings = getSettings();
    if (!settings.enabled || !sharedMod) {
        setExtensionPrompt(PROMPT_TAG, '', extension_prompt_types.IN_PROMPT, 0, false, extension_prompt_roles.SYSTEM);
        setExtensionPrompt(TAIL_PROMPT_TAG, '', extension_prompt_types.IN_CHAT, 0, false, extension_prompt_roles.SYSTEM);
        return;
    }
    const raw = explicitData || readCurrentRawData();
    const data = raw ? sharedMod.normalizeData(raw) : sharedMod.defaultData();
    ensureProtagonistSeeded(data, { persist: !explicitData });
    if (data.world && data.world.prompt_enabled === false) {
        setExtensionPrompt(PROMPT_TAG, '', extension_prompt_types.IN_PROMPT, 0, false, extension_prompt_roles.SYSTEM);
        setExtensionPrompt(TAIL_PROMPT_TAG, '', extension_prompt_types.IN_CHAT, 0, false, extension_prompt_roles.SYSTEM);
        return;
    }
    const block = sharedMod.buildBlock(data);
    setExtensionPrompt(PROMPT_TAG, block, extension_prompt_types.IN_PROMPT, 0, false, extension_prompt_roles.SYSTEM);

    if (settings.updateMode !== 'toolcall') {
        const stUser = getSillyTavernUserInfo();
        const userHint = stUser.name
            ? `\n当前酒馆用户({{user}})：${stUser.name}（若主角未设定或剧情需要，可直接用 update_user_info 以此为主角或按剧情自动建档）。`
            : '';
        const tailText = String(settings.tailProtocolPrompt || TAIL_PROTOCOL_DEFAULT).trim() + userHint;
        setExtensionPrompt(TAIL_PROMPT_TAG, tailText, extension_prompt_types.IN_CHAT, 0, false, extension_prompt_roles.SYSTEM);
    } else {
        setExtensionPrompt(TAIL_PROMPT_TAG, '', extension_prompt_types.IN_CHAT, 0, false, extension_prompt_roles.SYSTEM);
    }
}

function normalizeToolName(rawName) {
    const s = String(rawName || '').trim();
    if (!s) return '';
    return s.startsWith('task_shop_') ? s.slice('task_shop_'.length) : s;
}

function objectToColonPairList(val) {
    if (Array.isArray(val)) {
        return val.map((item) => {
            if (typeof item === 'string') return item;
            if (item && typeof item === 'object') {
                const n = item.name || item.resource || item.prop || item.id || '';
                const q = item.amount ?? item.quantity ?? item.count ?? 1;
                return n ? `${n}:${q}` : '';
            }
            return '';
        }).filter(Boolean).join(',');
    }
    if (val && typeof val === 'object') {
        return Object.entries(val).map(([k, v]) => `${k}:${v}`).join(',');
    }
    return String(val ?? '');
}

function normalizeToolParams(toolName, rawParams) {
    const p = (rawParams && typeof rawParams === 'object' && !Array.isArray(rawParams))
        ? { ...rawParams }
        : {};

    if (toolName === 'adjust_points') {
        if (p.amount === undefined) p.amount = p.delta ?? p.points ?? p.value;
    } else if (toolName === 'advance_story_time') {
        if (p.delta === undefined) p.delta = p.amount ?? p.time ?? p.days ?? p.step;
    } else if (toolName === 'update_user_info') {
        if (p.character === undefined && p.target !== undefined) p.character = p.target;
    } else if (toolName === 'manage_task') {
        if (p.task_id === undefined && p.id !== undefined) p.task_id = p.id;
        if (!p.action && p.title && !p.task_id) p.action = 'publish';
        if (p.reward_resources && typeof p.reward_resources === 'object') {
            p.reward_resources = objectToColonPairList(p.reward_resources);
        }
        if (p.reward_props && typeof p.reward_props === 'object') {
            p.reward_props = Array.isArray(p.reward_props) ? JSON.stringify(p.reward_props) : objectToColonPairList(p.reward_props);
        }
    } else if (toolName === 'manage_prop') {
        if (p.prop_id === undefined && p.id !== undefined) p.prop_id = p.id;
        if (p.quantity === undefined && p.count !== undefined) p.quantity = p.count;
        if (!p.action) p.action = 'add';
    } else if (toolName === 'manage_shop') {
        if (p.item_id === undefined && p.id !== undefined) p.item_id = p.id;
        if (p.cost === undefined && p.price !== undefined) p.cost = p.price;
        if (!p.action) p.action = 'add';
        if (p.cost_resources && typeof p.cost_resources === 'object') {
            p.cost_resources = objectToColonPairList(p.cost_resources);
        }
    } else if (toolName === 'manage_resource') {
        if (p.resource_id === undefined && p.id !== undefined) p.resource_id = p.id;
        if (p.amount === undefined && p.delta !== undefined) p.amount = p.delta;
        if (!p.action) p.action = 'add';
    } else if (toolName === 'manage_equipment') {
        if (p.equipment_id === undefined && p.id !== undefined) p.equipment_id = p.id;
        if (!p.action) p.action = 'add';
    } else if (toolName === 'manage_character') {
        if (p.character_id === undefined && p.id !== undefined) p.character_id = p.id;
        if (!p.action) p.action = 'add';
    } else if (toolName === 'manage_body_state') {
        if (p.body_id === undefined && p.id !== undefined) p.body_id = p.id;
        if (p.character === undefined && p.name !== undefined) p.character = p.name;
        if (!p.action) p.action = 'add';
    } else if (toolName === 'manage_important_item') {
        if (p.item_id === undefined && p.id !== undefined) p.item_id = p.id;
        if (!p.action) p.action = 'add';
    } else if (toolName === 'manage_skill') {
        if (p.skill_id === undefined && p.id !== undefined) p.skill_id = p.id;
        if (p.character === undefined && p.owner !== undefined) p.character = p.owner;
        if (!p.action) p.action = 'add';
    } else if (toolName === 'manage_custom_table') {
        if (p.table_id === undefined && p.id !== undefined) p.table_id = p.id;
        if (Array.isArray(p.columns)) p.columns = p.columns.join(',');
        if (p.values && typeof p.values === 'object') p.values = JSON.stringify(p.values);
    }

    const numericKeys = [
        'delta', 'reward', 'time_limit', 'penalty', 'quantity',
        'cost', 'stock', 'stock_max', 'amount',
        'shop_refresh_interval', 'task_refresh_interval',
    ];
    for (const nk of numericKeys) {
        if (typeof p[nk] === 'string' && p[nk].trim() !== '') {
            const trimmed = p[nk].trim();
            const num = Number(trimmed);
            if (!Number.isNaN(num)) {
                p[nk] = num;
            } else {
                const m = trimmed.replace(/^[x×*]\s*/i, '').match(/^[+-]?\d+(?:\.\d+)?/);
                if (m) {
                    const parsedNum = Number(m[0]);
                    if (!Number.isNaN(parsedNum)) p[nk] = parsedNum;
                }
            }
        }
    }
    return p;
}

function registerToolsFromMetadata(toolsSource, toolsShim) {
    const toolDefs = parseToolMetadata(toolsSource);
    allowedUpdateTools = new Set(toolDefs.map((x) => x.name));

    const completeShim = (result) => {
        if (typeof activeComplete === 'function') {
            const cb = activeComplete;
            activeComplete = null;
            cb(result);
        }
    };

    toolsMod = evalCjs(toolsSource, 'vendor/task_shop_tools.js', {
        '../core/shared.js': sharedMod,
        './core/shared.js': sharedMod,
        'core/shared.js': sharedMod,
    }, {
        Tools: toolsShim,
        complete: completeShim,
        getStUserInfo: getSillyTavernUserInfo,
    });

    const ctx = getContext();
    if (!ctx || typeof ctx.registerFunctionTool !== 'function') {
        console.warn('[st-task-shop] registerFunctionTool not available; inline tail capture mode active.');
        return;
    }

    for (const def of toolDefs) {
        const fn = toolsMod[def.name];
        if (typeof fn !== 'function') continue;
        const desc = typeof def.description === 'object' ? (def.description.zh || def.description.en || '') : String(def.description || '');
        ctx.registerFunctionTool({
            name: `task_shop_${def.name}`,
            displayName: `星尘系统 · ${def.name}`,
            description: desc,
            parameters: toJsonSchema(def.parameters),
            shouldRegister: () => {
                const s = getSettings();
                return Boolean(s.enabled && (s.updateMode === 'toolcall' || s.updateMode === 'hybrid'));
            },
            action: async (params) => {
                nativeToolCalledInTurn = true;
                const res = await invokeTaskTool(def.name, params);
                return typeof res === 'string' ? res : JSON.stringify(res);
            },
            formatMessage: (params) => `星尘系统执行 ${def.name}(${JSON.stringify(params || {})})`,
        });
    }
    console.log(`[st-task-shop] Initialized ${toolDefs.length} Stardust System tools.`);
}

function invokeTaskTool(rawName, rawParams) {
    const name = normalizeToolName(rawName);
    const fn = toolsMod?.[name];
    if (!allowedUpdateTools.has(name) || typeof fn !== 'function') {
        return Promise.resolve({ success: false, message: `未知或不允许的系统工具：${rawName}` });
    }
    const normalizedParams = normalizeToolParams(name, rawParams);

    const job = toolInvokeQueue.then(() => new Promise((resolve) => {
        let settled = false;
        let timer = null;
        const finish = (value) => {
            if (settled) return;
            settled = true;
            if (timer) clearTimeout(timer);
            if (activeComplete === finish) activeComplete = null;
            resolve(value);
        };
        timer = setTimeout(() => {
            finish({ success: false, message: `工具 ${name} 执行超时` });
        }, 15000);
        activeComplete = finish;
        try {
            const maybePromise = fn(normalizedParams);
            if (maybePromise && typeof maybePromise.then === 'function') {
                maybePromise.then((val) => {
                    if (val !== undefined) finish(val);
                }).catch((err) => {
                    finish({ success: false, message: String(err?.message || err) });
                });
            } else if (maybePromise !== undefined) {
                finish(maybePromise);
            }
        } catch (err) {
            finish({ success: false, message: String(err?.message || err) });
        }
    }));

    toolInvokeQueue = job.catch(() => {});
    return job;
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function repairLooseJson(rawText) {
    let s = String(rawText || '').trim();
    const fenceMatch = s.match(INNER_CODE_FENCE_RE);
    if (fenceMatch) s = fenceMatch[1].trim();

    // Remove single-line // comments outside quoted strings
    let out = '';
    let inStr = false;
    let esc = false;
    for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (inStr) {
            out += c;
            if (esc) esc = false;
            else if (c === '\\') esc = true;
            else if (c === '"') inStr = false;
        } else {
            if (c === '"') {
                inStr = true;
                out += c;
            } else if (c === '/' && s[i + 1] === '/') {
                while (i < s.length && s[i] !== '\n') i++;
                out += '\n';
            } else {
                out += c;
            }
        }
    }
    // Remove trailing commas before } or ]
    return out.replace(/,\s*([}\]])/g, '$1').trim();
}

function tryParseJsonPayload(rawInner) {
    const trimmed = String(rawInner || '').trim();
    if (!trimmed || /^NO_UPDATE$/i.test(trimmed)) {
        return { empty: true, value: null, error: null };
    }
    try {
        return { empty: false, value: JSON.parse(trimmed), error: null };
    } catch {
        const repaired = repairLooseJson(trimmed);
        if (!repaired || /^NO_UPDATE$/i.test(repaired)) {
            return { empty: true, value: null, error: null };
        }
        try {
            return { empty: false, value: JSON.parse(repaired), error: null };
        } catch (err2) {
            // Try slicing from first { or [ to last } or ]
            const firstBrace = repaired.search(/[{[]/);
            const lastObj = repaired.lastIndexOf('}');
            const lastArr = repaired.lastIndexOf(']');
            const lastBrace = Math.max(lastObj, lastArr);
            if (firstBrace >= 0 && lastBrace > firstBrace) {
                try {
                    return { empty: false, value: JSON.parse(repaired.slice(firstBrace, lastBrace + 1)), error: null };
                } catch {}
            }
            return { empty: false, value: null, error: `JSON 解析失败：${err2.message || err2}` };
        }
    }
}

/**
 * Extracts all <task_shop_updates> blocks from text.
 * Never blindly matches plain ```json fences unless allowBareJson is true (used only for dedicated quiet extraction).
 */
function parseStructuredUpdates(text, { allowBareJson = false } = {}) {
    const source = String(text || '');
    const blocks = [];

    let m;
    TAG_GLOBAL_RE.lastIndex = 0;
    while ((m = TAG_GLOBAL_RE.exec(source)) !== null) {
        blocks.push(m[1]);
    }

    if (!blocks.length) {
        if (!allowBareJson) {
            return { foundTag: false, skipped: true, operations: [], errors: [] };
        }
        const trimmed = source.trim();
        if (!trimmed || /\bNO_UPDATE\b/i.test(trimmed)) {
            return { foundTag: false, skipped: true, operations: [], errors: [] };
        }
        blocks.push(trimmed);
    }

    const operations = [];
    const errors = [];

    for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
        const parsed = tryParseJsonPayload(blocks[bIdx]);
        if (parsed.empty) continue;
        if (parsed.error) {
            errors.push(parsed.error);
            continue;
        }
        const payload = parsed.value;
        let rawOps = null;
        if (Array.isArray(payload)) {
            rawOps = payload;
        } else if (payload && typeof payload === 'object') {
            if (Array.isArray(payload.operations)) rawOps = payload.operations;
            else if (Array.isArray(payload.updates)) rawOps = payload.updates;
            else if (typeof payload.name === 'string' || typeof payload.tool === 'string') rawOps = [payload];
        }

        if (!rawOps) {
            errors.push('缺少 operations 数组');
            continue;
        }

        rawOps.forEach((item, index) => {
            if (!item || typeof item !== 'object') {
                errors.push(`第 ${index + 1} 项不是有效对象`);
                return;
            }
            const rawToolName = item.name || item.tool || '';
            const cleanName = normalizeToolName(rawToolName);
            if (!cleanName || !/^[-_a-zA-Z0-9]+$/.test(cleanName)) {
                errors.push(`第 ${index + 1} 项工具名无效`);
                return;
            }
            if (allowedUpdateTools.size && !allowedUpdateTools.has(cleanName)) {
                errors.push(`第 ${index + 1} 项工具不存在：${cleanName}`);
                return;
            }
            let paramsObj = item.params ?? item.arguments ?? item.args ?? {};
            if (typeof paramsObj === 'string') {
                try { paramsObj = JSON.parse(repairLooseJson(paramsObj)); } catch { paramsObj = null; }
            }
            if (!paramsObj || typeof paramsObj !== 'object' || Array.isArray(paramsObj)) {
                errors.push(`第 ${index + 1} 项 (${cleanName}) params 必须是对象`);
                return;
            }
            operations.push({
                name: cleanName,
                params: normalizeToolParams(cleanName, paramsObj),
            });
        });
    }

    if (operations.length > 40) {
        return {
            foundTag: TAG_TEST_RE.test(source),
            skipped: false,
            operations: operations.slice(0, 40),
            errors: [...errors, `单轮操作超过 40 项上限，已截断前 40 项`],
        };
    }

    if (!operations.length && !errors.length) {
        return { foundTag: TAG_TEST_RE.test(source), skipped: true, operations: [], errors: [] };
    }

    return {
        foundTag: TAG_TEST_RE.test(source),
        skipped: false,
        operations,
        errors,
    };
}

function stripUpdateTagsFromText(text) {
    let cleaned = String(text || '');
    cleaned = cleaned.replace(FENCED_TAG_GLOBAL_RE, '');
    cleaned = cleaned.replace(TAG_GLOBAL_RE, '');
    // Clean excess trailing whitespace left after stripping tail block
    cleaned = cleaned.replace(/\n{3,}$/g, '\n\n').trimEnd();
    return cleaned;
}

function updateFloatingBallBadge(count = 0, isOk = false) {
    const badge = document.getElementById('st_task_shop_ball_badge');
    const ball = document.getElementById('st_task_shop_floating_ball');
    if (!badge || !ball) return;
    if (!count && !isOk) {
        badge.style.display = 'none';
        badge.classList.remove('ok');
        return;
    }
    badge.classList.toggle('ok', Boolean(isOk));
    badge.textContent = isOk ? '✓' : String(count);
    badge.style.display = 'block';
    ball.classList.remove('pulse');
    void ball.offsetWidth;
    ball.classList.add('pulse');
    if (isOk) {
        setTimeout(() => {
            if (badge.textContent === '✓') {
                badge.style.display = 'none';
                badge.classList.remove('ok');
            }
        }, 3500);
    }
}

function updateUndoButtonState() {
    const btn = document.getElementById('st_task_shop_undo_btn');
    if (!btn) return;
    const chatKey = getCurrentChatKey() || 'global';
    const canUndo = Boolean(lastUndoSnapshot && lastUndoSnapshot.chatKey === chatKey && lastUndoSnapshot.data);
    btn.disabled = !canUndo;
    btn.title = canUndo ? `撤销上次更新（${lastUndoSnapshot.label || 'AI 更新'}）` : '暂无可撤销的更新';
}

function pruneOldMessageSnapshots(chatArr) {
    if (!Array.isArray(chatArr)) return;
    const keepFrom = Math.max(0, chatArr.length - MAX_FLOOR_SNAPSHOTS);
    for (let i = 0; i < keepFrom; i++) {
        const ex = chatArr[i]?.extra;
        if (ex) {
            delete ex.st_task_shop_snapshot_before;
            delete ex.st_task_shop_swipe_states;
        }
    }
}

function renderFloorPillForMessage(mesId) {
    const settings = getSettings();
    const ctx = getContext();
    const msg = ctx?.chat?.[mesId];
    const mesEl = document.querySelector(`#chat .mes[mesid="${mesId}"] .mes_block`);
    if (!mesEl) return;

    mesEl.querySelector('.st-task-shop-floor-pill')?.remove();
    if (!settings.showFloorBadge || !msg || msg.is_user) return;

    const swipeId = msg.swipe_id ?? 0;
    const logObj = msg.extra?.st_task_shop_logs?.[swipeId] || (swipeId === 0 ? msg.extra?.st_task_shop_last_log : null);
    if (!logObj || !Array.isArray(logObj.items) || !logObj.items.length) return;

    const details = document.createElement('details');
    details.className = 'st-task-shop-floor-pill';
    const okCount = logObj.items.filter((x) => x.ok).length;
    const failCount = logObj.items.length - okCount;
    const summaryText = failCount > 0
        ? `星尘系统 · 已更新 ${okCount} 项（${failCount} 项异常）`
        : `星尘系统 · 已同步 ${okCount} 项状态更新`;

    details.innerHTML = `
        <summary>
            <i class="fa-solid fa-star st-task-shop-floor-pill-icon"></i>
            <span>${escapeHtml(summaryText)}</span>
            <button type="button" class="st-task-shop-pill-open">打开面板</button>
        </summary>
        <ul class="st-task-shop-floor-pill-list">
            ${logObj.items.map((it) => `<li class="${it.ok ? '' : 'err'}"><b>${escapeHtml(it.name)}</b>：${escapeHtml(it.message)}</li>`).join('')}
        </ul>
    `;
    details.querySelector('.st-task-shop-pill-open')?.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openPanel();
    });
    mesEl.appendChild(details);
}

function renderAllFloorPills() {
    const ctx = getContext();
    if (!Array.isArray(ctx?.chat)) return;
    for (let i = 0; i < ctx.chat.length; i++) {
        renderFloorPillForMessage(i);
    }
}

async function applyOperationsBatch(operations, { mesId = null, label = 'AI 更新' } = {}) {
    if (!operations || !operations.length) return { results: [], failures: [] };

    const ctx = getContext();
    const chatKey = getCurrentChatKey() || 'global';
    const msg = (mesId !== null && Array.isArray(ctx?.chat)) ? ctx.chat[mesId] : null;
    const swipeId = msg ? (msg.swipe_id ?? 0) : 0;

    if (msg) {
        if (!msg.extra) msg.extra = {};
        // If this floor already had a pre-update snapshot (e.g. re-roll / re-edit on same floor), restore it first to prevent double rewards!
        if (msg.extra.st_task_shop_snapshot_before) {
            await writeNormalizedDataDirect(msg.extra.st_task_shop_snapshot_before);
        } else {
            msg.extra.st_task_shop_snapshot_before = readCurrentNormalizedData();
        }
        latestFloorSnapshot = {
            chatKey,
            mesId,
            data: deepClone(msg.extra.st_task_shop_snapshot_before),
        };
    }

    const beforeData = readCurrentNormalizedData();
    lastUndoSnapshot = {
        chatKey,
        data: deepClone(beforeData),
        label,
    };
    updateUndoButtonState();

    const logItems = [];
    const results = [];
    for (const op of operations) {
        try {
            const res = await invokeTaskTool(op.name, op.params);
            const ok = !(res && res.success === false);
            results.push(res);
            logItems.push({
                name: op.name,
                ok,
                message: (res && res.message) ? String(res.message) : (ok ? '执行成功' : '执行失败'),
            });
        } catch (err) {
            const errMsg = String(err?.message || err);
            results.push({ success: false, message: errMsg });
            logItems.push({ name: op.name, ok: false, message: errMsg });
        }
    }

    if (msg) {
        if (!msg.extra.st_task_shop_swipe_states) msg.extra.st_task_shop_swipe_states = {};
        msg.extra.st_task_shop_swipe_states[swipeId] = readCurrentNormalizedData();
        if (!msg.extra.st_task_shop_logs) msg.extra.st_task_shop_logs = {};
        msg.extra.st_task_shop_logs[swipeId] = {
            updatedAt: Date.now(),
            items: logItems,
        };
        msg.extra.st_task_shop_last_log = msg.extra.st_task_shop_logs[swipeId];
        pruneOldMessageSnapshots(ctx.chat);
        saveChatDebounced();
        renderFloorPillForMessage(mesId);
    }

    const failures = results.filter((x) => x && x.success === false);
    if (!failures.length) {
        updateFloatingBallBadge(0, true);
    } else {
        updateFloatingBallBadge(failures.length, false);
    }
    return { results, failures, logItems };
}

async function undoLastUpdate() {
    const chatKey = getCurrentChatKey() || 'global';
    if (!lastUndoSnapshot || lastUndoSnapshot.chatKey !== chatKey || !lastUndoSnapshot.data) {
        notifyToast('info', '当前聊天没有可撤销的系统更新');
        return;
    }
    await writeNormalizedDataDirect(lastUndoSnapshot.data);
    const label = lastUndoSnapshot.label || '上次更新';
    lastUndoSnapshot = null;
    updateUndoButtonState();
    if (panelLoadAndPush) panelLoadAndPush();
    notifyToast('success', `已回滚：${label}`);
}

function removePendingUpdateCard() {
    pendingUpdatesPayload = null;
    document.getElementById('st_task_shop_update_card')?.remove();
    updateFloatingBallBadge(0, false);
}

function showUpdatePreview(payload, { mesId = null, label = 'AI 末尾更新' } = {}) {
    removePendingUpdateCard();
    pendingUpdatesPayload = payload;
    updateFloatingBallBadge(payload.operations.length || payload.errors.length, false);

    const card = document.createElement('div');
    card.id = 'st_task_shop_update_card';
    card.className = 'st-task-shop-update-card';
    if (typeof card.showPopover === 'function') {
        card.setAttribute('popover', 'manual');
    }
    const errorsHtml = payload.errors.length
        ? `<div class="st-task-shop-update-errors">${payload.errors.map((e) => `<div>• ${escapeHtml(e)}</div>`).join('')}</div>`
        : '';

    card.innerHTML = `
        <div class="st-task-shop-update-title">
            <b>✦ 星尘系统待应用更新</b>
            <button type="button" class="st-task-shop-update-dismiss" aria-label="关闭">×</button>
        </div>
        <div class="st-task-shop-update-summary">
            捕获到 ${payload.operations.length} 项更新操作${payload.errors.length ? `（${payload.errors.length} 项解析警告）` : ''}：
        </div>
        <pre class="st-task-shop-update-json">${escapeHtml(JSON.stringify(payload.operations, null, 2))}</pre>
        ${errorsHtml}
        <div class="st-task-shop-update-actions">
            <button type="button" class="st-task-shop-update-apply" ${payload.operations.length ? '' : 'disabled'}>应用更新</button>
            <button type="button" class="st-task-shop-update-dismiss secondary">忽略</button>
        </div>
    `;
    document.body.appendChild(card);
    if (typeof card.showPopover === 'function' && card.hasAttribute('popover')) {
        try { card.showPopover(); } catch { card.removeAttribute('popover'); }
    }

    card.querySelectorAll('.st-task-shop-update-dismiss').forEach((el) => {
        el.addEventListener('click', removePendingUpdateCard);
    });

    card.querySelector('.st-task-shop-update-apply')?.addEventListener('click', async () => {
        const button = card.querySelector('.st-task-shop-update-apply');
        if (button) button.disabled = true;
        const { results, failures } = await applyOperationsBatch(payload.operations, { mesId, label });
        const summaryEl = card.querySelector('.st-task-shop-update-summary');
        if (failures.length) {
            const errDetails = failures.map((f) => f.message).filter(Boolean).join('；');
            if (summaryEl) summaryEl.textContent = `已执行 ${results.length - failures.length} 项，失败 ${failures.length} 项：${errDetails}`;
            if (button) button.disabled = false;
        } else {
            if (summaryEl) summaryEl.textContent = `✓ 已成功同步 ${results.length} 项系统更新！`;
            notifyToast('success', `已同步 ${results.length} 项系统更新`);
            setTimeout(removePendingUpdateCard, 900);
        }
    });
}

/**
 * Core MVU-like capture & clean replace on character message render or edit.
 */
async function handleMessageCaptureAndStrip(mesId, { fromEdit = false, allowQuietFallback = false } = {}) {
    const settings = getSettings();
    if (!settings.enabled || settings.updateMode === 'toolcall') return false;

    const ctx = getContext();
    if (!Array.isArray(ctx?.chat)) return false;
    const targetId = (typeof mesId === 'number' && mesId >= 0) ? mesId : (ctx.chat.length - 1);
    const msg = ctx.chat[targetId];
    if (!msg || msg.is_user || msg.is_system) return false;

    const rawText = String(msg.mes || '');
    if (!rawText.trim()) return false;

    const parsed = parseStructuredUpdates(rawText, { allowBareJson: false });

    // Strip <task_shop_updates>...</task_shop_updates> from message.mes & current swipe immediately!
    if (parsed.foundTag) {
        const cleanedText = stripUpdateTagsFromText(rawText);
        if (cleanedText !== rawText) {
            msg.mes = cleanedText;
            const swipeId = msg.swipe_id ?? 0;
            if (Array.isArray(msg.swipes) && typeof msg.swipes[swipeId] === 'string') {
                msg.swipes[swipeId] = stripUpdateTagsFromText(msg.swipes[swipeId]);
            }
            if (!msg.extra) msg.extra = {};
            msg.extra.st_task_shop_raw_capture = rawText.match(TAG_GLOBAL_RE)?.join('\n') || '';
            try {
                updateMessageBlock(targetId, msg, { rerenderMessage: true });
            } catch (e) {
                console.warn('[st-task-shop] updateMessageBlock error:', e);
            }
            saveChatDebounced();
        }
    }

    if (!parsed.skipped) {
        // In hybrid mode, if native function calling already ran during this turn, skip duplicate execution
        if (!fromEdit && settings.updateMode === 'hybrid' && nativeToolCalledInTurn) {
            console.log('[st-task-shop] Native tool already executed in hybrid turn; stripped tail tag without duplicate apply.');
            renderFloorPillForMessage(targetId);
            return true;
        }

        if (settings.autoApplyUpdates && parsed.operations.length > 0 && parsed.errors.length === 0) {
            const { results, failures, logItems } = await applyOperationsBatch(parsed.operations, {
                mesId: targetId,
                label: `第 ${targetId + 1} 楼状态同步`,
            });
            if (failures.length) {
                notifyToast('warning', `已同步 ${results.length - failures.length} 项，${failures.length} 项失败（可点消息下方星尘条查看）`);
            } else {
                const brief = logItems.slice(0, 2).map((x) => x.message).join('｜');
                notifyToast('success', brief || `已自动同步 ${results.length} 项更新`);
            }
        } else {
            showUpdatePreview(parsed, { mesId: targetId, label: `第 ${targetId + 1} 楼状态同步` });
        }
        return true;
    }

    // Re-attach existing floor pill if message was re-rendered without new tags
    renderFloorPillForMessage(targetId);

    // Optional fallback quiet prompt extraction (only if user explicitly enabled fallbackQuietExtract)
    if (allowQuietFallback && settings.fallbackQuietExtract && !nativeToolCalledInTurn && !quietExtractionBusy) {
        await runQuietExtractionForMessage(targetId, { manual: false });
        return true;
    }
    return false;
}

async function runQuietExtractionForMessage(mesId = null, { manual = true } = {}) {
    if (quietExtractionBusy) {
        if (manual) notifyToast('info', '正在提取中，请稍候...');
        return;
    }
    const ctx = getContext();
    if (!Array.isArray(ctx?.chat) || !ctx.chat.length) {
        if (manual) notifyToast('warning', '当前没有可提取的聊天消息');
        return;
    }

    let targetId = (typeof mesId === 'number' && mesId >= 0) ? mesId : -1;
    if (targetId < 0) {
        for (let i = ctx.chat.length - 1; i >= 0; i--) {
            if (!ctx.chat[i]?.is_user && !ctx.chat[i]?.is_system && String(ctx.chat[i]?.mes || '').trim()) {
                targetId = i;
                break;
            }
        }
    }
    if (targetId < 0) {
        if (manual) notifyToast('warning', '未找到助手回复消息');
        return;
    }

    // First check if the message itself still contains unparsed <task_shop_updates> tags!
    const msg = ctx.chat[targetId];
    if (TAG_TEST_RE.test(String(msg.mes || ''))) {
        await handleMessageCaptureAndStrip(targetId, { fromEdit: true, allowQuietFallback: false });
        return;
    }

    const extractBtn = document.getElementById('st_task_shop_extract_btn');
    if (extractBtn) extractBtn.disabled = true;
    quietExtractionBusy = true;
    if (manual) notifyToast('info', '正在从最新剧情提取星尘系统更新...');

    try {
        const settings = getSettings();
        const stateBlock = sharedMod ? sharedMod.buildBlock(readCurrentNormalizedData()) : '';
        const promptText = [
            stateBlock,
            String(settings.quietExtractPrompt || QUIET_EXTRACT_PROMPT_DEFAULT),
            `【本轮最新剧情回复】\n${String(msg.mes || '').trim()}`,
        ].filter(Boolean).join('\n\n');

        const result = await generateQuietPrompt({ quietPrompt: promptText });
        const parsed = parseStructuredUpdates(result, { allowBareJson: true });
        if (parsed.skipped) {
            if (manual) notifyToast('info', '本轮剧情无需更新系统状态');
            return;
        }
        if (settings.autoApplyUpdates && parsed.operations.length > 0 && parsed.errors.length === 0 && !manual) {
            const { results } = await applyOperationsBatch(parsed.operations, {
                mesId: targetId,
                label: `第 ${targetId + 1} 楼后台提取`,
            });
            notifyToast('success', `已自动提取并同步 ${results.length} 项更新`);
        } else {
            showUpdatePreview(parsed, { mesId: targetId, label: `第 ${targetId + 1} 楼提取更新` });
        }
    } catch (err) {
        console.warn('[st-task-shop] quiet extraction failed:', err);
        if (manual) notifyToast('error', `提取失败：${err?.message || err}`);
    } finally {
        quietExtractionBusy = false;
        if (extractBtn) extractBtn.disabled = false;
    }
}

async function handleMessageSwiped(mesId) {
    const settings = getSettings();
    if (!settings.enabled || !sharedMod) return;
    const ctx = getContext();
    const targetId = (typeof mesId === 'number' && mesId >= 0) ? mesId : (ctx?.chat?.length ? ctx.chat.length - 1 : -1);
    const msg = ctx?.chat?.[targetId];
    if (!msg || msg.is_user || !msg.extra) return;

    const swipeId = msg.swipe_id ?? 0;
    const savedSwipeState = msg.extra.st_task_shop_swipe_states?.[swipeId];
    if (savedSwipeState) {
        await writeNormalizedDataDirect(savedSwipeState);
        renderFloorPillForMessage(targetId);
    } else if (msg.extra.st_task_shop_snapshot_before) {
        // Switched to a brand-new swipe about to generate or a swipe that had 0 updates -> restore pre-floor snapshot!
        await writeNormalizedDataDirect(msg.extra.st_task_shop_snapshot_before);
        renderFloorPillForMessage(targetId);
    }
}

async function handleMessageDeleted(remainingChatLength) {
    const settings = getSettings();
    if (!settings.enabled || !latestFloorSnapshot) return;
    const chatKey = getCurrentChatKey() || 'global';
    if (latestFloorSnapshot.chatKey === chatKey && typeof remainingChatLength === 'number' && remainingChatLength <= latestFloorSnapshot.mesId) {
        const snap = latestFloorSnapshot.data;
        latestFloorSnapshot = null;
        if (snap) {
            await writeNormalizedDataDirect(snap);
            notifyToast('info', '已随消息删除回滚星尘系统状态');
        }
    }
}

function ensureModalDom() {
    if (document.getElementById('st_task_shop_modal')) return;
    const modal = document.createElement('dialog');
    modal.id = 'st_task_shop_modal';
    modal.className = 'st-task-shop-modal';
    modal.innerHTML = `
        <div class="st-task-shop-window">
            <div class="st-task-shop-topbar">
                <div class="st-task-shop-topbar-title">
                    <i class="fa-solid fa-star"></i>
                    <span>星尘系统 · Task Shop ${VERSION}</span>
                </div>
                <div class="st-task-shop-topbar-actions">
                    <button type="button" class="st-task-shop-btn" id="st_task_shop_extract_btn" title="从最后一条 AI 回复提取系统更新">
                        <i class="fa-solid fa-wand-magic-sparkles"></i><span class="hide-sm">提取本轮</span>
                    </button>
                    <button type="button" class="st-task-shop-btn" id="st_task_shop_undo_btn" disabled title="暂无可撤销的更新">
                        <i class="fa-solid fa-rotate-left"></i><span class="hide-sm">撤销</span>
                    </button>
                    <button type="button" class="st-task-shop-btn" id="st_task_shop_reload_btn" title="同步最新存档数据">
                        <i class="fa-solid fa-arrows-rotate"></i>
                    </button>
                    <button type="button" class="st-task-shop-btn danger" id="st_task_shop_close_btn">
                        <i class="fa-solid fa-xmark"></i><span>关闭</span>
                    </button>
                </div>
            </div>
            <iframe id="st_task_shop_iframe" title="星尘系统"></iframe>
        </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('st_task_shop_close_btn')?.addEventListener('click', closePanel);
    document.getElementById('st_task_shop_extract_btn')?.addEventListener('click', () => {
        runQuietExtractionForMessage(null, { manual: true });
    });
    document.getElementById('st_task_shop_undo_btn')?.addEventListener('click', () => {
        undoLastUpdate();
    });
    document.getElementById('st_task_shop_reload_btn')?.addEventListener('click', () => {
        if (activeIframe?.contentWindow && panelBridgeHandler) {
            panelBridgeHandler.postMessage(JSON.stringify({ action: 'refresh', payload: { notify: true } }));
        }
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closePanel();
    });
    modal.addEventListener('cancel', (e) => {
        e.preventDefault();
        closePanel();
    });
    modal.addEventListener('close', () => {
        modal.style.display = 'none';
        modal.classList.remove('open');
        syncFloatingBallVisibility();
    });
}

function closePanel() {
    const modal = document.getElementById('st_task_shop_modal');
    if (!modal) return;
    modal.classList.remove('open');
    if (typeof modal.close === 'function' && modal.open) {
        try { modal.close(); } catch { modal.removeAttribute('open'); }
    } else {
        modal.removeAttribute('open');
    }
    modal.style.display = 'none';
    syncFloatingBallVisibility();
}

async function openPanel() {
    if (!uiScreenMod && vendorReadyPromise) {
        await vendorReadyPromise;
    }
    if (!uiScreenMod) {
        notifyToast('warning', '星尘系统核心模块加载中，请稍后再试');
        return;
    }
    ensureModalDom();
    const modal = document.getElementById('st_task_shop_modal');
    const iframe = document.getElementById('st_task_shop_iframe');
    if (!modal || !iframe) return;

    updateUndoButtonState();
    updateFloatingBallBadge(0, false);
    const seededLatest = ensureProtagonistSeeded(readCurrentNormalizedData({ seedUser: false }), { persist: true });
    modal.style.display = 'flex';
    modal.classList.add('open');
    if (typeof modal.showModal === 'function' && !modal.open) {
        try { modal.showModal(); } catch { modal.setAttribute('open', ''); }
    } else if (!modal.open) {
        modal.setAttribute('open', '');
    }
    syncFloatingBallVisibility();
    activeIframe = iframe;

    // Fast keep-alive reopen: preserve current tab & scroll position, just sync latest chat data!
    if (panelInitialized && iframe.contentWindow && typeof iframe.contentWindow.renderAll === 'function') {
        if (panelBridgeHandler) {
            panelBridgeHandler.postMessage(JSON.stringify({ action: 'refresh_if_changed', payload: {} }));
        }
        if (seededLatest) {
            try { iframe.contentWindow.renderAll(seededLatest); } catch {}
        }
        return;
    }

    const pcShim = {
        addJavascriptInterface(name, api) {
            if (name === 'NativeTasksShop') {
                panelBridgeHandler = api;
            }
        },
        async evaluateJavascript(jsCode) {
            try {
                if (iframe.contentWindow && typeof iframe.contentWindow.eval === 'function') {
                    return iframe.contentWindow.eval(jsCode);
                }
            } catch (e) {
                console.warn('[st-task-shop] iframe eval error:', e);
            }
            return null;
        },
    };

    // Expose synchronous parent bridge so iframe has NativeTasksShop before DOMContentLoaded
    window.__ST_TASK_SHOP_BRIDGE__ = {
        postMessage(msg) {
            if (panelBridgeHandler && typeof panelBridgeHandler.postMessage === 'function') {
                return panelBridgeHandler.postMessage(msg);
            }
        },
    };

    let webViewConfig = null;
    const ctxShim = {
        createWebViewController() {
            return pcShim;
        },
        UI: {
            WebView(cfg) {
                webViewConfig = cfg;
                return cfg;
            },
        },
    };

    const screenFn = uiScreenMod.default || uiScreenMod;
    await screenFn(ctxShim);
    if (!webViewConfig || !webViewConfig.html) return;

    const earlyBridgeScript = `<script>window.NativeTasksShop=window.parent.__ST_TASK_SHOP_BRIDGE__;</script>`;
    const htmlWithEarlyBridge = webViewConfig.html.includes('<head>')
        ? webViewConfig.html.replace('<head>', `<head>${earlyBridgeScript}`)
        : `${earlyBridgeScript}${webViewConfig.html}`;

    panelLoadAndPush = () => {
        if (typeof webViewConfig.onPageFinished === 'function') {
            webViewConfig.onPageFinished();
        }
    };

    iframe.onload = () => {
        try {
            if (iframe.contentWindow) {
                iframe.contentWindow.NativeTasksShop = window.__ST_TASK_SHOP_BRIDGE__;
            }
            panelInitialized = true;
            if (typeof webViewConfig.onPageFinished === 'function') {
                webViewConfig.onPageFinished();
            }
        } catch (e) {
            console.error('[st-task-shop] onPageFinished error:', e);
        }
    };

    iframe.srcdoc = htmlWithEarlyBridge;
}

function getLayoutViewportSize() {
    const w = window.innerWidth || document.documentElement.clientWidth || 360;
    const h = window.innerHeight || document.documentElement.clientHeight || 640;
    return { w, h };
}

function isKeyboardLikelyOpen() {
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT' || ae.isContentEditable)) {
        return true;
    }
    if (window.visualViewport && window.innerHeight && window.visualViewport.height < window.innerHeight * 0.82) {
        return true;
    }
    return false;
}

function loadSavedBallPos() {
    try {
        const raw = localStorage.getItem(BALL_POS_STORAGE_KEY);
        if (!raw) return null;
        const p = JSON.parse(raw);
        if (typeof p?.left === 'number' && Number.isFinite(p.left) && typeof p?.top === 'number' && Number.isFinite(p.top)) {
            return p;
        }
    } catch {}
    return null;
}

function clampBallPosition(ball, leftPx, topPx) {
    const { w, h } = getLayoutViewportSize();
    const bw = ball.offsetWidth || 48;
    const bh = ball.offsetHeight || 48;
    const safeL = Number.isFinite(leftPx) ? leftPx : (w - bw - 14);
    const safeT = Number.isFinite(topPx) ? topPx : (h - bh - 96);
    const clampedLeft = Math.max(6, Math.min(w - bw - 6, Math.round(safeL)));
    const clampedTop = Math.max(6, Math.min(h - bh - 6, Math.round(safeT)));
    ball.style.setProperty('inset', 'auto', 'important');
    ball.style.setProperty('right', 'auto', 'important');
    ball.style.setProperty('bottom', 'auto', 'important');
    ball.style.setProperty('left', `${clampedLeft}px`, 'important');
    ball.style.setProperty('top', `${clampedTop}px`, 'important');
    return { left: clampedLeft, top: clampedTop };
}

function applyInitialBallPosition(ball) {
    const saved = loadSavedBallPos();
    if (saved) {
        clampBallPosition(ball, saved.left, saved.top);
        return;
    }
    const { w, h } = getLayoutViewportSize();
    const bw = ball.offsetWidth || 48;
    const bh = ball.offsetHeight || 48;
    const narrow = window.matchMedia && window.matchMedia('(max-width: 640px)').matches;
    clampBallPosition(ball, w - bw - (narrow ? 12 : 18), h - bh - (narrow ? 96 : 92));
}

function bindFloatingBallDragAndClick(ball) {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let startLeft = 0;
    let startTop = 0;
    let activePointerId = null;

    ball.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        activePointerId = e.pointerId;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startY = e.clientY;
        const rect = ball.getBoundingClientRect();
        startLeft = rect.left;
        startTop = rect.top;
        try { ball.setPointerCapture(e.pointerId); } catch {}
    });

    ball.addEventListener('pointermove', (e) => {
        if (!dragging || e.pointerId !== activePointerId) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!moved && Math.hypot(dx, dy) > 6) {
            moved = true;
            ball.classList.add('dragging');
        }
        if (moved) {
            e.preventDefault();
            clampBallPosition(ball, startLeft + dx, startTop + dy);
        }
    });

    const finishPointer = (e) => {
        if (!dragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
        dragging = false;
        activePointerId = null;
        ball.classList.remove('dragging');
        try { ball.releasePointerCapture(e.pointerId); } catch {}

        if (moved) {
            const rect = ball.getBoundingClientRect();
            const pos = clampBallPosition(ball, rect.left, rect.top);
            try { localStorage.setItem(BALL_POS_STORAGE_KEY, JSON.stringify(pos)); } catch {}
        } else {
            openPanel();
        }
    };

    ball.addEventListener('pointerup', finishPointer);
    ball.addEventListener('pointercancel', finishPointer);

    window.addEventListener('resize', () => {
        if (ball.style.display === 'none' || isKeyboardLikelyOpen()) return;
        const saved = loadSavedBallPos();
        if (saved) {
            clampBallPosition(ball, saved.left, saved.top);
        }
    });
}

function syncFloatingBallVisibility() {
    const ball = document.getElementById('st_task_shop_floating_ball');
    if (!ball) return;
    const settings = getSettings();
    const modal = document.getElementById('st_task_shop_modal');
    const isModalOpen = Boolean(modal && (modal.open || modal.classList.contains('open')));
    const shouldShow = Boolean(settings.enabled && settings.showFloatingBall && !isModalOpen);

    if (shouldShow) {
        ball.style.setProperty('display', 'flex', 'important');
        if (ball.hasAttribute('popover') && typeof ball.showPopover === 'function') {
            try {
                if (!ball.matches(':popover-open')) {
                    ball.showPopover();
                }
            } catch {
                ball.removeAttribute('popover');
            }
        }
    } else {
        if (ball.hasAttribute('popover') && typeof ball.hidePopover === 'function') {
            try {
                if (ball.matches(':popover-open')) {
                    ball.hidePopover();
                }
            } catch {}
        }
        ball.style.setProperty('display', 'none', 'important');
    }
}

function mountUiEntries() {
    if (!document.getElementById('st_task_shop_floating_ball')) {
        const ball = document.createElement('button');
        ball.id = 'st_task_shop_floating_ball';
        ball.className = 'st-task-shop-floating-ball';
        ball.type = 'button';
        ball.title = '星尘系统（可自由拖动）';
        ball.setAttribute('aria-label', '打开星尘系统');
        if (typeof ball.showPopover === 'function') {
            ball.setAttribute('popover', 'manual');
        }
        ball.innerHTML = `
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style="pointer-events:none;filter:drop-shadow(0 1px 2px rgba(0,0,0,.45));">
                <path d="M12 2.2l2.92 6.08 6.68.92-4.86 4.66 1.18 6.64L12 17.32 6.08 20.5l1.18-6.64L2.4 9.2l6.68-.92L12 2.2z"/>
            </svg>
            <span id="st_task_shop_ball_badge" class="st-task-shop-ball-badge" style="display:none;"></span>
        `;
        document.body.appendChild(ball);
        syncFloatingBallVisibility();
        applyInitialBallPosition(ball);
        bindFloatingBallDragAndClick(ball);
    }

    // 1. Wand / Extensions Menu button
    const menu = document.getElementById('extensionsMenu');
    if (menu && !document.getElementById('st_task_shop_menu_btn')) {
        const item = document.createElement('div');
        item.id = 'st_task_shop_menu_btn';
        item.className = 'list-group-item flex-container flexGap5 interactable';
        item.innerHTML = `<i class="fa-solid fa-star"></i><span>星尘系统 (Task Shop)</span>`;
        item.addEventListener('click', () => openPanel());
        menu.appendChild(item);
    }

    // 2. Extensions Settings Panel
    const settingsContainer = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (settingsContainer && !document.getElementById('st_task_shop_settings')) {
        const settings = getSettings();
        const block = document.createElement('div');
        block.id = 'st_task_shop_settings';
        block.className = 'inline-drawer';
        block.innerHTML = `
            <div class="inline-drawer-toggle inline-drawer-header">
                <b>星尘系统 (Task Shop ${VERSION})</b>
                <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
            </div>
            <div class="inline-drawer-content">
                <label class="checkbox_label" for="st_task_shop_enabled">
                    <input id="st_task_shop_enabled" type="checkbox" ${settings.enabled ? 'checked' : ''} />
                    <span>启用星尘系统提示词注入与同步</span>
                </label>
                <label class="checkbox_label" for="st_task_shop_show_ball">
                    <input id="st_task_shop_show_ball" type="checkbox" ${settings.showFloatingBall ? 'checked' : ''} />
                    <span>显示独立可拖动悬浮球</span>
                </label>
                <label class="checkbox_label" for="st_task_shop_auto_apply">
                    <input id="st_task_shop_auto_apply" type="checkbox" ${settings.autoApplyUpdates ? 'checked' : ''} />
                    <span>自动应用 AI 末尾生成的更新（像变量管理器一样无感同步）</span>
                </label>
                <label class="checkbox_label" for="st_task_shop_floor_badge">
                    <input id="st_task_shop_floor_badge" type="checkbox" ${settings.showFloorBadge ? 'checked' : ''} />
                    <span>在触发更新的消息底部显示折叠状态摘要条</span>
                </label>
                <div style="margin-top:8px;">
                    <label for="st_task_shop_mode" style="display:block;font-size:12px;opacity:.85;margin-bottom:4px;">更新触发模式：</label>
                    <select id="st_task_shop_mode" class="text_pole" style="width:100%;">
                        <option value="inline" ${settings.updateMode === 'inline' ? 'selected' : ''}>变量管理器模式（AI 回复末尾生成并自动捕获剥离 · 推荐）</option>
                        <option value="hybrid" ${settings.updateMode === 'hybrid' ? 'selected' : ''}>双模兼容（支持末尾生成捕获 + 原生 Function Calling 防重）</option>
                        <option value="toolcall" ${settings.updateMode === 'toolcall' ? 'selected' : ''}>仅原生 Function Calling 工具调用</option>
                    </select>
                </div>
                <label class="checkbox_label" for="st_task_shop_fallback_quiet" style="margin-top:6px;">
                    <input id="st_task_shop_fallback_quiet" type="checkbox" ${settings.fallbackQuietExtract ? 'checked' : ''} />
                    <span>未检测到末尾标签时额外发起后台提取请求（消耗双倍 API，建议关闭）</span>
                </label>
                <details style="margin-top:8px;">
                    <summary style="cursor:pointer;font-size:12px;opacity:.85;">高级：自定义末尾同步协议提示词</summary>
                    <textarea id="st_task_shop_tail_prompt" class="text_pole" rows="6" style="width:100%;margin-top:6px;font-size:12px;">${escapeHtml(settings.tailProtocolPrompt)}</textarea>
                    <div id="st_task_shop_reset_prompt_btn" class="menu_button" style="margin-top:4px;width:auto;display:inline-block;">恢复默认协议提示词</div>
                </details>
                <div class="flex-container flexGap5" style="margin-top:10px;flex-wrap:wrap;">
                    <div id="st_task_shop_open_btn" class="menu_button menu_button_icon">
                        <i class="fa-solid fa-star"></i>
                        <span>打开星尘系统</span>
                    </div>
                    <div id="st_task_shop_manual_extract_btn" class="menu_button menu_button_icon">
                        <i class="fa-solid fa-wand-magic-sparkles"></i>
                        <span>从最新回复提取更新</span>
                    </div>
                    <div id="st_task_shop_reset_ball_btn" class="menu_button menu_button_icon">
                        <i class="fa-solid fa-location-crosshairs"></i>
                        <span>重置悬浮球位置</span>
                    </div>
                </div>
            </div>
        `;
        settingsContainer.appendChild(block);

        document.getElementById('st_task_shop_enabled')?.addEventListener('change', (e) => {
            getSettings().enabled = Boolean(e.target.checked);
            saveSettingsDebounced();
            syncPromptInjection();
            syncFloatingBallVisibility();
        });
        document.getElementById('st_task_shop_show_ball')?.addEventListener('change', (e) => {
            getSettings().showFloatingBall = Boolean(e.target.checked);
            saveSettingsDebounced();
            syncFloatingBallVisibility();
        });
        document.getElementById('st_task_shop_auto_apply')?.addEventListener('change', (e) => {
            getSettings().autoApplyUpdates = Boolean(e.target.checked);
            saveSettingsDebounced();
        });
        document.getElementById('st_task_shop_floor_badge')?.addEventListener('change', (e) => {
            getSettings().showFloorBadge = Boolean(e.target.checked);
            saveSettingsDebounced();
            renderAllFloorPills();
        });
        document.getElementById('st_task_shop_mode')?.addEventListener('change', (e) => {
            getSettings().updateMode = String(e.target.value || 'inline');
            saveSettingsDebounced();
            syncPromptInjection();
        });
        document.getElementById('st_task_shop_fallback_quiet')?.addEventListener('change', (e) => {
            getSettings().fallbackQuietExtract = Boolean(e.target.checked);
            saveSettingsDebounced();
        });
        document.getElementById('st_task_shop_tail_prompt')?.addEventListener('change', (e) => {
            getSettings().tailProtocolPrompt = String(e.target.value || TAIL_PROTOCOL_DEFAULT);
            saveSettingsDebounced();
            syncPromptInjection();
        });
        document.getElementById('st_task_shop_reset_prompt_btn')?.addEventListener('click', () => {
            getSettings().tailProtocolPrompt = TAIL_PROTOCOL_DEFAULT;
            const ta = document.getElementById('st_task_shop_tail_prompt');
            if (ta) ta.value = TAIL_PROTOCOL_DEFAULT;
            saveSettingsDebounced();
            syncPromptInjection();
            notifyToast('success', '已恢复默认末尾同步协议提示词');
        });
        document.getElementById('st_task_shop_open_btn')?.addEventListener('click', () => openPanel());
        document.getElementById('st_task_shop_manual_extract_btn')?.addEventListener('click', () => {
            runQuietExtractionForMessage(null, { manual: true });
        });
        document.getElementById('st_task_shop_reset_ball_btn')?.addEventListener('click', () => {
            try { localStorage.removeItem(BALL_POS_STORAGE_KEY); } catch {}
            const ball = document.getElementById('st_task_shop_floating_ball');
            if (ball) applyInitialBallPosition(ball);
            syncFloatingBallVisibility();
            notifyToast('success', '已重置悬浮球位置');
        });
    }
}

jQuery(async () => {
    try {
        ensureRuntimeCss();
        globalToolsShim = createToolsShim();
        mountUiEntries();

        vendorReadyPromise = (async () => {
            const [sharedSrc, toolsSrc, pageSrc, uiSrc] = await Promise.all([
                fetchText('vendor/shared.js'),
                fetchText('vendor/task_shop_tools.js'),
                fetchText('vendor/task_shop_page.js'),
                fetchText('vendor/index.ui.js'),
            ]);

            sharedMod = evalCjs(sharedSrc, 'vendor/shared.js', {});
            uiPageMod = evalCjs(pageSrc, 'vendor/task_shop_page.js', {});
            uiScreenMod = evalCjs(uiSrc, 'vendor/index.ui.js', {
                './task_shop_page.js': uiPageMod,
                'task_shop_page.js': uiPageMod,
                '../core/shared.js': sharedMod,
                './core/shared.js': sharedMod,
                'core/shared.js': sharedMod,
            }, {
                Tools: globalToolsShim,
            });

            registerToolsFromMetadata(toolsSrc, globalToolsShim);
        })();

        await vendorReadyPromise;
        mountUiEntries();

        // Watchdog: ensure floating ball remains mounted & in Top Layer across SillyTavern UI/extension redraws
        setInterval(() => {
            if (!document.getElementById('st_task_shop_floating_ball')) {
                mountUiEntries();
            } else {
                syncFloatingBallVisibility();
            }
        }, 2500);

        fileListeners.push((updatedData) => {
            if (activeIframe && activeIframe.contentWindow && typeof activeIframe.contentWindow.renderAll === 'function') {
                try {
                    activeIframe.contentWindow.renderAll(sharedMod.normalizeData(updatedData));
                } catch {}
            }
        });

        eventSource.on(event_types.CHAT_CHANGED, () => {
            activeChatIdCache = getCurrentChatKey();
            removePendingUpdateCard();
            updateUndoButtonState();
            syncFloatingBallVisibility();
            syncPromptInjection();
            if (panelInitialized && panelBridgeHandler) {
                try {
                    panelBridgeHandler.postMessage(JSON.stringify({ action: 'refresh', payload: { notify: false } }));
                } catch {}
            } else if (activeIframe && activeIframe.contentWindow && typeof activeIframe.contentWindow.renderAll === 'function') {
                const data = readCurrentNormalizedData();
                if (data) {
                    try { activeIframe.contentWindow.renderAll(data); } catch {}
                }
            }
            setTimeout(renderAllFloorPills, 120);
        });

        eventSource.on(event_types.GENERATION_STARTED, (type) => {
            if (type === 'quiet') return;
            nativeToolCalledInTurn = false;
            syncPromptInjection();
        });

        eventSource.on(event_types.CHARACTER_MESSAGE_RENDERED, (messageId, type) => {
            if (type === 'quiet' || quietExtractionBusy) return;
            const allowFallback = type !== 'first_message';
            setTimeout(() => {
                handleMessageCaptureAndStrip(messageId, {
                    fromEdit: false,
                    allowQuietFallback: allowFallback,
                });
            }, 60);
        });

        if (event_types.MESSAGE_EDITED) {
            eventSource.on(event_types.MESSAGE_EDITED, (mesId) => {
                setTimeout(() => {
                    handleMessageCaptureAndStrip(Number(mesId), {
                        fromEdit: true,
                        allowQuietFallback: false,
                    });
                }, 60);
            });
        }

        if (event_types.MESSAGE_SWIPED) {
            eventSource.on(event_types.MESSAGE_SWIPED, (mesId) => {
                handleMessageSwiped(Number(mesId));
            });
        }

        if (event_types.MESSAGE_DELETED) {
            eventSource.on(event_types.MESSAGE_DELETED, (remainingLength) => {
                handleMessageDeleted(Number(remainingLength));
            });
        }

        syncPromptInjection();
        setTimeout(renderAllFloorPills, 300);
        console.log(`[st-task-shop] v${VERSION} loaded successfully.`);
    } catch (err) {
        console.error('[st-task-shop] Initialization failed:', err);
    }
});
