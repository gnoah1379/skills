#!/usr/bin/env node
// Entry of dist/otask.js, the CLI agents run (`otask ...`). The engine is src/otask.js.
"use strict";
require("./otask.js").run(process.argv.slice(2)).then((code) => { process.exitCode = code; });
