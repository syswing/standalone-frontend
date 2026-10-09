const fs = require("fs");
const path = require("path");
const JavaScriptObfuscator = require("javascript-obfuscator");

const h5Dir = path.join(__dirname, "build");

function findJsFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) {
    console.error(`❌ H5构建目录不存在: ${dir}`);
    console.error("请先在HBuilderX中完成H5构建（发布 → 网站H5-手机版）");
    process.exit(1);
  }
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(findJsFiles(fullPath));
    } else if (item.endsWith(".js")) {
      results.push(fullPath);
    }
  }
  return results;
}

const options = {
  compact: true,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  stringArray: true,
  stringArrayEncoding: ["rc4"],
  stringArrayThreshold: 0.75,
  renameGlobals: false,
  selfDefending: false,
  disableConsoleOutput: false,
  identifierNamesGenerator: "hexadecimal",
  transformObjectKeys:true
};

console.log("🔍 扫描JS文件...");
const jsFiles = findJsFiles(h5Dir);
console.log(`📦 找到 ${jsFiles.length} 个JS文件，开始混淆...`);

let count = 0;
for (const file of jsFiles) {
  try {
    // vConsole 内部用 eval，混淆后必坏；它只是联调工具，跳过不影响业务代码
    if (path.basename(file).toLowerCase().includes("vconsole")) {
      console.log(`  ⏭️  跳过 ${path.relative(h5Dir, file)}（联调工具）`);
      continue;
    }
    const code = fs.readFileSync(file, "utf8");
    if (code.length < 50) continue;
    const result = JavaScriptObfuscator.obfuscate(code, options);
    fs.writeFileSync(file, result.getObfuscatedCode(), "utf8");
    count++;
    console.log(`  ✅ ${path.relative(h5Dir, file)}`);
  } catch (err) {
    console.log(`  ❌ ${path.relative(h5Dir, file)}: ${err.message}`);
  }
}

console.log(`\n🎉 混淆完成！成功混淆 ${count}/${jsFiles.length} 个文件`);
