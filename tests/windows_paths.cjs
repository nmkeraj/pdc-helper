// Checks the file paths "Test this" uses, on Windows and Mac: node tests/windows_paths.cjs
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("node:assert/strict");
const src = fs.readFileSync(path.join(__dirname, "../src/PDCFixer.js"), "utf8").replace(/\r\n/g, "\n");
const take = re => { const m = re.exec(src); assert(m, "not found: " + re); return m[0]; };
const ctx = vm.createContext({ patcher: { filepath: "" } });
vm.runInContext(take(/^const slashes = .*$/m) + take(/^function myFolder\(\) \{[\s\S]*?^\}/m) + take(/^function fileUrl\(p\) \{[\s\S]*?^\}/m), ctx);
const folder = p => { ctx.patcher.filepath = p; return ctx.myFolder(); };
const lib = "C:/Users/JM N/Documents/Ableton/User Library/";
assert.equal(folder(lib + "PDC Helper.amxd"), lib);
assert.equal(folder((lib + "PDC Helper.amxd").replace(/\//g, "\\")), lib);
assert.equal(folder("\\\\nas\\music\\PDC Helper.amxd"), "//nas/music/");
assert.equal(folder("My Disk:/a\\b/PDC Helper.amxd"), "My Disk:/a\\b/");
assert.equal(folder(""), "");
assert.equal(ctx.fileUrl(lib + "PDC Probe.amxd"), "file:///C:/Users/JM%20N/Documents/Ableton/User%20Library/PDC%20Probe.amxd");
assert.equal(ctx.fileUrl("D:\\Dev #1\\x.amxd"), "file:///D:/Dev%20%231/x.amxd");
assert.equal(ctx.fileUrl("//nas/music/x.amxd"), "file://nas/music/x.amxd");
assert.equal(ctx.fileUrl("My Disk:/Dev #1/x.amxd"), "file:///Volumes/My%20Disk/Dev%20%231/x.amxd");
console.log("all Windows and Mac paths passed");
