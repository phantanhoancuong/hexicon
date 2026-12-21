const ts = require(
  require("path").join(process.cwd(), "node_modules", "typescript"),
);
const fs = require("fs"),
  path = require("path");
const ROOT = process.cwd();
const MOVES = {
  "src/shared/game/game.ts": "src/shared/game/state.ts",
  "src/client/game/names.ts": "src/client/game/perspective.ts",
  "src/client/game/stats.ts": "src/client/game/wordStats.ts",
  "src/client/game/territoryOutline.ts": "src/client/game/territoryPaths.ts",
  "src/client/online/server.ts": "src/client/online/roomApi.ts",
  "src/client/settings/settings.ts": "src/client/settings/preferences.ts",
  "src/client/sound/sounds.ts": "src/client/sound/playSound.ts",
  "src/client/dictionary/dictionaryLoader.ts":
    "src/client/dictionary/loadDictionary.ts",
  "src/client/tutorial/tutorialProgress.ts": "src/client/tutorial/progress.ts",
  "src/components/tutorial/previews.ts":
    "src/components/tutorial/rulePreviews.ts",
  "src/components/tutorial/steps.ts":
    "src/components/tutorial/tutorialPages.ts",
  "src/components/menu/JoinRoom.tsx": "src/components/menu/JoinRoomForm.tsx",
  "src/components/menu/Options.tsx": "src/components/menu/MenuOptions.tsx",
  "server/room/dictionary.ts": "server/room/getDictionary.ts",
};
const mod = (p) => {
  const m = p.replace(/\.(ts|tsx)$/, "");
  return m.startsWith("src/") ? "@/" + m.slice(4) : "@server/" + m.slice(7);
};
const SPEC = {};
for (const [a, b] of Object.entries(MOVES)) SPEC[mod(a)] = mod(b);
function walk(d, o = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      if (["node_modules", ".next", ".wrangler"].includes(e.name)) continue;
      walk(p, o);
    } else if (/\.(ts|tsx)$/.test(e.name)) o.push(p);
  }
  return o;
}
let edits = 0;
for (const f of [...walk(ROOT + "/src"), ...walk(ROOT + "/server")]) {
  let raw = fs.readFileSync(f, "utf8");
  const sf = ts.createSourceFile(f, raw, ts.ScriptTarget.Latest, true);
  const spans = [];
  sf.forEachChild((n) => {
    if (
      (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
      n.moduleSpecifier &&
      SPEC[n.moduleSpecifier.text]
    )
      spans.push([
        n.moduleSpecifier.getStart() + 1,
        n.moduleSpecifier.getEnd() - 1,
        SPEC[n.moduleSpecifier.text],
      ]);
  });
  let out = raw;
  for (const [s, e, t] of spans.sort((a, b) => b[0] - a[0]))
    out = out.slice(0, s) + t + out.slice(e);
  const base = path.relative(ROOT, f).replace(/\\/g, "/");
  out = out.replace(/\bgetGameResult\b/g, "getGameOutcome");
  if (base === "src/shared/game/grid.ts")
    out = out.replace(/\bGameResult\b/g, "GameOutcome");
  if (base === "src/components/menu/JoinRoom.tsx")
    out = out.replace(/\bJoinRoom\b/g, "JoinRoomForm");
  if (base === "src/components/menu/MenuPanel.tsx")
    out = out
      .replace(
        /import JoinRoom from "@\/components\/menu\/JoinRoomForm"/,
        'import JoinRoomForm from "@/components/menu/JoinRoomForm"',
      )
      .replace(/<JoinRoom \/>/, "<JoinRoomForm />");
  if (out !== raw) {
    fs.writeFileSync(f, out);
    edits += spans.length;
  }
}
for (const [a, b] of Object.entries(MOVES))
  fs.renameSync(path.join(ROOT, a), path.join(ROOT, b));
console.log({ moved: Object.keys(MOVES).length, specEdits: edits });
