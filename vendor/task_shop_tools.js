/*
  METADATA
  {
    "name": "task_shop",
    "display_name": {
      "zh": "系统工具",
      "en": "Stardust System Tools"
    },
    "description": {
      "zh": "随剧情演化的角色扮演系统工具集（4.0）：支持系统身份与时间推进、一步闭环任务管理、背包与装备联动、商城与多维资源、主角与人物多维档案表管理。",
      "en": "Story-driven roleplay system tools v4.0: identity, story time, one-step tasks, inventory & equipment, shop, resources, and character dossiers."
    },
    "enabledByDefault": true,
    "category": "COMPANION",
    "tools": [
      {
        "name": "set_system_identity",
        "description": {
          "zh": "设定或切换系统身份：系统名称、题材、货币名、时间单位、界面主题、当前剧情标签及商城/任务池刷新周期。",
          "en": "Configure system identity: name, genre, currency, time unit, theme, story label, and refresh intervals."
        },
        "parameters": [
          { "name": "system_name", "description": { "zh": "系统名称（如 修仙系统 / 恋爱系统）", "en": "system name" }, "type": "string", "required": true },
          { "name": "genre", "description": { "zh": "题材（如 修仙 / 恋爱 / 末世 / 奇幻）", "en": "genre" }, "type": "string", "required": false },
          { "name": "points_name", "description": { "zh": "货币名（如 灵石 / 好感度）", "en": "currency name" }, "type": "string", "required": false },
          { "name": "time_unit", "description": { "zh": "剧情时间单位（如 天 / 时辰 / 小时）", "en": "story time unit" }, "type": "string", "required": false },
          { "name": "theme", "description": { "zh": "界面主题：stardust / xianxia / romance / fantasy / modern", "en": "ui theme" }, "type": "string", "required": false },
          { "name": "story_label", "description": { "zh": "当前剧情阶段标签（如 序章 / 炼气初期）", "en": "story label" }, "type": "string", "required": false },
          { "name": "shop_refresh_interval", "description": { "zh": "商城刷新周期（0=关闭）", "en": "shop refresh interval" }, "type": "number", "required": false },
          { "name": "task_refresh_interval", "description": { "zh": "任务池刷新周期（0=关闭）", "en": "task refresh interval" }, "type": "number", "required": false }
        ]
      },
      {
        "name": "advance_story_time",
        "description": {
          "zh": "推进剧情时间（换场景/过夜/章节推进时调用），自动结算超时任务（含扣分惩罚）并触发到期的商城与任务池刷新。",
          "en": "Advance story time, settle overdue tasks, and trigger scheduled shop/task refreshes."
        },
        "parameters": [
          { "name": "delta", "description": { "zh": "推进量（正数，单位为当前时间单位）", "en": "positive time delta" }, "type": "number", "required": true },
          { "name": "label", "description": { "zh": "新的剧情阶段标签（可选）", "en": "new story label" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_task",
        "description": {
          "zh": "统一任务管理：publish 发布任务（main 主线 / side 支线 / available 可接取，也可使用玩家在插件里自定义的任务类型）；accept 接取任务；complete 达成条件后一步完成任务并立即发放货币、资源与道具奖励；fail 标记失败；update 修改；remove 删除。AI 可自行按剧情接取、完成任务并领奖。",
          "en": "Unified task management: publish, accept, complete (grants rewards immediately), fail, update, or remove."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：publish / accept / complete / fail / update / remove", "en": "publish, accept, complete, fail, update, or remove" }, "type": "string", "required": true },
          { "name": "task_id", "description": { "zh": "任务 ID（如 task_001，也可填任务标题匹配；非 publish 时使用）", "en": "task id or exact title" }, "type": "string", "required": false },
          { "name": "title", "description": { "zh": "任务标题（publish 必填）", "en": "task title" }, "type": "string", "required": false },
          { "name": "description", "description": { "zh": "任务详情说明", "en": "task description" }, "type": "string", "required": false },
          { "name": "type", "description": { "zh": "任务类型：main 主线 / side 支线 / available 可接取，也可填玩家自定义的任务类型名（见提示词【自定义任务类型】）；accept 时表示接取为 main / side 或自定义类型", "en": "main, side, available, or a custom task type name" }, "type": "string", "required": false },
          { "name": "reward", "description": { "zh": "奖励货币数量（非负数，默认 0）", "en": "currency reward" }, "type": "number", "required": false },
          { "name": "reward_resources", "description": { "zh": "额外资源奖励，格式「资源名:数量,资源2:数量」（不存在的资源会自动建档）", "en": "extra resource rewards" }, "type": "string", "required": false },
          { "name": "reward_props", "description": { "zh": "额外道具奖励，格式「道具名:数量」或 JSON 数组", "en": "extra prop rewards" }, "type": "string", "required": false },
          { "name": "time_limit", "description": { "zh": "剧情时限（0=不限时）", "en": "time limit in story units" }, "type": "number", "required": false },
          { "name": "penalty", "description": { "zh": "超时或失败扣除的货币数（0=不扣分）", "en": "penalty points" }, "type": "number", "required": false },
          { "name": "note", "description": { "zh": "完成结算评语、失败原因或备注", "en": "completion or status note" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_prop",
        "description": {
          "zh": "管理道具背包：add 新增（同名同分类自动叠加数量）、update 修改、consume 使用消耗（按 quantity 扣数量，扣到 0 自动移出背包并记入已用道具）、equip 从背包穿戴到装备栏、remove 移除。分类会自动归档无需提前创建。AI 可自行按剧情使用、消耗或穿戴道具。",
          "en": "Manage prop inventory: add (auto-stacks), update, consume, equip to slot, or remove."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：add / update / consume / equip / remove", "en": "add, update, consume, equip, or remove" }, "type": "string", "required": true },
          { "name": "prop_id", "description": { "zh": "道具 ID（如 prop_001，也可填道具名匹配）", "en": "prop id or name" }, "type": "string", "required": false },
          { "name": "name", "description": { "zh": "道具名称（add 必填）", "en": "prop name" }, "type": "string", "required": false },
          { "name": "category", "description": { "zh": "分类名（如 武器 / 丹药 / 功法 / 服饰）", "en": "category" }, "type": "string", "required": false },
          { "name": "effect", "description": { "zh": "效果描述", "en": "effect" }, "type": "string", "required": false },
          { "name": "description", "description": { "zh": "补充说明", "en": "description" }, "type": "string", "required": false },
          { "name": "quantity", "description": { "zh": "数量（默认 1）", "en": "quantity" }, "type": "number", "required": false },
          { "name": "slot", "description": { "zh": "equip 穿戴时的部位（如 武器 / 衣服 / 饰品 / 体内）", "en": "equipment slot when equipping" }, "type": "string", "required": false },
          { "name": "icon", "description": { "zh": "图标 emoji（默认 🎁）", "en": "icon emoji" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_shop",
        "description": {
          "zh": "商城管理与购买：add 上架商品、update 修改商品、remove 下架商品、buy 用货币与资源购买商品入背包、clear 清空商城重新上新；设了 stock_max 的商品到刷新周期会自动补货回上限。AI 可自行按剧情用余额购买商品。",
          "en": "Manage shop and purchases: add, update, remove, buy, or clear."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：add / update / remove / buy / clear", "en": "add, update, remove, buy, or clear" }, "type": "string", "required": true },
          { "name": "item_id", "description": { "zh": "商品 ID（如 item_001，也可填商品名匹配）", "en": "item id or name" }, "type": "string", "required": false },
          { "name": "name", "description": { "zh": "商品名称（add 必填）", "en": "item name" }, "type": "string", "required": false },
          { "name": "category", "description": { "zh": "分类名", "en": "category" }, "type": "string", "required": false },
          { "name": "effect", "description": { "zh": "商品效果", "en": "effect" }, "type": "string", "required": false },
          { "name": "description", "description": { "zh": "补充说明", "en": "description" }, "type": "string", "required": false },
          { "name": "cost", "description": { "zh": "货币价格（add 默认 0）", "en": "currency cost" }, "type": "number", "required": false },
          { "name": "cost_resources", "description": { "zh": "额外资源消耗，格式「资源名:数量」", "en": "extra resource cost" }, "type": "string", "required": false },
          { "name": "stock", "description": { "zh": "库存（-1=无限，默认 -1）", "en": "stock (-1 unlimited)" }, "type": "number", "required": false },
          { "name": "stock_max", "description": { "zh": "刷新补货上限（-1=不补货）", "en": "restock max" }, "type": "number", "required": false },
          { "name": "quantity", "description": { "zh": "buy 时的购买数量（默认 1）", "en": "buy quantity" }, "type": "number", "required": false },
          { "name": "icon", "description": { "zh": "图标 emoji（默认 🎁）", "en": "icon emoji" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "adjust_points",
        "description": {
          "zh": "按剧情增减货币余额并记录流水（正数增加，负数扣减）。AI 可自行按剧情奖惩。",
          "en": "Adjust currency balance by plot delta and record ledger."
        },
        "parameters": [
          { "name": "amount", "description": { "zh": "变化量（正数增加，负数扣减）", "en": "non-zero delta" }, "type": "number", "required": true },
          { "name": "reason", "description": { "zh": "变动原因", "en": "reason" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_resource",
        "description": {
          "zh": "管理自定义资源：add 新建或更新资源、update 修改信息、adjust 增减数量并记流水（不存在时自动新建）、remove 删除。AI 可自行按剧情增减。",
          "en": "Manage custom resources: add, update, adjust, or remove."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：add / update / adjust / remove", "en": "add, update, adjust, or remove" }, "type": "string", "required": true },
          { "name": "resource_id", "description": { "zh": "资源 ID（如 res_001，也可直接填资源名匹配）", "en": "resource id or name" }, "type": "string", "required": false },
          { "name": "name", "description": { "zh": "资源名称", "en": "resource name" }, "type": "string", "required": false },
          { "name": "amount", "description": { "zh": "add 时为初始值，adjust 时为增减变化量", "en": "initial amount or delta" }, "type": "number", "required": false },
          { "name": "unit", "description": { "zh": "单位（如 ml / 点 / 份）", "en": "unit" }, "type": "string", "required": false },
          { "name": "icon", "description": { "zh": "图标 emoji（默认 🧪）", "en": "icon emoji" }, "type": "string", "required": false },
          { "name": "description", "description": { "zh": "资源说明", "en": "description" }, "type": "string", "required": false },
          { "name": "reason", "description": { "zh": "adjust 变动原因", "en": "reason" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "update_user_info",
        "description": {
          "zh": "实时更新已添加主角的状态、位置与备注。主角名单由玩家在插件里手动添加，本工具只更新名单中已有角色、不会新增角色。",
          "en": "Update status/location/notes of protagonists already added by the player. The roster is maintained manually in the plugin; this tool never adds new protagonists."
        },
        "parameters": [
          { "name": "character", "description": { "zh": "要更新的已添加主角名（省略则更新当前主角；名单外的名字会被拒绝）", "en": "Added protagonist name to update (omit = current protagonist; unknown names are rejected)" }, "type": "string", "required": false },
          { "name": "name", "description": { "zh": "主角姓名（仅作提示，不会改名，姓名由玩家手动维护）", "en": "name hint only, never renames" }, "type": "string", "required": false },
          { "name": "status", "description": { "zh": "当前状态", "en": "current status" }, "type": "string", "required": false },
          { "name": "location", "description": { "zh": "当前位置", "en": "current location" }, "type": "string", "required": false },
          { "name": "notes", "description": { "zh": "其他备注（如衣着、体征等）", "en": "notes" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_equipment",
        "description": {
          "zh": "管理主角穿戴装备：add 穿戴、update 修改、unequip 脱下并放回道具背包、remove 直接移除。",
          "en": "Manage protagonist equipment: add, update, unequip (returns to prop bag), or remove."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：add / update / unequip / remove", "en": "add, update, unequip, or remove" }, "type": "string", "required": true },
          { "name": "equipment_id", "description": { "zh": "装备 ID（如 equip_001，也可填装备名或部位匹配）", "en": "equipment id or name" }, "type": "string", "required": false },
          { "name": "name", "description": { "zh": "装备名称（add 必填）", "en": "equipment name" }, "type": "string", "required": false },
          { "name": "slot", "description": { "zh": "穿戴部位（如 武器 / 衣服 / 饰品 / 体内）", "en": "slot" }, "type": "string", "required": false },
          { "name": "effect", "description": { "zh": "装备效果", "en": "effect" }, "type": "string", "required": false },
          { "name": "icon", "description": { "zh": "图标 emoji（默认 🎽）", "en": "icon emoji" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_character",
        "description": {
          "zh": "管理角色特征档案：add 新增（同名角色自动合并更新非空字段）、update 修改、remove 删除。",
          "en": "Manage character dossier: add/upsert, update, or remove."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：add / update / remove", "en": "add, update, or remove" }, "type": "string", "required": true },
          { "name": "character_id", "description": { "zh": "角色 ID（也可通过 name 自动匹配）", "en": "character id" }, "type": "string", "required": false },
          { "name": "name", "description": { "zh": "角色名", "en": "character name" }, "type": "string", "required": false },
          { "name": "body_features", "description": { "zh": "身体特征", "en": "body features" }, "type": "string", "required": false },
          { "name": "personality", "description": { "zh": "性格", "en": "personality" }, "type": "string", "required": false },
          { "name": "occupation", "description": { "zh": "职业/身份", "en": "occupation" }, "type": "string", "required": false },
          { "name": "pubic_hair", "description": { "zh": "阴毛浓密程度（按题材选填）", "en": "pubic hair" }, "type": "string", "required": false },
          { "name": "fetishes", "description": { "zh": "特殊癖好（按题材选填）", "en": "fetishes" }, "type": "string", "required": false },
          { "name": "hobbies", "description": { "zh": "爱好", "en": "hobbies" }, "type": "string", "required": false },
          { "name": "likes", "description": { "zh": "喜欢的事物", "en": "likes" }, "type": "string", "required": false },
          { "name": "residence", "description": { "zh": "住所", "en": "residence" }, "type": "string", "required": false },
          { "name": "other_info", "description": { "zh": "其他重要信息", "en": "other info" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_body_state",
        "description": {
          "zh": "管理人物身体状态表：add 新增（同人物自动合并更新）、update 修改、remove 删除。",
          "en": "Manage character body state table: add/upsert, update, or remove."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：add / update / remove", "en": "add, update, or remove" }, "type": "string", "required": true },
          { "name": "body_id", "description": { "zh": "记录 ID（也可通过 character 自动匹配）", "en": "body record id" }, "type": "string", "required": false },
          { "name": "character", "description": { "zh": "人物名", "en": "character name" }, "type": "string", "required": false },
          { "name": "pussy", "description": { "zh": "小穴状态", "en": "pussy" }, "type": "string", "required": false },
          { "name": "mons", "description": { "zh": "阴阜状态", "en": "mons" }, "type": "string", "required": false },
          { "name": "vagina", "description": { "zh": "阴道状态", "en": "vagina" }, "type": "string", "required": false },
          { "name": "uterus", "description": { "zh": "子宫状态", "en": "uterus" }, "type": "string", "required": false },
          { "name": "uterine_semen", "description": { "zh": "子宫内精液", "en": "uterine semen" }, "type": "string", "required": false },
          { "name": "lower_abdomen", "description": { "zh": "小腹状态", "en": "lower abdomen" }, "type": "string", "required": false },
          { "name": "nipples", "description": { "zh": "乳头状态", "en": "nipples" }, "type": "string", "required": false },
          { "name": "anus", "description": { "zh": "屁眼状态", "en": "anus" }, "type": "string", "required": false },
          { "name": "intestines", "description": { "zh": "肠道内状态", "en": "intestines" }, "type": "string", "required": false },
          { "name": "tattoos", "description": { "zh": "纹身样式与部位", "en": "tattoos" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_important_item",
        "description": {
          "zh": "管理重要剧情物品表：add 新增（同拥有人+同名自动合并更新）、update 修改、remove 删除。",
          "en": "Manage important plot items: add/upsert, update, or remove."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：add / update / remove", "en": "add, update, or remove" }, "type": "string", "required": true },
          { "name": "item_id", "description": { "zh": "记录 ID（也可通过 name 匹配）", "en": "record id" }, "type": "string", "required": false },
          { "name": "owner", "description": { "zh": "拥有人", "en": "owner" }, "type": "string", "required": false },
          { "name": "name", "description": { "zh": "物品名", "en": "item name" }, "type": "string", "required": false },
          { "name": "description", "description": { "zh": "物品描述", "en": "description" }, "type": "string", "required": false },
          { "name": "reason", "description": { "zh": "重要原因", "en": "reason" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_skill",
        "description": {
          "zh": "管理人物技能表：add 新增（同人物+同名技能自动合并更新）、update 修改、remove 删除。",
          "en": "Manage character skills table: add/upsert, update, or remove."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：add / update / remove", "en": "add, update, or remove" }, "type": "string", "required": true },
          { "name": "skill_id", "description": { "zh": "技能 ID（也可通过 name 匹配）", "en": "skill id" }, "type": "string", "required": false },
          { "name": "character", "description": { "zh": "所属人物", "en": "character" }, "type": "string", "required": false },
          { "name": "name", "description": { "zh": "技能名称", "en": "skill name" }, "type": "string", "required": false },
          { "name": "effect", "description": { "zh": "技能效果", "en": "effect" }, "type": "string", "required": false },
          { "name": "side_effect", "description": { "zh": "副作用/代价", "en": "side effect" }, "type": "string", "required": false },
          { "name": "note", "description": { "zh": "特殊备注", "en": "note" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "manage_custom_table",
        "description": {
          "zh": "管理自定义表格与行记录：add_table 新建表、update_table 改表名/列、remove_table 删表；add_row 新增行、update_row 修改行、remove_row 删除行。",
          "en": "Manage custom tables and rows: add_table, update_table, remove_table, add_row, update_row, remove_row."
        },
        "parameters": [
          { "name": "action", "description": { "zh": "操作：add_table / update_table / remove_table / add_row / update_row / remove_row", "en": "table or row action" }, "type": "string", "required": true },
          { "name": "table_id", "description": { "zh": "表格 ID（如 tbl_001，也可填表格名匹配）", "en": "table id or name" }, "type": "string", "required": false },
          { "name": "name", "description": { "zh": "表格名称（建表或改表名时使用）", "en": "table name" }, "type": "string", "required": false },
          { "name": "columns", "description": { "zh": "列名列表，逗号分隔（如 阶段,状态,备注）", "en": "comma-separated column names" }, "type": "string", "required": false },
          { "name": "row_id", "description": { "zh": "行 ID（如 row_001；update_row/remove_row 必填）", "en": "row id" }, "type": "string", "required": false },
          { "name": "values", "description": { "zh": "行数据：JSON 对象字符串或每行「列名=值」", "en": "row values as JSON or lines of col=val" }, "type": "string", "required": false }
        ]
      },
      {
        "name": "get_system_status",
        "description": {
          "zh": "读取完整系统状态：身份设定、剧情时间、定制指令、任务、道具背包、商城、资源、主角装备与全部档案表格。",
          "en": "Read full system state and summary stats."
        },
        "parameters": []
      }
    ]
  }
*/

var DATA_DIR = "/sdcard/Download/Operit/";
var DATA_PATH = "/sdcard/Download/Operit/task_shop_data.json";
var BACKUP_PATH = "/sdcard/Download/Operit/task_shop_data.json.bak";
var CHAT_DIR = "/sdcard/Download/Operit/task_shop_chats/";
var ACTIVE_CHAT_PATH = "/sdcard/Download/Operit/task_shop_active_chat.json";

// === BEGIN SHARED CORE ===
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
    removed: { props: 0, shop_items: 0, tasks: 0, resources: 0, resource_ledger: 0, equipment: 0, characters: 0, body_states: 0, important_items: 0, skills: 0, custom_tables: 0, table_rows: 0, ai_categories: 0, ai_task_types: 0 },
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

  /* 主角名单由玩家手动维护：一条都不删，只把 AI 补充的字段还原 */
  if (Array.isArray(data.protagonists)) {
    for (var pi = 0; pi < data.protagonists.length; pi++) {
      var hero = data.protagonists[pi];
      if (!hero) continue;
      report.cleared_fields += stripToPlayerFields(hero, CLEAR_AI_FIELDS.protagonist, null);
      report.kept.protagonists++;
    }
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
  lines.push("4. 档案实时同步：主角状态与位置变化用 update_user_info（可传 character=名单里已添加的角色名指定更新谁；主角名单只能由玩家在插件里手动添加，不要自行新增角色），装备用 manage_equipment；人物与剧情档案用 manage_character / manage_body_state / manage_important_item / manage_skill / manage_custom_table 实时更新（同名自动合并更新）。");
  lines.push("5. 玩家设定保护：玩家在界面手动添加的条目（道具/商城分类、任务类型、主角、角色档案、商城商品、任务等）是固定设定——不要覆盖、改名或删除它们；AI 需要新内容时请新建自己的条目（分类与任务类型也可按剧情新建，新建的自动标为 AI 生成，玩家可一键设为固定），不要用 clear 清空或重新生成覆盖玩家内容。");
  lines.push("6. 自主决策：以上工具 AI 都可按剧情自行判断并直接调用——花货币买商品（manage_shop buy）、使用或消耗或穿戴道具（manage_prop consume/equip）、接取与完成任务并领奖（manage_task accept/complete）、发放或扣减货币（adjust_points）、增减资源（manage_resource adjust）、推进时间（advance_story_time）；不必等玩家点名或先征求同意，这些操作本身就是推动剧情走向的手段。");
  lines.push("7. 道具数量与商城刷新：道具用掉就少——剧情里消耗/使用/给出道具必须调用 manage_prop(consume)并按实际数量填 quantity，扣到 0 会自动移出背包并记入【近期已用道具】，之后不能再当它还在；AI 自己用道具同样要扣数量，用前先看【道具背包】的 ×N，不够就先 add 或改剧情，别硬用。equip 穿戴同样从背包扣 1 件。商城按刷新周期自动刷新：advance_story_time 会把设了 stock_max 的商品补货回上限并报「商城已刷新」，看到【待办】就按剧情用 manage_shop 上新或调整（可先 clear 清掉过期的 AI 商品，玩家手动上架的不受影响）；buy 会扣余额/资源与库存，库存 0 就买不了。");

  var u = (data && data.user) || defaultUser();
  lines.push("【主角信息】姓名：" + (u.name || "未设定") + "｜状态：" + (u.status || "未设定") + "｜位置：" + (u.location || "未设定") + (u.notes ? "｜备注：" + clip(u.notes, 80) : ""));

  var heroes = Array.isArray(data && data.protagonists) ? data.protagonists : [];
  if (heroes.length > 1) {
    lines.push("【主角名单】（玩家手动添加，共 " + heroes.length + " 位；当前主角为「" + (u.name || "未设定") + "」；更新某位主角用 update_user_info 并传 character=角色名，名单外的角色必须由玩家手动添加）");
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
// === END SHARED CORE ===

function chatFileFor(chatId) {
  var safe = String(chatId || "").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return CHAT_DIR + "chat_" + safe + ".json";
}

async function readActiveChatId() {
  try {
    var raw = await Tools.Files.read(ACTIVE_CHAT_PATH);
    var text = extractText(raw).trim();
    if (!text) return "";
    var parsed = JSON.parse(text);
    return parsed && parsed.chatId ? String(parsed.chatId) : "";
  } catch (e) {
    return "";
  }
}

async function loadDataStrict() {
  if (Tools.Files && typeof Tools.Files.exists === "function") {
    try {
      var ex = await Tools.Files.exists(DATA_PATH);
      if (!ex) return defaultData();
    } catch (eEx) {}
  }

  var raw;
  try {
    raw = await Tools.Files.read(DATA_PATH);
  } catch (eRead) {
    if (isFileNotFoundError(eRead)) return defaultData();
    throw new Error("系统数据读取异常: " + ((eRead && eRead.message) || String(eRead)));
  }

  var text = extractText(raw).trim();
  if (!text) return defaultData();

  var parsed;
  try {
    parsed = JSON.parse(text);
  } catch (eParse) {
    throw new Error("task_shop_data.json JSON 解析失败，已停止写入保护存档: " + ((eParse && eParse.message) || String(eParse)));
  }

  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    return normalizeData(parsed);
  }
  throw new Error("task_shop_data.json 数据格式异常");
}

async function saveDataSafe(data, expectedChatId) {
  if (!data || typeof data !== "object" || !data.world || !Array.isArray(data.tasks) || !Array.isArray(data.props) || !Array.isArray(data.shop_items) || !Array.isArray(data.ledger)) {
    throw new Error("写前校验失败：待保存数据结构不完整");
  }
  syncPropCategories(data);
  syncTaskTypes(data);

  var actNow = await readActiveChatId();
  if (expectedChatId && actNow && actNow !== expectedChatId) {
    throw new Error("聊天已切换，取消旧聊天工具写入以防串档");
  }

  try {
    await Tools.Files.mkdir(DATA_DIR, true, "android");
  } catch (e) {
    try { await Tools.Files.mkdir(DATA_DIR, true); } catch (e2) {}
  }

  try {
    var oldRaw = await Tools.Files.read(DATA_PATH);
    var oldText = extractText(oldRaw).trim();
    if (oldText) {
      var parsedOld = JSON.parse(oldText);
      if (parsedOld && typeof parsedOld === "object" && Array.isArray(parsedOld.tasks)) {
        await Tools.Files.write(BACKUP_PATH, oldText, false, "android");
      }
    }
  } catch (eBak) {}

  var serialized = JSON.stringify(data, null, 2);
  await Tools.Files.write(DATA_PATH, serialized, false, "android");

  var targetChat = actNow || expectedChatId;
  if (targetChat) {
    try {
      try { await Tools.Files.mkdir(CHAT_DIR, true, "android"); } catch (eMk) {
        try { await Tools.Files.mkdir(CHAT_DIR, true); } catch (eMk2) {}
      }
      await Tools.Files.write(chatFileFor(targetChat), serialized, false, "android");
    } catch (eMirror) {}
  }
}

// 串行异步互斥队列：防止 AI 同轮并发调用多个工具时互相覆盖数据
var __toolMutex = Promise.resolve();
function runWithLock(readOnly, handler) {
  var job = __toolMutex.then(async function () {
    var chatAtStart = await readActiveChatId();
    var data;
    try {
      data = await loadDataStrict();
    } catch (errLoad) {
      complete({ success: false, message: "读取数据失败: " + ((errLoad && errLoad.message) || String(errLoad)) });
      return;
    }

    var result;
    try {
      result = await handler(data);
    } catch (errRun) {
      complete({ success: false, message: String((errRun && errRun.message) || errRun) });
      return;
    }
    if (!result) return;

    if (!readOnly && result.success !== false && result.skipSave !== true) {
      try {
        await saveDataSafe(data, chatAtStart);
      } catch (errSave) {
        complete({ success: false, message: "保存数据失败: " + ((errSave && errSave.message) || String(errSave)) });
        return;
      }
    }

    var out = { success: result.success !== false, message: result.message || "" };
    if (result.data !== undefined) out.data = result.data;
    complete(out);
  });
  __toolMutex = job.catch(function () {});
  return job;
}

function findByIdOrField(list, keyVal, fieldName) {
  if (!keyVal || !Array.isArray(list)) return -1;
  var target = String(keyVal).trim();
  if (!target) return -1;
  for (var i = 0; i < list.length; i++) {
    if (String(list[i].id) === target) return i;
  }
  if (fieldName) {
    for (var j = 0; j < list.length; j++) {
      if (String(list[j][fieldName] || "").trim() === target) return j;
    }
  }
  return -1;
}

exports.set_system_identity = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var name = params.system_name != null ? String(params.system_name).trim() : "";
    if (!name) return { success: false, message: "system_name 不能为空" };
    var w = data.world;
    w.system_name = name;
    if (params.genre != null && String(params.genre).trim() !== "") w.genre = String(params.genre).trim();
    if (params.points_name != null && String(params.points_name).trim() !== "") w.points_name = String(params.points_name).trim();
    if (params.time_unit != null && String(params.time_unit).trim() !== "") w.time_unit = String(params.time_unit).trim();
    if (params.theme != null && String(params.theme).trim() !== "") w.theme = String(params.theme).trim();
    if (params.story_label != null && String(params.story_label).trim() !== "") w.story_label = String(params.story_label).trim();
    if (params.custom_prompt !== undefined && params.custom_prompt !== null) w.custom_prompt = String(params.custom_prompt).trim();

    if (params.shop_refresh_interval !== undefined && params.shop_refresh_interval !== null && params.shop_refresh_interval !== "") {
      var sIv = Number(params.shop_refresh_interval);
      if (!isFinite(sIv) || isNaN(sIv) || sIv < 0) return { success: false, message: "shop_refresh_interval 必须 >= 0" };
      w.shop_refresh_interval = sIv;
      w.shop_refresh_at = sIv > 0 ? (Number(w.story_time) || 0) + sIv : 0;
    }
    if (params.task_refresh_interval !== undefined && params.task_refresh_interval !== null && params.task_refresh_interval !== "") {
      var tIv = Number(params.task_refresh_interval);
      if (!isFinite(tIv) || isNaN(tIv) || tIv < 0) return { success: false, message: "task_refresh_interval 必须 >= 0" };
      w.task_refresh_interval = tIv;
      w.task_refresh_at = tIv > 0 ? (Number(w.story_time) || 0) + tIv : 0;
    }

    return {
      success: true,
      message: "系统身份已更新：「" + w.system_name + "」（题材：" + (w.genre || "未定") + "，货币：" + currencyOf(w) + "，时间单位：" + unitOf(w) + "）。",
      data: { world: w }
    };
  });
};

exports.advance_story_time = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var delta = params.delta !== undefined && params.delta !== null && params.delta !== "" ? Number(params.delta) : 0;
    if (!isFinite(delta) || isNaN(delta) || delta < 0) {
      return { success: false, message: "delta 必须是非负数值" };
    }
    var w = data.world;
    var unit = unitOf(w);
    var curName = currencyOf(w);
    if (delta === 0) {
      if (params.label != null && String(params.label).trim() !== "") {
        w.story_label = String(params.label).trim();
        return { success: true, message: "剧情阶段已更新为「" + w.story_label + "」。", data: { world: w } };
      }
      return { success: true, skipSave: true, message: "剧情时间无推进。" };
    }
    w.story_time = (Number(w.story_time) || 0) + delta;
    if (params.label != null && String(params.label).trim() !== "") w.story_label = String(params.label).trim();

    var expired = expireOverdue(data);
    var shopRf = refreshShop(data);
    var taskRf = refreshTasks(data);

    var expiredTitles = [];
    for (var i = 0; i < expired.length; i++) {
      var pnAmt = Number(expired[i].penalty_applied_amount) || 0;
      expiredTitles.push("「" + expired[i].title + "」" + (pnAmt > 0 ? "（超时罚 -" + pnAmt + curName + "）" : ""));
    }

    var extra = "";
    var stNow = Number(w.story_time) || 0;
    if (shopRf) extra += "；商城已刷新" + (shopRf.restocked.length ? "（补货：" + shopRf.restocked.join("、") + "）" : "") + "，下次 " + Math.max(0, w.shop_refresh_at - stNow) + unit + " 后";
    if (taskRf) extra += "；任务池已刷新" + (taskRf.cleared.length ? "（清理未接取任务 " + taskRf.cleared.length + " 项）" : "") + "，下次 " + Math.max(0, w.task_refresh_at - stNow) + unit + " 后";

    return {
      success: true,
      message: "剧情时间推进 +" + delta + unit + "，当前第 " + w.story_time + unit + (w.story_label ? "「" + w.story_label + "」" : "") +
        (expired.length ? "；超时过期 " + expired.length + " 项：" + expiredTitles.join("、") : "") + extra + "。",
      data: { world: w, expired_tasks: expired, shop_refresh: shopRf, task_refresh: taskRf }
    };
  });
};

exports.manage_task = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var act = rawAct;
    if (rawAct === "add" || rawAct === "create") act = "publish";
    else if (rawAct === "done" || rawAct === "finish" || rawAct === "approve") act = "complete";
    else if (rawAct === "edit" || rawAct === "modify") act = "update";
    else if (rawAct === "delete") act = "remove";

    if (act !== "publish" && act !== "accept" && act !== "complete" && act !== "fail" && act !== "update" && act !== "remove") {
      return { success: false, message: "action 必须为 publish / accept / complete / fail / update / remove" };
    }

    expireOverdue(data);
    var w = data.world;
    var curName = currencyOf(w);
    var unit = unitOf(w);

    if (act === "publish") {
      var title = params.title != null ? String(params.title).trim() : "";
      if (!title) return { success: false, message: "发布任务时 title 不能为空" };
      var reward = params.reward !== undefined && params.reward !== null && params.reward !== "" ? Number(params.reward) : 0;
      if (!isFinite(reward) || isNaN(reward) || reward < 0) return { success: false, message: "reward 必须 >= 0" };
      var timeLimit = params.time_limit !== undefined && params.time_limit !== null && params.time_limit !== "" ? Number(params.time_limit) : 0;
      if (!isFinite(timeLimit) || isNaN(timeLimit) || timeLimit < 0) return { success: false, message: "time_limit 必须 >= 0" };
      var penalty = params.penalty !== undefined && params.penalty !== null && params.penalty !== "" ? Number(params.penalty) : 0;
      if (!isFinite(penalty) || isNaN(penalty) || penalty < 0) return { success: false, message: "penalty 必须 >= 0" };

      var newTypeHint = newTaskTypeHint(data, params.type);
      var taskType = normalizeTaskType(params.type, taskTypeNames(data));
      /* AI 新建的自定义类型：直接采用原类型名，保存时由 syncTaskTypes 记入 task_types（ai_made） */
      if (newTypeHint) taskType = String(params.type).trim();
      var rewardRes = resolveResourceCosts(data, params.reward_resources, true);
      var rewardProps = parseRewardPropsSpec(params.reward_props);
      var st = Number(w.story_time) || 0;

      var task = {
        id: nextId("task", data.tasks, 3),
        title: title,
        description: params.description != null ? String(params.description).trim() : "",
        reward: reward,
        status: "pending",
        type: taskType,
        reward_resources: rewardRes.list,
        reward_props: rewardProps,
        note: params.note != null ? String(params.note).trim() : "",
        time_limit: timeLimit,
        created_story_time: st,
        expires_story_time: timeLimit > 0 ? st + timeLimit : 0,
        penalty: penalty,
        penalty_applied: false,
        penalty_applied_amount: 0,
        completed_at: "",
        created_at: nowStr()
      };
      data.tasks.push(task);
      if (taskType === "available") w.task_refresh_pending = false;

      var rrTxt = resourceListText(task.reward_resources);
      var rpTxt = rewardPropsText(task.reward_props);
      return {
        success: true,
        message: "已发布" + taskTypeLabel(taskType) + "任务：「" + task.title + "」（" + task.id + "，奖励 " + task.reward + curName + (rrTxt ? " + " + rrTxt : "") + (rpTxt ? " + " + rpTxt : "") + (timeLimit > 0 ? "，限时 " + timeLimit + unit : "") + "）。" + newTypeHint,
        data: task
      };
    }

    var lookup = params.task_id || params.title;
    var idx = findByIdOrField(data.tasks, lookup, "title");
    if (idx < 0) return { success: false, message: "未找到任务: " + String(lookup || "") };
    var hit = data.tasks[idx];

    if (act === "accept") {
      if (hit.type !== "available") return { success: false, message: "任务「" + hit.title + "」已是" + taskTypeLabel(hit.type) + "任务，无需重复接取" };
      if (hit.status !== "pending") return { success: false, message: "任务当前状态为 " + taskStatusLabel(hit.status) + "，无法接取" };
      var acceptAs = normalizeTaskType(params.type || params.accept_as || "side", taskTypeNames(data));
      if (acceptAs === "available") acceptAs = "side";
      hit.type = acceptAs;
      if (params.note != null && String(params.note).trim() !== "") hit.note = String(params.note).trim();
      return {
        success: true,
        message: "已接取任务「" + hit.title + "」，归入" + taskTypeLabel(acceptAs) + "任务。",
        data: hit
      };
    }

    if (act === "complete") {
      if (hit.status === "completed") return { success: false, message: "任务「" + hit.title + "」已完成，不可重复结算" };
      if (hit.status === "expired" || hit.status === "failed") {
        return { success: false, message: "任务「" + hit.title + "」已" + taskStatusLabel(hit.status) + "，无法完成结算" };
      }
      if (hit.type === "available") hit.type = "side";
      var settled = settleTaskCompletion(data, hit, params.note);
      var extraParts = [];
      if (settled.grantedResources.length) extraParts.push(settled.grantedResources.join("、"));
      if (settled.grantedProps.length) extraParts.push(settled.grantedProps.join("、"));
      return {
        success: true,
        message: "任务「" + hit.title + "」已完成！发放 " + settled.rewardPts + curName + (extraParts.length ? " + " + extraParts.join(" + ") : "") + "，当前余额：" + data.points + "。",
        data: { task: hit, points: data.points }
      };
    }

    if (act === "fail") {
      if (hit.status !== "pending") return { success: false, message: "只有进行中的任务可标记失败" };
      hit.status = "failed";
      if (params.note != null && String(params.note).trim() !== "") hit.note = String(params.note).trim();
      var penAmt = Number(hit.penalty) || 0;
      var actualPen = 0;
      if (penAmt > 0 && hit.penalty_applied !== true) {
        var cur = Number(data.points) || 0;
        actualPen = Math.min(penAmt, Math.max(0, cur));
        if (actualPen > 0) {
          data.points = cur - actualPen;
          pushLedger(data, "expense", actualPen, "任务失败惩罚「" + hit.title + "」", hit.id);
        }
        hit.penalty_applied = true;
        hit.penalty_applied_amount = actualPen;
      }
      return {
        success: true,
        message: "任务「" + hit.title + "」已标记失败" + (actualPen > 0 ? "，扣除惩罚 " + actualPen + curName : "") + "。",
        data: hit
      };
    }

    if (act === "update") {
      if (hit.by_player === true) return { success: false, message: "任务「" + hit.title + "」是玩家手动发布的，AI 不能修改。如需调整请让玩家在「01任务」里编辑。" };
      var newTypeHintU = "";
      if (params.type != null && String(params.type).trim() !== "") newTypeHintU = newTaskTypeHint(data, params.type);
      if (params.title != null && String(params.title).trim() !== "") hit.title = String(params.title).trim();
      if (params.description !== undefined && params.description !== null) hit.description = String(params.description).trim();
      if (params.type != null && String(params.type).trim() !== "") hit.type = newTypeHintU ? String(params.type).trim() : normalizeTaskType(params.type, taskTypeNames(data));
      if (params.reward !== undefined && params.reward !== null && params.reward !== "") {
        var nr = Number(params.reward);
        if (isFinite(nr) && nr >= 0) hit.reward = nr;
      }
      if (params.penalty !== undefined && params.penalty !== null && params.penalty !== "") {
        var np = Number(params.penalty);
        if (isFinite(np) && np >= 0) hit.penalty = np;
      }
      if (params.time_limit !== undefined && params.time_limit !== null && params.time_limit !== "") {
        var ntl = Number(params.time_limit);
        if (isFinite(ntl) && ntl >= 0) {
          hit.time_limit = ntl;
          hit.expires_story_time = ntl > 0 ? (Number(w.story_time) || 0) + ntl : 0;
        }
      }
      if (params.reward_resources !== undefined && params.reward_resources !== null) {
        hit.reward_resources = String(params.reward_resources).trim() === "" ? [] : resolveResourceCosts(data, params.reward_resources, true).list;
      }
      if (params.reward_props !== undefined && params.reward_props !== null) {
        hit.reward_props = parseRewardPropsSpec(params.reward_props);
      }
      if (params.note !== undefined && params.note !== null) hit.note = String(params.note).trim();
      return { success: true, message: "已更新任务「" + hit.title + "」（" + hit.id + "）。" + newTypeHintU, data: hit };
    }

    if (hit.by_player === true) return { success: false, message: "任务「" + hit.title + "」是玩家手动发布的，AI 不能删除。" };
    var removed = data.tasks.splice(idx, 1)[0];
    return { success: true, message: "已删除任务「" + removed.title + "」（" + removed.id + "）。", data: removed };
  });
};

exports.manage_prop = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var act = rawAct;
    if (!rawAct) act = "add";
    else if (rawAct === "create" || rawAct === "upsert") act = "add";
    else if (rawAct === "edit" || rawAct === "modify") act = "update";
    else if (rawAct === "use") act = "consume";
    else if (rawAct === "wear") act = "equip";
    else if (rawAct === "delete") act = "remove";

    if (act !== "add" && act !== "update" && act !== "consume" && act !== "equip" && act !== "remove") {
      return { success: false, message: "action 必须为 add / update / consume / equip / remove" };
    }

    var lookup = params.prop_id || params.name;
    var existingIdx = findByIdOrField(data.props, lookup, "name");
    if (act === "update" && existingIdx < 0 && params.name && String(params.name).trim()) {
      act = "add";
    }

    if (act === "add") {
      var name = params.name != null ? String(params.name).trim() : "";
      if (!name) return { success: false, message: "新增道具时 name 不能为空" };
      var rawQty = params.quantity !== undefined && params.quantity !== null && params.quantity !== "" ? Number(params.quantity) : 1;
      if (isNaN(rawQty) || !isFinite(rawQty)) rawQty = 1;
      var qty = Math.round(rawQty);
      if (qty === 0) {
        return { success: true, skipSave: true, message: "道具「" + name + "」数量为 0，已跳过放入背包。" };
      }
      if (qty < 0) return { success: false, message: "quantity 不能为负数" };

      var addCatHint = newCategoryHint(data, params.category);

      var added = addOrStackProp(data, {
        id: params.prop_id ? String(params.prop_id).trim() : "",
        name: name,
        category: params.category,
        effect: params.effect,
        description: params.description,
        quantity: qty,
        icon: params.icon
      });
      return {
        success: true,
        message: "已放入道具背包：「" + added.name + "」（" + added.id + "，分类：" + (added.category || "未分类") + "，当前 ×" + added.quantity + "）。" + addCatHint,
        data: added
      };
    }

    var idx = existingIdx;
    if (idx < 0) return { success: false, message: "未找到道具: " + String(lookup || "") };
    var target = data.props[idx];

    if (act === "update") {
      if (target.by_player === true) return { success: false, message: "道具「" + target.name + "」是玩家手动添加的，AI 不能修改。如需调整请让玩家在背包里编辑。" };
      if (params.name != null && String(params.name).trim() !== "") target.name = String(params.name).trim();
      if (params.category !== undefined && params.category !== null) target.category = String(params.category).trim();
      if (params.effect !== undefined && params.effect !== null) target.effect = String(params.effect).trim();
      if (params.description !== undefined && params.description !== null) target.description = String(params.description).trim();
      if (params.icon != null && String(params.icon).trim() !== "") target.icon = String(params.icon).trim();
      if (params.quantity !== undefined && params.quantity !== null && params.quantity !== "") {
        var nq = Math.round(Number(params.quantity));
        if (isNaN(nq) || nq < 0) return { success: false, message: "quantity 必须 >= 0" };
        target.quantity = nq;
        if (nq === 0) data.props.splice(idx, 1);
      }
      target.updated_at = nowStr();
      syncPropCategories(data);
      return { success: true, message: "已更新道具「" + target.name + "」。", data: target };
    }

    if (act === "equip") {
      var curQtyEq = Number(target.quantity) || 0;
      if (curQtyEq <= 0) return { success: false, message: "道具数量不足" };
      target.quantity = curQtyEq - 1;
      if (target.quantity <= 0) data.props.splice(idx, 1);
      if (!data.user || typeof data.user !== "object") data.user = defaultUser();
      if (!Array.isArray(data.user.equipment)) data.user.equipment = [];
      var eqItem = {
        id: nextId("equip", data.user.equipment, 3),
        name: target.name,
        slot: params.slot != null && String(params.slot).trim() !== "" ? String(params.slot).trim() : (target.category || "装备"),
        category: target.category || "",
        effect: target.effect || "",
        description: target.description || "",
        icon: target.icon || "🎽",
        equipped_at: nowStr()
      };
      data.user.equipment.push(eqItem);
      data.user.updated_at = nowStr();
      return {
        success: true,
        message: "已穿戴「" + eqItem.name + "」至部位[" + eqItem.slot + "]。",
        data: eqItem
      };
    }

    if (act === "remove") {
      if (target.by_player === true) return { success: false, message: "道具「" + target.name + "」是玩家手动添加的，AI 不能移除。" };
      var removed = data.props.splice(idx, 1)[0];
      syncPropCategories(data);
      return { success: true, message: "已移除道具「" + removed.name + "」。", data: removed };
    }

    var rawUseQty = params.quantity !== undefined && params.quantity !== null && params.quantity !== "" ? Number(params.quantity) : 1;
    if (isNaN(rawUseQty) || !isFinite(rawUseQty)) rawUseQty = 1;
    var useQty = Math.round(rawUseQty);
    if (useQty === 0) return { success: true, skipSave: true, message: "道具「" + target.name + "」消耗数量为 0，无变化。" };
    if (useQty < 0) return { success: false, message: "consume 时 quantity 不能为负数" };
    var curQty = Number(target.quantity) || 0;
    if (curQty < useQty) return { success: false, message: "道具「" + target.name + "」数量不足（剩余 " + curQty + "，需要 " + useQty + "）" };
    target.quantity = curQty - useQty;
    target.updated_at = nowStr();
    var exhausted = target.quantity === 0;
    if (exhausted) data.props.splice(idx, 1);

    if (!data.user || typeof data.user !== "object") data.user = defaultUser();
    if (!Array.isArray(data.user.used_props)) data.user.used_props = [];
    data.user.used_props.push({
      name: target.name,
      category: target.category || "",
      effect: target.effect || "",
      icon: target.icon || "🎁",
      quantity: useQty,
      used_at: nowStr()
    });
    if (data.user.used_props.length > MAX_USED_PROPS) data.user.used_props = data.user.used_props.slice(-MAX_USED_PROPS);
    data.user.updated_at = nowStr();
    syncPropCategories(data);

    return {
      success: true,
      message: "已使用道具「" + target.name + "」×" + useQty + (exhausted ? "（已用完移出背包）" : "（剩余 " + target.quantity + "）") + "。",
      data: target
    };
  });
};

exports.manage_shop = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var act = rawAct;
    if (rawAct === "create") act = "add";
    else if (rawAct === "edit" || rawAct === "modify") act = "update";
    else if (rawAct === "delete" || rawAct === "delist" || rawAct === "off") act = "remove";
    else if (rawAct === "purchase" || rawAct === "redeem") act = "buy";

    if (act !== "add" && act !== "update" && act !== "remove" && act !== "buy" && act !== "clear") {
      return { success: false, message: "action 必须为 add / update / remove / buy / clear" };
    }

    var curName = currencyOf(data.world);

    if (act === "clear") {
      var kept = [];
      var clearedCount = 0;
      for (var ci0 = 0; ci0 < data.shop_items.length; ci0++) {
        if (data.shop_items[ci0] && data.shop_items[ci0].by_player === true) kept.push(data.shop_items[ci0]);
        else clearedCount++;
      }
      var keptCount = kept.length;
      data.shop_items = kept;
      syncPropCategories(data);
      return {
        success: true,
        message: "已清空 AI 上架的商城商品（" + clearedCount + " 件）" + (keptCount ? "，已保留玩家手动上架的 " + keptCount + " 件商品" : "") + "。",
        data: { cleared: clearedCount, kept_player: keptCount }
      };
    }

    if (act === "add") {
      var rawName = params.name != null ? params.name : params.title;
      var name = rawName != null ? String(rawName).trim() : "";
      if (!name) return { success: false, message: "上架商品时 name 不能为空" };
      var addCatHint2 = newCategoryHint(data, params.category);
      var cost = params.cost !== undefined && params.cost !== null && params.cost !== "" ? Number(params.cost) : 0;
      if (!isFinite(cost) || isNaN(cost) || cost < 0) return { success: false, message: "cost 必须 >= 0" };
      var stock = params.stock !== undefined && params.stock !== null && params.stock !== "" ? parseInt(params.stock, 10) : -1;
      if (isNaN(stock) || stock < -1) stock = -1;
      var stockMax = params.stock_max !== undefined && params.stock_max !== null && params.stock_max !== "" ? parseInt(params.stock_max, 10) : -1;
      if (isNaN(stockMax) || stockMax < -1) stockMax = -1;

      var costRes = resolveResourceCosts(data, params.cost_resources, true);
      var newItem = {
        id: params.item_id ? String(params.item_id).trim() : nextId("item", data.shop_items, 3),
        name: name,
        category: params.category != null ? String(params.category).trim() : "",
        effect: params.effect != null ? String(params.effect).trim() : "",
        description: params.description != null ? String(params.description).trim() : "",
        cost: cost,
        cost_resources: costRes.list,
        stock: stock,
        stock_max: stockMax,
        icon: params.icon != null && String(params.icon).trim() ? String(params.icon).trim() : "🎁"
      };
      data.shop_items.push(newItem);
      if (data.world) data.world.shop_refresh_pending = false;
      syncPropCategories(data);

      var crText = resourceListText(newItem.cost_resources);
      return {
        success: true,
        message: "已上架商品：「" + newItem.name + "」（" + newItem.id + "，价格 " + newItem.cost + curName + (crText ? " + " + crText : "") + "）。" + addCatHint2,
        data: newItem
      };
    }

    var lookup = params.item_id || params.name;
    var idx = findByIdOrField(data.shop_items, lookup, "name");
    if (idx < 0) return { success: false, message: "未找到商城商品: " + String(lookup || "") };
    var itemHit = data.shop_items[idx];

    if (act === "update") {
      if (itemHit.by_player === true) return { success: false, message: "商品「" + itemHit.name + "」是玩家手动上架的，AI 不能修改。如需调整请让玩家在「商城」里编辑。" };
      if (params.name != null && String(params.name).trim() !== "") itemHit.name = String(params.name).trim();
      if (params.category !== undefined && params.category !== null) itemHit.category = String(params.category).trim();
      if (params.effect !== undefined && params.effect !== null) itemHit.effect = String(params.effect).trim();
      if (params.description !== undefined && params.description !== null) itemHit.description = String(params.description).trim();
      if (params.icon != null && String(params.icon).trim() !== "") itemHit.icon = String(params.icon).trim();
      if (params.cost !== undefined && params.cost !== null && params.cost !== "") {
        var nc = Number(params.cost);
        if (isFinite(nc) && nc >= 0) itemHit.cost = nc;
      }
      if (params.stock !== undefined && params.stock !== null && params.stock !== "") {
        var ns = parseInt(params.stock, 10);
        if (!isNaN(ns) && ns >= -1) itemHit.stock = ns;
      }
      if (params.stock_max !== undefined && params.stock_max !== null && params.stock_max !== "") {
        var nsm = parseInt(params.stock_max, 10);
        if (!isNaN(nsm) && nsm >= -1) itemHit.stock_max = nsm;
      }
      if (params.cost_resources !== undefined && params.cost_resources !== null) {
        itemHit.cost_resources = String(params.cost_resources).trim() === "" ? [] : resolveResourceCosts(data, params.cost_resources, true).list;
      }
      if (data.world) data.world.shop_refresh_pending = false;
      syncPropCategories(data);
      return { success: true, message: "已更新商品「" + itemHit.name + "」（" + itemHit.id + "）。", data: itemHit };
    }

    if (act === "remove") {
      if (itemHit.by_player === true) return { success: false, message: "商品「" + itemHit.name + "」是玩家手动上架的，AI 不能下架。" };
      var removed = data.shop_items.splice(idx, 1)[0];
      syncPropCategories(data);
      return { success: true, message: "已下架商品「" + removed.name + "」。", data: removed };
    }

    // buy
    var qty = params.quantity !== undefined && params.quantity !== null && params.quantity !== "" ? parseInt(params.quantity, 10) : 1;
    if (isNaN(qty) || qty < 1) return { success: false, message: "购买数量必须 >= 1" };
    var stStock = itemHit.stock == null ? -1 : Number(itemHit.stock);
    if (stStock !== -1 && stStock < qty) {
      return { success: false, message: "商品「" + itemHit.name + "」库存不足（剩余 " + Math.max(0, stStock) + "，需要 " + qty + "）" };
    }
    var totalCost = (Number(itemHit.cost) || 0) * qty;
    var curPts = Number(data.points) || 0;
    if (curPts < totalCost) {
      return { success: false, message: curName + "不足（当前 " + curPts + "，需要 " + totalCost + "）" };
    }

    var resNeeds = [];
    var costResList = Array.isArray(itemHit.cost_resources) ? itemHit.cost_resources : [];
    for (var c = 0; c < costResList.length; c++) {
      var need = costResList[c];
      var needAmt = (Number(need.amount) || 0) * qty;
      var rIdx = findByIdOrField(data.resources, need.resource_id || need.name, "name");
      if (rIdx < 0 && need.name) rIdx = findByIdOrField(data.resources, need.name, "name");
      if (rIdx < 0) return { success: false, message: "缺少所需资源「" + (need.name || need.resource_id) + "」" };
      var rObj = data.resources[rIdx];
      if ((Number(rObj.amount) || 0) < needAmt) {
        return { success: false, message: "资源「" + rObj.name + "」不足（当前 " + rObj.amount + (rObj.unit || "") + "，需要 " + needAmt + (rObj.unit || "") + "）" };
      }
      resNeeds.push({ res: rObj, amount: needAmt });
    }

    data.points = curPts - totalCost;
    if (stStock !== -1) itemHit.stock = stStock - qty;
    if (totalCost > 0) pushLedger(data, "expense", totalCost, "商城兑换 · " + itemHit.name + (qty > 1 ? " ×" + qty : ""), itemHit.id);
    for (var rn = 0; rn < resNeeds.length; rn++) {
      resNeeds[rn].res.amount = (Number(resNeeds[rn].res.amount) || 0) - resNeeds[rn].amount;
      resNeeds[rn].res.updated_at = nowStr();
      pushResourceLedger(data, resNeeds[rn].res, -resNeeds[rn].amount, "商城兑换 · " + itemHit.name + (qty > 1 ? " ×" + qty : ""));
    }

    var propHit = addOrStackProp(data, {
      name: itemHit.name,
      category: itemHit.category || "",
      effect: itemHit.effect || "",
      description: itemHit.description || "",
      quantity: qty,
      icon: itemHit.icon || "🎁",
      source_item_id: itemHit.id
    });

    return {
      success: true,
      message: "购买成功：「" + itemHit.name + "」×" + qty + "，消耗 " + totalCost + curName + "，剩余 " + data.points + "，已放入道具背包（" + propHit.id + "）。",
      data: { item: itemHit, prop: propHit, points: data.points }
    };
  });
};

exports.adjust_points = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var amount = params.amount !== undefined && params.amount !== null && params.amount !== "" ? Number(params.amount) : 0;
    if (!isFinite(amount) || isNaN(amount)) {
      return { success: false, message: "amount 必须是有效数值" };
    }
    if (amount === 0) {
      return { success: true, skipSave: true, message: "货币无变动。" };
    }
    var curName = currencyOf(data.world);
    var reason = params.reason != null && String(params.reason).trim() !== "" ? String(params.reason).trim() : "剧情调整";
    var cur = Number(data.points) || 0;
    if (cur + amount < 0) {
      return { success: false, message: curName + "不足，无法扣减（当前 " + cur + "，尝试 " + amount + "）" };
    }
    data.points = cur + amount;
    pushLedger(data, amount > 0 ? "income" : "expense", amount, reason, "");
    return {
      success: true,
      message: curName + "已调整：" + (amount > 0 ? "+" : "") + amount + "（" + reason + "），当前余额：" + data.points + "。",
      data: { points: data.points }
    };
  });
};

exports.manage_resource = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var act = rawAct;
    if (!rawAct) act = "add";
    else if (rawAct === "create" || rawAct === "upsert" || rawAct === "set") act = "add";
    else if (rawAct === "edit" || rawAct === "modify") act = "update";
    else if (rawAct === "change" || rawAct === "delta") act = "adjust";
    else if (rawAct === "consume" || rawAct === "spend" || rawAct === "deduct") {
      act = "adjust";
      var spendAmt = Number(params.amount);
      if (isFinite(spendAmt) && spendAmt > 0) params = Object.assign({}, params, { amount: -spendAmt });
    }
    else if (rawAct === "delete") act = "remove";

    if (act !== "add" && act !== "update" && act !== "adjust" && act !== "remove") {
      return { success: false, message: "action 必须为 add / update / adjust / remove" };
    }

    if (act === "add") {
      var name = params.name != null ? String(params.name).trim() : "";
      if (!name) return { success: false, message: "新增资源时 name 不能为空" };
      var amt = params.amount !== undefined && params.amount !== null && params.amount !== "" ? Number(params.amount) : 0;
      if (!isFinite(amt) || isNaN(amt) || amt < 0) return { success: false, message: "amount 必须 >= 0" };

      var existIdx = findByIdOrField(data.resources, name, "name");
      if (existIdx >= 0) {
        var existRes = data.resources[existIdx];
        var resGuarded = existRes.by_player === true;
        if (params.icon != null && String(params.icon).trim() && !(resGuarded && String(existRes.icon || "").trim())) existRes.icon = String(params.icon).trim();
        if (params.unit != null && String(params.unit).trim() && !(resGuarded && String(existRes.unit || "").trim())) existRes.unit = String(params.unit).trim();
        if (params.description != null && String(params.description).trim() && !(resGuarded && String(existRes.description || "").trim())) existRes.description = String(params.description).trim();
        if (params.amount !== undefined && params.amount !== null && params.amount !== "") {
          var diff = amt - (Number(existRes.amount) || 0);
          existRes.amount = amt;
          if (diff !== 0) pushResourceLedger(data, existRes, diff, "更新资源数量");
        }
        existRes.updated_at = nowStr();
        return { success: true, message: "已更新资源「" + existRes.name + "」（当前 " + existRes.amount + (existRes.unit || "") + "）。", data: existRes };
      }

      var newRes = {
        id: params.resource_id ? String(params.resource_id).trim() : nextId("res", data.resources, 3),
        name: name,
        icon: params.icon != null && String(params.icon).trim() ? String(params.icon).trim() : "🧪",
        amount: amt,
        unit: params.unit != null ? String(params.unit).trim() : "",
        description: params.description != null ? String(params.description).trim() : "",
        ai_made: true,
        updated_at: nowStr()
      };
      data.resources.push(newRes);
      if (amt > 0) pushResourceLedger(data, newRes, amt, "初始记录");
      return { success: true, message: "已新建资源「" + newRes.name + "」（" + newRes.id + "，当前 " + newRes.amount + (newRes.unit || "") + "）。", data: newRes };
    }

    var lookup = params.resource_id || params.name;
    var idx = findByIdOrField(data.resources, lookup, "name");

    if (act === "adjust" && idx < 0 && params.name) {
      var autoDelta = Number(params.amount) || 0;
      if (autoDelta <= 0) return { success: false, message: "未找到资源「" + params.name + "」" };
      var created = {
        id: nextId("res", data.resources, 3),
        name: String(params.name).trim(),
        icon: params.icon != null && String(params.icon).trim() ? String(params.icon).trim() : "🧪",
        amount: autoDelta,
        unit: params.unit != null ? String(params.unit).trim() : "",
        description: params.description != null ? String(params.description).trim() : "",
        ai_made: true,
        updated_at: nowStr()
      };
      data.resources.push(created);
      pushResourceLedger(data, created, autoDelta, params.reason ? String(params.reason).trim() : "剧情获得");
      return { success: true, message: "已自动建档并增加资源「" + created.name + "」+" + autoDelta + (created.unit || "") + "。", data: created };
    }

    if (idx < 0) return { success: false, message: "未找到资源: " + String(lookup || "") };
    var target = data.resources[idx];

    if (act === "update") {
      if (target.by_player === true) return { success: false, message: "资源「" + target.name + "」是玩家手动添加的，AI 不能修改它的名称/单位/说明（数量可用 adjust 调整）。" };
      if (params.name != null && String(params.name).trim() !== "") {
        var newName = String(params.name).trim();
        var oldName = target.name;
        target.name = newName;
        for (var si = 0; si < data.shop_items.length; si++) {
          var sc = data.shop_items[si].cost_resources || [];
          for (var scj = 0; scj < sc.length; scj++) {
            if (String(sc[scj].resource_id) === target.id || String(sc[scj].name) === oldName) sc[scj].name = newName;
          }
        }
        for (var ti = 0; ti < data.tasks.length; ti++) {
          var tr = data.tasks[ti].reward_resources || [];
          for (var trj = 0; trj < tr.length; trj++) {
            if (String(tr[trj].resource_id) === target.id || String(tr[trj].name) === oldName) tr[trj].name = newName;
          }
        }
      }
      if (params.icon != null && String(params.icon).trim()) target.icon = String(params.icon).trim();
      if (params.unit !== undefined && params.unit !== null) target.unit = String(params.unit).trim();
      if (params.description !== undefined && params.description !== null) target.description = String(params.description).trim();
      target.updated_at = nowStr();
      return { success: true, message: "已更新资源「" + target.name + "」。", data: target };
    }

    if (act === "remove") {
      if (target.by_player === true) return { success: false, message: "资源「" + target.name + "」是玩家手动添加的，AI 不能删除。" };
      var removed = data.resources.splice(idx, 1)[0];
      return { success: true, message: "已删除资源「" + removed.name + "」。", data: removed };
    }

    var delta = Number(params.amount);
    if (!isFinite(delta) || isNaN(delta)) return { success: false, message: "adjust 时 amount 必须是有效数值" };
    if (delta === 0) return { success: true, skipSave: true, message: "资源「" + target.name + "」无变动。" };
    var before = Number(target.amount) || 0;
    var after = Math.max(0, before + delta);
    var actual = after - before;
    if (actual === 0) return { success: true, skipSave: true, message: "资源「" + target.name + "」当前已为 0。" };
    target.amount = after;
    target.updated_at = nowStr();
    var rsn = params.reason != null && String(params.reason).trim() ? String(params.reason).trim() : "剧情调整";
    pushResourceLedger(data, target, actual, rsn);
    return {
      success: true,
      message: "资源「" + target.name + "」" + (actual > 0 ? "+" : "") + actual + (target.unit || "") + "（" + rsn + "），当前 " + target.amount + (target.unit || "") + "。",
      data: target
    };
  });
};

function isGenericHeroName(name) {
  var s = String(name || "").trim().toLowerCase();
  return !s || s === "user" || s === "主角" || s === "你" || s === "玩家" || s === "未设定" || s === "anonymous" || s === "{{user}}";
}

exports.update_user_info = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    if (!data.user || typeof data.user !== "object") data.user = defaultUser();
    if (!Array.isArray(data.protagonists)) data.protagonists = [];
    var u = data.user;
    var list = data.protagonists;
    var stInfo = (typeof getStUserInfo === "function") ? getStUserInfo() : null;
    var stName = stInfo && stInfo.name ? String(stInfo.name).trim() : "";
    var stNotes = stInfo && stInfo.notes ? String(stInfo.notes).trim() : "";

    var wantName = params.character != null ? String(params.character).trim() : "";
    var paramName = params.name != null ? String(params.name).trim() : "";
    var createdNew = false;
    var target = null;

    if (!list.length) {
      var initialName = wantName || paramName || stName || "主角";
      target = {
        id: nextId("hero", list, 3),
        name: initialName,
        status: "",
        location: "",
        notes: stNotes,
        created_at: nowStr(),
        updated_at: nowStr()
      };
      list.push(target);
      u.active_id = target.id;
      createdNew = true;
    } else if (wantName) {
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].name || "").toLowerCase() === wantName.toLowerCase() || String(list[i].id) === wantName) {
          target = list[i];
          break;
        }
      }
      if (!target) {
        if (list.length === 1 && list[0].by_player !== true && isGenericHeroName(list[0].name)) {
          target = list[0];
          target.name = wantName;
        } else {
          target = {
            id: nextId("hero", list, 3),
            name: wantName,
            status: "",
            location: "",
            notes: "",
            created_at: nowStr(),
            updated_at: nowStr()
          };
          list.push(target);
          createdNew = true;
          if (list.length === 2 && list[0].by_player !== true && !list[0].status && !list[0].location) {
            u.active_id = target.id;
          }
        }
      }
    } else {
      for (var j = 0; j < list.length; j++) {
        if (String(list[j].id) === String(u.active_id || "")) { target = list[j]; break; }
      }
      if (!target) {
        target = list[0];
        u.active_id = target.id;
      }
      if (paramName && paramName.toLowerCase() !== String(target.name || "").toLowerCase()) {
        var matchedOther = null;
        for (var k = 0; k < list.length; k++) {
          if (String(list[k].name || "").toLowerCase() === paramName.toLowerCase()) { matchedOther = list[k]; break; }
        }
        if (matchedOther) {
          target = matchedOther;
        } else if (target.by_player !== true && (isGenericHeroName(target.name) || (!target.status && !target.location))) {
          target.name = paramName;
        }
      }
    }

    var ignoredName = "";
    if (paramName && paramName.toLowerCase() !== String(target.name || "").toLowerCase() && target.by_player === true) {
      ignoredName = paramName;
    }
    if (params.status !== undefined && params.status !== null && String(params.status).trim() !== "") target.status = String(params.status).trim();
    if (params.location !== undefined && params.location !== null && String(params.location).trim() !== "") target.location = String(params.location).trim();
    if (params.notes !== undefined && params.notes !== null && String(params.notes).trim() !== "") target.notes = String(params.notes).trim();
    target.updated_at = nowStr();
    var isActive = String(target.id) === String(u.active_id || "");
    if (isActive) {
      u.name = target.name;
      u.status = target.status;
      u.location = target.location;
      u.notes = target.notes;
      u.updated_at = target.updated_at;
    }
    return {
      success: true,
      message: (createdNew ? "已自动建档主角「" : "主角「") + (target.name || "未设定") + "」信息已更新：状态「" + (target.status || "未设定") + "」，位置「" + (target.location || "未设定") + "」。" +
        (isActive ? "" : "（当前主角仍是「" + (u.name || "未设定") + "」）") +
        (ignoredName ? "（玩家锁定的主角姓名未被覆盖）" : ""),
      data: target
    };
  });
};

exports.manage_equipment = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var act = rawAct;
    if (rawAct === "create" || rawAct === "equip" || rawAct === "wear") act = "add";
    else if (rawAct === "edit" || rawAct === "modify") act = "update";
    else if (rawAct === "delete" || rawAct === "off") act = "remove";

    if (act !== "add" && act !== "update" && act !== "unequip" && act !== "remove") {
      return { success: false, message: "action 必须为 add / update / unequip / remove" };
    }

    if (!data.user || typeof data.user !== "object") data.user = defaultUser();
    if (!Array.isArray(data.user.equipment)) data.user.equipment = [];
    var list = data.user.equipment;

    if (act === "add") {
      var name = params.name != null ? String(params.name).trim() : "";
      if (!name) return { success: false, message: "穿戴装备时 name 不能为空" };
      var newEq = {
        id: params.equipment_id ? String(params.equipment_id).trim() : nextId("equip", list, 3),
        name: name,
        slot: params.slot != null ? String(params.slot).trim() : "",
        category: params.slot != null ? String(params.slot).trim() : "",
        effect: params.effect != null ? String(params.effect).trim() : "",
        description: "",
        icon: params.icon != null && String(params.icon).trim() ? String(params.icon).trim() : "🎽",
        equipped_at: nowStr()
      };
      list.push(newEq);
      data.user.updated_at = nowStr();
      return {
        success: true,
        message: "已穿戴装备「" + newEq.name + "」（部位：" + (newEq.slot || "未指定") + "）。",
        data: newEq
      };
    }

    var lookup = params.equipment_id || params.name || params.slot;
    var idx = findByIdOrField(list, lookup, "name");
    if (idx < 0 && params.slot) idx = findByIdOrField(list, params.slot, "slot");
    if (idx < 0) return { success: false, message: "未找到装备: " + String(lookup || "") };
    var target = list[idx];

    if (act === "update") {
      if (target.by_player === true) return { success: false, message: "装备「" + target.name + "」是玩家手动添加的，AI 不能修改。如需调整请让玩家在界面里编辑。" };
      if (params.name != null && String(params.name).trim() !== "") target.name = String(params.name).trim();
      if (params.slot !== undefined && params.slot !== null) target.slot = String(params.slot).trim();
      if (params.effect !== undefined && params.effect !== null) target.effect = String(params.effect).trim();
      if (params.icon != null && String(params.icon).trim()) target.icon = String(params.icon).trim();
      data.user.updated_at = nowStr();
      return { success: true, message: "已更新装备「" + target.name + "」。", data: target };
    }

    if (act === "remove" && target.by_player === true) return { success: false, message: "装备「" + target.name + "」是玩家手动添加的，AI 不能移除。" };

    var removed = list.splice(idx, 1)[0];
    data.user.updated_at = nowStr();
    if (act === "unequip") {
      var returned = addOrStackProp(data, {
        name: removed.name,
        category: removed.category || removed.slot || "装备",
        effect: removed.effect || "",
        description: removed.description || "",
        quantity: 1,
        icon: removed.icon || "🎽"
      });
      return {
        success: true,
        message: "已卸下装备「" + removed.name + "」并放回道具背包（" + returned.id + "）。",
        data: { unequipped: removed, prop: returned }
      };
    }

    return { success: true, message: "已移除装备「" + removed.name + "」。", data: removed };
  });
};

exports.manage_character = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var act = rawAct;
    if (!rawAct || rawAct === "create" || rawAct === "upsert") act = "add";
    else if (rawAct === "edit" || rawAct === "modify") act = "update";
    else if (rawAct === "delete") act = "remove";

    if (act !== "add" && act !== "update" && act !== "remove") {
      return { success: false, message: "action 必须为 add / update / remove" };
    }
    var list = data.characters;
    if (act === "update" && findByIdOrField(list, params.character_id || params.name, "name") < 0 && params.name) {
      act = "add";
    }

    if (act === "add") {
      var name = params.name != null ? String(params.name).trim() : "";
      if (!name) return { success: false, message: "角色 name 不能为空" };
      var existIdx = findByIdOrField(list, params.character_id || name, "name");
      if (existIdx >= 0) {
        var exist = list[existIdx];
        var existGuarded = exist.by_player === true;
        for (var f0 = 0; f0 < CHARACTER_FIELDS.length; f0++) {
          var k0 = CHARACTER_FIELDS[f0];
          var v0 = params[k0] !== undefined && params[k0] !== null ? String(params[k0]).trim() : "";
          if (!v0) continue;
          if (existGuarded && String(exist[k0] || "").trim() !== "") continue;
          exist[k0] = v0;
        }
        exist.updated_at = nowStr();
        return {
          success: true,
          message: existGuarded ? "角色「" + exist.name + "」是玩家手动添加的档案，已只补充空白字段（不覆盖玩家设定）。" : "已合并更新角色「" + exist.name + "」（" + exist.id + "）。",
          data: exist
        };
      }
      var rec = { id: params.character_id ? String(params.character_id).trim() : nextId("char", list, 3), name: name, updated_at: nowStr() };
      for (var f = 0; f < CHARACTER_FIELDS.length; f++) {
        var k = CHARACTER_FIELDS[f];
        rec[k] = params[k] != null ? String(params[k]).trim() : "";
      }
      list.push(rec);
      return { success: true, message: "已新增角色档案「" + rec.name + "」（" + rec.id + "）。", data: rec };
    }

    var idx = findByIdOrField(list, params.character_id || params.name, "name");
    if (idx < 0) return { success: false, message: "未找到角色: " + String(params.character_id || params.name || "") };

    if (act === "update") {
      var target = list[idx];
      var targetGuarded = target.by_player === true;
      if (params.name != null && String(params.name).trim() !== "" && String(params.name).trim() !== target.name) {
        if (targetGuarded) return { success: false, message: "角色「" + target.name + "」是玩家手动添加的档案，AI 不能改名。" };
        target.name = String(params.name).trim();
      }
      for (var f2 = 0; f2 < CHARACTER_FIELDS.length; f2++) {
        var k2 = CHARACTER_FIELDS[f2];
        var v2 = params[k2] !== undefined && params[k2] !== null ? String(params[k2]).trim() : "";
        if (!v2) continue;
        if (targetGuarded && String(target[k2] || "").trim() !== "") continue;
        target[k2] = v2;
      }
      target.updated_at = nowStr();
      return {
        success: true,
        message: targetGuarded ? "角色「" + target.name + "」是玩家手动添加的档案，已只补充空白字段（不覆盖玩家设定）。" : "已更新角色档案「" + target.name + "」。",
        data: target
      };
    }

    if (list[idx].by_player === true) return { success: false, message: "角色档案「" + list[idx].name + "」是玩家手动添加的，AI 不能删除。" };
    var removed = list.splice(idx, 1)[0];
    return { success: true, message: "已删除角色档案「" + removed.name + "」。", data: removed };
  });
};

exports.manage_body_state = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var act = rawAct;
    if (!rawAct || rawAct === "create" || rawAct === "upsert") act = "add";
    else if (rawAct === "edit" || rawAct === "modify") act = "update";
    else if (rawAct === "delete") act = "remove";

    if (act !== "add" && act !== "update" && act !== "remove") {
      return { success: false, message: "action 必须为 add / update / remove" };
    }
    var list = data.body_states;
    if (act === "update" && findByIdOrField(list, params.body_id || params.character, "character") < 0 && params.character) {
      act = "add";
    }

    if (act === "add") {
      var character = params.character != null ? String(params.character).trim() : "";
      if (!character) return { success: false, message: "character（人物名）不能为空" };
      var existIdx = findByIdOrField(list, params.body_id || character, "character");
      if (existIdx >= 0) {
        var exist = list[existIdx];
        var bodyGuarded = exist.by_player === true;
        for (var f0 = 0; f0 < BODY_FIELDS.length; f0++) {
          var k0 = BODY_FIELDS[f0];
          var bv0 = params[k0] !== undefined && params[k0] !== null ? String(params[k0]).trim() : "";
          if (!bv0) continue;
          if (bodyGuarded && String(exist[k0] || "").trim() !== "") continue;
          exist[k0] = bv0;
        }
        exist.updated_at = nowStr();
        return {
          success: true,
          message: bodyGuarded ? "「" + character + "」的身体状态是玩家手动添加的档案，已只补充空白字段（不覆盖玩家设定）。" : "已更新「" + character + "」的身体状态。",
          data: exist
        };
      }
      var rec = { id: params.body_id ? String(params.body_id).trim() : nextId("body", list, 3), character: character, updated_at: nowStr() };
      for (var f = 0; f < BODY_FIELDS.length; f++) {
        var k = BODY_FIELDS[f];
        rec[k] = params[k] != null ? String(params[k]).trim() : "";
      }
      list.push(rec);
      return { success: true, message: "已新增「" + character + "」的身体状态（" + rec.id + "）。", data: rec };
    }

    var idx = findByIdOrField(list, params.body_id || params.character, "character");
    if (idx < 0) return { success: false, message: "未找到身体状态记录: " + String(params.body_id || params.character || "") };

    if (act === "update") {
      var target = list[idx];
      var bodyGuarded2 = target.by_player === true;
      if (params.character != null && String(params.character).trim() !== "" && String(params.character).trim() !== target.character) {
        if (bodyGuarded2) return { success: false, message: "「" + target.character + "」的身体状态是玩家手动添加的档案，AI 不能改名。" };
        target.character = String(params.character).trim();
      }
      for (var f2 = 0; f2 < BODY_FIELDS.length; f2++) {
        var k2 = BODY_FIELDS[f2];
        var bv2 = params[k2] !== undefined && params[k2] !== null ? String(params[k2]).trim() : "";
        if (!bv2) continue;
        if (bodyGuarded2 && String(target[k2] || "").trim() !== "") continue;
        target[k2] = bv2;
      }
      target.updated_at = nowStr();
      return {
        success: true,
        message: bodyGuarded2 ? "「" + target.character + "」的身体状态是玩家手动添加的档案，已只补充空白字段（不覆盖玩家设定）。" : "已更新「" + target.character + "」的身体状态。",
        data: target
      };
    }

    if (list[idx].by_player === true) return { success: false, message: "「" + list[idx].character + "」的身体状态是玩家手动添加的，AI 不能删除。" };
    var removed = list.splice(idx, 1)[0];
    return { success: true, message: "已删除「" + removed.character + "」的身体状态。", data: removed };
  });
};

exports.manage_important_item = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var act = rawAct;
    if (!rawAct || rawAct === "create" || rawAct === "upsert") act = "add";
    else if (rawAct === "edit" || rawAct === "modify") act = "update";
    else if (rawAct === "delete") act = "remove";

    if (act !== "add" && act !== "update" && act !== "remove") {
      return { success: false, message: "action 必须为 add / update / remove" };
    }
    var list = data.important_items;
    if (act === "update" && findByIdOrField(list, params.item_id || params.name, "name") < 0 && params.name) {
      act = "add";
    }

    if (act === "add") {
      var name = params.name != null ? String(params.name).trim() : "";
      if (!name) return { success: false, message: "name（物品名）不能为空" };
      var owner = params.owner != null ? String(params.owner).trim() : "";
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].name) === name && (!owner || String(list[i].owner) === owner)) {
          var impGuarded = list[i].by_player === true;
          if (owner && !(impGuarded && String(list[i].owner || "").trim() !== "")) list[i].owner = owner;
          if (params.description != null && String(params.description).trim() && !(impGuarded && String(list[i].description || "").trim() !== "")) list[i].description = String(params.description).trim();
          if (params.reason != null && String(params.reason).trim() && !(impGuarded && String(list[i].reason || "").trim() !== "")) list[i].reason = String(params.reason).trim();
          list[i].updated_at = nowStr();
          return {
            success: true,
            message: impGuarded ? "重要物品「" + list[i].name + "」是玩家手动添加的档案，已只补充空白字段（不覆盖玩家设定）。" : "已更新重要物品「" + list[i].name + "」。",
            data: list[i]
          };
        }
      }
      var rec = {
        id: params.item_id ? String(params.item_id).trim() : nextId("imp", list, 3),
        owner: owner,
        name: name,
        description: params.description != null ? String(params.description).trim() : "",
        reason: params.reason != null ? String(params.reason).trim() : "",
        updated_at: nowStr()
      };
      list.push(rec);
      return { success: true, message: "已记录重要物品「" + rec.name + "」（" + rec.id + "）。", data: rec };
    }

    var idx = findByIdOrField(list, params.item_id || params.name, "name");
    if (idx < 0) return { success: false, message: "未找到重要物品: " + String(params.item_id || params.name || "") };

    if (act === "update") {
      var target = list[idx];
      var impGuarded2 = target.by_player === true;
      if (params.name != null && String(params.name).trim() !== "" && String(params.name).trim() !== target.name) {
        if (impGuarded2) return { success: false, message: "重要物品「" + target.name + "」是玩家手动添加的档案，AI 不能改名。" };
        target.name = String(params.name).trim();
      }
      var impFields = ["owner", "description", "reason"];
      for (var imf = 0; imf < impFields.length; imf++) {
        var imk = impFields[imf];
        var imv = params[imk] !== undefined && params[imk] !== null ? String(params[imk]).trim() : "";
        if (!imv) continue;
        if (impGuarded2 && String(target[imk] || "").trim() !== "") continue;
        target[imk] = imv;
      }
      target.updated_at = nowStr();
      return {
        success: true,
        message: impGuarded2 ? "重要物品「" + target.name + "」是玩家手动添加的档案，已只补充空白字段（不覆盖玩家设定）。" : "已更新重要物品「" + target.name + "」。",
        data: target
      };
    }

    if (list[idx].by_player === true) return { success: false, message: "重要物品「" + list[idx].name + "」是玩家手动添加的，AI 不能删除。" };
    var removed = list.splice(idx, 1)[0];
    return { success: true, message: "已删除重要物品「" + removed.name + "」。", data: removed };
  });
};

exports.manage_skill = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var act = rawAct;
    if (!rawAct || rawAct === "create" || rawAct === "upsert") act = "add";
    else if (rawAct === "edit" || rawAct === "modify") act = "update";
    else if (rawAct === "delete") act = "remove";

    if (act !== "add" && act !== "update" && act !== "remove") {
      return { success: false, message: "action 必须为 add / update / remove" };
    }
    var list = data.skills;
    if (act === "update" && findByIdOrField(list, params.skill_id || params.name, "name") < 0 && params.name) {
      act = "add";
    }

    if (act === "add") {
      var name = params.name != null ? String(params.name).trim() : "";
      if (!name) return { success: false, message: "技能 name 不能为空" };
      var character = params.character != null ? String(params.character).trim() : "";
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].name) === name && (!character || String(list[i].character) === character)) {
          var skillGuarded = list[i].by_player === true;
          if (character && !skillGuarded) list[i].character = character;
          if (params.effect != null && String(params.effect).trim() && (!skillGuarded || !String(list[i].effect || "").trim())) list[i].effect = String(params.effect).trim();
          if (params.side_effect != null && String(params.side_effect).trim() && (!skillGuarded || !String(list[i].side_effect || "").trim())) list[i].side_effect = String(params.side_effect).trim();
          if (params.note != null && String(params.note).trim() && (!skillGuarded || !String(list[i].note || "").trim())) list[i].note = String(params.note).trim();
          list[i].updated_at = nowStr();
          return { success: true, message: skillGuarded ? "技能「" + list[i].name + "」是玩家手动添加的，已只补充空白字段（不覆盖玩家设定）。" : "已更新技能「" + list[i].name + "」。", data: list[i] };
        }
      }
      var rec = {
        id: params.skill_id ? String(params.skill_id).trim() : nextId("skill", list, 3),
        character: character,
        name: name,
        effect: params.effect != null ? String(params.effect).trim() : "",
        side_effect: params.side_effect != null ? String(params.side_effect).trim() : "",
        note: params.note != null ? String(params.note).trim() : "",
        updated_at: nowStr()
      };
      list.push(rec);
      return { success: true, message: "已新增技能「" + rec.name + "」（" + rec.id + "）。", data: rec };
    }

    var idx = findByIdOrField(list, params.skill_id || params.name, "name");
    if (idx < 0) return { success: false, message: "未找到技能: " + String(params.skill_id || params.name || "") };

    if (act === "update") {
      var target = list[idx];
      if (target.by_player === true) return { success: false, message: "技能「" + target.name + "」是玩家手动添加的，AI 不能修改。如需调整请让玩家在「05档案」里编辑。" };
      if (params.name != null && String(params.name).trim() !== "") target.name = String(params.name).trim();
      if (params.character !== undefined && params.character !== null) target.character = String(params.character).trim();
      if (params.effect !== undefined && params.effect !== null) target.effect = String(params.effect).trim();
      if (params.side_effect !== undefined && params.side_effect !== null) target.side_effect = String(params.side_effect).trim();
      if (params.note !== undefined && params.note !== null) target.note = String(params.note).trim();
      target.updated_at = nowStr();
      return { success: true, message: "已更新技能「" + target.name + "」。", data: target };
    }

    if (list[idx].by_player === true) return { success: false, message: "技能「" + list[idx].name + "」是玩家手动添加的，AI 不能删除。" };
    var removed = list.splice(idx, 1)[0];
    return { success: true, message: "已删除技能「" + removed.name + "」。", data: removed };
  });
};

exports.manage_custom_table = function (params) {
  params = params || {};
  return runWithLock(false, function (data) {
    var rawAct = String(params.action || "").trim().toLowerCase();
    var hasRowSignal = (params.values !== undefined && params.values !== null) || (params.row_id !== undefined && params.row_id !== null && String(params.row_id).trim() !== "");
    var act = rawAct;
    if (rawAct === "add" || rawAct === "create") act = hasRowSignal ? "add_row" : "add_table";
    else if (rawAct === "update" || rawAct === "edit" || rawAct === "modify") act = hasRowSignal ? "update_row" : "update_table";
    else if (rawAct === "remove" || rawAct === "delete") act = (params.row_id ? "remove_row" : "remove_table");

    if (act !== "add_table" && act !== "update_table" && act !== "remove_table" && act !== "add_row" && act !== "update_row" && act !== "remove_row") {
      return { success: false, message: "action 必须为 add_table / update_table / remove_table / add_row / update_row / remove_row" };
    }

    var list = data.custom_tables;

    if (act === "add_table") {
      var name = params.name != null ? String(params.name).trim() : "";
      if (!name) return { success: false, message: "建表时 name 不能为空" };
      var names = parseCustomColumnNames(params.columns);
      if (!names.length) return { success: false, message: "columns 至少需要一列" };
      var existIdx = findByIdOrField(list, name, "name");
      if (existIdx >= 0) {
        return { success: false, message: "表格「" + name + "」已存在（" + list[existIdx].id + "），请用 update_table 或 add_row" };
      }
      var cols = [];
      for (var ci = 0; ci < names.length; ci++) cols.push({ id: "col_" + (ci + 1), name: names[ci] });
      var rec = {
        id: params.table_id ? String(params.table_id).trim() : nextId("tbl", list, 3),
        name: name,
        columns: cols,
        rows: [],
        updated_at: nowStr()
      };
      list.push(rec);
      return { success: true, message: "已新建自定义表格「" + rec.name + "」（" + rec.id + "，共 " + cols.length + " 列）。", data: rec };
    }

    var tIdx = findByIdOrField(list, params.table_id || params.name, "name");
    if (tIdx < 0) return { success: false, message: "未找到自定义表格: " + String(params.table_id || params.name || "") };
    var table = list[tIdx];

    if (act === "update_table") {
      if (table.by_player === true) return { success: false, message: "表格「" + table.name + "」是玩家手动创建的，AI 不能修改。如需调整请让玩家在界面里编辑。" };
      if (params.name != null && String(params.name).trim() !== "") {
        var nn = String(params.name).trim();
        for (var n = 0; n < list.length; n++) {
          if (n !== tIdx && String(list[n].name) === nn) return { success: false, message: "表格名已存在: " + nn };
        }
        table.name = nn;
      }
      if (params.columns !== undefined && params.columns !== null && String(params.columns).trim() !== "") {
        var names2 = parseCustomColumnNames(params.columns);
        if (!names2.length) return { success: false, message: "columns 至少需要一列" };
        var oldCols = Array.isArray(table.columns) ? table.columns : [];
        var oldIdByName = {};
        var maxCol = 0;
        for (var oc = 0; oc < oldCols.length; oc++) {
          oldIdByName[oldCols[oc].name] = oldCols[oc].id;
          var m = /^col_(\d+)$/.exec(String(oldCols[oc].id || ""));
          if (m) { var numc = parseInt(m[1], 10); if (numc > maxCol) maxCol = numc; }
        }
        var newCols = [];
        var usedIds = {};
        for (var ni = 0; ni < names2.length; ni++) {
          var nid = oldIdByName[names2[ni]];
          if (!nid || usedIds[nid]) {
            maxCol++;
            nid = "col_" + maxCol;
            while (usedIds[nid]) { maxCol++; nid = "col_" + maxCol; }
          }
          usedIds[nid] = true;
          newCols.push({ id: nid, name: names2[ni] });
        }
        var oldRows = Array.isArray(table.rows) ? table.rows : [];
        for (var rr = 0; rr < oldRows.length; rr++) {
          var oldVals = oldRows[rr].values && typeof oldRows[rr].values === "object" ? oldRows[rr].values : {};
          var newVals = {};
          for (var nc = 0; nc < newCols.length; nc++) {
            var colName = newCols[nc].name;
            var oldId = oldIdByName[colName];
            var val = (oldId && oldVals[oldId] !== undefined) ? oldVals[oldId] : oldVals[colName];
            if (val !== undefined && val !== null) newVals[newCols[nc].id] = String(val).trim();
          }
          oldRows[rr].values = newVals;
        }
        table.columns = newCols;
      }
      table.updated_at = nowStr();
      return { success: true, message: "已更新表格「" + table.name + "」。", data: table };
    }

    if (act === "remove_table") {
      if (table.by_player === true) return { success: false, message: "表格「" + table.name + "」是玩家手动创建的，AI 不能删除。" };
      var removedTb = list.splice(tIdx, 1)[0];
      return { success: true, message: "已删除表格「" + removedTb.name + "」。", data: removedTb };
    }

    if (!Array.isArray(table.rows)) table.rows = [];
    var rows = table.rows;

    if (act === "add_row") {
      var parsed = parseCustomRowValues(table, params.values);
      if (!parsed.ok) return { success: false, message: parsed.error };
      var rowRec = {
        id: params.row_id ? String(params.row_id).trim() : nextId("row", rows, 3),
        values: parsed.values
      };
      rows.push(rowRec);
      table.updated_at = nowStr();
      return { success: true, message: "已向表格「" + table.name + "」添加行（" + rowRec.id + "）。", data: rowRec };
    }

    var rowId = params.row_id != null ? String(params.row_id).trim() : "";
    if (!rowId) return { success: false, message: act + " 必须提供 row_id" };
    var rIdx = findByIdOrField(rows, rowId);
    if (rIdx < 0) return { success: false, message: "未找到行记录: " + rowId };

    if (act === "update_row") {
      var parsed2 = parseCustomRowValues(table, params.values);
      if (!parsed2.ok) return { success: false, message: parsed2.error };
      var targetRow = rows[rIdx];
      if (targetRow.by_player === true) return { success: false, message: "表格「" + table.name + "」的这一行是玩家手动添加的，AI 不能修改。" };
      if (!targetRow.values || typeof targetRow.values !== "object") targetRow.values = {};
      for (var key in parsed2.values) {
        if (Object.prototype.hasOwnProperty.call(parsed2.values, key)) targetRow.values[key] = parsed2.values[key];
      }
      table.updated_at = nowStr();
      return { success: true, message: "已更新表格「" + table.name + "」行（" + rowId + "）。", data: targetRow };
    }

    if (rows[rIdx].by_player === true) return { success: false, message: "表格「" + table.name + "」的这一行是玩家手动添加的，AI 不能删除。" };
    var removedRow = rows.splice(rIdx, 1)[0];
    table.updated_at = nowStr();
    return { success: true, message: "已删除表格「" + table.name + "」行（" + rowId + "）。", data: removedRow };
  });
};

exports.get_system_status = function () {
  return runWithLock(false, function (data) {
    var expiredNow = expireOverdue(data);
    var skipSave = expiredNow.length === 0;

    var pending = [];
    var completed = [];
    var expired = [];
    var failed = [];
    var mainTasks = [];
    var sideTasks = [];
    var availableTasks = [];
    for (var i = 0; i < data.tasks.length; i++) {
      var t = data.tasks[i];
      if (t.status === "pending") pending.push(t);
      else if (t.status === "completed") completed.push(t);
      else if (t.status === "expired") expired.push(t);
      else if (t.status === "failed") failed.push(t);

      if (t.type === "side") sideTasks.push(t);
      else if (t.type === "available") availableTasks.push(t);
      else if (t.type === "main" || !t.type) mainTasks.push(t);
    }

    var totalProps = 0;
    for (var p = 0; p < data.props.length; p++) totalProps += Number(data.props[p].quantity) || 0;

    var w = data.world;
    var u = data.user || defaultUser();
    var curName = currencyOf(w);
    var unit = unitOf(w);

    return {
      success: true,
      skipSave: skipSave,
      message: "【" + w.system_name + "】题材：" + (w.genre || "未定") + "｜剧情时间：" + w.story_time + unit + (w.story_label ? "「" + w.story_label + "」" : "") +
        "｜" + curName + "：" + data.points +
        "｜主角：" + (u.name || "未设定") + "（" + (u.status || "未设定") + "）" +
        "｜主角名单 " + (data.protagonists || []).length + " 位" +
        "｜进行中任务 " + pending.length + " 项（已完成 " + completed.length + " / 已过期 " + expired.length + "）" +
        "｜背包道具 " + data.props.length + " 种（共 " + totalProps + " 个）｜商城 " + data.shop_items.length + " 件｜资源 " + data.resources.length + " 种" +
        "｜档案：角色 " + data.characters.length + " / 身体 " + data.body_states.length + " / 物品 " + data.important_items.length + " / 技能 " + data.skills.length + " / 自定义表 " + data.custom_tables.length + "。",
      data: {
        world: w,
        user: u,
        protagonists: data.protagonists,
        directives: data.directives,
        resources: data.resources,
        resource_ledger: data.resource_ledger,
        characters: data.characters,
        important_items: data.important_items,
        body_states: data.body_states,
        skills: data.skills,
        custom_tables: data.custom_tables,
        points: data.points,
        points_name: w.points_name,
        tasks: data.tasks,
        task_types: data.task_types,
        prop_categories: data.prop_categories,
        props: data.props,
        shop_items: data.shop_items,
        ledger: data.ledger,
        stats: {
          points: data.points,
          total_earned: data.stats_totals.earned,
          total_spent: data.stats_totals.spent,
          total_tasks: data.tasks.length,
          pending_count: pending.length,
          completed_count: completed.length,
          expired_count: expired.length,
          failed_count: failed.length,
          main_count: mainTasks.length,
          side_count: sideTasks.length,
          available_count: availableTasks.length,
          task_types_count: (data.task_types || []).length,
          user_equipment_count: (u.equipment || []).length,
          user_used_props_count: (u.used_props || []).length,
          protagonists_count: (data.protagonists || []).length,
          directives_count: data.directives.length,
          resources_count: data.resources.length,
          characters_count: data.characters.length,
          important_items_count: data.important_items.length,
          body_states_count: data.body_states.length,
          skills_count: data.skills.length,
          custom_tables_count: data.custom_tables.length,
          props_count: data.props.length,
          props_total_quantity: totalProps,
          shop_items_count: data.shop_items.length
        }
      }
    };
  });
};
