// 星尘系统 4.0 · 全功能响应式双主题前端（含卡片/表格双视图档案与 AI 定制设定中心）
var html = `<!DOCTYPE html>
<html lang='zh-CN'>
<head>
<meta charset='utf-8'>
<meta name='viewport' content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover'>
<title>系统</title>
<style>
:root {
  --bg: #F6F0E4;
  --bg2: #EADCC5;
  --bg3: #FBF7EE;
  --card: rgba(255, 252, 246, 0.86);
  --card2: rgba(255, 252, 246, 0.60);
  --ink: #1B2230;
  --ink2: #555F70;
  --ink3: #8890A0;
  --line: rgba(27, 34, 48, 0.11);
  --accent: #B4602A;
  --accent2: #1F6E69;
  --gold: #A87B22;
  --good: #2E7D5B;
  --bad: #B53D3D;
  --glow: rgba(255, 255, 255, 0.88);
  --shadow: 0 10px 28px rgba(93, 64, 28, 0.09);
  --glass: blur(16px) saturate(135%);
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0B111D;
    --bg2: #131B2E;
    --bg3: #101727;
    --card: rgba(21, 29, 46, 0.82);
    --card2: rgba(26, 36, 56, 0.58);
    --ink: #F1E9D8;
    --ink2: #ABB5C7;
    --ink3: #7A8499;
    --line: rgba(241, 233, 216, 0.13);
    --accent: #E3A458;
    --accent2: #6FD4C4;
    --gold: #F0C877;
    --good: #6ED2A1;
    --bad: #F08C8C;
    --glow: rgba(120, 150, 220, 0.11);
    --shadow: 0 14px 34px rgba(0, 0, 0, 0.36);
  }
}
:root[data-theme="dark"] {
  --bg: #0B111D;
  --bg2: #131B2E;
  --bg3: #101727;
  --card: rgba(21, 29, 46, 0.82);
  --card2: rgba(26, 36, 56, 0.58);
  --ink: #F1E9D8;
  --ink2: #ABB5C7;
  --ink3: #7A8499;
  --line: rgba(241, 233, 216, 0.13);
  --accent: #E3A458;
  --accent2: #6FD4C4;
  --gold: #F0C877;
  --good: #6ED2A1;
  --bad: #F08C8C;
  --glow: rgba(120, 150, 220, 0.11);
  --shadow: 0 14px 34px rgba(0, 0, 0, 0.36);
}
:root[data-genre="xianxia"] { --accent: #2E7D6E; --accent2: #B08A3E; --gold: #B08A3E; }
:root[data-genre="romance"] { --accent: #C84B73; --accent2: #8E4A7E; --gold: #C77A5A; }
:root[data-genre="fantasy"] { --accent: #7B5CD6; --accent2: #2E8FA8; --gold: #C9A24A; }
:root[data-genre="modern"] { --accent: #2F6FAD; --accent2: #3D7A74; --gold: #B5892E; }

* { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; outline: none; }
button, input, textarea, select { font-family: inherit; }
html { background: var(--bg); width: 100%; max-width: 100%; overflow-x: hidden; }
body {
  color: var(--ink);
  font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  min-height: 100vh;
  padding: 12px 13px 64px;
  font-size: 13px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}
#bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(circle at 12% 8%, var(--glow), transparent 42%),
    radial-gradient(circle at 88% 12%, rgba(180, 96, 42, 0.14), transparent 40%),
    radial-gradient(circle at 72% 94%, rgba(31, 110, 105, 0.14), transparent 46%),
    linear-gradient(160deg, var(--bg3), var(--bg) 55%, var(--bg2));
}
.topbar { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px; }
.issue { font-size: 9.5px; font-weight: 800; letter-spacing: 1.5px; color: var(--ink3); text-transform: uppercase; }
.top-actions { display: flex; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
.chip {
  border: 1px solid var(--line);
  background: var(--card2);
  -webkit-backdrop-filter: var(--glass);
  backdrop-filter: var(--glass);
  color: var(--ink2);
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
}
.chip:active { transform: scale(0.96); }
.chip.warn { color: var(--bad); }

.hero { display: flex; gap: 10px; margin-bottom: 11px; }
.hero-left {
  flex: 1;
  min-width: 0;
  background: var(--card);
  -webkit-backdrop-filter: var(--glass);
  backdrop-filter: var(--glass);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 13px 14px;
  box-shadow: var(--shadow);
}
.hero-eyebrow { font-size: 9.5px; letter-spacing: 1.5px; font-weight: 800; color: var(--ink3); display: flex; justify-content: space-between; align-items: center; }
.hero-title { font-size: 19px; font-weight: 900; letter-spacing: -0.4px; margin-top: 3px; word-break: break-word; }
.hero-sub { font-size: 11px; color: var(--ink2); margin-top: 5px; display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
.hero-right {
  width: 114px;
  flex-shrink: 0;
  border-radius: 18px;
  padding: 12px;
  background: var(--ink);
  color: var(--bg3);
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-shadow: var(--shadow);
  cursor: pointer;
}
.hero-label { font-size: 8.5px; font-weight: 800; letter-spacing: 1.1px; opacity: 0.68; }
.hero-num { font-size: 26px; font-weight: 900; line-height: 1.08; letter-spacing: -0.8px; font-variant-numeric: tabular-nums; margin-top: 2px; word-break: break-all; }
.hero-active { font-size: 9.5px; font-weight: 800; letter-spacing: 0.8px; opacity: 0.78; margin-top: 4px; }

.tabs {
  display: flex;
  gap: 3px;
  padding: 4px;
  border-radius: 15px;
  background: var(--card);
  -webkit-backdrop-filter: var(--glass);
  backdrop-filter: var(--glass);
  border: 1px solid var(--line);
  margin-bottom: 11px;
  position: sticky;
  top: 6px;
  z-index: 40;
  box-shadow: var(--shadow);
}
.tab {
  flex: 1;
  border: none;
  background: transparent;
  padding: 8px 2px;
  border-radius: 11px;
  font-size: 11px;
  font-weight: 800;
  color: var(--ink2);
  cursor: pointer;
  white-space: nowrap;
}
.tab.active { background: var(--ink); color: var(--bg3); }
.tab-dot {
  display: inline-block;
  min-width: 14px;
  height: 14px;
  line-height: 14px;
  border-radius: 999px;
  padding: 0 4px;
  background: var(--accent);
  color: #FFFFFF;
  font-size: 9px;
  margin-left: 2px;
  vertical-align: 1px;
}

.panel { display: none; }
.panel.active { display: block; animation: panelIn 0.18s ease; }
@keyframes panelIn { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: none; } }

.card {
  background: var(--card);
  -webkit-backdrop-filter: var(--glass);
  backdrop-filter: var(--glass);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 14px;
  margin-bottom: 11px;
  box-shadow: var(--shadow);
}
.card-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px; }
.eyebrow { font-size: 9px; font-weight: 800; letter-spacing: 1.5px; color: var(--ink3); text-transform: uppercase; }
.card-title { font-size: 16px; font-weight: 900; letter-spacing: -0.2px; margin-top: 1px; }
.meta { font-size: 10px; font-weight: 800; letter-spacing: 0.6px; color: var(--ink2); font-variant-numeric: tabular-nums; }
.card-tools { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }

.icon-btn {
  border: 1px solid var(--line);
  background: var(--card2);
  color: var(--ink2);
  border-radius: 999px;
  padding: 3px 9px;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
.icon-btn:active { transform: scale(0.95); }
.icon-btn.danger { color: var(--bad); border-color: rgba(181, 61, 61, 0.25); }
.icon-btn.accent { background: var(--accent); color: #FFF; border-color: var(--accent); }

.search-bar {
  width: 100%;
  border: 1px solid var(--line);
  background: var(--card2);
  border-radius: 11px;
  padding: 7px 11px;
  font-size: 12px;
  color: var(--ink);
  margin-bottom: 8px;
}
.fchips { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 6px; }
.fchips::-webkit-scrollbar { display: none; }
.fchip {
  flex-shrink: 0;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--ink2);
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 10.5px;
  font-weight: 700;
  cursor: pointer;
}
.fchip.active { background: var(--accent2); border-color: var(--accent2); color: #FFFFFF; }
.fchip-add { border-style: dashed; color: var(--accent); }

.row { padding: 12px 0; border-top: 1px solid var(--line); }
.row-top { display: flex; justify-content: space-between; gap: 10px; align-items: flex-start; }
.row-left { display: flex; gap: 10px; min-width: 0; flex: 1; }
.code-col { flex-shrink: 0; display: flex; flex-direction: column; gap: 4px; align-items: flex-start; min-width: 52px; }
.code { font-size: 11.5px; font-weight: 900; color: var(--accent); font-variant-numeric: tabular-nums; }
.type-tag { font-size: 9px; font-weight: 800; color: var(--accent2); border: 1px solid var(--accent2); border-radius: 999px; padding: 1px 6px; white-space: nowrap; }
.reward { font-size: 10px; font-weight: 800; color: var(--gold); background: rgba(168, 123, 34, 0.10); border-radius: 999px; padding: 2px 7px; display: inline-block; margin-top: 4px; }
.row-title { font-size: 13.5px; font-weight: 800; line-height: 1.35; word-break: break-word; }
.row-desc { font-size: 11.5px; color: var(--ink2); margin-top: 3px; white-space: pre-wrap; word-break: break-word; }
.row-note { font-size: 11px; color: var(--ink2); margin-top: 5px; padding-left: 8px; border-left: 2px solid var(--accent); word-break: break-word; }
.row-time { font-size: 10.5px; font-weight: 700; color: var(--accent); margin-top: 4px; }
.row-time.over { color: var(--bad); }
.row-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
.row-actions { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }
.row-meta { font-size: 10px; color: var(--ink3); font-variant-numeric: tabular-nums; }

.st { display: inline-block; font-size: 9.5px; font-weight: 800; padding: 2px 8px; border-radius: 999px; white-space: nowrap; flex-shrink: 0; }
.st-pending { color: var(--accent2); border: 1px solid var(--accent2); }
.st-completed { color: var(--bg3); background: var(--good); border: 1px solid var(--good); }
.st-expired, .st-failed { color: var(--bad); border: 1px dotted var(--bad); }

.btn {
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 6px 13px;
  font-size: 11.5px;
  font-weight: 800;
  cursor: pointer;
}
.btn:disabled { opacity: 0.4; cursor: default; }
.btn-primary { background: var(--accent); color: #FFFFFF; }
.btn-good { background: var(--good); color: #FFFFFF; }
.btn-ink { background: var(--ink); color: var(--bg3); }
.btn-line { background: transparent; border-color: var(--line); color: var(--ink2); }
.btn-danger { background: transparent; border-color: rgba(181, 61, 61, 0.35); color: var(--bad); }
.btn-sm { padding: 3.5px 10px; font-size: 10.5px; }

.drawer { padding: 0; overflow: hidden; }
.drawer-head { width: 100%; background: transparent; border: none; display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; cursor: pointer; color: var(--ink); }
.drawer-body { display: none; padding: 0 14px 10px; }
.drawer.open .drawer-body { display: block; }

.cat-tag {
  display: inline-block;
  font-size: 9px;
  font-weight: 800;
  color: var(--accent2);
  border: 1px solid var(--accent2);
  border-radius: 999px;
  padding: 1px 6px;
  margin-left: 5px;
  vertical-align: 1px;
}

/* 道具与商城 */
.prop-row, .shop-item { display: flex; gap: 11px; padding: 12px 0; border-top: 1px solid var(--line); align-items: flex-start; }
.prop-icon, .shop-icon, .res-icon, .equip-icon {
  width: 40px; height: 40px; flex-shrink: 0; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; font-size: 20px;
  background: rgba(180, 96, 42, 0.11);
}
.shop-icon, .res-icon, .equip-icon { background: rgba(31, 110, 105, 0.12); }
.item-main { flex: 1; min-width: 0; }
.item-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.item-name { font-size: 13.5px; font-weight: 800; word-break: break-word; }
.item-effect { font-size: 11.5px; font-weight: 700; color: var(--accent); margin-top: 2px; word-break: break-word; }
.item-desc { font-size: 11px; color: var(--ink2); margin-top: 2px; word-break: break-word; }
.item-req { font-size: 10.5px; font-weight: 700; color: var(--ink2); margin-top: 3px; }
.item-req.lack { color: var(--bad); }
.item-foot { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 8px; flex-wrap: wrap; }
.prop-qty { font-size: 10.5px; font-weight: 900; color: var(--ink); background: var(--card2); border: 1px solid var(--line); border-radius: 999px; padding: 1px 8px; white-space: nowrap; }
.price { font-size: 16px; font-weight: 900; color: var(--accent); font-variant-numeric: tabular-nums; }
.price small { font-size: 10px; margin-left: 2px; font-weight: 700; }
.stock { font-size: 10px; font-weight: 700; color: var(--ink3); margin-left: 6px; }

/* 资源页 */
.balance { background: var(--ink); color: var(--bg3); border-color: transparent; }
.balance .eyebrow { color: inherit; opacity: 0.65; }
.balance-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
.balance-num { font-size: 38px; font-weight: 900; letter-spacing: -1.2px; line-height: 1.05; font-variant-numeric: tabular-nums; margin-top: 4px; }
.balance-sub { font-size: 11px; opacity: 0.75; margin-top: 3px; }
.stat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 13px; padding-top: 11px; border-top: 1px solid rgba(128, 128, 128, 0.32); }
.stat-num { font-size: 17px; font-weight: 900; font-variant-numeric: tabular-nums; }
.stat-label { font-size: 9.5px; opacity: 0.68; margin-top: 1px; }
.res-row { display: flex; align-items: flex-start; gap: 10px; padding: 11px 0; border-top: 1px solid var(--line); }
.res-body { flex: 1; min-width: 0; }
.res-amount { font-size: 16px; font-weight: 900; font-variant-numeric: tabular-nums; white-space: nowrap; }
.led { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 9px 0; border-top: 1px solid var(--line); }
.led-reason { font-size: 12px; font-weight: 700; word-break: break-word; }
.led-time { font-size: 10px; color: var(--ink3); margin-top: 1px; }
.led-amt { font-size: 14px; font-weight: 900; font-variant-numeric: tabular-nums; white-space: nowrap; }
.led-amt.in { color: var(--good); }
.led-amt.out { color: var(--bad); }

/* 05 档案页：主角、装备、卡片/表格双视图 */
.user-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.u-field { background: var(--card2); border: 1px solid var(--line); border-radius: 13px; padding: 9px 11px; min-width: 0; }
.u-field.wide { grid-column: span 2; }
.u-label { font-size: 9.5px; font-weight: 800; color: var(--ink3); }
.u-value { font-size: 13px; font-weight: 800; margin-top: 2px; word-break: break-word; }
.u-notes { margin-top: 8px; font-size: 11.5px; color: var(--ink2); word-break: break-word; white-space: pre-wrap; padding: 8px 10px; background: var(--card2); border-radius: 11px; }
.u-notes:empty { display: none; }
.hero-head { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding-top: 9px; border-top: 1px dashed var(--line); }
.hero-list { margin-top: 2px; }
.hero-card { background: var(--card2); border: 1px solid var(--line); border-radius: 14px; padding: 10px 11px; margin-top: 8px; }
.hero-card.cur { border-color: var(--accent); }
.hero-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 8px; }
.hero-name { font-size: 13.5px; font-weight: 800; word-break: break-word; }
.hero-name .cat-tag { margin-left: 6px; }
.hero-card .u-field { padding: 7px 9px; }
.dossier-bar { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 10px; }
.dossier-card {
  background: var(--card2);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 11px 12px;
  margin-top: 8px;
}
.dc-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-bottom: 6px; }
.dc-title { font-size: 13.5px; font-weight: 900; color: var(--ink); word-break: break-word; }
.dc-sub { font-size: 10.5px; font-weight: 700; color: var(--accent2); margin-left: 6px; }
.dc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; }
.dc-item { font-size: 11.5px; line-height: 1.4; word-break: break-word; }
.dc-item.full { grid-column: span 2; }
.dc-k { font-size: 10px; font-weight: 800; color: var(--ink3); margin-right: 4px; }
.dc-v { color: var(--ink); font-weight: 600; }

.table-wrap { overflow-x: auto; -webkit-overflow-scrolling: touch; margin-top: 8px; border: 1px solid var(--line); border-radius: 12px; }
.info-table { border-collapse: collapse; width: max-content; min-width: 100%; font-size: 11px; }
.info-table th, .info-table td { border-bottom: 1px solid var(--line); border-right: 1px solid var(--line); padding: 7px 9px; text-align: left; vertical-align: top; min-width: 84px; max-width: 220px; word-break: break-word; }
.info-table th { background: var(--card2); font-size: 10px; font-weight: 800; color: var(--ink2); white-space: nowrap; }
.info-table tr:last-child td { border-bottom: none; }
.info-table th:last-child, .info-table td:last-child { border-right: none; }
.info-table td:first-child { font-weight: 800; }
.info-table .act-col { min-width: 74px; white-space: nowrap; }
.info-table .empty-cell { text-align: center; color: var(--ink3); padding: 16px 10px; }
.add-table-btn { width: 100%; border: 1.5px dashed var(--line); background: transparent; color: var(--ink2); border-radius: 15px; padding: 12px; font-size: 12px; font-weight: 800; cursor: pointer; margin-bottom: 11px; }

/* 06 设定与 AI 导演台 */
.form-tip { font-size: 11.5px; color: var(--ink2); line-height: 1.55; margin-bottom: 8px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.field-box { display: flex; flex-direction: column; gap: 3px; margin-top: 6px; }
.field-box.wide { grid-column: span 2; }
.field-label { font-size: 10px; font-weight: 800; color: var(--ink2); letter-spacing: 0.4px; }
.form-input, .form-textarea, .form-select {
  width: 100%;
  border: 1px solid var(--line);
  background: var(--card2);
  border-radius: 11px;
  padding: 8px 10px;
  font-size: 12.5px;
  color: var(--ink);
}
.form-textarea { min-height: 68px; resize: vertical; }
.form-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 10px; flex-wrap: wrap; }

.dir-row { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 9px 0; border-top: 1px solid var(--line); }
.dir-row.off { opacity: 0.52; }
.dir-badge { font-size: 9.5px; font-weight: 800; padding: 2px 7px; border-radius: 999px; background: rgba(31, 110, 105, 0.14); color: var(--accent2); white-space: nowrap; flex-shrink: 0; }
.dir-badge.ai-badge { background: rgba(176, 106, 30, 0.16); color: #9a5a12; }
.dir-text { font-size: 12px; font-weight: 700; flex: 1; min-width: 0; word-break: break-word; }
.dir-text.off { text-decoration: line-through; color: var(--ink3); }
.cat-note { display: block; font-size: 11px; font-weight: 500; color: var(--ink2); margin-top: 2px; word-break: break-word; }

.stepper { display: inline-flex; align-items: center; gap: 8px; margin: 8px 0; }
.step-btn { width: 30px; height: 30px; border-radius: 999px; border: 1px solid var(--line); background: var(--card2); color: var(--ink); font-size: 16px; font-weight: 900; cursor: pointer; }
.step-val { min-width: 36px; text-align: center; font-size: 15px; font-weight: 900; }

.empty { padding: 20px 8px 16px; text-align: center; font-size: 12px; color: var(--ink3); border-top: 1px solid var(--line); }

.mask {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 100;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(10, 12, 18, 0.48);
  -webkit-backdrop-filter: blur(4px);
  backdrop-filter: blur(4px);
}
.mask.active { display: flex; }
.modal {
  width: 100%;
  max-width: 380px;
  max-height: 86vh;
  overflow-y: auto;
  background: var(--bg3);
  border: 1px solid var(--line);
  border-radius: 20px;
  padding: 16px 15px 14px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}
.m-eyebrow { font-size: 9px; font-weight: 800; letter-spacing: 1.5px; color: var(--ink3); }
.m-title { font-size: 16.5px; font-weight: 900; margin-top: 2px; word-break: break-word; }
.m-sub { font-size: 11.5px; color: var(--ink2); margin: 5px 0 8px; word-break: break-word; white-space: pre-wrap; }
.m-label { display: block; font-size: 10.5px; font-weight: 700; color: var(--ink2); margin: 8px 0 3px; }
.m-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 13px; flex-wrap: wrap; }
.prompt-preview { margin: 4px 0; padding: 9px 11px; border: 1px solid var(--line); border-radius: 11px; background: var(--card2); color: var(--ink2); font-size: 10.5px; line-height: 1.5; white-space: pre-wrap; word-break: break-word; max-height: 180px; overflow-y: auto; }
.prompt-check { display: flex; align-items: center; gap: 7px; font-size: 11.5px; color: var(--ink2); margin-top: 9px; }

.toast {
  position: fixed;
  left: 50%;
  bottom: 22px;
  transform: translateX(-50%);
  background: rgba(18, 20, 26, 0.90);
  color: #FFFFFF;
  font-size: 12px;
  padding: 8px 16px;
  border-radius: 999px;
  z-index: 200;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.18s ease;
  max-width: 88%;
  text-align: center;
}
.toast.show { opacity: 1; }
</style>
</head>
<body>
<div id='bg'></div>
<div class='topbar'>
  <span class='issue' id='issue-date'>STARDUST · 4.0</span>
  <div class='top-actions'>
    <button type='button' class='chip' id='btn-prompt'>提示词</button>
    <button type='button' class='chip' id='btn-theme'>☾ 夜间</button>
    <button type='button' class='chip' id='btn-refresh'>同步</button>
  </div>
</div>

<header class='hero'>
  <div class='hero-left'>
    <div class='hero-eyebrow'>
      <span><span id='hero-genre'></span>STORY SYSTEM</span>
      <button type='button' class='icon-btn' data-action='jump-settings'>⚙ 设定</button>
    </div>
    <div class='hero-title' id='hero-sysname'>系统</div>
    <div class='hero-sub'>
      <span>剧情时间 · 第 <b id='hero-time'>0</b><span id='hero-unit'>天</span>「<span id='hero-label'>未定</span>」</span>
      <button type='button' class='icon-btn' id='btn-open-time'>+推进</button>
    </div>
  </div>
  <div class='hero-right' id='hero-balance-box' title='点击调整余额'>
    <div class='hero-label'>BALANCE / <span id='hero-cur'>积分</span></div>
    <div class='hero-num' id='hdr-points'>0</div>
    <div class='hero-active' id='hdr-active'>进行中 0</div>
  </div>
</header>

<nav class='tabs'>
  <button type='button' class='tab active' id='tab-tasks' data-tab='panel-tasks'>01 任务</button>
  <button type='button' class='tab' id='tab-props' data-tab='panel-props'>02 道具</button>
  <button type='button' class='tab' id='tab-shop' data-tab='panel-shop'>03 商城</button>
  <button type='button' class='tab' id='tab-points' data-tab='panel-points'>04 资源</button>
  <button type='button' class='tab' id='tab-me' data-tab='panel-me'>05 档案</button>
  <button type='button' class='tab' id='tab-custom' data-tab='panel-custom'>06 设定</button>
</nav>

<!-- 01 任务 -->
<section class='panel active' id='panel-tasks'>
  <div class='card'>
    <div class='card-head'>
      <div><div class='eyebrow'>01 / TASKS</div><div class='card-title'>任务委托</div></div>
      <div class='card-tools'>
        <span class='meta' id='tasks-meta'>0 进行中</span>
        <button type='button' class='icon-btn accent' data-action='open-task-modal'>＋ 发布</button>
      </div>
    </div>
    <input class='search-bar' id='task-search' placeholder='搜索任务标题或内容…'>
    <div class='fchips' id='task-filters'>
      <button type='button' class='fchip active' data-filter='all'>全部</button>
      <button type='button' class='fchip' data-filter='main'>主线</button>
      <button type='button' class='fchip' data-filter='side'>支线</button>
      <button type='button' class='fchip' data-filter='available'>可接取</button>
    </div>
    <div id='tasks-list'></div>
  </div>
  <div class='card drawer' id='drawer-done'>
    <button type='button' class='drawer-head' id='drawer-done-head'>
      <span class='eyebrow'>ARCHIVE · 已完成 / 已过期任务</span>
      <span class='meta' id='done-count'>0</span>
    </button>
    <div class='drawer-body'>
      <div class='form-actions' style='margin-top:0;margin-bottom:6px'>
        <button type='button' class='icon-btn danger' data-action='clear-archived-tasks'>清空归档任务</button>
      </div>
      <div id='done-list'></div>
    </div>
  </div>
</section>

<!-- 02 道具 -->
<section class='panel' id='panel-props'>
  <div class='card'>
    <div class='card-head'>
      <div><div class='eyebrow'>02 / INVENTORY</div><div class='card-title'>道具背包</div></div>
      <div class='card-tools'>
        <span class='meta' id='props-meta'>0 种</span>
        <button type='button' class='icon-btn accent' data-action='open-prop-modal'>＋ 新增</button>
      </div>
    </div>
    <input class='search-bar' id='prop-search' placeholder='搜索道具名称、分类或效果…'>
    <div class='fchips' id='prop-cats'></div>
    <div id='props-list'></div>
  </div>
</section>

<!-- 03 商城 -->
<section class='panel' id='panel-shop'>
  <div class='card'>
    <div class='card-head'>
      <div><div class='eyebrow'>03 / SHOP</div><div class='card-title'>系统商城</div></div>
      <div class='card-tools'>
        <span class='meta' id='shop-meta'>0 件</span>
        <button type='button' class='icon-btn accent' data-action='open-shop-modal'>＋ 上架</button>
      </div>
    </div>
    <input class='search-bar' id='shop-search' placeholder='搜索商品名称、分类或效果…'>
    <div class='fchips' id='shop-cats'></div>
    <div id='shop-list'></div>
  </div>
</section>

<!-- 04 资源 -->
<section class='panel' id='panel-points'>
  <div class='card balance'>
    <div class='balance-top'>
      <div>
        <div class='eyebrow'>04 / CURRENCY &amp; RESOURCES</div>
        <div class='balance-num' id='pts-big'>0</div>
        <div class='balance-sub'>当前可用 <span id='pts-name'>积分</span></div>
      </div>
      <button type='button' class='chip' style='color:#FFF;background:rgba(255,255,255,0.16);border-color:rgba(255,255,255,0.25)' data-action='open-adjust-points'>± 调整余额</button>
    </div>
    <div class='stat-row'>
      <div><div class='stat-num' id='stat-earned'>0</div><div class='stat-label'>累计获得</div></div>
      <div><div class='stat-num' id='stat-spent'>0</div><div class='stat-label'>累计消耗</div></div>
      <div><div class='stat-num' id='stat-done'>0</div><div class='stat-label'>完成任务</div></div>
    </div>
  </div>

  <div class='card'>
    <div class='card-head'>
      <div><div class='eyebrow'>CUSTOM RESOURCES</div><div class='card-title'>特殊资源</div></div>
      <div class='card-tools'>
        <span class='meta' id='res-meta'>0 种</span>
        <button type='button' class='icon-btn accent' data-action='open-res-modal'>＋ 新增</button>
      </div>
    </div>
    <div id='res-list'></div>
  </div>

  <div class='card drawer' id='drawer-ledger'>
    <button type='button' class='drawer-head' id='drawer-ledger-head'>
      <span class='eyebrow'>LEDGER · 货币与资源流水（最近 100 条）</span>
      <span class='meta' id='ledger-meta'>0 条</span>
    </button>
    <div class='drawer-body'>
      <div class='form-actions' style='margin-top:0;margin-bottom:6px'>
        <button type='button' class='icon-btn danger' data-action='clear-ledgers'>清空流水记录</button>
      </div>
      <div id='resled-list'></div>
      <div id='ledger-list'></div>
    </div>
  </div>
</section>

<!-- 05 档案 -->
<section class='panel' id='panel-me'>
  <div class='card'>
    <div class='card-head'>
      <div><div class='eyebrow'>05 / PROTAGONIST</div><div class='card-title'>主角信息</div></div>
      <div class='card-tools'>
        <span class='meta' id='me-updated'>—</span>
        <button type='button' class='icon-btn' data-action='open-user-modal'>✎ 编辑</button>
        <button type='button' class='icon-btn accent' data-action='add-protagonist'>＋添加主角</button>
      </div>
    </div>
    <div class='hero-head'>
      <span class='u-label'>主角名单（自动同步酒馆 User / 剧情建档）</span>
      <span class='meta' id='hero-count'>0 位</span>
    </div>
    <div class='hero-list' id='hero-list'></div>
  </div>

  <div class='card'>
    <div class='card-head'>
      <div><div class='eyebrow'>EQUIPMENT</div><div class='card-title'>穿戴装备</div></div>
      <div class='card-tools'>
        <span class='meta' id='equip-count'>0 件</span>
        <button type='button' class='icon-btn accent' data-action='open-equip-modal'>＋ 穿戴</button>
      </div>
    </div>
    <div id='equip-list'></div>
  </div>

  <div class='dossier-bar'>
    <div class='fchips' id='dossier-tabs' style='margin-bottom:0;flex:1'>
      <button type='button' class='fchip active' data-sec='all'>全部档案</button>
      <button type='button' class='fchip' data-sec='char'>角色</button>
      <button type='button' class='fchip' data-sec='body'>身体</button>
      <button type='button' class='fchip' data-sec='imp'>物品</button>
      <button type='button' class='fchip' data-sec='skill'>技能</button>
      <button type='button' class='fchip' data-sec='custom'>自定义表</button>
    </div>
    <button type='button' class='icon-btn' id='btn-view-mode'>☷ 表格视图</button>
  </div>

  <div class='card' id='sec-char'>
    <div class='card-head'>
      <div><div class='eyebrow'>CHARACTERS</div><div class='card-title'>角色特征表</div></div>
      <div class='card-tools'><span class='meta' id='char-count'>0</span><button type='button' class='icon-btn accent' data-action='open-record' data-type='char'>＋ 新增</button></div>
    </div>
    <div id='char-box'></div>
  </div>

  <div class='card' id='sec-body'>
    <div class='card-head'>
      <div><div class='eyebrow'>BODY STATES</div><div class='card-title'>身体状态表</div></div>
      <div class='card-tools'><span class='meta' id='body-count'>0</span><button type='button' class='icon-btn accent' data-action='open-record' data-type='body'>＋ 新增</button></div>
    </div>
    <div id='body-box'></div>
  </div>

  <div class='card' id='sec-imp'>
    <div class='card-head'>
      <div><div class='eyebrow'>IMPORTANT ITEMS</div><div class='card-title'>重要物品表</div></div>
      <div class='card-tools'><span class='meta' id='imp-count'>0</span><button type='button' class='icon-btn accent' data-action='open-record' data-type='imp'>＋ 新增</button></div>
    </div>
    <div id='imp-box'></div>
  </div>

  <div class='card' id='sec-skill'>
    <div class='card-head'>
      <div><div class='eyebrow'>SKILLS</div><div class='card-title'>人物技能表</div></div>
      <div class='card-tools'><span class='meta' id='skill-count'>0</span><button type='button' class='icon-btn accent' data-action='open-record' data-type='skill'>＋ 新增</button></div>
    </div>
    <div id='skill-box'></div>
  </div>

  <div id='sec-custom'>
    <div id='custom-tables'></div>
    <button type='button' class='add-table-btn' data-action='open-table-modal'>＋ 新建自定义档案表格</button>
  </div>

  <div class='card drawer' id='drawer-used'>
    <button type='button' class='drawer-head' id='drawer-used-head'>
      <span class='eyebrow'>USED PROPS · 已用道具记录</span>
      <span class='meta' id='used-count'>0</span>
    </button>
    <div class='drawer-body'>
      <div class='form-actions' style='margin-top:0;margin-bottom:6px'>
        <button type='button' class='icon-btn danger' data-action='clear-used-props'>清空记录</button>
      </div>
      <div id='used-list'></div>
    </div>
  </div>
</section>

<!-- 06 设定（重做：世界设定 + AI 导演指令池 + 存档备份） -->
<section class='panel' id='panel-custom'>
  <div class='card'>
    <div class='card-head'>
      <div><div class='eyebrow'>06 / WORLD CONFIG</div><div class='card-title'>系统与世界设定</div></div>
    </div>
    <div class='form-tip'>随时调整当前聊天的系统名称、题材货币与刷新机制（留空的项 AI 也会根据剧情自动设定）。</div>
    <div class='form-grid'>
      <div class='field-box'><label class='field-label'>系统名称</label><input class='form-input' id='cfg-sysname' placeholder='如 修仙系统'></div>
      <div class='field-box'><label class='field-label'>世界题材</label><input class='form-input' id='cfg-genre' placeholder='如 修仙 / 恋爱 / 奇幻'></div>
      <div class='field-box'><label class='field-label'>货币名称</label><input class='form-input' id='cfg-currency' placeholder='如 灵石 / 好感度'></div>
      <div class='field-box'><label class='field-label'>时间单位</label><input class='form-input' id='cfg-unit' placeholder='如 天 / 时辰 / 小时'></div>
      <div class='field-box'><label class='field-label'>当前剧情时间</label><input class='form-input' id='cfg-time' inputmode='decimal' placeholder='0'></div>
      <div class='field-box'><label class='field-label'>当前阶段标签</label><input class='form-input' id='cfg-label' placeholder='如 序章 / 炼气初期'></div>
      <div class='field-box'><label class='field-label'>界面主题风格</label>
        <select class='form-select' id='cfg-theme'>
          <option value='stardust'>星尘手账（默认）</option>
          <option value='xianxia'>修仙青玉</option>
          <option value='romance'>恋爱绯樱</option>
          <option value='fantasy'>奇幻秘境</option>
          <option value='modern'>现代都市</option>
        </select>
      </div>
      <div class='field-box'><label class='field-label'>商城/任务刷新周期（0=关）</label>
        <div style='display:flex;gap:6px'>
          <input class='form-input' id='cfg-shop-iv' inputmode='numeric' placeholder='商城 0' title='商城刷新周期'>
          <input class='form-input' id='cfg-task-iv' inputmode='numeric' placeholder='任务 0' title='任务池刷新周期'>
        </div>
      </div>
    </div>
    <div class='form-actions'>
      <button type='button' class='btn btn-primary' id='btn-save-world'>保存世界设定</button>
    </div>
  </div>

  <div class='card'>
    <div class='card-head'>
      <div><div class='eyebrow'>AI DIRECTOR</div><div class='card-title'>AI 生成定制指令</div></div>
      <span class='meta' id='dir-meta'>0 条生效</span>
    </div>
    <div class='form-tip'>无需手动填繁琐属性！在这里写一句话告诉 AI 你想要什么类型的道具、商品、任务或剧情规则，AI 会在后续剧情中自动按指令生成。</div>
    <div style='display:flex;gap:6px;margin-top:6px'>
      <select class='form-select' id='dir-scope' style='width:112px;flex-shrink:0'>
        <option value='prop'>道具方向</option>
        <option value='shop'>商城方向</option>
        <option value='task'>任务方向</option>
        <option value='rule'>剧情规则</option>
      </select>
      <input class='form-input' id='dir-content' placeholder='如：剑类法宝 / 日常潜行支线 / 失败有特殊惩罚'>
    </div>
    <div class='form-actions'>
      <button type='button' class='btn btn-line btn-sm' data-action='open-prompt-modal'>全局提示词与预览</button>
      <button type='button' class='btn btn-primary btn-sm' id='btn-add-directive'>＋ 添加定制指令</button>
    </div>
    <div id='dir-list'></div>
  </div>

  <div class='card'>
    <div class='card-head'>
      <div><div class='eyebrow'>DATA &amp; BACKUP</div><div class='card-title'>存档备份与重置</div></div>
    </div>
    <div class='form-tip'>每个聊天窗口拥有独立存档。可随时导出 JSON 备份，或将存档导入到其他聊天。</div>
    <div style='display:flex;gap:8px;flex-wrap:wrap;margin-top:8px'>
      <button type='button' class='btn btn-line btn-sm' data-action='export-json'>导出存档 JSON</button>
      <button type='button' class='btn btn-line btn-sm' data-action='open-import-json'>导入存档 JSON</button>
      <button type='button' class='btn btn-danger btn-sm' id='btn-reset'>清空系统数据</button>
      <button type='button' class='btn btn-line btn-sm' id='btn-clear-ai'>清空 AI生成</button>
    </div>
  </div>
</section>

<!-- 弹窗：时间推进 -->
<div class='mask' id='modal-time'><div class='modal'>
  <div class='m-eyebrow'>STORY TIME · 推进剧情时间</div>
  <div class='m-title'>推进时间</div>
  <label class='m-label'>推进量</label>
  <input class='form-input' id='time-delta' value='1' inputmode='decimal'>
  <label class='m-label'>新阶段标签（选填）</label>
  <input class='form-input' id='time-label' placeholder='不改可留空'>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-time'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-confirm-time'>确认推进</button>
  </div>
</div></div>

<!-- 弹窗：发布/编辑任务 -->
<div class='mask' id='modal-task'><div class='modal'>
  <div class='m-eyebrow'>TASK · 任务编辑</div>
  <div class='m-title' id='task-modal-title'>发布任务</div>
  <input type='hidden' id='edit-task-id'>
  <label class='m-label'>任务标题</label>
  <input class='form-input' id='f-task-title' placeholder='必填'>
  <div class='form-grid'>
    <div><label class='m-label'>类型</label><select class='form-select' id='f-task-type'><option value='main'>主线任务</option><option value='side'>支线任务</option><option value='available'>可接取任务</option></select></div>
    <div><label class='m-label'>货币奖励</label><input class='form-input' id='f-task-reward' inputmode='decimal' value='0'></div>
    <div><label class='m-label'>限时（0=不限）</label><input class='form-input' id='f-task-limit' inputmode='decimal' value='0'></div>
    <div><label class='m-label'>超时扣分惩罚</label><input class='form-input' id='f-task-penalty' inputmode='decimal' value='0'></div>
  </div>
  <label class='m-label'>额外资源奖励（如 灵草:2, 精液:3）</label>
  <input class='form-input' id='f-task-res' placeholder='选填'>
  <label class='m-label'>额外道具奖励（如 筑基丹:1）</label>
  <input class='form-input' id='f-task-props' placeholder='选填'>
  <label class='m-label'>任务说明</label>
  <textarea class='form-textarea' id='f-task-desc' placeholder='选填'></textarea>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-task'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-save-task'>保存任务</button>
  </div>
</div></div>

<!-- 弹窗：添加 / 编辑任务类型 -->
<div class='mask' id='modal-task-type'><div class='modal'>
  <div class='m-eyebrow'>TASK TYPE · 任务类型</div>
  <div class='m-title' id='tt-modal-title'>添加任务类型</div>
  <input type='hidden' id='edit-tt-id'>
  <label class='m-label'>类型名称</label>
  <input class='form-input' id='f-tt-name' placeholder='如 日常 / 悬赏 / 活动 / 恋爱'>
  <label class='m-label'>给 AI 的说明（这类任务一般是什么，选填）</label>
  <textarea class='form-textarea' id='f-tt-note' placeholder='如：每天可重复完成的小任务，奖励较少'></textarea>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-task-type'>关闭</button>
    <button type='button' class='btn btn-primary' id='btn-save-tt'>保存类型</button>
  </div>
  <label class='m-label' style='margin-top:12px'>已有自定义类型（固定 = 锁定保留；AI 生成 = 可被「清空 AI 生成」清掉；点「设为固定 / 解除固定」切换）</label>
  <div id='tt-manage-list'></div>
</div></div>

<!-- 弹窗：新增/编辑道具 -->
<div class='mask' id='modal-prop'><div class='modal'>
  <div class='m-eyebrow'>PROP · 道具背包</div>
  <div class='m-title' id='prop-modal-title'>新增道具</div>
  <input type='hidden' id='edit-prop-id'>
  <div class='form-grid'>
    <div><label class='m-label'>道具名称</label><input class='form-input' id='f-prop-name' placeholder='必填'></div>
    <div><label class='m-label'>分类（多个用 / 或 , 分隔）</label><input class='form-input' id='f-prop-cat' placeholder='如 武器 / 丹药 / 服饰'></div>
    <div><label class='m-label'>数量</label><input class='form-input' id='f-prop-qty' inputmode='numeric' value='1'></div>
    <div><label class='m-label'>图标</label><input class='form-input' id='f-prop-icon' placeholder='🎁'></div>
  </div>
  <label class='m-label'>道具效果</label>
  <input class='form-input' id='f-prop-effect' placeholder='如 攻击力 +10'>
  <label class='m-label'>补充描述</label>
  <textarea class='form-textarea' id='f-prop-desc' placeholder='选填'></textarea>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-prop'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-save-prop'>保存道具</button>
  </div>
</div></div>

<!-- 弹窗：添加 / 编辑分类与 AI 生成备注 -->
<div class='mask' id='modal-cat'><div class='modal'>
  <div class='m-eyebrow'>CATEGORY · 分类与生成备注</div>
  <div class='m-title' id='cat-modal-title'>添加分类</div>
  <input type='hidden' id='edit-cat-id'>
  <label class='m-label'>分类名称</label>
  <input class='form-input' id='f-cat-name' placeholder='如 武器 / 丹药 / 服饰'>
  <label class='m-label'>给 AI 的生成备注（这个分类应生成什么）</label>
  <textarea class='form-textarea' id='f-cat-note' placeholder='如：生成刀剑、暗器、法宝类物品，名字带仙侠气息'></textarea>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-cat'>关闭</button>
    <button type='button' class='btn btn-primary' id='btn-save-cat'>保存分类</button>
  </div>
  <label class='m-label' style='margin-top:12px'>已有分类（固定 = 锁定保留；AI 生成 = 可被「清空 AI 生成」清掉；点「设为固定 / 解除固定」切换）</label>
  <div id='cat-manage-list'></div>
</div></div>

<!-- 弹窗：使用或穿戴道具 -->
<div class='mask' id='modal-use'><div class='modal'>
  <div class='m-eyebrow' id='use-eyebrow'>USE · 使用道具</div>
  <div class='m-title' id='use-name'></div>
  <input type='hidden' id='use-id'>
  <input type='hidden' id='use-mode'>
  <div id='use-qty-box'>
    <label class='m-label'>消耗数量</label>
    <div class='stepper'>
      <button type='button' class='step-btn' id='use-minus'>−</button>
      <span class='step-val' id='use-qty-val'>1</span>
      <button type='button' class='step-btn' id='use-plus'>＋</button>
    </div>
  </div>
  <div id='use-slot-box' style='display:none'>
    <label class='m-label'>穿戴部位</label>
    <input class='form-input' id='use-slot-input' placeholder='如 武器 / 衣服 / 饰品 / 体内'>
  </div>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-use'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-confirm-use'>确认</button>
  </div>
</div></div>

<!-- 弹窗：上架/编辑商城商品 -->
<div class='mask' id='modal-shop-edit'><div class='modal'>
  <div class='m-eyebrow'>SHOP · 商城商品</div>
  <div class='m-title' id='shop-modal-title'>上架商品</div>
  <input type='hidden' id='edit-shop-id'>
  <div class='form-grid'>
    <div><label class='m-label'>商品名称</label><input class='form-input' id='f-shop-name' placeholder='必填'></div>
    <div><label class='m-label'>分类（多个用 / 或 , 分隔）</label><input class='form-input' id='f-shop-cat' placeholder='如 丹药 / 功法 / 任务奖励'></div>
    <div><label class='m-label'>货币价格</label><input class='form-input' id='f-shop-cost' inputmode='decimal' value='0'></div>
    <div><label class='m-label'>图标</label><input class='form-input' id='f-shop-icon' placeholder='🎁'></div>
    <div><label class='m-label'>库存（-1=无限）</label><input class='form-input' id='f-shop-stock' value='-1'></div>
    <div><label class='m-label'>刷新补货上限</label><input class='form-input' id='f-shop-max' value='-1'></div>
  </div>
  <label class='m-label'>额外资源需求（如 精液:3）</label>
  <input class='form-input' id='f-shop-req' placeholder='选填'>
  <label class='m-label'>商品效果</label>
  <input class='form-input' id='f-shop-effect' placeholder='如 修炼速度+10%'>
  <label class='m-label'>补充说明</label>
  <textarea class='form-textarea' id='f-shop-desc' placeholder='选填'></textarea>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-shop-edit'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-save-shop'>保存商品</button>
  </div>
</div></div>

<!-- 弹窗：兑换商品（支持数量选择） -->
<div class='mask' id='modal-buy'><div class='modal'>
  <div class='m-eyebrow'>REDEEM · 商城兑换</div>
  <div class='m-title' id='buy-name'></div>
  <div class='m-sub' id='buy-desc'></div>
  <input type='hidden' id='buy-id'>
  <label class='m-label'>兑换数量</label>
  <div class='stepper'>
    <button type='button' class='step-btn' id='buy-minus'>−</button>
    <span class='step-val' id='buy-qty-val'>1</span>
    <button type='button' class='step-btn' id='buy-plus'>＋</button>
  </div>
  <div class='m-sub' id='buy-total-tip' style='font-weight:800;color:var(--accent)'></div>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-buy'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-confirm-buy'>确认兑换</button>
  </div>
</div></div>

<!-- 弹窗：货币或资源数值增减 & 资源编辑 -->
<div class='mask' id='modal-delta'><div class='modal'>
  <div class='m-eyebrow' id='delta-eyebrow'>ADJUST · 数值调整</div>
  <div class='m-title' id='delta-title'>调整余额</div>
  <input type='hidden' id='delta-target-id'>
  <label class='m-label'>增减数值（正数增加，负数扣减）</label>
  <input class='form-input' id='delta-amount' placeholder='如 50 或 -20'>
  <label class='m-label'>变动原因</label>
  <input class='form-input' id='delta-reason' placeholder='手动调整'>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-delta'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-confirm-delta'>确认调整</button>
  </div>
</div></div>

<div class='mask' id='modal-res'><div class='modal'>
  <div class='m-eyebrow'>RESOURCE · 特殊资源</div>
  <div class='m-title' id='res-modal-title'>新增资源</div>
  <input type='hidden' id='edit-res-id'>
  <div class='form-grid'>
    <div><label class='m-label'>资源名称</label><input class='form-input' id='f-res-name' placeholder='如 精液 / 灵气'></div>
    <div><label class='m-label'>图标</label><input class='form-input' id='f-res-icon' placeholder='🧪'></div>
    <div><label class='m-label'>当前数量</label><input class='form-input' id='f-res-amount' inputmode='decimal' value='0'></div>
    <div><label class='m-label'>单位</label><input class='form-input' id='f-res-unit' placeholder='如 ml / 点'></div>
  </div>
  <label class='m-label'>说明</label>
  <input class='form-input' id='f-res-desc' placeholder='选填'>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-res'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-save-res'>保存资源</button>
  </div>
</div></div>

<!-- 弹窗：主角信息与装备 -->
<div class='mask' id='modal-user'><div class='modal'>
  <div class='m-eyebrow'>PROTAGONIST · 主角信息</div>
  <div class='m-title' id='user-modal-title'>编辑主角信息</div>
  <input type='hidden' id='edit-hero-id'>
  <div class='form-grid'>
    <div><label class='m-label'>姓名（手动添加，不超过 20 字）</label><input class='form-input' id='f-user-name' placeholder='必填，如 林夜'></div>
    <div><label class='m-label'>当前位置</label><input class='form-input' id='f-user-loc'></div>
  </div>
  <label class='m-label'>当前状态</label>
  <input class='form-input' id='f-user-status'>
  <label class='m-label'>补充备注</label>
  <textarea class='form-textarea' id='f-user-notes'></textarea>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-user'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-save-user'>保存</button>
  </div>
</div></div>

<div class='mask' id='modal-equip'><div class='modal'>
  <div class='m-eyebrow'>EQUIPMENT · 穿戴装备</div>
  <div class='m-title' id='equip-modal-title'>新增穿戴装备</div>
  <input type='hidden' id='edit-equip-id'>
  <div class='form-grid'>
    <div><label class='m-label'>装备名称</label><input class='form-input' id='f-equip-name' placeholder='必填'></div>
    <div><label class='m-label'>穿戴部位</label><input class='form-input' id='f-equip-slot' placeholder='如 武器 / 衣服 / 体内'></div>
  </div>
  <label class='m-label'>装备效果</label>
  <input class='form-input' id='f-equip-effect'>
  <label class='m-label'>图标</label>
  <input class='form-input' id='f-equip-icon' placeholder='🎽'>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-equip'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-save-equip'>保存装备</button>
  </div>
</div></div>

<!-- 弹窗：档案记录编辑（支持新增与修改） -->
<div class='mask' id='modal-record'><div class='modal'>
  <div class='m-eyebrow' id='record-eyebrow'>RECORD</div>
  <div class='m-title' id='record-title'></div>
  <input type='hidden' id='record-type'>
  <input type='hidden' id='record-id'>
  <input type='hidden' id='record-table-id'>
  <div id='record-fields'></div>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-record'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-confirm-record'>保存记录</button>
  </div>
</div></div>

<!-- 弹窗：新建/编辑自定义表格 -->
<div class='mask' id='modal-new-table'><div class='modal'>
  <div class='m-eyebrow'>CUSTOM TABLE · 自定义档案表</div>
  <div class='m-title' id='table-modal-title'>新建自定义表格</div>
  <input type='hidden' id='edit-table-id'>
  <label class='m-label'>表格名称</label>
  <input class='form-input' id='new-table-name' placeholder='如 好感度表 / 调教进度'>
  <label class='m-label'>列名（用逗号分隔，改列会自动保留同名列数据）</label>
  <input class='form-input' id='new-table-cols' placeholder='对象,阶段,状态,备注'>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-new-table'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-confirm-new-table'>保存表格</button>
  </div>
</div></div>

<!-- 弹窗：全局提示词与完整注入预览 -->
<div class='mask' id='modal-prompt'><div class='modal'>
  <div class='m-eyebrow'>PROMPT · 系统提示词引擎</div>
  <div class='m-title'>全局提示词与实时预览</div>
  <label class='m-label'>AI 实际读取的系统注入块预览</label>
  <pre class='prompt-preview' id='prompt-preview'>正在生成预览…</pre>
  <div style='display:flex;justify-content:space-between;align-items:center;margin-top:8px'>
    <label class='m-label' style='margin:0'>全局补充提示词</label>
    <button type='button' class='icon-btn' id='btn-prompt-fill'>生成世界观草稿</button>
  </div>
  <textarea class='form-textarea' id='prompt-custom' style='margin-top:5px' placeholder='写下系统核心设定、文风要求或长期规则…'></textarea>
  <label class='prompt-check'><input type='checkbox' id='prompt-enabled' checked> 启用系统状态与提示词自动注入</label>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-prompt'>取消</button>
    <button type='button' class='btn btn-primary' id='btn-confirm-prompt'>保存并生效</button>
  </div>
</div></div>

<!-- 弹窗：JSON 导入/导出 -->
<div class='mask' id='modal-json'><div class='modal'>
  <div class='m-eyebrow' id='json-eyebrow'>BACKUP · 存档数据</div>
  <div class='m-title' id='json-title'>导出存档 JSON</div>
  <input type='hidden' id='json-mode'>
  <textarea class='form-textarea' id='json-textarea' style='min-height:180px;font-family:monospace;font-size:11px;margin-top:8px' placeholder='在此粘贴存档 JSON…'></textarea>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-json'>关闭</button>
    <button type='button' class='btn btn-primary' id='btn-confirm-json'>复制 JSON</button>
  </div>
</div></div>

<!-- 弹窗：清空确认 -->
<div class='mask' id='modal-reset'><div class='modal'>
  <div class='m-eyebrow'>RESET · 清空系统</div>
  <div class='m-title'>确认清空系统数据？</div>
  <div class='m-sub'>将清空当前聊天的全部系统身份、积分、任务、道具、商城与人物档案表，恢复为空白初始状态。建议清空前先导出 JSON 备份。</div>
  <label class='prompt-check'><input type='checkbox' id='reset-all-chats'> 同时清空所有其他聊天的历史系统归档</label>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-reset'>取消</button>
    <button type='button' class='btn btn-danger' id='btn-confirm-reset'>确认清空</button>
  </div>
</div></div>

<!-- 弹窗：清空 AI生成确认 -->
<div class='mask' id='modal-clear-ai'><div class='modal'>
  <div class='m-eyebrow'>CLEAR AI · 清空 AI生成</div>
  <div class='m-title'>确认清空 AI生成的内容？</div>
  <div class='m-sub'>会删掉 AI 自己加的道具、商品、任务、资源、装备和人物档案，并把 AI 后来往你条目里补写的字段（比如你只填了角色名，AI 补的性格、身体特征）还原成你当初填写时的样子。你手动添加或设为「固定」的分类、任务类型、主角名单、角色名和已经填好的设定都会保留；AI 新建的分类与任务类型（标「AI 生成」）会一并清掉。</div>
  <div class='m-actions'>
    <button type='button' class='btn btn-line' data-close='modal-clear-ai'>取消</button>
    <button type='button' class='btn btn-danger' id='btn-confirm-clear-ai'>确认清空</button>
  </div>
</div></div>

<div class='toast' id='toast'></div>

<script>
var currentData = __TASKS_INIT_DATA__;
var taskFilter = 'all';
var taskTypeSelectPrev = 'main';
var propFilter = 'all';
var shopFilter = 'all';
var dossierSec = 'all';
var dossierView = 'card'; // 'card' | 'table'
var THEME_KEY = 'task_shop_theme_v4';
var VIEW_KEY = 'task_shop_dossier_view_v4';
var ST_LABEL = { pending: '进行中', completed: '已完成', approved: '已完成', expired: '已过期', failed: '已失败' };
var SCOPE_LABEL = { prop: '道具方向', shop: '商城方向', task: '任务方向', rule: '剧情规则' };
var toastTimer = null;
var buyState = { id: '', cost: 0, stock: -1, qty: 1, max: 99, reqText: '' };
var useState = { id: '', qty: 1, max: 1 };

function esc(s) {
  if (s == null) return '';
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
function num(n) { var v = Number(n); return (!isFinite(v) || isNaN(v)) ? '0' : v.toLocaleString('zh-CN'); }
function pad2(n) { n = Number(n) || 0; return n < 10 ? '0' + n : String(n); }
function $(id) { return document.getElementById(id); }
function toast(msg) {
  var el = $('toast');
  if (!el || !msg) return;
  el.innerText = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
}
function openModal(id) { var el = $(id); if (el) el.classList.add('active'); }
function closeModal(id) { var el = $(id); if (el) el.classList.remove('active'); }
function callNative(action, payload) {
  var msg = JSON.stringify({ action: action, payload: payload || {} });
  if (window.NativeTasksShop && typeof window.NativeTasksShop.postMessage === 'function') {
    window.NativeTasksShop.postMessage(msg);
  }
}

var RECORD_DEFS = {
  char: {
    eyebrow: 'CHARACTER · 角色特征', title: '角色特征档案',
    fields: [
      { key: 'name', label: '角色名（必填）' },
      { key: 'occupation', label: '职业 / 身份' },
      { key: 'personality', label: '性格' },
      { key: 'body_features', label: '身体特征' },
      { key: 'pubic_hair', label: '阴毛浓密程度' },
      { key: 'fetishes', label: '特殊癖好' },
      { key: 'hobbies', label: '爱好' },
      { key: 'likes', label: '喜欢的事物' },
      { key: 'residence', label: '住所' },
      { key: 'other_info', label: '其他重要信息', wide: true }
    ]
  },
  body: {
    eyebrow: 'BODY STATE · 身体状态', title: '人物身体状态',
    fields: [
      { key: 'character', label: '人物名（必填）' },
      { key: 'pussy', label: '小穴' },
      { key: 'mons', label: '阴阜' },
      { key: 'vagina', label: '阴道' },
      { key: 'uterus', label: '子宫' },
      { key: 'uterine_semen', label: '子宫内精液' },
      { key: 'lower_abdomen', label: '小腹' },
      { key: 'nipples', label: '乳头' },
      { key: 'anus', label: '屁眼' },
      { key: 'intestines', label: '肠道内' },
      { key: 'tattoos', label: '纹身样式与部位', wide: true }
    ]
  },
  imp: {
    eyebrow: 'IMPORTANT ITEM · 重要物品', title: '重要剧情物品',
    fields: [
      { key: 'name', label: '物品名（必填）' },
      { key: 'owner', label: '拥有人' },
      { key: 'description', label: '物品描述', wide: true },
      { key: 'reason', label: '重要原因', wide: true }
    ]
  },
  skill: {
    eyebrow: 'SKILL · 人物技能', title: '人物技能记录',
    fields: [
      { key: 'name', label: '技能名称（必填）' },
      { key: 'character', label: '所属人物' },
      { key: 'effect', label: '技能效果', wide: true },
      { key: 'side_effect', label: '副作用 / 代价', wide: true },
      { key: 'note', label: '特殊备注', wide: true }
    ]
  }
};

var recordFieldDefs = [];

function findById(arr, id) {
  if (!Array.isArray(arr) || !id) return null;
  for (var i = 0; i < arr.length; i++) if (String(arr[i].id) === String(id)) return arr[i];
  return null;
}

window.__RESULT = function (res) {
  if (!res) return;
  if (res.ok) {
    if (res.prompt_preview !== undefined) {
      $('prompt-preview').innerText = res.prompt_preview;
    }
    if (res.export_json !== undefined) {
      $('json-mode').value = 'export';
      $('json-eyebrow').innerText = 'EXPORT · 导出存档';
      $('json-title').innerText = '当前聊天存档 JSON';
      $('json-textarea').value = res.export_json;
      $('json-textarea').readOnly = true;
      $('btn-confirm-json').innerText = '一键复制 JSON';
      openModal('modal-json');
    }
    if (res.data) window.renderAll(res.data);
    if (res.data) {
      renderCategoryManageList();
      renderTaskTypeManageList();
      var mAddTT = res.message ? /^已添加任务类型「(.+)」$/.exec(res.message) : null;
      if (mAddTT) {
        fillTaskTypeSelect(mAddTT[1]);
        taskTypeSelectPrev = mAddTT[1];
      } else {
        refreshTaskTypeSelectOptions();
      }
      if (res.message && res.message.indexOf('分类「') >= 0) {
        $('edit-cat-id').value = '';
        $('f-cat-name').value = '';
        $('f-cat-note').value = '';
        $('cat-modal-title').innerText = '添加分类';
      }
      if (res.message && res.message.indexOf('任务类型「') >= 0) {
        $('edit-tt-id').value = '';
        $('f-tt-name').value = '';
        $('f-tt-note').value = '';
        $('tt-modal-title').innerText = '添加任务类型';
      }
      if (res.message && res.message.indexOf('主角') >= 0) {
        $('edit-hero-id').value = '';
        $('f-user-name').value = '';
        $('f-user-loc').value = '';
        $('f-user-status').value = '';
        $('f-user-notes').value = '';
        $('user-modal-title').innerText = '添加主角';
      }
    }
    if (res.message) toast(res.message);
  } else if (res.error) {
    toast(res.error);
  }
};

/* 主题与视图状态 */
function isDarkNow() {
  var t = document.documentElement.getAttribute('data-theme');
  if (t) return t === 'dark';
  try { return window.matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; }
}
function applyTheme(t) {
  if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t);
  else document.documentElement.removeAttribute('data-theme');
  $('btn-theme').innerText = isDarkNow() ? '☀ 日间' : '☾ 夜间';
}
function loadPrefs() {
  var t = '';
  try {
    t = window.localStorage.getItem(THEME_KEY) || '';
    var v = window.localStorage.getItem(VIEW_KEY) || '';
    if (v === 'table' || v === 'card') dossierView = v;
  } catch (e) {}
  applyTheme(t);
  syncViewModeBtn();
}
function toggleTheme() {
  applyTheme(isDarkNow() ? 'light' : 'dark');
  try { window.localStorage.setItem(THEME_KEY, document.documentElement.getAttribute('data-theme') || ''); } catch (e) {}
}
function syncViewModeBtn() {
  $('btn-view-mode').innerText = dossierView === 'card' ? '☷ 表格视图' : '▤ 卡片视图';
}

function worldOf() {
  var w = (currentData && currentData.world) || {};
  return {
    system_name: w.system_name || '系统',
    genre: w.genre || '',
    points_name: w.points_name || '积分',
    raw_points_name: w.points_name || '',
    time_unit: w.time_unit || '天',
    raw_time_unit: w.time_unit || '',
    story_time: Number(w.story_time) || 0,
    story_label: w.story_label || '',
    theme: w.theme || 'stardust',
    shop_refresh_interval: Number(w.shop_refresh_interval) || 0,
    shop_refresh_at: Number(w.shop_refresh_at) || 0,
    task_refresh_interval: Number(w.task_refresh_interval) || 0,
    task_refresh_at: Number(w.task_refresh_at) || 0
  };
}

function switchTab(panelId) {
  document.querySelectorAll('.tab').forEach(function (b) {
    b.classList.toggle('active', b.getAttribute('data-tab') === panelId);
  });
  document.querySelectorAll('.panel').forEach(function (p) {
    p.classList.toggle('active', p.id === panelId);
  });
}

function applyWorld() {
  var w = worldOf();
  document.documentElement.setAttribute('data-genre', w.theme);
  document.title = w.system_name;
  $('hero-genre').innerText = w.genre ? (w.genre + ' · ') : '';
  $('hero-sysname').innerText = w.system_name;
  $('hero-time').innerText = String(w.story_time);
  $('hero-unit').innerText = w.time_unit;
  $('hero-label').innerText = w.story_label || '未定';
  $('hero-cur').innerText = w.points_name;
  $('pts-name').innerText = w.points_name;

  // 同步 06 设定表单（仅当未处于输入焦点时覆盖）
  var activeEl = document.activeElement;
  var cfgIds = ['cfg-sysname', 'cfg-genre', 'cfg-currency', 'cfg-unit', 'cfg-time', 'cfg-label', 'cfg-theme', 'cfg-shop-iv', 'cfg-task-iv'];
  if (!activeEl || cfgIds.indexOf(activeEl.id) < 0) {
    $('cfg-sysname').value = w.system_name;
    $('cfg-genre').value = w.genre;
    $('cfg-currency').value = w.raw_points_name;
    $('cfg-unit').value = w.raw_time_unit;
    $('cfg-time').value = String(w.story_time);
    $('cfg-label').value = w.story_label;
    $('cfg-theme').value = w.theme;
    $('cfg-shop-iv').value = String(w.shop_refresh_interval || 0);
    $('cfg-task-iv').value = String(w.task_refresh_interval || 0);
  }
}

function refreshSuffix(kind) {
  var w = worldOf();
  var iv = kind === 'shop' ? w.shop_refresh_interval : w.task_refresh_interval;
  if (iv <= 0) return '';
  var at = kind === 'shop' ? w.shop_refresh_at : w.task_refresh_at;
  var rem = Math.max(0, at - w.story_time);
  return ' · 刷新剩 ' + rem + w.time_unit;
}

/* 01 任务渲染 */
function taskCode(t, idx) {
  var m = /^task_0*(\\d+)$/.exec(String((t && t.id) || ''));
  return 'T-' + pad2(m ? parseInt(m[1], 10) : (idx + 1));
}
function taskTypeLabel(type) {
  if (type === 'side') return '支线';
  if (type === 'available') return '可接取';
  if (type === 'main') return '主线';
  return String(type || '').trim() || '主线';
}
function normalizeTagList(value) {
  var arr = Array.isArray(value) ? value : [value];
  var out = [];
  arr.forEach(function (v) {
    if (v == null) return;
    String(v).split(/[\\/／,，、;；|\\n\\r]+/).forEach(function (part) {
      var text = String(part || '').trim();
      if (!text) return;
      var exists = false;
      for (var i = 0; i < out.length; i++) {
        if (out[i].toLowerCase() === text.toLowerCase()) { exists = true; break; }
      }
      if (!exists) out.push(text);
    });
  });
  return out;
}
function normalizeTaskTag(value) {
  var text = String(value == null ? '' : value).trim();
  var low = text.toLowerCase();
  if (low === 'main' || text === '主线' || text === '主线任务') return 'main';
  if (low === 'side' || text === '支线' || text === '支线任务') return 'side';
  if (low === 'available' || text === '可接取' || text === '可接取任务') return 'available';
  return text;
}
function taskTagsOf(task) {
  task = task || {};
  var tags = normalizeTagList(task.categories);
  if (!tags.length) tags = normalizeTagList(task.type);
  if (!tags.length) tags = ['main'];
  return tags.map(normalizeTaskTag).filter(function (tag) { return !!tag; });
}
function tagMatches(list, wanted) {
  var want = normalizeTaskTag(wanted).toLowerCase();
  if (!want) return false;
  for (var i = 0; i < (list || []).length; i++) {
    if (normalizeTaskTag(list[i]).toLowerCase() === want) return true;
  }
  return false;
}
function taskHasTag(task, wanted) { return tagMatches(taskTagsOf(task), wanted); }
function taskIsAvailable(task) { return taskHasTag(task, 'available'); }
function itemCategoryTags(item) {
  item = item || {};
  var tags = normalizeTagList(item.categories);
  if (!tags.length) tags = normalizeTagList(item.category);
  if (!tags.length) tags = ['未分类'];
  return tags;
}
function categoryTagsHtml(item) {
  return itemCategoryTags(item).map(function (cat) {
    return '<span class="cat-tag">' + esc(cat) + '</span>';
  }).join('');
}
function taskTypeList() {
  var arr = (currentData && Array.isArray(currentData.task_types)) ? currentData.task_types : [];
  var out = [];
  arr.forEach(function (t) { if (t && t.name) out.push(t); });
  return out;
}
function renderTaskTypeChips(open) {
  var el = $('task-filters');
  if (!el) return;
  var list = taskTypeList();
  var chipTypes = [
    { name: 'main', label: '主线' },
    { name: 'side', label: '支线' },
    { name: 'available', label: '可接取' }
  ];
  function addChipType(name, label, note) {
    var raw = String(name == null ? '' : name).trim();
    if (!raw) return;
    var key = normalizeTaskTag(raw).toLowerCase();
    for (var i = 0; i < chipTypes.length; i++) {
      if (normalizeTaskTag(chipTypes[i].name).toLowerCase() === key) {
        if (note && !chipTypes[i].note) chipTypes[i].note = String(note);
        return;
      }
    }
    chipTypes.push({ name: raw, label: label || taskTypeLabel(raw), note: note ? String(note) : '' });
  }
  list.forEach(function (t) {
    addChipType(t.name, String(t.name), t.note);
  });
  open.forEach(function (t) {
    taskTagsOf(t).forEach(function (tag) {
      addChipType(tag, taskTypeLabel(tag), '');
    });
  });
  var filterValid = taskFilter === 'all';
  for (var vi = 0; vi < chipTypes.length; vi++) {
    if (tagMatches([chipTypes[vi].name], taskFilter)) { filterValid = true; break; }
  }
  if (!filterValid) taskFilter = 'all';
  function countFor(name) {
    var count = 0;
    open.forEach(function (t) { if (taskHasTag(t, name)) count++; });
    return count;
  }
  var html = '<button type="button" class="fchip' + (taskFilter === 'all' ? ' active' : '') + '" data-tfilter="all">全部 ' + open.length + '</button>';
  chipTypes.forEach(function (chip) {
    var active = taskFilter !== 'all' && tagMatches([taskFilter], chip.name);
    var note = chip.note ? ' title="类型说明：' + esc(chip.note) + '"' : '';
    html += '<button type="button" class="fchip' + (active ? ' active' : '') + '" data-tfilter="' + esc(chip.name) + '"' + note + '>' + esc(chip.label) + ' ' + countFor(chip.name) + '</button>';
  });
  html += '<button type="button" class="fchip fchip-add" data-tfilter="__add__">＋添加类型</button>';
  el.innerHTML = html;
  el.querySelectorAll('.fchip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-tfilter') || 'all';
      if (f === '__add__') { openTaskTypeModal(''); return; }
      taskFilter = f;
      renderTasks((currentData && currentData.tasks) || []);
    });
  });
}
function renderTaskTypeManageList() {
  var el = $('tt-manage-list');
  if (!el) return;
  var list = taskTypeList();
  if (!list.length) {
    el.innerHTML = '<div class="empty">还没有自定义任务类型，填写上面的表单添加第一个</div>';
    return;
  }
  el.innerHTML = list.map(function (t) {
    var note = t.note != null ? String(t.note) : '';
    var locked = t.by_player === true;
    return '<div class="dir-row">' +
      '<span class="dir-badge' + (locked ? '' : ' ai-badge') + '">' + (locked ? '固定' : 'AI生成') + '</span>' +
      '<div class="dir-text">' + esc(t.name) + (note ? '<span class="cat-note">' + esc(note) + '</span>' : '') + '</div>' +
      '<div class="row-actions">' +
      '<button type="button" class="icon-btn" data-action="toggle-task-type-lock" data-id="' + esc(t.id) + '">' + (locked ? '解除固定' : '设为固定') + '</button>' +
      '<button type="button" class="icon-btn" data-action="edit-task-type" data-id="' + esc(t.id) + '">✎</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-task-type" data-id="' + esc(t.id) + '">删除</button>' +
      '</div></div>';
  }).join('');
}
function openTaskTypeModal(ttId) {
  var tt = ttId ? findById((currentData && currentData.task_types) || [], ttId) : null;
  $('edit-tt-id').value = tt ? tt.id : '';
  $('tt-modal-title').innerText = tt ? '编辑任务类型' : '添加任务类型';
  $('f-tt-name').value = tt ? (tt.name || '') : '';
  $('f-tt-note').value = tt ? (tt.note || '') : '';
  renderTaskTypeManageList();
  openModal('modal-task-type');
}
function fillTaskTypeSelect(selected) {
  var el = $('f-task-type');
  if (!el) return;
  var opts = '<option value="main">主线任务</option><option value="side">支线任务</option><option value="available">可接取任务</option>';
  taskTypeList().forEach(function (t) {
    var nm = String(t.name);
    opts += '<option value="' + esc(nm) + '">' + esc(nm) + '</option>';
  });
  opts += '<option value="__add_type__">＋添加自定义类型…</option>';
  el.innerHTML = opts;
  var want = selected != null ? String(selected) : 'main';
  var exists = false;
  for (var i = 0; i < el.options.length; i++) if (el.options[i].value === want) { exists = true; break; }
  el.value = exists ? want : 'main';
}
function refreshTaskTypeSelectOptions() {
  var el = $('f-task-type');
  if (!el) return;
  var cur = el.value;
  if (!cur || cur === '__add_type__') cur = 'main';
  fillTaskTypeSelect(cur);
}
function timeInfo(t) {
  var w = worldOf();
  var tl = Number(t.time_limit) || 0;
  var pn = Number(t.penalty) || 0;
  var pnText = pn > 0 ? ' · 超时扣 ' + pn + w.points_name : '';
  if (tl <= 0) return pn > 0 ? ('失败扣 ' + pn + w.points_name) : '';
  var exp = Number(t.expires_story_time) || 0;
  if (t.status === 'expired' || (t.status === 'pending' && w.story_time > exp)) {
    return '限时 ' + tl + w.time_unit + ' · 已超时' + pnText;
  }
  var rem = exp - w.story_time;
  return '限时 ' + tl + w.time_unit + ' · 剩余 ' + Math.max(0, rem) + w.time_unit + pnText;
}
function taskRowHtml(t, idx) {
  var w = worldOf();
  var st = t.status || 'pending';
  var tags = taskTagsOf(t);
  var type = t.type || tags[0] || 'main';
  var isPending = st === 'pending';
  var isAvail = taskIsAvailable(t) && isPending;
  var canComplete = !isAvail && isPending;
  var typeHtml = tags.map(function (tag) {
    return '<span class="type-tag">' + esc(taskTypeLabel(tag)) + '</span>';
  }).join('');
  var trParts = (Array.isArray(t.reward_resources) ? t.reward_resources : []).map(function (r) { return (r.name || r.resource_id) + '×' + r.amount; });
  var tpParts = (Array.isArray(t.reward_props) ? t.reward_props : []).map(function (p) { return p.name + '×' + (p.quantity || 1); });
  var extraRw = trParts.concat(tpParts).join(' + ');

  var h = '<div class="row">';
  h += '<div class="row-top"><div class="row-left">';
  h += '<div class="code-col"><span class="code">' + taskCode(t, idx) + '</span>' + typeHtml + '</div>';
  h += '<div style="min-width:0;flex:1"><div class="row-title">' + esc(t.title) + '</div>';
  h += '<div class="reward">+' + num(t.reward) + ' ' + esc(w.points_name) + (extraRw ? ' + ' + esc(extraRw) : '') + '</div>';
  if (t.description) h += '<div class="row-desc">' + esc(t.description) + '</div>';
  if (t.note) h += '<div class="row-note">' + esc(t.note) + '</div>';
  var ti = timeInfo(t);
  if (ti) h += '<div class="row-time' + ((st === 'expired' || ti.indexOf('已超时') >= 0) ? ' over' : '') + '">' + esc(ti) + '</div>';
  h += '</div></div>';
  h += '<span class="st st-' + esc(st) + '">' + (isAvail ? '待接取' : (ST_LABEL[st] || esc(st))) + '</span></div>';

  h += '<div class="row-foot"><span class="row-meta">' + esc(t.completed_at || t.created_at || t.id) + '</span><div class="row-actions">';
  if (isAvail) {
    h += '<button type="button" class="btn btn-primary btn-sm" data-action="accept-task" data-id="' + esc(t.id) + '" data-as="side">接为支线</button>';
    h += '<button type="button" class="btn btn-line btn-sm" data-action="accept-task" data-id="' + esc(t.id) + '" data-as="main">接为主线</button>';
  }
  if (canComplete) {
    h += '<button type="button" class="btn btn-good btn-sm" data-action="complete-task" data-id="' + esc(t.id) + '">✓ 完成领奖</button>';
  }
  if (isPending) {
    h += '<button type="button" class="icon-btn" data-action="edit-task" data-id="' + esc(t.id) + '">✎</button>';
  }
  h += '<button type="button" class="icon-btn danger" data-action="delete-task" data-id="' + esc(t.id) + '">删除</button>';
  h += '</div></div></div>';
  return h;
}

function renderTasks(tasks) {
  var q = ($('task-search').value || '').trim().toLowerCase();
  var open = tasks.filter(function (t) { return t && t.status === 'pending'; });
  renderTaskTypeChips(open);

  var shown = open.filter(function (t) {
    if (taskFilter !== 'all' && !taskHasTag(t, taskFilter)) return false;
    if (!q) return true;
    return String(t.title || '').toLowerCase().indexOf(q) >= 0 || String(t.description || '').toLowerCase().indexOf(q) >= 0;
  });

  $('tasks-meta').innerText = open.length + ' 进行中' + refreshSuffix('task');
  $('tasks-list').innerHTML = shown.length ? shown.map(taskRowHtml).join('') : '<div class="empty">当前筛选下暂无进行中任务</div>';

  var archived = tasks.filter(function (t) { return t && t.status !== 'pending'; }).slice().reverse();
  $('done-count').innerText = archived.length + ' 条';
  $('done-list').innerHTML = archived.length ? archived.map(taskRowHtml).join('') : '<div class="empty">暂无归档任务</div>';
}

/* 02 道具背包 */
function catNoteOf(name) {
  var cats = (currentData && Array.isArray(currentData.prop_categories)) ? currentData.prop_categories : [];
  for (var i = 0; i < cats.length; i++) {
    if (cats[i] && String(cats[i].name) === String(name)) return cats[i].note != null ? String(cats[i].note) : '';
  }
  return '';
}

function collectCategoryNames(items) {
  var names = [];
  var cats = (currentData && Array.isArray(currentData.prop_categories)) ? currentData.prop_categories : [];
  cats.forEach(function (c) {
    var n = c && c.name ? String(c.name) : '';
    if (n && names.indexOf(n) < 0) names.push(n);
  });
  (items || []).forEach(function (it) {
    itemCategoryTags(it).forEach(function (c) {
      if (names.indexOf(c) < 0) names.push(c);
    });
  });
  return names;
}

function renderCatChips(containerId, names, current) {
  var html = '<button type="button" class="fchip' + (current === 'all' ? ' active' : '') + '" data-cat="all">全部</button>';
  names.forEach(function (n) {
    var nt = catNoteOf(n);
    html += '<button type="button" class="fchip' + (current === n ? ' active' : '') + '" data-cat="' + esc(n) + '"' + (nt ? ' title="生成备注：' + esc(nt) + '"' : '') + '>' + esc(n) + '</button>';
  });
  html += '<button type="button" class="fchip fchip-add" data-cat="__add__">＋ 添加分类</button>';
  var el = $(containerId);
  el.innerHTML = html;
  el.querySelectorAll('.fchip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var cat = chip.getAttribute('data-cat') || 'all';
      if (cat === '__add__') { openCategoryModal(''); return; }
      if (containerId === 'prop-cats') { propFilter = cat; renderProps((currentData && currentData.props) || []); }
      else { shopFilter = cat; renderShop((currentData && currentData.shop_items) || [], Number(currentData && currentData.points) || 0); }
    });
  });
}

function renderProps(props) {
  var q = ($('prop-search').value || '').trim().toLowerCase();
  var activeProps = (props || []).filter(function (p) { return p && Number(p.quantity) > 0; });
  var names = collectCategoryNames(activeProps);
  if (propFilter !== 'all' && names.indexOf(propFilter) < 0) propFilter = 'all';
  renderCatChips('prop-cats', names, propFilter);

  var list = activeProps.filter(function (p) {
    var cats = itemCategoryTags(p);
    if (propFilter !== 'all' && !tagMatches(cats, propFilter)) return false;
    if (!q) return true;
    return String(p.name || '').toLowerCase().indexOf(q) >= 0 ||
           cats.join(' / ').toLowerCase().indexOf(q) >= 0 ||
           String(p.effect || '').toLowerCase().indexOf(q) >= 0;
  });

  $('props-meta').innerText = list.length + ' 种';
  if (!list.length) {
    $('props-list').innerHTML = '<div class="empty">背包暂无道具</div>';
    return;
  }
  $('props-list').innerHTML = list.map(function (p) {
    return '<div class="prop-row"><div class="prop-icon">' + esc(p.icon || '🎁') + '</div>' +
      '<div class="item-main"><div class="item-head"><div class="item-name">' + esc(p.name) + categoryTagsHtml(p) + '</div>' +
      '<span class="prop-qty">×' + num(p.quantity) + '</span></div>' +
      (p.effect ? '<div class="item-effect">' + esc(p.effect) + '</div>' : '') +
      (p.description ? '<div class="item-desc">' + esc(p.description) + '</div>' : '') +
      '<div class="item-foot"><span></span><div class="row-actions">' +
      '<button type="button" class="btn btn-primary btn-sm" data-action="open-use" data-mode="use" data-id="' + esc(p.id) + '">使用</button>' +
      '<button type="button" class="btn btn-line btn-sm" data-action="open-use" data-mode="equip" data-id="' + esc(p.id) + '">穿戴</button>' +
      '<button type="button" class="icon-btn" data-action="edit-prop" data-id="' + esc(p.id) + '">✎</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-prop" data-id="' + esc(p.id) + '">丢弃</button>' +
      '</div></div></div></div>';
  }).join('');
}

/* 03 商城 */
function renderShop(items, pts) {
  var q = ($('shop-search').value || '').trim().toLowerCase();
  var names = collectCategoryNames(items);
  if (shopFilter !== 'all' && names.indexOf(shopFilter) < 0) shopFilter = 'all';
  renderCatChips('shop-cats', names, shopFilter);

  var list = (items || []).filter(function (it) {
    var cats = itemCategoryTags(it);
    if (shopFilter !== 'all' && !tagMatches(cats, shopFilter)) return false;
    if (!q) return true;
    return String(it.name || '').toLowerCase().indexOf(q) >= 0 ||
           cats.join(' / ').toLowerCase().indexOf(q) >= 0 ||
           String(it.effect || '').toLowerCase().indexOf(q) >= 0;
  });

  $('shop-meta').innerText = list.length + ' 件' + refreshSuffix('shop');
  if (!list.length) {
    $('shop-list').innerHTML = '<div class="empty">商城暂未上架商品</div>';
    return;
  }
  var w = worldOf();
  var curResources = (currentData && currentData.resources) || [];

  $('shop-list').innerHTML = list.map(function (it) {
    var cost = Number(it.cost) || 0;
    var stock = it.stock == null ? -1 : Number(it.stock);
    var sold = stock !== -1 && stock <= 0;
    var reqList = Array.isArray(it.cost_resources) ? it.cost_resources : [];
    var reqParts = [];
    var enoughRes = true;
    reqList.forEach(function (r) {
      reqParts.push((r.name || r.resource_id) + '×' + (Number(r.amount) || 0));
      var have = 0;
      for (var i = 0; i < curResources.length; i++) {
        if (String(curResources[i].id) === String(r.resource_id) || String(curResources[i].name) === String(r.name)) {
          have = Number(curResources[i].amount) || 0;
          break;
        }
      }
      if (have < (Number(r.amount) || 0)) enoughRes = false;
    });
    var reqText = reqParts.join(' + ');
    var can = !sold && pts >= cost && enoughRes;
    var btnLabel = sold ? '已售罄' : (pts < cost ? (w.points_name + '不足') : (!enoughRes ? '材料不足' : '兑换'));

    return '<div class="shop-item"><div class="shop-icon">' + esc(it.icon || '🎁') + '</div>' +
      '<div class="item-main"><div class="item-head"><div class="item-name">' + esc(it.name) + categoryTagsHtml(it) + '</div>' +
      '<div class="row-actions"><button type="button" class="icon-btn" data-action="edit-shop" data-id="' + esc(it.id) + '">✎</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-shop" data-id="' + esc(it.id) + '">下架</button></div></div>' +
      (it.effect ? '<div class="item-effect">' + esc(it.effect) + '</div>' : '') +
      (it.description ? '<div class="item-desc">' + esc(it.description) + '</div>' : '') +
      (reqText ? '<div class="item-req' + (enoughRes ? '' : ' lack') + '">额外材料：' + esc(reqText) + '</div>' : '') +
      '<div class="item-foot"><div><span class="price">' + num(cost) + '<small>' + esc(w.points_name) + '</small></span>' +
      '<span class="stock">' + (stock === -1 ? '无限库存' : ('库存 ' + num(stock))) + '</span></div>' +
      '<button type="button" class="btn ' + (can ? 'btn-primary' : 'btn-line') + ' btn-sm" ' + (can ? '' : 'disabled ') +
      'data-action="open-buy" data-id="' + esc(it.id) + '">' + esc(btnLabel) + '</button></div></div></div>';
  }).join('');
}

/* 04 资源与流水 */
function renderPointsAndResources(data) {
  var w = worldOf();
  var pts = Number(data.points) || 0;
  var doneCount = (data.tasks || []).filter(function (t) { return t && (t.status === 'completed' || t.status === 'approved'); }).length;
  var totals = data.stats_totals || {};
  $('pts-big').innerText = num(pts);
  $('stat-earned').innerText = num(totals.earned || 0);
  $('stat-spent').innerText = num(totals.spent || 0);
  $('stat-done').innerText = num(doneCount);

  var resList = Array.isArray(data.resources) ? data.resources : [];
  $('res-meta').innerText = resList.length + ' 种';
  $('res-list').innerHTML = resList.length ? resList.map(function (r) {
    return '<div class="res-row"><div class="res-icon">' + esc(r.icon || '🧪') + '</div>' +
      '<div class="res-body"><div class="item-head"><div class="item-name">' + esc(r.name) + '</div>' +
      '<div class="res-amount">' + num(r.amount) + '<small style="font-size:11px;margin-left:2px">' + esc(r.unit || '') + '</small></div></div>' +
      (r.description ? '<div class="item-desc">' + esc(r.description) + '</div>' : '') +
      '<div class="row-actions" style="margin-top:6px">' +
      '<button type="button" class="icon-btn" data-action="quick-res" data-id="' + esc(r.id) + '" data-delta="-1">-1</button>' +
      '<button type="button" class="icon-btn" data-action="quick-res" data-id="' + esc(r.id) + '" data-delta="1">+1</button>' +
      '<button type="button" class="icon-btn" data-action="open-adjust-res" data-id="' + esc(r.id) + '">±自定义</button>' +
      '<button type="button" class="icon-btn" data-action="edit-res" data-id="' + esc(r.id) + '">✎</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-res" data-id="' + esc(r.id) + '">删除</button>' +
      '</div></div></div>';
  }).join('') : '<div class="empty">暂无特殊资源，点击右上角「＋ 新增」或由 AI 自动建档</div>';

  var ptLed = (data.ledger || []).slice().reverse();
  var resLed = (data.resource_ledger || []).slice().reverse();
  $('ledger-meta').innerText = (ptLed.length + resLed.length) + ' 条';

  $('resled-list').innerHTML = resLed.slice(0, 30).map(function (e) {
    var d = Number(e.delta) || 0;
    return '<div class="led"><div><div class="led-reason">[资源] ' + esc(e.resource_name) + ' · ' + esc(e.reason || '变动') + '</div>' +
      '<div class="led-time">' + esc(e.created_at || '') + '</div></div>' +
      '<div class="led-amt ' + (d < 0 ? 'out' : 'in') + '">' + (d > 0 ? '+' : '') + num(d) + '</div></div>';
  }).join('');

  $('ledger-list').innerHTML = ptLed.length ? ptLed.slice(0, 40).map(function (e) {
    var isOut = e.kind === 'expense';
    return '<div class="led"><div><div class="led-reason">' + esc(e.reason || '未注明') + '</div>' +
      '<div class="led-time">' + esc(e.created_at || '') + '</div></div>' +
      '<div class="led-amt ' + (isOut ? 'out' : 'in') + '">' + (isOut ? '-' : '+') + num(e.amount) + ' ' + esc(w.points_name) + '</div></div>';
  }).join('') : (!resLed.length ? '<div class="empty">暂无流水记录</div>' : '');
}

/* 05 档案页：主角、装备、卡片/表格双视图 */
function renderProtagonist(data) {
  var u = (data && data.user) || {};
  var heroes = (data && Array.isArray(data.protagonists)) ? data.protagonists : [];
  var activeHero = null;
  heroes.forEach(function (h) { if (String(h.id) === String(u.active_id || '')) activeHero = h; });
  $('me-updated').innerText = (activeHero && activeHero.updated_at) || u.updated_at || '—';
  $('hero-count').innerText = heroes.length + ' 位';
  $('hero-list').innerHTML = heroes.length ? heroes.map(function (h) {
    var isCur = String(h.id) === String(u.active_id || '');
    return '<div class="hero-card' + (isCur ? ' cur' : '') + '">' +
      '<div class="hero-top"><div class="hero-name">' + esc(h.name) + (isCur ? '<span class="cat-tag">当前</span>' : '') + '</div>' +
      '<div class="row-actions">' +
      (isCur ? '' : '<button type="button" class="icon-btn" data-action="set-active-protagonist" data-id="' + esc(h.id) + '">设为主角</button>') +
      '<button type="button" class="icon-btn" data-action="edit-protagonist" data-id="' + esc(h.id) + '">✎</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-protagonist" data-id="' + esc(h.id) + '">删除</button>' +
      '</div></div>' +
      '<div class="user-grid">' +
      '<div class="u-field"><div class="u-label">当前位置</div><div class="u-value">' + esc(h.location || '未设定') + '</div></div>' +
      '<div class="u-field"><div class="u-label">当前状态</div><div class="u-value">' + esc(h.status || '未设定') + '</div></div>' +
      '<div class="u-field wide"><div class="u-label">补充备注</div><div class="u-value">' + esc(h.notes || '未设定') + '</div></div>' +
      '</div></div>';
  }).join('') : '<div class="empty">还没有主角，开始对话后会自动同步酒馆 User 或由剧情自动建档，也可点右上角「＋添加主角」手动添加</div>';
  var eq = Array.isArray(u.equipment) ? u.equipment : [];
  $('equip-count').innerText = eq.length + ' 件';
  $('equip-list').innerHTML = eq.length ? eq.map(function (e) {
    return '<div class="prop-row"><div class="equip-icon">' + esc(e.icon || '🎽') + '</div>' +
      '<div class="item-main"><div class="item-head"><div class="item-name">' + esc(e.name) + '<span class="cat-tag">' + esc(e.slot || '装备') + '</span></div>' +
      '<div class="row-actions">' +
      '<button type="button" class="icon-btn" data-action="unequip" data-id="' + esc(e.id) + '">卸下回包</button>' +
      '<button type="button" class="icon-btn" data-action="edit-equip" data-id="' + esc(e.id) + '">✎</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-equip" data-id="' + esc(e.id) + '">移除</button>' +
      '</div></div>' +
      (e.effect ? '<div class="item-effect">' + esc(e.effect) + '</div>' : '') +
      '</div></div>';
  }).join('') : '<div class="empty">暂未穿戴装备，可从道具背包点击「穿戴」或直接新增</div>';

  var used = Array.isArray(u.used_props) ? u.used_props.slice().reverse() : [];
  $('used-count').innerText = used.length + ' 条';
  $('used-list').innerHTML = used.length ? used.map(function (p) {
    return '<div class="led"><div><div class="led-reason">' + esc(p.icon || '🎁') + ' ' + esc(p.name) + (p.quantity ? ' ×' + p.quantity : '') + '</div>' +
      '<div class="led-time">' + esc(p.used_at || '') + (p.effect ? ' · ' + esc(p.effect) : '') + '</div></div></div>';
  }).join('') : '<div class="empty">暂无道具使用历史</div>';
}

function renderDossierBlock(type, list, titleKey, subKey, fields, tableId) {
  if (!list.length) return '<div class="empty">暂无记录，点击右上角「＋ 新增」或由 AI 自动记录</div>';
  if (dossierView === 'card') {
    return list.map(function (row) {
      var titleVal = type === 'custom_row' ? ((fields[0] && row.values && row.values[fields[0].key]) || row.id) : (row[titleKey] || '未命名');
      var subVal = (subKey && row[subKey]) ? row[subKey] : '';
      var itemsHtml = [];
      for (var i = 0; i < fields.length; i++) {
        var f = fields[i];
        if (type !== 'custom_row' && (f.key === titleKey || f.key === subKey)) continue;
        if (type === 'custom_row' && i === 0 && fields.length > 1) continue;
        var val = type === 'custom_row' ? (row.values && row.values[f.key]) : row[f.key];
        if (val == null || String(val).trim() === '') continue;
        itemsHtml.push('<div class="dc-item' + (f.wide || String(val).length > 18 ? ' full' : '') + '"><span class="dc-k">' + esc(f.label) + '</span><span class="dc-v">' + esc(val) + '</span></div>');
      }
      return '<div class="dossier-card"><div class="dc-head"><div><span class="dc-title">' + esc(titleVal) + '</span>' +
        (subVal ? '<span class="dc-sub">' + esc(subVal) + '</span>' : '') + '</div>' +
        '<div class="row-actions">' +
        '<button type="button" class="icon-btn" data-action="edit-record" data-type="' + esc(type) + '" data-id="' + esc(row.id) + '" data-table-id="' + esc(tableId || '') + '">✎</button>' +
        '<button type="button" class="icon-btn danger" data-action="delete-record" data-type="' + esc(type) + '" data-id="' + esc(row.id) + '" data-table-id="' + esc(tableId || '') + '">删除</button>' +
        '</div></div>' +
        (itemsHtml.length ? '<div class="dc-grid">' + itemsHtml.join('') + '</div>' : '<div class="item-desc">（其余字段未填写，点击 ✎ 补充）</div>') +
        '</div>';
    }).join('');
  }

  // 表格视图
  var ths = fields.map(function (f) { return '<th>' + esc(f.label.replace('（必填）', '')) + '</th>'; }).join('') + '<th>操作</th>';
  var trs = list.map(function (row) {
    var tds = fields.map(function (f) {
      var val = type === 'custom_row' ? (row.values && row.values[f.key]) : row[f.key];
      return '<td>' + esc(val == null || String(val).trim() === '' ? '—' : val) + '</td>';
    }).join('');
    tds += '<td class="act-col"><div class="row-actions">' +
      '<button type="button" class="icon-btn" data-action="edit-record" data-type="' + esc(type) + '" data-id="' + esc(row.id) + '" data-table-id="' + esc(tableId || '') + '">✎</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-record" data-type="' + esc(type) + '" data-id="' + esc(row.id) + '" data-table-id="' + esc(tableId || '') + '">删</button>' +
      '</div></td>';
    return '<tr>' + tds + '</tr>';
  }).join('');
  return '<div class="table-wrap"><table class="info-table"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table></div>';
}

function renderDossiers(data) {
  var chars = Array.isArray(data.characters) ? data.characters : [];
  var bodies = Array.isArray(data.body_states) ? data.body_states : [];
  var imps = Array.isArray(data.important_items) ? data.important_items : [];
  var skills = Array.isArray(data.skills) ? data.skills : [];
  var cTables = Array.isArray(data.custom_tables) ? data.custom_tables : [];

  $('char-count').innerText = chars.length + ' 条';
  $('body-count').innerText = bodies.length + ' 条';
  $('imp-count').innerText = imps.length + ' 条';
  $('skill-count').innerText = skills.length + ' 条';

  $('char-box').innerHTML = renderDossierBlock('char', chars, 'name', 'occupation', RECORD_DEFS.char.fields);
  $('body-box').innerHTML = renderDossierBlock('body', bodies, 'character', '', RECORD_DEFS.body.fields);
  $('imp-box').innerHTML = renderDossierBlock('imp', imps, 'name', 'owner', RECORD_DEFS.imp.fields);
  $('skill-box').innerHTML = renderDossierBlock('skill', skills, 'name', 'character', RECORD_DEFS.skill.fields);

  $('custom-tables').innerHTML = cTables.map(function (tb) {
    var cols = Array.isArray(tb.columns) ? tb.columns : [];
    var rows = Array.isArray(tb.rows) ? tb.rows : [];
    var flds = cols.map(function (c) { return { key: c.id, label: c.name }; });
    return '<div class="card"><div class="card-head"><div><div class="eyebrow">CUSTOM TABLE</div><div class="card-title">' + esc(tb.name) + '</div></div>' +
      '<div class="card-tools"><span class="meta">' + rows.length + ' 条</span>' +
      '<button type="button" class="icon-btn accent" data-action="open-record" data-type="custom_row" data-table-id="' + esc(tb.id) + '">＋ 行</button>' +
      '<button type="button" class="icon-btn" data-action="edit-table" data-id="' + esc(tb.id) + '">✎ 改列</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-table" data-id="' + esc(tb.id) + '">删表</button></div></div>' +
      renderDossierBlock('custom_row', rows, '', '', flds, tb.id) + '</div>';
  }).join('');

  var showSec = function (id, key) { $(id).style.display = (dossierSec === 'all' || dossierSec === key) ? '' : 'none'; };
  showSec('sec-char', 'char');
  showSec('sec-body', 'body');
  showSec('sec-imp', 'imp');
  showSec('sec-skill', 'skill');
  showSec('sec-custom', 'custom');
}

/* 06 设定：定制指令池 */
function renderDirectives(data) {
  var dirs = Array.isArray(data.directives) ? data.directives : [];
  var enabledCount = dirs.filter(function (d) { return d && d.enabled !== false; }).length;
  $('dir-meta').innerText = enabledCount + ' / ' + dirs.length + ' 生效';
  if (!dirs.length) {
    $('dir-list').innerHTML = '<div class="empty" style="margin-top:8px">暂无定制指令，添加后 AI 将优先按你的方向生成道具、商城与任务</div>';
    return;
  }
  $('dir-list').innerHTML = '<div style="margin-top:8px">' + dirs.map(function (d) {
    var on = d.enabled !== false;
    return '<div class="dir-row' + (on ? '' : ' off') + '"><span class="dir-badge">' + esc(SCOPE_LABEL[d.scope] || '道具方向') + '</span>' +
      '<div class="dir-text' + (on ? '' : ' off') + '">' + esc(d.content) + '</div>' +
      '<div class="row-actions">' +
      '<button type="button" class="icon-btn" data-action="toggle-dir" data-id="' + esc(d.id) + '">' + (on ? '暂停' : '启用') + '</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-dir" data-id="' + esc(d.id) + '">删除</button>' +
      '</div></div>';
  }).join('') + '</div>';
}

/* 分类管理与 AI 生成备注 */
function renderCategoryManageList() {
  var el = $('cat-manage-list');
  if (!el) return;
  var cats = (currentData && Array.isArray(currentData.prop_categories)) ? currentData.prop_categories : [];
  if (!cats.length) {
    el.innerHTML = '<div class="empty">还没有分类，填写上面的表单添加第一个分类</div>';
    return;
  }
  el.innerHTML = cats.map(function (c) {
    var note = c.note != null ? String(c.note) : '';
    var locked = c.by_player === true;
    return '<div class="dir-row">' +
      '<span class="dir-badge' + (locked ? '' : ' ai-badge') + '">' + (locked ? '固定' : 'AI生成') + '</span>' +
      '<div class="dir-text">' + esc(c.name) + (note ? '<span class="cat-note">' + esc(note) + '</span>' : '') + '</div>' +
      '<div class="row-actions">' +
      '<button type="button" class="icon-btn" data-action="toggle-cat-lock" data-id="' + esc(c.id) + '">' + (locked ? '解除固定' : '设为固定') + '</button>' +
      '<button type="button" class="icon-btn" data-action="edit-cat" data-id="' + esc(c.id) + '">✎</button>' +
      '<button type="button" class="icon-btn danger" data-action="delete-cat" data-id="' + esc(c.id) + '">删除</button>' +
      '</div></div>';
  }).join('');
}

function openCategoryModal(catId) {
  var cat = catId ? findById((currentData && currentData.prop_categories) || [], catId) : null;
  $('edit-cat-id').value = cat ? cat.id : '';
  $('cat-modal-title').innerText = cat ? '编辑分类' : '添加分类';
  $('f-cat-name').value = cat ? (cat.name || '') : '';
  $('f-cat-note').value = cat ? (cat.note || '') : '';
  renderCategoryManageList();
  openModal('modal-cat');
}

/* 打开档案记录弹窗（支持新增或编辑回填） */
function openRecordModal(type, recordId, tableId) {
  var def = RECORD_DEFS[type];
  var existing = null;
  if (type === 'custom_row') {
    var tb = findById((currentData && currentData.custom_tables) || [], tableId);
    if (!tb) { toast('未找到该表格'); return; }
    var flds = (tb.columns || []).map(function (c) { return { key: c.id, label: c.name }; });
    def = { eyebrow: 'CUSTOM ROW · ' + tb.name, title: (recordId ? '编辑记录' : '新增记录') + ' · ' + tb.name, fields: flds };
    if (recordId) existing = findById(tb.rows || [], recordId);
  } else if (def && recordId) {
    var mapArr = { char: currentData.characters, body: currentData.body_states, imp: currentData.important_items, skill: currentData.skills };
    existing = findById(mapArr[type] || [], recordId);
  }
  if (!def) return;

  recordFieldDefs = def.fields;
  $('record-type').value = type;
  $('record-id').value = recordId || '';
  $('record-table-id').value = tableId || '';
  $('record-eyebrow').innerText = def.eyebrow;
  $('record-title').innerText = recordId ? ('编辑 · ' + def.title) : ('新增 · ' + def.title);

  $('record-fields').innerHTML = def.fields.map(function (f, fi) {
    var val = '';
    if (existing) {
      val = type === 'custom_row' ? ((existing.values && existing.values[f.key]) || '') : (existing[f.key] || '');
    }
    return '<label class="m-label">' + esc(f.label) + '</label><input class="form-input" id="rec-f-' + fi + '" value="' + esc(val) + '">';
  }).join('');
  openModal('modal-record');
}

function buildPromptSuggestion(data) {
  var w = worldOf();
  var u = (data && data.user) || {};
  var lines = [];
  lines.push('这是一个' + (w.genre || '剧情向') + '角色扮演世界，系统名为「' + w.system_name + '」，货币为「' + w.points_name + '」。');
  lines.push('请随剧情自动调用 task_shop 工具发布任务、发放道具、更新商城商品，并实时维护主角状态与人物档案表。');
  if (u.name) lines.push('当前主角：' + u.name + (u.status ? '（' + u.status + '）' : '') + '。');
  return lines.join(String.fromCharCode(10));
}

function syncBuyPreview() {
  var w = worldOf();
  var total = buyState.cost * buyState.qty;
  $('buy-qty-val').innerText = String(buyState.qty);
  $('buy-total-tip').innerText = '合计消耗：' + num(total) + ' ' + w.points_name + (buyState.reqText ? ('（另需每件 ' + buyState.reqText + '）') : '');
}

function openHeroModal(heroId) {
  var list = (currentData && currentData.protagonists) || [];
  var h = heroId ? findById(list, heroId) : null;
  $('edit-hero-id').value = h ? h.id : '';
  $('user-modal-title').innerText = h ? '编辑主角信息' : '添加主角';
  $('f-user-name').value = h ? (h.name || '') : '';
  $('f-user-loc').value = h ? (h.location || '') : '';
  $('f-user-status').value = h ? (h.status || '') : '';
  $('f-user-notes').value = h ? (h.notes || '') : '';
  openModal('modal-user');
}
window.renderAll = function (data) {
  if (!data) return;
  currentData = data;
  applyWorld();
  var tasks = Array.isArray(data.tasks) ? data.tasks : [];
  var props = Array.isArray(data.props) ? data.props : [];
  var shop = Array.isArray(data.shop_items) ? data.shop_items : [];
  var pts = Number(data.points) || 0;
  var activeCount = tasks.filter(function (t) { return t && t.status === 'pending'; }).length;

  $('hdr-points').innerText = num(pts);
  $('hdr-active').innerText = '进行中 ' + activeCount;
  $('tab-tasks').innerHTML = '01 任务' + (activeCount ? '<span class="tab-dot">' + activeCount + '</span>' : '');

  renderTasks(tasks);
  renderProps(props);
  renderShop(shop, pts);
  renderPointsAndResources(data);
  renderProtagonist(data);
  renderDossiers(data);
  renderDirectives(data);
};

function openPromptModal() {
  var w = (currentData && currentData.world) || {};
  $('prompt-custom').value = w.custom_prompt || '';
  $('prompt-enabled').checked = w.prompt_enabled !== false;
  $('prompt-preview').innerText = '正在读取实时提示词块…';
  openModal('modal-prompt');
  callNative('get_prompt_preview', { custom_prompt: w.custom_prompt || '' });
}

function initEvents() {
  var d = new Date();
  $('issue-date').innerText = 'STARDUST 4.0 · ' + d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());

  document.querySelectorAll('.tab').forEach(function (btn) {
    btn.addEventListener('click', function () { switchTab(btn.getAttribute('data-tab')); });
  });

  $('f-task-type').addEventListener('change', function () {
    if ($('f-task-type').value === '__add_type__') {
      $('f-task-type').value = taskTypeSelectPrev || 'main';
      openTaskTypeModal('');
    } else {
      taskTypeSelectPrev = $('f-task-type').value;
    }
  });

  document.querySelectorAll('#dossier-tabs .fchip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.querySelectorAll('#dossier-tabs .fchip').forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      dossierSec = chip.getAttribute('data-sec') || 'all';
      renderDossiers(currentData || {});
    });
  });

  $('btn-view-mode').addEventListener('click', function () {
    dossierView = dossierView === 'card' ? 'table' : 'card';
    try { window.localStorage.setItem(VIEW_KEY, dossierView); } catch (e) {}
    syncViewModeBtn();
    renderDossiers(currentData || {});
  });

  $('task-search').addEventListener('input', function () { renderTasks((currentData && currentData.tasks) || []); });
  $('prop-search').addEventListener('input', function () { renderProps((currentData && currentData.props) || []); });
  $('shop-search').addEventListener('input', function () { renderShop((currentData && currentData.shop_items) || [], Number(currentData && currentData.points) || 0); });

  $('drawer-done-head').addEventListener('click', function () { $('drawer-done').classList.toggle('open'); });
  $('drawer-ledger-head').addEventListener('click', function () { $('drawer-ledger').classList.toggle('open'); });
  $('drawer-used-head').addEventListener('click', function () { $('drawer-used').classList.toggle('open'); });

  $('btn-refresh').addEventListener('click', function () { callNative('refresh', { notify: true }); });
  $('btn-theme').addEventListener('click', toggleTheme);
  $('btn-prompt').addEventListener('click', openPromptModal);

  $('btn-open-time').addEventListener('click', function () {
    $('time-delta').value = '1';
    $('time-label').value = '';
    openModal('modal-time');
  });
  $('btn-confirm-time').addEventListener('click', function () {
    closeModal('modal-time');
    callNative('advance_time', { delta: Number($('time-delta').value) || 1, label: $('time-label').value.trim() });
  });

  $('hero-balance-box').addEventListener('click', function () {
    $('delta-target-id').value = '';
    $('delta-eyebrow').innerText = 'CURRENCY · 调整余额';
    $('delta-title').innerText = '增减 ' + worldOf().points_name;
    $('delta-amount').value = '';
    $('delta-reason').value = '手动调整';
    openModal('modal-delta');
  });

  $('btn-confirm-delta').addEventListener('click', function () {
    var amt = Number($('delta-amount').value);
    if (!amt) { toast('请输入非 0 数值'); return; }
    var rsn = $('delta-reason').value.trim() || '手动调整';
    var resId = $('delta-target-id').value;
    closeModal('modal-delta');
    if (resId) callNative('adjust_resource', { resource_id: resId, delta: amt, reason: rsn });
    else callNative('adjust_points', { amount: amt, reason: rsn });
  });

  $('btn-save-world').addEventListener('click', function () {
    callNative('save_world', {
      system_name: $('cfg-sysname').value.trim(),
      genre: $('cfg-genre').value.trim(),
      points_name: $('cfg-currency').value.trim(),
      time_unit: $('cfg-unit').value.trim(),
      story_time: Number($('cfg-time').value) || 0,
      story_label: $('cfg-label').value.trim(),
      theme: $('cfg-theme').value,
      shop_refresh_interval: Number($('cfg-shop-iv').value) || 0,
      task_refresh_interval: Number($('cfg-task-iv').value) || 0
    });
  });

  $('btn-add-directive').addEventListener('click', function () {
    var txt = $('dir-content').value.trim();
    if (!txt) { toast('请输入定制指令内容'); return; }
    callNative('save_directive', { scope: $('dir-scope').value, content: txt });
    $('dir-content').value = '';
  });

  $('btn-save-task').addEventListener('click', function () {
    var title = $('f-task-title').value.trim();
    if (!title) { toast('任务标题不能为空'); return; }
    closeModal('modal-task');
    callNative('save_task', {
      id: $('edit-task-id').value,
      title: title,
      type: $('f-task-type').value,
      categories: normalizeTagList($('f-task-type').value),
      reward: Number($('f-task-reward').value) || 0,
      time_limit: Number($('f-task-limit').value) || 0,
      penalty: Number($('f-task-penalty').value) || 0,
      reward_resources: $('f-task-res').value.trim(),
      reward_props: $('f-task-props').value.trim(),
      description: $('f-task-desc').value.trim()
    });
  });

  $('btn-save-cat').addEventListener('click', function () {
    var catName = $('f-cat-name').value.trim();
    if (!catName) { toast('分类名称不能为空'); return; }
    callNative('save_category', {
      id: $('edit-cat-id').value,
      name: catName,
      note: $('f-cat-note').value.trim()
    });
  });

  $('btn-save-tt').addEventListener('click', function () {
    var ttName = $('f-tt-name').value.trim();
    if (!ttName) { toast('任务类型名称不能为空'); return; }
    callNative('save_task_type', {
      id: $('edit-tt-id').value,
      name: ttName,
      note: $('f-tt-note').value.trim()
    });
  });

  $('btn-save-prop').addEventListener('click', function () {
    var nm = $('f-prop-name').value.trim();
    if (!nm) { toast('道具名称不能为空'); return; }
    closeModal('modal-prop');
    callNative('save_prop', {
      id: $('edit-prop-id').value,
      name: nm,
      category: normalizeTagList($('f-prop-cat').value.trim())[0] || '',
      categories: normalizeTagList($('f-prop-cat').value.trim()),
      quantity: parseInt($('f-prop-qty').value, 10) || 1,
      icon: $('f-prop-icon').value.trim(),
      effect: $('f-prop-effect').value.trim(),
      description: $('f-prop-desc').value.trim()
    });
  });

  $('use-minus').addEventListener('click', function () { if (useState.qty > 1) { useState.qty--; $('use-qty-val').innerText = String(useState.qty); } });
  $('use-plus').addEventListener('click', function () { if (useState.qty < useState.max) { useState.qty++; $('use-qty-val').innerText = String(useState.qty); } });
  $('btn-confirm-use').addEventListener('click', function () {
    closeModal('modal-use');
    if ($('use-mode').value === 'equip') {
      callNative('equip_prop', { prop_id: $('use-id').value, slot: $('use-slot-input').value.trim() });
    } else {
      callNative('use_prop', { prop_id: $('use-id').value, quantity: useState.qty });
    }
  });

  $('btn-save-shop').addEventListener('click', function () {
    var nm = $('f-shop-name').value.trim();
    if (!nm) { toast('商品名称不能为空'); return; }
    closeModal('modal-shop-edit');
    callNative('save_shop_item', {
      id: $('edit-shop-id').value,
      name: nm,
      category: normalizeTagList($('f-shop-cat').value.trim())[0] || '',
      categories: normalizeTagList($('f-shop-cat').value.trim()),
      cost: Number($('f-shop-cost').value) || 0,
      icon: $('f-shop-icon').value.trim(),
      stock: parseInt($('f-shop-stock').value, 10),
      stock_max: parseInt($('f-shop-max').value, 10),
      cost_resources: $('f-shop-req').value.trim(),
      effect: $('f-shop-effect').value.trim(),
      description: $('f-shop-desc').value.trim()
    });
  });

  $('buy-minus').addEventListener('click', function () { if (buyState.qty > 1) { buyState.qty--; syncBuyPreview(); } });
  $('buy-plus').addEventListener('click', function () { if (buyState.qty < buyState.max) { buyState.qty++; syncBuyPreview(); } });
  $('btn-confirm-buy').addEventListener('click', function () {
    closeModal('modal-buy');
    callNative('buy_item', { item_id: $('buy-id').value, quantity: buyState.qty });
  });

  $('btn-save-res').addEventListener('click', function () {
    var nm = $('f-res-name').value.trim();
    if (!nm) { toast('资源名称不能为空'); return; }
    closeModal('modal-res');
    callNative('save_resource', {
      id: $('edit-res-id').value,
      name: nm,
      icon: $('f-res-icon').value.trim(),
      amount: Number($('f-res-amount').value) || 0,
      unit: $('f-res-unit').value.trim(),
      description: $('f-res-desc').value.trim()
    });
  });

  $('btn-save-user').addEventListener('click', function () {
    var heroNm = $('f-user-name').value.trim();
    if (!heroNm) { toast('主角姓名不能为空'); return; }
    closeModal('modal-user');
    callNative('save_protagonist', {
      id: $('edit-hero-id').value,
      name: heroNm,
      location: $('f-user-loc').value.trim(),
      status: $('f-user-status').value.trim(),
      notes: $('f-user-notes').value.trim()
    });
  });

  $('btn-save-equip').addEventListener('click', function () {
    var nm = $('f-equip-name').value.trim();
    if (!nm) { toast('装备名称不能为空'); return; }
    closeModal('modal-equip');
    callNative('save_equipment', {
      id: $('edit-equip-id').value,
      name: nm,
      slot: $('f-equip-slot').value.trim(),
      effect: $('f-equip-effect').value.trim(),
      icon: $('f-equip-icon').value.trim()
    });
  });

  $('btn-confirm-record').addEventListener('click', function () {
    var vals = {};
    for (var i = 0; i < recordFieldDefs.length; i++) {
      var el = $('rec-f-' + i);
      vals[recordFieldDefs[i].key] = el ? el.value.trim() : '';
    }
    closeModal('modal-record');
    callNative('save_record', {
      type: $('record-type').value,
      id: $('record-id').value,
      table_id: $('record-table-id').value,
      values: vals
    });
  });

  $('btn-confirm-new-table').addEventListener('click', function () {
    var nm = $('new-table-name').value.trim();
    var cols = $('new-table-cols').value.trim();
    if (!nm || !cols) { toast('请填写表名与列名'); return; }
    closeModal('modal-new-table');
    callNative('save_custom_table', { id: $('edit-table-id').value, name: nm, columns: cols });
  });

  $('btn-prompt-fill').addEventListener('click', function () {
    var txt = buildPromptSuggestion(currentData || {});
    $('prompt-custom').value = txt;
    callNative('get_prompt_preview', { custom_prompt: txt });
  });
  $('prompt-custom').addEventListener('change', function () {
    callNative('get_prompt_preview', { custom_prompt: $('prompt-custom').value });
  });
  $('btn-confirm-prompt').addEventListener('click', function () {
    closeModal('modal-prompt');
    callNative('save_prompt', { custom_prompt: $('prompt-custom').value, prompt_enabled: $('prompt-enabled').checked });
  });

  $('btn-confirm-json').addEventListener('click', function () {
    if ($('json-mode').value === 'import') {
      var raw = $('json-textarea').value.trim();
      if (!raw) { toast('请先粘贴 JSON 存档'); return; }
      closeModal('modal-json');
      callNative('import_data', { json_text: raw });
    } else {
      var ta = $('json-textarea');
      ta.select();
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ta.value).then(function () { toast('已复制到剪贴板'); }).catch(function () { document.execCommand('copy'); toast('已复制 JSON'); });
        } else {
          document.execCommand('copy');
          toast('已复制 JSON');
        }
      } catch (e) { toast('请长按文本框全选复制'); }
    }
  });

  $('btn-reset').addEventListener('click', function () {
    $('reset-all-chats').checked = false;
    openModal('modal-reset');
  });
  $('btn-confirm-reset').addEventListener('click', function () {
    closeModal('modal-reset');
    callNative('reset_all', { scope: $('reset-all-chats').checked ? 'all' : 'chat' });
  });
  $('btn-clear-ai').addEventListener('click', function () {
    openModal('modal-clear-ai');
  });
  $('btn-confirm-clear-ai').addEventListener('click', function () {
    closeModal('modal-clear-ai');
    callNative('clear_ai_generated', {});
  });

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('mask')) { t.classList.remove('active'); return; }
    var closer = t && t.closest ? t.closest('[data-close]') : null;
    if (closer) { closeModal(closer.getAttribute('data-close')); return; }
    var el = t && t.closest ? t.closest('[data-action]') : null;
    if (!el) return;
    var act = el.getAttribute('data-action');
    var id = el.getAttribute('data-id') || '';

    if (act === 'jump-settings') {
      switchTab('panel-custom');
    } else if (act === 'open-prompt-modal') {
      openPromptModal();
    } else if (act === 'open-task-modal') {
      $('task-modal-title').innerText = '发布任务';
      $('edit-task-id').value = '';
      $('f-task-title').value = '';
      fillTaskTypeSelect('main');
      taskTypeSelectPrev = 'main';
      $('f-task-reward').value = '0';
      $('f-task-limit').value = '0';
      $('f-task-penalty').value = '0';
      $('f-task-res').value = '';
      $('f-task-props').value = '';
      $('f-task-desc').value = '';
      openModal('modal-task');
    } else if (act === 'edit-task') {
      var tk = findById((currentData && currentData.tasks) || [], id);
      if (!tk) return;
      $('task-modal-title').innerText = '编辑任务';
      $('edit-task-id').value = tk.id;
      $('f-task-title').value = tk.title || '';
      fillTaskTypeSelect(taskTagsOf(tk)[0] || tk.type || 'main');
      taskTypeSelectPrev = $('f-task-type').value;
      $('f-task-reward').value = String(tk.reward || 0);
      $('f-task-limit').value = String(tk.time_limit || 0);
      $('f-task-penalty').value = String(tk.penalty || 0);
      $('f-task-res').value = (tk.reward_resources || []).map(function (r) { return r.name + ':' + r.amount; }).join(', ');
      $('f-task-props').value = (tk.reward_props || []).map(function (p) { return p.name + ':' + (p.quantity || 1); }).join(', ');
      $('f-task-desc').value = tk.description || '';
      openModal('modal-task');
    } else if (act === 'accept-task') {
      callNative('accept_task', { task_id: id, accept_as: el.getAttribute('data-as') || 'side' });
    } else if (act === 'complete-task') {
      callNative('complete_task', { task_id: id });
    } else if (act === 'delete-task') {
      callNative('delete_task', { task_id: id });
    } else if (act === 'clear-archived-tasks') {
      callNative('clear_archived_tasks', {});
    } else if (act === 'open-prop-modal') {
      $('prop-modal-title').innerText = '新增道具';
      $('edit-prop-id').value = '';
      $('f-prop-name').value = '';
      $('f-prop-cat').value = '';
      $('f-prop-qty').value = '1';
      $('f-prop-icon').value = '🎁';
      $('f-prop-effect').value = '';
      $('f-prop-desc').value = '';
      openModal('modal-prop');
    } else if (act === 'edit-prop') {
      var pr = findById((currentData && currentData.props) || [], id);
      if (!pr) return;
      $('prop-modal-title').innerText = '编辑道具';
      $('edit-prop-id').value = pr.id;
      $('f-prop-name').value = pr.name || '';
      $('f-prop-cat').value = itemCategoryTags(pr).filter(function (cat) { return cat !== '未分类'; }).join(' / ');
      $('f-prop-qty').value = String(pr.quantity || 1);
      $('f-prop-icon').value = pr.icon || '🎁';
      $('f-prop-effect').value = pr.effect || '';
      $('f-prop-desc').value = pr.description || '';
      openModal('modal-prop');
    } else if (act === 'open-use') {
      var up = findById((currentData && currentData.props) || [], id);
      if (!up) return;
      var mode = el.getAttribute('data-mode') || 'use';
      $('use-id').value = up.id;
      $('use-mode').value = mode;
      $('use-name').innerText = up.name;
      useState = { id: up.id, qty: 1, max: Math.max(1, Number(up.quantity) || 1) };
      $('use-qty-val').innerText = '1';
      if (mode === 'equip') {
        $('use-eyebrow').innerText = 'EQUIP · 穿戴装备';
        $('use-qty-box').style.display = 'none';
        $('use-slot-box').style.display = '';
        $('use-slot-input').value = itemCategoryTags(up)[0] || '装备';
      } else {
        $('use-eyebrow').innerText = 'USE · 使用道具';
        $('use-qty-box').style.display = '';
        $('use-slot-box').style.display = 'none';
      }
      openModal('modal-use');
    } else if (act === 'delete-prop') {
      callNative('delete_prop', { prop_id: id });
    } else if (act === 'open-shop-modal') {
      $('shop-modal-title').innerText = '上架商品';
      $('edit-shop-id').value = '';
      $('f-shop-name').value = '';
      $('f-shop-cat').value = '';
      $('f-shop-cost').value = '0';
      $('f-shop-icon').value = '🎁';
      $('f-shop-stock').value = '-1';
      $('f-shop-max').value = '-1';
      $('f-shop-req').value = '';
      $('f-shop-effect').value = '';
      $('f-shop-desc').value = '';
      openModal('modal-shop-edit');
    } else if (act === 'edit-shop') {
      var si = findById((currentData && currentData.shop_items) || [], id);
      if (!si) return;
      $('shop-modal-title').innerText = '编辑商品';
      $('edit-shop-id').value = si.id;
      $('f-shop-name').value = si.name || '';
      $('f-shop-cat').value = itemCategoryTags(si).filter(function (cat) { return cat !== '未分类'; }).join(' / ');
      $('f-shop-cost').value = String(si.cost || 0);
      $('f-shop-icon').value = si.icon || '🎁';
      $('f-shop-stock').value = String(si.stock == null ? -1 : si.stock);
      $('f-shop-max').value = String(si.stock_max == null ? -1 : si.stock_max);
      $('f-shop-req').value = (si.cost_resources || []).map(function (r) { return r.name + ':' + r.amount; }).join(', ');
      $('f-shop-effect').value = si.effect || '';
      $('f-shop-desc').value = si.description || '';
      openModal('modal-shop-edit');
    } else if (act === 'delete-shop') {
      callNative('delete_shop_item', { item_id: id });
    } else if (act === 'open-buy') {
      if (el.disabled) return;
      var bi = findById((currentData && currentData.shop_items) || [], id);
      if (!bi) return;
      var pts = Number(currentData && currentData.points) || 0;
      var unitCost = Number(bi.cost) || 0;
      var maxByPts = unitCost > 0 ? Math.max(1, Math.floor(pts / unitCost)) : 99;
      var maxByStock = (bi.stock != null && Number(bi.stock) >= 0) ? Number(bi.stock) : 99;
      var reqStr = (bi.cost_resources || []).map(function (r) { return r.name + '×' + r.amount; }).join(' + ');
      buyState = { id: bi.id, cost: unitCost, stock: bi.stock, qty: 1, max: Math.max(1, Math.min(99, maxByPts, maxByStock)), reqText: reqStr };
      $('buy-id').value = bi.id;
      $('buy-name').innerText = bi.name;
      $('buy-desc').innerText = (bi.effect || '') + (bi.description ? (String.fromCharCode(10) + bi.description) : '');
      syncBuyPreview();
      openModal('modal-buy');
    } else if (act === 'open-adjust-points') {
      $('delta-target-id').value = '';
      $('delta-eyebrow').innerText = 'CURRENCY · 调整余额';
      $('delta-title').innerText = '增减 ' + worldOf().points_name;
      $('delta-amount').value = '';
      $('delta-reason').value = '手动调整';
      openModal('modal-delta');
    } else if (act === 'open-adjust-res') {
      var ar = findById((currentData && currentData.resources) || [], id);
      if (!ar) return;
      $('delta-target-id').value = ar.id;
      $('delta-eyebrow').innerText = 'RESOURCE · 调整资源';
      $('delta-title').innerText = '增减「' + ar.name + '」';
      $('delta-amount').value = '';
      $('delta-reason').value = '手动调整';
      openModal('modal-delta');
    } else if (act === 'quick-res') {
      callNative('adjust_resource', { resource_id: id, delta: Number(el.getAttribute('data-delta')) || 0, reason: '快捷调整' });
    } else if (act === 'open-res-modal') {
      $('res-modal-title').innerText = '新增特殊资源';
      $('edit-res-id').value = '';
      $('f-res-name').value = '';
      $('f-res-icon').value = '🧪';
      $('f-res-amount').value = '0';
      $('f-res-unit').value = '';
      $('f-res-desc').value = '';
      openModal('modal-res');
    } else if (act === 'edit-res') {
      var er = findById((currentData && currentData.resources) || [], id);
      if (!er) return;
      $('res-modal-title').innerText = '编辑资源';
      $('edit-res-id').value = er.id;
      $('f-res-name').value = er.name || '';
      $('f-res-icon').value = er.icon || '🧪';
      $('f-res-amount').value = String(er.amount || 0);
      $('f-res-unit').value = er.unit || '';
      $('f-res-desc').value = er.description || '';
      openModal('modal-res');
    } else if (act === 'delete-res') {
      callNative('delete_resource', { resource_id: id });
    } else if (act === 'clear-ledgers') {
      callNative('clear_ledgers', { target: 'all' });
    } else if (act === 'open-user-modal') {
      openHeroModal(((currentData && currentData.user) || {}).active_id || '');
    } else if (act === 'add-protagonist') {
      openHeroModal('');
    } else if (act === 'edit-protagonist') {
      openHeroModal(id);
    } else if (act === 'set-active-protagonist') {
      callNative('set_active_protagonist', { id: id });
    } else if (act === 'delete-protagonist') {
      callNative('delete_protagonist', { id: id });
    } else if (act === 'open-equip-modal') {
      $('equip-modal-title').innerText = '新增穿戴装备';
      $('edit-equip-id').value = '';
      $('f-equip-name').value = '';
      $('f-equip-slot').value = '';
      $('f-equip-effect').value = '';
      $('f-equip-icon').value = '🎽';
      openModal('modal-equip');
    } else if (act === 'edit-equip') {
      var eq = findById(((currentData && currentData.user && currentData.user.equipment) || []), id);
      if (!eq) return;
      $('equip-modal-title').innerText = '编辑装备';
      $('edit-equip-id').value = eq.id;
      $('f-equip-name').value = eq.name || '';
      $('f-equip-slot').value = eq.slot || '';
      $('f-equip-effect').value = eq.effect || '';
      $('f-equip-icon').value = eq.icon || '🎽';
      openModal('modal-equip');
    } else if (act === 'unequip') {
      callNative('unequip_item', { equipment_id: id });
    } else if (act === 'delete-equip') {
      callNative('delete_equipment', { equipment_id: id });
    } else if (act === 'clear-used-props') {
      callNative('clear_used_props', {});
    } else if (act === 'open-record') {
      openRecordModal(el.getAttribute('data-type') || '', '', el.getAttribute('data-table-id') || '');
    } else if (act === 'edit-record') {
      openRecordModal(el.getAttribute('data-type') || '', id, el.getAttribute('data-table-id') || '');
    } else if (act === 'delete-record') {
      callNative('delete_record', { type: el.getAttribute('data-type') || '', id: id, table_id: el.getAttribute('data-table-id') || '' });
    } else if (act === 'open-table-modal') {
      $('table-modal-title').innerText = '新建自定义表格';
      $('edit-table-id').value = '';
      $('new-table-name').value = '';
      $('new-table-cols').value = '';
      openModal('modal-new-table');
    } else if (act === 'edit-table') {
      var tb = findById((currentData && currentData.custom_tables) || [], id);
      if (!tb) return;
      $('table-modal-title').innerText = '编辑表格与列';
      $('edit-table-id').value = tb.id;
      $('new-table-name').value = tb.name || '';
      $('new-table-cols').value = (tb.columns || []).map(function (c) { return c.name; }).join(', ');
      openModal('modal-new-table');
    } else if (act === 'delete-table') {
      callNative('delete_custom_table', { table_id: id });
    } else if (act === 'toggle-dir') {
      callNative('toggle_directive', { id: id });
    } else if (act === 'delete-dir') {
      callNative('delete_directive', { id: id });
    } else if (act === 'edit-cat') {
      openCategoryModal(id);
    } else if (act === 'delete-cat') {
      callNative('delete_category', { id: id });
    } else if (act === 'toggle-cat-lock') {
      callNative('toggle_category_lock', { id: id });
    } else if (act === 'edit-task-type') {
      openTaskTypeModal(id);
    } else if (act === 'delete-task-type') {
      callNative('delete_task_type', { id: id });
    } else if (act === 'toggle-task-type-lock') {
      callNative('toggle_task_type_lock', { id: id });
    } else if (act === 'export-json') {
      callNative('export_data', {});
    } else if (act === 'open-import-json') {
      $('json-mode').value = 'import';
      $('json-eyebrow').innerText = 'IMPORT · 导入存档';
      $('json-title').innerText = '粘贴存档 JSON 恢复数据';
      $('json-textarea').value = '';
      $('json-textarea').readOnly = false;
      $('btn-confirm-json').innerText = '确认导入覆盖';
      openModal('modal-json');
    }
  });

  window.addEventListener('focus', function () { callNative('refresh_if_changed', {}); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') callNative('refresh_if_changed', {}); });
  setInterval(function () { if (document.visibilityState === 'visible') callNative('refresh_if_changed', {}); }, 4000);
}

function bootstrap() {
  loadPrefs();
  initEvents();
  if (currentData) window.renderAll(currentData);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootstrap);
else bootstrap();
</script>
</body>
</html>`;

exports.html = html;
exports.getHtml = function () { return html; };