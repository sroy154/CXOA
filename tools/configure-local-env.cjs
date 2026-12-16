const fs = require("node:fs");
const crypto = require("node:crypto");

const path = ".env";
const contents = fs.readFileSync(path, "utf8");
if (!/^DEV_API_TOKEN=/m.test(contents)) {
  fs.appendFileSync(path, `\nDEV_API_TOKEN=${crypto.randomBytes(32).toString("hex")}\n`);
}
console.log("DEV_API_TOKEN configured for local development");
