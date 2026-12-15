"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/js-yaml/lib/common.js
var require_common = __commonJS({
  "node_modules/js-yaml/lib/common.js"(exports2, module2) {
    "use strict";
    function isNothing(subject) {
      return typeof subject === "undefined" || subject === null;
    }
    function isObject(subject) {
      return typeof subject === "object" && subject !== null;
    }
    function toArray(sequence) {
      if (Array.isArray(sequence)) return sequence;
      else if (isNothing(sequence)) return [];
      return [sequence];
    }
    function extend(target, source) {
      if (source) {
        const sourceKeys = Object.keys(source);
        for (let index = 0, length = sourceKeys.length; index < length; index += 1) {
          const key = sourceKeys[index];
          target[key] = source[key];
        }
      }
      return target;
    }
    function repeat(string, count) {
      let result = "";
      for (let cycle = 0; cycle < count; cycle += 1) {
        result += string;
      }
      return result;
    }
    function isNegativeZero(number) {
      return number === 0 && Number.NEGATIVE_INFINITY === 1 / number;
    }
    module2.exports.isNothing = isNothing;
    module2.exports.isObject = isObject;
    module2.exports.toArray = toArray;
    module2.exports.repeat = repeat;
    module2.exports.isNegativeZero = isNegativeZero;
    module2.exports.extend = extend;
  }
});

// node_modules/js-yaml/lib/exception.js
var require_exception = __commonJS({
  "node_modules/js-yaml/lib/exception.js"(exports2, module2) {
    "use strict";
    function formatError(exception, compact) {
      let where = "";
      const message = exception.reason || "(unknown reason)";
      if (!exception.mark) return message;
      if (exception.mark.name) {
        where += 'in "' + exception.mark.name + '" ';
      }
      where += "(" + (exception.mark.line + 1) + ":" + (exception.mark.column + 1) + ")";
      if (!compact && exception.mark.snippet) {
        where += "\n\n" + exception.mark.snippet;
      }
      return message + " " + where;
    }
    function YAMLException(reason, mark) {
      Error.call(this);
      this.name = "YAMLException";
      this.reason = reason;
      this.mark = mark;
      this.message = formatError(this, false);
      if (Error.captureStackTrace) {
        Error.captureStackTrace(this, this.constructor);
      } else {
        this.stack = new Error().stack || "";
      }
    }
    YAMLException.prototype = Object.create(Error.prototype);
    YAMLException.prototype.constructor = YAMLException;
    YAMLException.prototype.toString = function toString(compact) {
      return this.name + ": " + formatError(this, compact);
    };
    module2.exports = YAMLException;
  }
});

// node_modules/js-yaml/lib/snippet.js
var require_snippet = __commonJS({
  "node_modules/js-yaml/lib/snippet.js"(exports2, module2) {
    "use strict";
    var common = require_common();
    function getLine(buffer, lineStart, lineEnd, position, maxLineLength) {
      let head = "";
      let tail = "";
      const maxHalfLength = Math.floor(maxLineLength / 2) - 1;
      if (position - lineStart > maxHalfLength) {
        head = " ... ";
        lineStart = position - maxHalfLength + head.length;
      }
      if (lineEnd - position > maxHalfLength) {
        tail = " ...";
        lineEnd = position + maxHalfLength - tail.length;
      }
      return {
        str: head + buffer.slice(lineStart, lineEnd).replace(/\t/g, "→") + tail,
        pos: position - lineStart + head.length
        // relative position
      };
    }
    function padStart(string, max) {
      return common.repeat(" ", max - string.length) + string;
    }
    function makeSnippet(mark, options) {
      options = Object.create(options || null);
      if (!mark.buffer) return null;
      if (!options.maxLength) options.maxLength = 79;
      if (typeof options.indent !== "number") options.indent = 1;
      if (typeof options.linesBefore !== "number") options.linesBefore = 3;
      if (typeof options.linesAfter !== "number") options.linesAfter = 2;
      const re = /\r?\n|\r|\0/g;
      const lineStarts = [0];
      const lineEnds = [];
      let match;
      let foundLineNo = -1;
      while (match = re.exec(mark.buffer)) {
        lineEnds.push(match.index);
        lineStarts.push(match.index + match[0].length);
        if (mark.position <= match.index && foundLineNo < 0) {
          foundLineNo = lineStarts.length - 2;
        }
      }
      if (foundLineNo < 0) foundLineNo = lineStarts.length - 1;
      let result = "";
      const lineNoLength = Math.min(mark.line + options.linesAfter, lineEnds.length).toString().length;
      const maxLineLength = options.maxLength - (options.indent + lineNoLength + 3);
      for (let i = 1; i <= options.linesBefore; i++) {
        if (foundLineNo - i < 0) break;
        const line2 = getLine(
          mark.buffer,
          lineStarts[foundLineNo - i],
          lineEnds[foundLineNo - i],
          mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo - i]),
          maxLineLength
        );
        result = common.repeat(" ", options.indent) + padStart((mark.line - i + 1).toString(), lineNoLength) + " | " + line2.str + "\n" + result;
      }
      const line = getLine(mark.buffer, lineStarts[foundLineNo], lineEnds[foundLineNo], mark.position, maxLineLength);
      result += common.repeat(" ", options.indent) + padStart((mark.line + 1).toString(), lineNoLength) + " | " + line.str + "\n";
      result += common.repeat("-", options.indent + lineNoLength + 3 + line.pos) + "^\n";
      for (let i = 1; i <= options.linesAfter; i++) {
        if (foundLineNo + i >= lineEnds.length) break;
        const line2 = getLine(
          mark.buffer,
          lineStarts[foundLineNo + i],
          lineEnds[foundLineNo + i],
          mark.position - (lineStarts[foundLineNo] - lineStarts[foundLineNo + i]),
          maxLineLength
        );
        result += common.repeat(" ", options.indent) + padStart((mark.line + i + 1).toString(), lineNoLength) + " | " + line2.str + "\n";
      }
      return result.replace(/\n$/, "");
    }
    module2.exports = makeSnippet;
  }
});

// node_modules/js-yaml/lib/type.js
var require_type = __commonJS({
  "node_modules/js-yaml/lib/type.js"(exports2, module2) {
    "use strict";
    var YAMLException = require_exception();
    var TYPE_CONSTRUCTOR_OPTIONS = [
      "kind",
      "multi",
      "resolve",
      "construct",
      "instanceOf",
      "predicate",
      "represent",
      "representName",
      "defaultStyle",
      "styleAliases"
    ];
    var YAML_NODE_KINDS = [
      "scalar",
      "sequence",
      "mapping"
    ];
    function compileStyleAliases(map) {
      const result = {};
      if (map !== null) {
        Object.keys(map).forEach(function(style) {
          map[style].forEach(function(alias) {
            result[String(alias)] = style;
          });
        });
      }
      return result;
    }
    function Type(tag, options) {
      options = options || {};
      Object.keys(options).forEach(function(name) {
        if (TYPE_CONSTRUCTOR_OPTIONS.indexOf(name) === -1) {
          throw new YAMLException('Unknown option "' + name + '" is met in definition of "' + tag + '" YAML type.');
        }
      });
      this.options = options;
      this.tag = tag;
      this.kind = options["kind"] || null;
      this.resolve = options["resolve"] || function() {
        return true;
      };
      this.construct = options["construct"] || function(data) {
        return data;
      };
      this.instanceOf = options["instanceOf"] || null;
      this.predicate = options["predicate"] || null;
      this.represent = options["represent"] || null;
      this.representName = options["representName"] || null;
      this.defaultStyle = options["defaultStyle"] || null;
      this.multi = options["multi"] || false;
      this.styleAliases = compileStyleAliases(options["styleAliases"] || null);
      if (YAML_NODE_KINDS.indexOf(this.kind) === -1) {
        throw new YAMLException('Unknown kind "' + this.kind + '" is specified for "' + tag + '" YAML type.');
      }
    }
    module2.exports = Type;
  }
});

// node_modules/js-yaml/lib/schema.js
var require_schema = __commonJS({
  "node_modules/js-yaml/lib/schema.js"(exports2, module2) {
    "use strict";
    var YAMLException = require_exception();
    var Type = require_type();
    function compileList(schema, name) {
      const result = [];
      schema[name].forEach(function(currentType) {
        let newIndex = result.length;
        result.forEach(function(previousType, previousIndex) {
          if (previousType.tag === currentType.tag && previousType.kind === currentType.kind && previousType.multi === currentType.multi) {
            newIndex = previousIndex;
          }
        });
        result[newIndex] = currentType;
      });
      return result;
    }
    function compileMap() {
      const result = {
        scalar: {},
        sequence: {},
        mapping: {},
        fallback: {},
        multi: {
          scalar: [],
          sequence: [],
          mapping: [],
          fallback: []
        }
      };
      function collectType(type) {
        if (type.multi) {
          result.multi[type.kind].push(type);
          result.multi["fallback"].push(type);
        } else {
          result[type.kind][type.tag] = result["fallback"][type.tag] = type;
        }
      }
      for (let index = 0, length = arguments.length; index < length; index += 1) {
        arguments[index].forEach(collectType);
      }
      return result;
    }
    function Schema(definition) {
      return this.extend(definition);
    }
    Schema.prototype.extend = function extend(definition) {
      let implicit = [];
      let explicit = [];
      if (definition instanceof Type) {
        explicit.push(definition);
      } else if (Array.isArray(definition)) {
        explicit = explicit.concat(definition);
      } else if (definition && (Array.isArray(definition.implicit) || Array.isArray(definition.explicit))) {
        if (definition.implicit) implicit = implicit.concat(definition.implicit);
        if (definition.explicit) explicit = explicit.concat(definition.explicit);
      } else {
        throw new YAMLException("Schema.extend argument should be a Type, [ Type ], or a schema definition ({ implicit: [...], explicit: [...] })");
      }
      implicit.forEach(function(type) {
        if (!(type instanceof Type)) {
          throw new YAMLException("Specified list of YAML types (or a single Type object) contains a non-Type object.");
        }
        if (type.loadKind && type.loadKind !== "scalar") {
          throw new YAMLException("There is a non-scalar type in the implicit list of a schema. Implicit resolving of such types is not supported.");
        }
        if (type.multi) {
          throw new YAMLException("There is a multi type in the implicit list of a schema. Multi tags can only be listed as explicit.");
        }
      });
      explicit.forEach(function(type) {
        if (!(type instanceof Type)) {
          throw new YAMLException("Specified list of YAML types (or a single Type object) contains a non-Type object.");
        }
      });
      const result = Object.create(Schema.prototype);
      result.implicit = (this.implicit || []).concat(implicit);
      result.explicit = (this.explicit || []).concat(explicit);
      result.compiledImplicit = compileList(result, "implicit");
      result.compiledExplicit = compileList(result, "explicit");
      result.compiledTypeMap = compileMap(result.compiledImplicit, result.compiledExplicit);
      return result;
    };
    module2.exports = Schema;
  }
});

// node_modules/js-yaml/lib/type/str.js
var require_str = __commonJS({
  "node_modules/js-yaml/lib/type/str.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    module2.exports = new Type("tag:yaml.org,2002:str", {
      kind: "scalar",
      construct: function(data) {
        return data !== null ? data : "";
      }
    });
  }
});

// node_modules/js-yaml/lib/type/seq.js
var require_seq = __commonJS({
  "node_modules/js-yaml/lib/type/seq.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    module2.exports = new Type("tag:yaml.org,2002:seq", {
      kind: "sequence",
      construct: function(data) {
        return data !== null ? data : [];
      }
    });
  }
});

// node_modules/js-yaml/lib/type/map.js
var require_map = __commonJS({
  "node_modules/js-yaml/lib/type/map.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    module2.exports = new Type("tag:yaml.org,2002:map", {
      kind: "mapping",
      construct: function(data) {
        return data !== null ? data : {};
      }
    });
  }
});

// node_modules/js-yaml/lib/schema/failsafe.js
var require_failsafe = __commonJS({
  "node_modules/js-yaml/lib/schema/failsafe.js"(exports2, module2) {
    "use strict";
    var Schema = require_schema();
    module2.exports = new Schema({
      explicit: [
        require_str(),
        require_seq(),
        require_map()
      ]
    });
  }
});

// node_modules/js-yaml/lib/type/null.js
var require_null = __commonJS({
  "node_modules/js-yaml/lib/type/null.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    function resolveYamlNull(data) {
      if (data === null) return true;
      const max = data.length;
      return max === 1 && data === "~" || max === 4 && (data === "null" || data === "Null" || data === "NULL");
    }
    function constructYamlNull() {
      return null;
    }
    function isNull(object) {
      return object === null;
    }
    module2.exports = new Type("tag:yaml.org,2002:null", {
      kind: "scalar",
      resolve: resolveYamlNull,
      construct: constructYamlNull,
      predicate: isNull,
      represent: {
        canonical: function() {
          return "~";
        },
        lowercase: function() {
          return "null";
        },
        uppercase: function() {
          return "NULL";
        },
        camelcase: function() {
          return "Null";
        },
        empty: function() {
          return "";
        }
      },
      defaultStyle: "lowercase"
    });
  }
});

// node_modules/js-yaml/lib/type/bool.js
var require_bool = __commonJS({
  "node_modules/js-yaml/lib/type/bool.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    function resolveYamlBoolean(data) {
      if (data === null) return false;
      const max = data.length;
      return max === 4 && (data === "true" || data === "True" || data === "TRUE") || max === 5 && (data === "false" || data === "False" || data === "FALSE");
    }
    function constructYamlBoolean(data) {
      return data === "true" || data === "True" || data === "TRUE";
    }
    function isBoolean(object) {
      return Object.prototype.toString.call(object) === "[object Boolean]";
    }
    module2.exports = new Type("tag:yaml.org,2002:bool", {
      kind: "scalar",
      resolve: resolveYamlBoolean,
      construct: constructYamlBoolean,
      predicate: isBoolean,
      represent: {
        lowercase: function(object) {
          return object ? "true" : "false";
        },
        uppercase: function(object) {
          return object ? "TRUE" : "FALSE";
        },
        camelcase: function(object) {
          return object ? "True" : "False";
        }
      },
      defaultStyle: "lowercase"
    });
  }
});

// node_modules/js-yaml/lib/type/int.js
var require_int = __commonJS({
  "node_modules/js-yaml/lib/type/int.js"(exports2, module2) {
    "use strict";
    var common = require_common();
    var Type = require_type();
    function isHexCode(c) {
      return c >= 48 && c <= 57 || c >= 65 && c <= 70 || c >= 97 && c <= 102;
    }
    function isOctCode(c) {
      return c >= 48 && c <= 55;
    }
    function isDecCode(c) {
      return c >= 48 && c <= 57;
    }
    function resolveYamlInteger(data) {
      if (data === null) return false;
      const max = data.length;
      let index = 0;
      let hasDigits = false;
      if (!max) return false;
      let ch = data[index];
      if (ch === "-" || ch === "+") {
        ch = data[++index];
      }
      if (ch === "0") {
        if (index + 1 === max) return true;
        ch = data[++index];
        if (ch === "b") {
          index++;
          for (; index < max; index++) {
            ch = data[index];
            if (ch !== "0" && ch !== "1") return false;
            hasDigits = true;
          }
          return hasDigits && isFinite(parseYamlInteger(data));
        }
        if (ch === "x") {
          index++;
          for (; index < max; index++) {
            if (!isHexCode(data.charCodeAt(index))) return false;
            hasDigits = true;
          }
          return hasDigits && isFinite(parseYamlInteger(data));
        }
        if (ch === "o") {
          index++;
          for (; index < max; index++) {
            if (!isOctCode(data.charCodeAt(index))) return false;
            hasDigits = true;
          }
          return hasDigits && isFinite(parseYamlInteger(data));
        }
      }
      for (; index < max; index++) {
        if (!isDecCode(data.charCodeAt(index))) {
          return false;
        }
        hasDigits = true;
      }
      if (!hasDigits) return false;
      return isFinite(parseYamlInteger(data));
    }
    function parseYamlInteger(data) {
      let value = data;
      let sign = 1;
      let ch = value[0];
      if (ch === "-" || ch === "+") {
        if (ch === "-") sign = -1;
        value = value.slice(1);
        ch = value[0];
      }
      if (value === "0") return 0;
      if (ch === "0") {
        if (value[1] === "b") return sign * parseInt(value.slice(2), 2);
        if (value[1] === "x") return sign * parseInt(value.slice(2), 16);
        if (value[1] === "o") return sign * parseInt(value.slice(2), 8);
      }
      return sign * parseInt(value, 10);
    }
    function constructYamlInteger(data) {
      return parseYamlInteger(data);
    }
    function isInteger(object) {
      return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 === 0 && !common.isNegativeZero(object));
    }
    module2.exports = new Type("tag:yaml.org,2002:int", {
      kind: "scalar",
      resolve: resolveYamlInteger,
      construct: constructYamlInteger,
      predicate: isInteger,
      represent: {
        binary: function(obj) {
          return obj >= 0 ? "0b" + obj.toString(2) : "-0b" + obj.toString(2).slice(1);
        },
        octal: function(obj) {
          return obj >= 0 ? "0o" + obj.toString(8) : "-0o" + obj.toString(8).slice(1);
        },
        decimal: function(obj) {
          return obj.toString(10);
        },
        hexadecimal: function(obj) {
          return obj >= 0 ? "0x" + obj.toString(16).toUpperCase() : "-0x" + obj.toString(16).toUpperCase().slice(1);
        }
      },
      defaultStyle: "decimal",
      styleAliases: {
        binary: [2, "bin"],
        octal: [8, "oct"],
        decimal: [10, "dec"],
        hexadecimal: [16, "hex"]
      }
    });
  }
});

// node_modules/js-yaml/lib/type/float.js
var require_float = __commonJS({
  "node_modules/js-yaml/lib/type/float.js"(exports2, module2) {
    "use strict";
    var common = require_common();
    var Type = require_type();
    var YAML_FLOAT_PATTERN = new RegExp(
      // 2.5e4, 2.5 and integers
      "^(?:[-+]?(?:[0-9]+)(?:\\.[0-9]*)?(?:[eE][-+]?[0-9]+)?|\\.[0-9]+(?:[eE][-+]?[0-9]+)?|[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
    );
    var YAML_FLOAT_SPECIAL_PATTERN = new RegExp(
      "^(?:[-+]?\\.(?:inf|Inf|INF)|\\.(?:nan|NaN|NAN))$"
    );
    function resolveYamlFloat(data) {
      if (data === null) return false;
      if (!YAML_FLOAT_PATTERN.test(data)) {
        return false;
      }
      if (isFinite(parseFloat(data, 10))) {
        return true;
      }
      return YAML_FLOAT_SPECIAL_PATTERN.test(data);
    }
    function constructYamlFloat(data) {
      let value = data.toLowerCase();
      const sign = value[0] === "-" ? -1 : 1;
      if ("+-".indexOf(value[0]) >= 0) {
        value = value.slice(1);
      }
      if (value === ".inf") {
        return sign === 1 ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY;
      } else if (value === ".nan") {
        return NaN;
      }
      return sign * parseFloat(value, 10);
    }
    var SCIENTIFIC_WITHOUT_DOT = /^[-+]?[0-9]+e/;
    function representYamlFloat(object, style) {
      if (isNaN(object)) {
        switch (style) {
          case "lowercase":
            return ".nan";
          case "uppercase":
            return ".NAN";
          case "camelcase":
            return ".NaN";
        }
      } else if (Number.POSITIVE_INFINITY === object) {
        switch (style) {
          case "lowercase":
            return ".inf";
          case "uppercase":
            return ".INF";
          case "camelcase":
            return ".Inf";
        }
      } else if (Number.NEGATIVE_INFINITY === object) {
        switch (style) {
          case "lowercase":
            return "-.inf";
          case "uppercase":
            return "-.INF";
          case "camelcase":
            return "-.Inf";
        }
      } else if (common.isNegativeZero(object)) {
        return "-0.0";
      }
      const res = object.toString(10);
      return SCIENTIFIC_WITHOUT_DOT.test(res) ? res.replace("e", ".e") : res;
    }
    function isFloat(object) {
      return Object.prototype.toString.call(object) === "[object Number]" && (object % 1 !== 0 || common.isNegativeZero(object));
    }
    module2.exports = new Type("tag:yaml.org,2002:float", {
      kind: "scalar",
      resolve: resolveYamlFloat,
      construct: constructYamlFloat,
      predicate: isFloat,
      represent: representYamlFloat,
      defaultStyle: "lowercase"
    });
  }
});

// node_modules/js-yaml/lib/schema/json.js
var require_json = __commonJS({
  "node_modules/js-yaml/lib/schema/json.js"(exports2, module2) {
    "use strict";
    module2.exports = require_failsafe().extend({
      implicit: [
        require_null(),
        require_bool(),
        require_int(),
        require_float()
      ]
    });
  }
});

// node_modules/js-yaml/lib/schema/core.js
var require_core = __commonJS({
  "node_modules/js-yaml/lib/schema/core.js"(exports2, module2) {
    "use strict";
    module2.exports = require_json();
  }
});

// node_modules/js-yaml/lib/type/timestamp.js
var require_timestamp = __commonJS({
  "node_modules/js-yaml/lib/type/timestamp.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    var YAML_DATE_REGEXP = new RegExp(
      "^([0-9][0-9][0-9][0-9])-([0-9][0-9])-([0-9][0-9])$"
    );
    var YAML_TIMESTAMP_REGEXP = new RegExp(
      "^([0-9][0-9][0-9][0-9])-([0-9][0-9]?)-([0-9][0-9]?)(?:[Tt]|[ \\t]+)([0-9][0-9]?):([0-9][0-9]):([0-9][0-9])(?:\\.([0-9]*))?(?:[ \\t]*(Z|([-+])([0-9][0-9]?)(?::([0-9][0-9]))?))?$"
    );
    function resolveYamlTimestamp(data) {
      if (data === null) return false;
      if (YAML_DATE_REGEXP.exec(data) !== null) return true;
      if (YAML_TIMESTAMP_REGEXP.exec(data) !== null) return true;
      return false;
    }
    function constructYamlTimestamp(data) {
      let fraction = 0;
      let delta = null;
      let match = YAML_DATE_REGEXP.exec(data);
      if (match === null) match = YAML_TIMESTAMP_REGEXP.exec(data);
      if (match === null) throw new Error("Date resolve error");
      const year = +match[1];
      const month = +match[2] - 1;
      const day = +match[3];
      if (!match[4]) {
        return new Date(Date.UTC(year, month, day));
      }
      const hour = +match[4];
      const minute = +match[5];
      const second = +match[6];
      if (match[7]) {
        fraction = match[7].slice(0, 3);
        while (fraction.length < 3) {
          fraction += "0";
        }
        fraction = +fraction;
      }
      if (match[9]) {
        const tzHour = +match[10];
        const tzMinute = +(match[11] || 0);
        delta = (tzHour * 60 + tzMinute) * 6e4;
        if (match[9] === "-") delta = -delta;
      }
      const date = new Date(Date.UTC(year, month, day, hour, minute, second, fraction));
      if (delta) date.setTime(date.getTime() - delta);
      return date;
    }
    function representYamlTimestamp(object) {
      return object.toISOString();
    }
    module2.exports = new Type("tag:yaml.org,2002:timestamp", {
      kind: "scalar",
      resolve: resolveYamlTimestamp,
      construct: constructYamlTimestamp,
      instanceOf: Date,
      represent: representYamlTimestamp
    });
  }
});

// node_modules/js-yaml/lib/type/merge.js
var require_merge = __commonJS({
  "node_modules/js-yaml/lib/type/merge.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    function resolveYamlMerge(data) {
      return data === "<<" || data === null;
    }
    module2.exports = new Type("tag:yaml.org,2002:merge", {
      kind: "scalar",
      resolve: resolveYamlMerge
    });
  }
});

// node_modules/js-yaml/lib/type/binary.js
var require_binary = __commonJS({
  "node_modules/js-yaml/lib/type/binary.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    var BASE64_MAP = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=\n\r";
    function resolveYamlBinary(data) {
      if (data === null) return false;
      let bitlen = 0;
      const max = data.length;
      const map = BASE64_MAP;
      for (let idx = 0; idx < max; idx++) {
        const code = map.indexOf(data.charAt(idx));
        if (code > 64) continue;
        if (code < 0) return false;
        bitlen += 6;
      }
      return bitlen % 8 === 0;
    }
    function constructYamlBinary(data) {
      const input = data.replace(/[\r\n=]/g, "");
      const max = input.length;
      const map = BASE64_MAP;
      let bits = 0;
      const result = [];
      for (let idx = 0; idx < max; idx++) {
        if (idx % 4 === 0 && idx) {
          result.push(bits >> 16 & 255);
          result.push(bits >> 8 & 255);
          result.push(bits & 255);
        }
        bits = bits << 6 | map.indexOf(input.charAt(idx));
      }
      const tailbits = max % 4 * 6;
      if (tailbits === 0) {
        result.push(bits >> 16 & 255);
        result.push(bits >> 8 & 255);
        result.push(bits & 255);
      } else if (tailbits === 18) {
        result.push(bits >> 10 & 255);
        result.push(bits >> 2 & 255);
      } else if (tailbits === 12) {
        result.push(bits >> 4 & 255);
      }
      return new Uint8Array(result);
    }
    function representYamlBinary(object) {
      let result = "";
      let bits = 0;
      const max = object.length;
      const map = BASE64_MAP;
      for (let idx = 0; idx < max; idx++) {
        if (idx % 3 === 0 && idx) {
          result += map[bits >> 18 & 63];
          result += map[bits >> 12 & 63];
          result += map[bits >> 6 & 63];
          result += map[bits & 63];
        }
        bits = (bits << 8) + object[idx];
      }
      const tail = max % 3;
      if (tail === 0) {
        result += map[bits >> 18 & 63];
        result += map[bits >> 12 & 63];
        result += map[bits >> 6 & 63];
        result += map[bits & 63];
      } else if (tail === 2) {
        result += map[bits >> 10 & 63];
        result += map[bits >> 4 & 63];
        result += map[bits << 2 & 63];
        result += map[64];
      } else if (tail === 1) {
        result += map[bits >> 2 & 63];
        result += map[bits << 4 & 63];
        result += map[64];
        result += map[64];
      }
      return result;
    }
    function isBinary(obj) {
      return Object.prototype.toString.call(obj) === "[object Uint8Array]";
    }
    module2.exports = new Type("tag:yaml.org,2002:binary", {
      kind: "scalar",
      resolve: resolveYamlBinary,
      construct: constructYamlBinary,
      predicate: isBinary,
      represent: representYamlBinary
    });
  }
});

// node_modules/js-yaml/lib/type/omap.js
var require_omap = __commonJS({
  "node_modules/js-yaml/lib/type/omap.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    var _hasOwnProperty = Object.prototype.hasOwnProperty;
    var _toString = Object.prototype.toString;
    function resolveYamlOmap(data) {
      if (data === null) return true;
      const objectKeys = {};
      const object = data;
      for (let index = 0, length = object.length; index < length; index += 1) {
        const pair = object[index];
        let pairHasKey = false;
        if (_toString.call(pair) !== "[object Object]") return false;
        let pairKey;
        for (pairKey in pair) {
          if (_hasOwnProperty.call(pair, pairKey)) {
            if (!pairHasKey) pairHasKey = true;
            else return false;
          }
        }
        if (!pairHasKey) return false;
        if (_hasOwnProperty.call(objectKeys, pairKey)) return false;
        Object.defineProperty(objectKeys, pairKey, { value: true });
      }
      return true;
    }
    function constructYamlOmap(data) {
      return data !== null ? data : [];
    }
    module2.exports = new Type("tag:yaml.org,2002:omap", {
      kind: "sequence",
      resolve: resolveYamlOmap,
      construct: constructYamlOmap
    });
  }
});

// node_modules/js-yaml/lib/type/pairs.js
var require_pairs = __commonJS({
  "node_modules/js-yaml/lib/type/pairs.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    var _toString = Object.prototype.toString;
    function resolveYamlPairs(data) {
      if (data === null) return true;
      const object = data;
      const result = new Array(object.length);
      for (let index = 0, length = object.length; index < length; index += 1) {
        const pair = object[index];
        if (_toString.call(pair) !== "[object Object]") return false;
        const keys = Object.keys(pair);
        if (keys.length !== 1) return false;
        result[index] = [keys[0], pair[keys[0]]];
      }
      return true;
    }
    function constructYamlPairs(data) {
      if (data === null) return [];
      const object = data;
      const result = new Array(object.length);
      for (let index = 0, length = object.length; index < length; index += 1) {
        const pair = object[index];
        const keys = Object.keys(pair);
        result[index] = [keys[0], pair[keys[0]]];
      }
      return result;
    }
    module2.exports = new Type("tag:yaml.org,2002:pairs", {
      kind: "sequence",
      resolve: resolveYamlPairs,
      construct: constructYamlPairs
    });
  }
});

// node_modules/js-yaml/lib/type/set.js
var require_set = __commonJS({
  "node_modules/js-yaml/lib/type/set.js"(exports2, module2) {
    "use strict";
    var Type = require_type();
    var _hasOwnProperty = Object.prototype.hasOwnProperty;
    function resolveYamlSet(data) {
      if (data === null) return true;
      const object = data;
      for (const key in object) {
        if (_hasOwnProperty.call(object, key)) {
          if (object[key] !== null) return false;
        }
      }
      return true;
    }
    function constructYamlSet(data) {
      return data !== null ? data : {};
    }
    module2.exports = new Type("tag:yaml.org,2002:set", {
      kind: "mapping",
      resolve: resolveYamlSet,
      construct: constructYamlSet
    });
  }
});

// node_modules/js-yaml/lib/schema/default.js
var require_default = __commonJS({
  "node_modules/js-yaml/lib/schema/default.js"(exports2, module2) {
    "use strict";
    module2.exports = require_core().extend({
      implicit: [
        require_timestamp(),
        require_merge()
      ],
      explicit: [
        require_binary(),
        require_omap(),
        require_pairs(),
        require_set()
      ]
    });
  }
});

// node_modules/js-yaml/lib/loader.js
var require_loader = __commonJS({
  "node_modules/js-yaml/lib/loader.js"(exports2, module2) {
    "use strict";
    var common = require_common();
    var YAMLException = require_exception();
    var makeSnippet = require_snippet();
    var DEFAULT_SCHEMA = require_default();
    var _hasOwnProperty = Object.prototype.hasOwnProperty;
    var CONTEXT_FLOW_IN = 1;
    var CONTEXT_FLOW_OUT = 2;
    var CONTEXT_BLOCK_IN = 3;
    var CONTEXT_BLOCK_OUT = 4;
    var CHOMPING_CLIP = 1;
    var CHOMPING_STRIP = 2;
    var CHOMPING_KEEP = 3;
    var MAX_SEQ_KEY_ITEMS = 20;
    var MAX_SEQ_KEY_LENGTH = 256;
    var PATTERN_NON_PRINTABLE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x84\x86-\x9F\uFFFE\uFFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/;
    var PATTERN_NON_ASCII_LINE_BREAKS = /[\x85\u2028\u2029]/;
    var PATTERN_FLOW_INDICATORS = /[,\[\]{}]/;
    var PATTERN_TAG_HANDLE = /^(?:!|!!|![0-9A-Za-z-]+!)$/;
    var PATTERN_TAG_URI = /^(?:!|[^,\[\]{}])(?:%[0-9a-f]{2}|[0-9a-z\-#;/?:@&=+$,_.!~*'()\[\]])*$/i;
    function _class(obj) {
      return Object.prototype.toString.call(obj);
    }
    function isEol(c) {
      return c === 10 || c === 13;
    }
    function isWhiteSpace(c) {
      return c === 9 || c === 32;
    }
    function isWsOrEol(c) {
      return c === 9 || c === 32 || c === 10 || c === 13;
    }
    function isFlowIndicator(c) {
      return c === 44 || c === 91 || c === 93 || c === 123 || c === 125;
    }
    function fromHexCode(c) {
      if (c >= 48 && c <= 57) {
        return c - 48;
      }
      const lc = c | 32;
      if (lc >= 97 && lc <= 102) {
        return lc - 97 + 10;
      }
      return -1;
    }
    function escapedHexLen(c) {
      if (c === 120) {
        return 2;
      }
      if (c === 117) {
        return 4;
      }
      if (c === 85) {
        return 8;
      }
      return 0;
    }
    function fromDecimalCode(c) {
      if (c >= 48 && c <= 57) {
        return c - 48;
      }
      return -1;
    }
    function simpleEscapeSequence(c) {
      switch (c) {
        case 48:
          return "\0";
        case 97:
          return "\x07";
        case 98:
          return "\b";
        case 116:
          return "	";
        case 9:
          return "	";
        case 110:
          return "\n";
        case 118:
          return "\v";
        case 102:
          return "\f";
        case 114:
          return "\r";
        case 101:
          return "\x1B";
        case 32:
          return " ";
        case 34:
          return '"';
        case 47:
          return "/";
        case 92:
          return "\\";
        case 78:
          return "";
        case 95:
          return " ";
        case 76:
          return "\u2028";
        case 80:
          return "\u2029";
        default:
          return "";
      }
    }
    function charFromCodepoint(c) {
      if (c <= 65535) {
        return String.fromCharCode(c);
      }
      return String.fromCharCode(
        (c - 65536 >> 10) + 55296,
        (c - 65536 & 1023) + 56320
      );
    }
    function setProperty(object, key, value) {
      if (key === "__proto__") {
        Object.defineProperty(object, key, {
          configurable: true,
          enumerable: true,
          writable: true,
          value
        });
      } else {
        object[key] = value;
      }
    }
    var simpleEscapeCheck = new Array(256);
    var simpleEscapeMap = new Array(256);
    for (let i = 0; i < 256; i++) {
      simpleEscapeCheck[i] = simpleEscapeSequence(i) ? 1 : 0;
      simpleEscapeMap[i] = simpleEscapeSequence(i);
    }
    function State(input, options) {
      this.input = input;
      this.filename = options["filename"] || null;
      this.schema = options["schema"] || DEFAULT_SCHEMA;
      this.onWarning = options["onWarning"] || null;
      this.legacy = options["legacy"] || false;
      this.json = options["json"] || false;
      this.listener = options["listener"] || null;
      this.maxDepth = typeof options["maxDepth"] === "number" ? options["maxDepth"] : 100;
      this.maxTotalMergeKeys = typeof options["maxTotalMergeKeys"] === "number" ? options["maxTotalMergeKeys"] : 1e4;
      this.implicitTypes = this.schema.compiledImplicit;
      this.typeMap = this.schema.compiledTypeMap;
      this.length = input.length;
      this.position = 0;
      this.line = 0;
      this.lineStart = 0;
      this.lineIndent = 0;
      this.depth = 0;
      this.totalMergeKeys = 0;
      this.firstTabInLine = -1;
      this.documents = [];
      this.anchorMapTransactions = [];
    }
    function generateError(state, message) {
      const mark = {
        name: state.filename,
        buffer: state.input.slice(0, -1),
        // omit trailing \0
        position: state.position,
        line: state.line,
        column: state.position - state.lineStart
      };
      mark.snippet = makeSnippet(mark);
      return new YAMLException(message, mark);
    }
    function throwError(state, message) {
      throw generateError(state, message);
    }
    function throwWarning(state, message) {
      if (state.onWarning) {
        state.onWarning.call(null, generateError(state, message));
      }
    }
    function storeAnchor(state, name, value) {
      const transactions = state.anchorMapTransactions;
      if (transactions.length !== 0) {
        const transaction = transactions[transactions.length - 1];
        if (!_hasOwnProperty.call(transaction, name)) {
          transaction[name] = {
            existed: _hasOwnProperty.call(state.anchorMap, name),
            value: state.anchorMap[name]
          };
        }
      }
      state.anchorMap[name] = value;
    }
    function beginAnchorTransaction(state) {
      state.anchorMapTransactions.push(/* @__PURE__ */ Object.create(null));
    }
    function commitAnchorTransaction(state) {
      const transaction = state.anchorMapTransactions.pop();
      const transactions = state.anchorMapTransactions;
      if (transactions.length === 0) return;
      const parent = transactions[transactions.length - 1];
      const names = Object.keys(transaction);
      for (let index = 0, length = names.length; index < length; index += 1) {
        const name = names[index];
        if (!_hasOwnProperty.call(parent, name)) {
          parent[name] = transaction[name];
        }
      }
    }
    function rollbackAnchorTransaction(state) {
      const transaction = state.anchorMapTransactions.pop();
      const names = Object.keys(transaction);
      for (let index = names.length - 1; index >= 0; index -= 1) {
        const entry = transaction[names[index]];
        if (entry.existed) {
          state.anchorMap[names[index]] = entry.value;
        } else {
          delete state.anchorMap[names[index]];
        }
      }
    }
    function snapshotState(state) {
      return {
        position: state.position,
        line: state.line,
        lineStart: state.lineStart,
        lineIndent: state.lineIndent,
        firstTabInLine: state.firstTabInLine,
        tag: state.tag,
        anchor: state.anchor,
        kind: state.kind,
        result: state.result
      };
    }
    function restoreState(state, snapshot) {
      state.position = snapshot.position;
      state.line = snapshot.line;
      state.lineStart = snapshot.lineStart;
      state.lineIndent = snapshot.lineIndent;
      state.firstTabInLine = snapshot.firstTabInLine;
      state.tag = snapshot.tag;
      state.anchor = snapshot.anchor;
      state.kind = snapshot.kind;
      state.result = snapshot.result;
    }
    var directiveHandlers = {
      YAML: function handleYamlDirective(state, name, args) {
        if (state.version !== null) {
          throwError(state, "duplication of %YAML directive");
        }
        if (args.length !== 1) {
          throwError(state, "YAML directive accepts exactly one argument");
        }
        const match = /^([0-9]+)\.([0-9]+)$/.exec(args[0]);
        if (match === null) {
          throwError(state, "ill-formed argument of the YAML directive");
        }
        const major = parseInt(match[1], 10);
        const minor = parseInt(match[2], 10);
        if (major !== 1) {
          throwError(state, "unacceptable YAML version of the document");
        }
        state.version = args[0];
        state.checkLineBreaks = minor < 2;
        if (minor !== 1 && minor !== 2) {
          throwWarning(state, "unsupported YAML version of the document");
        }
      },
      TAG: function handleTagDirective(state, name, args) {
        let prefix;
        if (args.length !== 2) {
          throwError(state, "TAG directive accepts exactly two arguments");
        }
        const handle = args[0];
        prefix = args[1];
        if (!PATTERN_TAG_HANDLE.test(handle)) {
          throwError(state, "ill-formed tag handle (first argument) of the TAG directive");
        }
        if (_hasOwnProperty.call(state.tagMap, handle)) {
          throwError(state, 'there is a previously declared suffix for "' + handle + '" tag handle');
        }
        if (!PATTERN_TAG_URI.test(prefix)) {
          throwError(state, "ill-formed tag prefix (second argument) of the TAG directive");
        }
        try {
          prefix = decodeURIComponent(prefix);
        } catch (err) {
          throwError(state, "tag prefix is malformed: " + prefix);
        }
        state.tagMap[handle] = prefix;
      }
    };
    function captureSegment(state, start, end, checkJson) {
      if (start < end) {
        const _result = state.input.slice(start, end);
        if (checkJson) {
          for (let _position = 0, _length = _result.length; _position < _length; _position += 1) {
            const _character = _result.charCodeAt(_position);
            if (!(_character === 9 || _character >= 32 && _character <= 1114111)) {
              throwError(state, "expected valid JSON character");
            }
          }
        } else if (PATTERN_NON_PRINTABLE.test(_result)) {
          throwError(state, "the stream contains non-printable characters");
        }
        state.result += _result;
      }
    }
    function chargeMergeWork(state) {
      state.totalMergeKeys++;
      if (state.maxTotalMergeKeys !== -1 && state.totalMergeKeys > state.maxTotalMergeKeys) {
        throwError(state, "merge keys exceeded maxTotalMergeKeys (" + state.maxTotalMergeKeys + ")");
      }
    }
    function mergeMappings(state, destination, source, overridableKeys) {
      if (!common.isObject(source)) {
        throwError(state, "cannot merge mappings; the provided source object is unacceptable");
      }
      chargeMergeWork(state);
      const sourceKeys = Object.keys(source);
      for (let index = 0, quantity = sourceKeys.length; index < quantity; index += 1) {
        const key = sourceKeys[index];
        chargeMergeWork(state);
        if (!_hasOwnProperty.call(destination, key)) {
          setProperty(destination, key, source[key]);
          overridableKeys[key] = true;
        }
      }
    }
    function normalizeKey(key) {
      if (Array.isArray(key)) {
        let result = "";
        for (let index = 0; index < key.length; index++) {
          if (index === MAX_SEQ_KEY_ITEMS || result.length === MAX_SEQ_KEY_LENGTH) return result + "...";
          let item = key[index];
          if (Array.isArray(item)) return null;
          if (index > 0) result += ",";
          const remaining = MAX_SEQ_KEY_LENGTH - result.length;
          if (item === null || item === void 0) {
            item = "";
          } else if (typeof item === "object") {
            const cls = _class(item);
            if (cls === "[object Object]") item = "[object Object]";
            else if (cls === "[object Uint8Array]") item = "[Binary]";
          }
          const part = String(item);
          if (part.length > remaining) return result + part.slice(0, remaining) + "...";
          result += part;
        }
        return result;
      }
      if (typeof key === "object" && key !== null) {
        const cls = _class(key);
        if (cls === "[object Object]") return "[object Object]";
        if (cls === "[object Uint8Array]") return null;
      }
      return String(key);
    }
    function storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, startLine, startLineStart, startPos) {
      const normalizedKey = normalizeKey(keyNode);
      if (normalizedKey === null) {
        throwError(state, Array.isArray(keyNode) ? "nested arrays are not supported inside keys" : "binary keys are not supported");
      }
      keyNode = normalizedKey;
      if (_result === null) {
        _result = {};
      }
      if (keyTag === "tag:yaml.org,2002:merge") {
        if (Array.isArray(valueNode)) {
          if (valueNode.length > 100) {
            throwError(state, "abnormal merge sequence size");
          }
          for (let index = 0, quantity = valueNode.length; index < quantity; index += 1) {
            mergeMappings(state, _result, valueNode[index], overridableKeys);
          }
        } else {
          mergeMappings(state, _result, valueNode, overridableKeys);
        }
      } else {
        if (!state.json && !_hasOwnProperty.call(overridableKeys, keyNode) && _hasOwnProperty.call(_result, keyNode)) {
          state.line = startLine || state.line;
          state.lineStart = startLineStart || state.lineStart;
          state.position = startPos || state.position;
          throwError(state, "duplicated mapping key");
        }
        setProperty(_result, keyNode, valueNode);
        delete overridableKeys[keyNode];
      }
      return _result;
    }
    function readLineBreak(state) {
      const ch = state.input.charCodeAt(state.position);
      if (ch === 10) {
        state.position++;
      } else if (ch === 13) {
        state.position++;
        if (state.input.charCodeAt(state.position) === 10) {
          state.position++;
        }
      } else {
        throwError(state, "a line break is expected");
      }
      state.line += 1;
      state.lineStart = state.position;
      state.firstTabInLine = -1;
    }
    function skipSeparationSpace(state, allowComments, checkIndent) {
      let lineBreaks = 0;
      let ch = state.input.charCodeAt(state.position);
      while (ch !== 0) {
        while (isWhiteSpace(ch)) {
          if (ch === 9 && state.firstTabInLine === -1) {
            state.firstTabInLine = state.position;
          }
          ch = state.input.charCodeAt(++state.position);
        }
        if (allowComments && ch === 35) {
          do {
            ch = state.input.charCodeAt(++state.position);
          } while (ch !== 10 && ch !== 13 && ch !== 0);
        }
        if (isEol(ch)) {
          readLineBreak(state);
          ch = state.input.charCodeAt(state.position);
          lineBreaks++;
          state.lineIndent = 0;
          while (ch === 32) {
            state.lineIndent++;
            ch = state.input.charCodeAt(++state.position);
          }
        } else {
          break;
        }
      }
      if (checkIndent !== -1 && lineBreaks !== 0 && state.lineIndent < checkIndent) {
        throwWarning(state, "deficient indentation");
      }
      return lineBreaks;
    }
    function testDocumentSeparator(state) {
      let _position = state.position;
      let ch = state.input.charCodeAt(_position);
      if ((ch === 45 || ch === 46) && ch === state.input.charCodeAt(_position + 1) && ch === state.input.charCodeAt(_position + 2)) {
        _position += 3;
        ch = state.input.charCodeAt(_position);
        if (ch === 0 || isWsOrEol(ch)) {
          return true;
        }
      }
      return false;
    }
    function writeFoldedLines(state, count) {
      if (count === 1) {
        state.result += " ";
      } else if (count > 1) {
        state.result += common.repeat("\n", count - 1);
      }
    }
    function readPlainScalar(state, nodeIndent, withinFlowCollection) {
      let captureStart;
      let captureEnd;
      let hasPendingContent;
      let _line;
      let _lineStart;
      let _lineIndent;
      const _kind = state.kind;
      const _result = state.result;
      let ch = state.input.charCodeAt(state.position);
      if (isWsOrEol(ch) || isFlowIndicator(ch) || ch === 35 || ch === 38 || ch === 42 || ch === 33 || ch === 124 || ch === 62 || ch === 39 || ch === 34 || ch === 37 || ch === 64 || ch === 96) {
        return false;
      }
      if (ch === 63 || ch === 45) {
        const following = state.input.charCodeAt(state.position + 1);
        if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
          return false;
        }
      }
      state.kind = "scalar";
      state.result = "";
      captureStart = captureEnd = state.position;
      hasPendingContent = false;
      while (ch !== 0) {
        if (ch === 58) {
          const following = state.input.charCodeAt(state.position + 1);
          if (isWsOrEol(following) || withinFlowCollection && isFlowIndicator(following)) {
            break;
          }
        } else if (ch === 35) {
          const preceding = state.input.charCodeAt(state.position - 1);
          if (isWsOrEol(preceding)) {
            break;
          }
        } else if (state.position === state.lineStart && testDocumentSeparator(state) || withinFlowCollection && isFlowIndicator(ch)) {
          break;
        } else if (isEol(ch)) {
          _line = state.line;
          _lineStart = state.lineStart;
          _lineIndent = state.lineIndent;
          skipSeparationSpace(state, false, -1);
          if (state.lineIndent >= nodeIndent) {
            hasPendingContent = true;
            ch = state.input.charCodeAt(state.position);
            continue;
          } else {
            state.position = captureEnd;
            state.line = _line;
            state.lineStart = _lineStart;
            state.lineIndent = _lineIndent;
            break;
          }
        }
        if (hasPendingContent) {
          captureSegment(state, captureStart, captureEnd, false);
          writeFoldedLines(state, state.line - _line);
          captureStart = captureEnd = state.position;
          hasPendingContent = false;
        }
        if (!isWhiteSpace(ch)) {
          captureEnd = state.position + 1;
        }
        ch = state.input.charCodeAt(++state.position);
      }
      captureSegment(state, captureStart, captureEnd, false);
      if (state.result) {
        return true;
      }
      state.kind = _kind;
      state.result = _result;
      return false;
    }
    function readSingleQuotedScalar(state, nodeIndent) {
      let captureStart;
      let captureEnd;
      let ch = state.input.charCodeAt(state.position);
      if (ch !== 39) {
        return false;
      }
      state.kind = "scalar";
      state.result = "";
      state.position++;
      captureStart = captureEnd = state.position;
      while ((ch = state.input.charCodeAt(state.position)) !== 0) {
        if (ch === 39) {
          captureSegment(state, captureStart, state.position, true);
          ch = state.input.charCodeAt(++state.position);
          if (ch === 39) {
            captureStart = state.position;
            state.position++;
            captureEnd = state.position;
          } else {
            return true;
          }
        } else if (isEol(ch)) {
          captureSegment(state, captureStart, captureEnd, true);
          writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
          captureStart = captureEnd = state.position;
        } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
          throwError(state, "unexpected end of the document within a single quoted scalar");
        } else {
          state.position++;
          if (!isWhiteSpace(ch)) {
            captureEnd = state.position;
          }
        }
      }
      throwError(state, "unexpected end of the stream within a single quoted scalar");
    }
    function readDoubleQuotedScalar(state, nodeIndent) {
      let captureStart;
      let captureEnd;
      let tmp;
      let ch = state.input.charCodeAt(state.position);
      if (ch !== 34) {
        return false;
      }
      state.kind = "scalar";
      state.result = "";
      state.position++;
      captureStart = captureEnd = state.position;
      while ((ch = state.input.charCodeAt(state.position)) !== 0) {
        if (ch === 34) {
          captureSegment(state, captureStart, state.position, true);
          state.position++;
          return true;
        } else if (ch === 92) {
          captureSegment(state, captureStart, state.position, true);
          ch = state.input.charCodeAt(++state.position);
          if (isEol(ch)) {
            skipSeparationSpace(state, false, nodeIndent);
          } else if (ch < 256 && simpleEscapeCheck[ch]) {
            state.result += simpleEscapeMap[ch];
            state.position++;
          } else if ((tmp = escapedHexLen(ch)) > 0) {
            let hexLength = tmp;
            let hexResult = 0;
            for (; hexLength > 0; hexLength--) {
              ch = state.input.charCodeAt(++state.position);
              if ((tmp = fromHexCode(ch)) >= 0) {
                hexResult = (hexResult << 4) + tmp;
              } else {
                throwError(state, "expected hexadecimal character");
              }
            }
            state.result += charFromCodepoint(hexResult);
            state.position++;
          } else {
            throwError(state, "unknown escape sequence");
          }
          captureStart = captureEnd = state.position;
        } else if (isEol(ch)) {
          captureSegment(state, captureStart, captureEnd, true);
          writeFoldedLines(state, skipSeparationSpace(state, false, nodeIndent));
          captureStart = captureEnd = state.position;
        } else if (state.position === state.lineStart && testDocumentSeparator(state)) {
          throwError(state, "unexpected end of the document within a double quoted scalar");
        } else {
          state.position++;
          if (!isWhiteSpace(ch)) {
            captureEnd = state.position;
          }
        }
      }
      throwError(state, "unexpected end of the stream within a double quoted scalar");
    }
    function readFlowCollection(state, nodeIndent) {
      let readNext = true;
      let _line;
      let _lineStart;
      let _pos;
      const _tag = state.tag;
      let _result;
      const _anchor = state.anchor;
      let terminator;
      let isPair;
      let isExplicitPair;
      let isMapping;
      const overridableKeys = /* @__PURE__ */ Object.create(null);
      let keyNode;
      let keyTag;
      let valueNode;
      let ch = state.input.charCodeAt(state.position);
      if (ch === 91) {
        terminator = 93;
        isMapping = false;
        _result = [];
      } else if (ch === 123) {
        terminator = 125;
        isMapping = true;
        _result = {};
      } else {
        return false;
      }
      if (state.anchor !== null) {
        storeAnchor(state, state.anchor, _result);
      }
      ch = state.input.charCodeAt(++state.position);
      while (ch !== 0) {
        skipSeparationSpace(state, true, nodeIndent);
        ch = state.input.charCodeAt(state.position);
        if (ch === terminator) {
          state.position++;
          state.tag = _tag;
          state.anchor = _anchor;
          state.kind = isMapping ? "mapping" : "sequence";
          state.result = _result;
          return true;
        } else if (!readNext) {
          throwError(state, "missed comma between flow collection entries");
        } else if (ch === 44) {
          throwError(state, "expected the node content, but found ','");
        }
        keyTag = keyNode = valueNode = null;
        isPair = isExplicitPair = false;
        if (ch === 63) {
          const following = state.input.charCodeAt(state.position + 1);
          if (isWsOrEol(following)) {
            isPair = isExplicitPair = true;
            state.position++;
            skipSeparationSpace(state, true, nodeIndent);
          }
        }
        _line = state.line;
        _lineStart = state.lineStart;
        _pos = state.position;
        composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
        keyTag = state.tag;
        keyNode = state.result;
        skipSeparationSpace(state, true, nodeIndent);
        ch = state.input.charCodeAt(state.position);
        if ((isExplicitPair || state.line === _line) && ch === 58) {
          isPair = true;
          ch = state.input.charCodeAt(++state.position);
          skipSeparationSpace(state, true, nodeIndent);
          composeNode(state, nodeIndent, CONTEXT_FLOW_IN, false, true);
          valueNode = state.result;
        }
        if (isMapping) {
          storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos);
        } else if (isPair) {
          _result.push(storeMappingPair(state, null, overridableKeys, keyTag, keyNode, valueNode, _line, _lineStart, _pos));
        } else {
          _result.push(keyNode);
        }
        skipSeparationSpace(state, true, nodeIndent);
        ch = state.input.charCodeAt(state.position);
        if (ch === 44) {
          readNext = true;
          ch = state.input.charCodeAt(++state.position);
        } else {
          readNext = false;
        }
      }
      throwError(state, "unexpected end of the stream within a flow collection");
    }
    function readBlockScalar(state, nodeIndent) {
      let folding;
      let chomping = CHOMPING_CLIP;
      let didReadContent = false;
      let detectedIndent = false;
      let textIndent = nodeIndent;
      let emptyLines = 0;
      let atMoreIndented = false;
      let tmp;
      let ch = state.input.charCodeAt(state.position);
      if (ch === 124) {
        folding = false;
      } else if (ch === 62) {
        folding = true;
      } else {
        return false;
      }
      state.kind = "scalar";
      state.result = "";
      while (ch !== 0) {
        ch = state.input.charCodeAt(++state.position);
        if (ch === 43 || ch === 45) {
          if (CHOMPING_CLIP === chomping) {
            chomping = ch === 43 ? CHOMPING_KEEP : CHOMPING_STRIP;
          } else {
            throwError(state, "repeat of a chomping mode identifier");
          }
        } else if ((tmp = fromDecimalCode(ch)) >= 0) {
          if (tmp === 0) {
            throwError(state, "bad explicit indentation width of a block scalar; it cannot be less than one");
          } else if (!detectedIndent) {
            textIndent = nodeIndent + tmp - 1;
            detectedIndent = true;
          } else {
            throwError(state, "repeat of an indentation width identifier");
          }
        } else {
          break;
        }
      }
      if (isWhiteSpace(ch)) {
        do {
          ch = state.input.charCodeAt(++state.position);
        } while (isWhiteSpace(ch));
        if (ch === 35) {
          do {
            ch = state.input.charCodeAt(++state.position);
          } while (!isEol(ch) && ch !== 0);
        }
      }
      while (ch !== 0) {
        readLineBreak(state);
        state.lineIndent = 0;
        ch = state.input.charCodeAt(state.position);
        while ((!detectedIndent || state.lineIndent < textIndent) && ch === 32) {
          state.lineIndent++;
          ch = state.input.charCodeAt(++state.position);
        }
        if (!detectedIndent && state.lineIndent > textIndent) {
          textIndent = state.lineIndent;
        }
        if (isEol(ch)) {
          emptyLines++;
          continue;
        }
        if (!detectedIndent && textIndent === 0) {
          throwError(state, "missing indentation for block scalar");
        }
        if (state.lineIndent < textIndent) {
          if (chomping === CHOMPING_KEEP) {
            state.result += common.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
          } else if (chomping === CHOMPING_CLIP) {
            if (didReadContent) {
              state.result += "\n";
            }
          }
          break;
        }
        if (folding) {
          if (isWhiteSpace(ch)) {
            atMoreIndented = true;
            state.result += common.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
          } else if (atMoreIndented) {
            atMoreIndented = false;
            state.result += common.repeat("\n", emptyLines + 1);
          } else if (emptyLines === 0) {
            if (didReadContent) {
              state.result += " ";
            }
          } else {
            state.result += common.repeat("\n", emptyLines);
          }
        } else {
          state.result += common.repeat("\n", didReadContent ? 1 + emptyLines : emptyLines);
        }
        didReadContent = true;
        detectedIndent = true;
        emptyLines = 0;
        const captureStart = state.position;
        while (!isEol(ch) && ch !== 0) {
          ch = state.input.charCodeAt(++state.position);
        }
        captureSegment(state, captureStart, state.position, false);
      }
      return true;
    }
    function readBlockSequence(state, nodeIndent) {
      const _tag = state.tag;
      const _anchor = state.anchor;
      const _result = [];
      let detected = false;
      if (state.firstTabInLine !== -1) return false;
      if (state.anchor !== null) {
        storeAnchor(state, state.anchor, _result);
      }
      let ch = state.input.charCodeAt(state.position);
      while (ch !== 0) {
        if (state.firstTabInLine !== -1) {
          state.position = state.firstTabInLine;
          throwError(state, "tab characters must not be used in indentation");
        }
        if (ch !== 45) {
          break;
        }
        const following = state.input.charCodeAt(state.position + 1);
        if (!isWsOrEol(following)) {
          break;
        }
        detected = true;
        state.position++;
        if (skipSeparationSpace(state, true, -1)) {
          if (state.lineIndent <= nodeIndent) {
            _result.push(null);
            ch = state.input.charCodeAt(state.position);
            continue;
          }
        }
        const _line = state.line;
        composeNode(state, nodeIndent, CONTEXT_BLOCK_IN, false, true);
        _result.push(state.result);
        skipSeparationSpace(state, true, -1);
        ch = state.input.charCodeAt(state.position);
        if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
          throwError(state, "bad indentation of a sequence entry");
        } else if (state.lineIndent < nodeIndent) {
          break;
        }
      }
      if (detected) {
        state.tag = _tag;
        state.anchor = _anchor;
        state.kind = "sequence";
        state.result = _result;
        return true;
      }
      return false;
    }
    function readBlockMapping(state, nodeIndent, flowIndent) {
      let allowCompact;
      let _keyLine;
      let _keyLineStart;
      let _keyPos;
      const _tag = state.tag;
      const _anchor = state.anchor;
      const _result = {};
      const overridableKeys = /* @__PURE__ */ Object.create(null);
      let keyTag = null;
      let keyNode = null;
      let valueNode = null;
      let atExplicitKey = false;
      let detected = false;
      if (state.firstTabInLine !== -1) return false;
      if (state.anchor !== null) {
        storeAnchor(state, state.anchor, _result);
      }
      let ch = state.input.charCodeAt(state.position);
      while (ch !== 0) {
        if (!atExplicitKey && state.firstTabInLine !== -1) {
          state.position = state.firstTabInLine;
          throwError(state, "tab characters must not be used in indentation");
        }
        const following = state.input.charCodeAt(state.position + 1);
        const _line = state.line;
        if ((ch === 63 || ch === 58) && isWsOrEol(following)) {
          if (ch === 63) {
            if (atExplicitKey) {
              storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
              keyTag = keyNode = valueNode = null;
            }
            detected = true;
            atExplicitKey = true;
            allowCompact = true;
          } else if (atExplicitKey) {
            atExplicitKey = false;
            allowCompact = true;
          } else {
            throwError(state, "incomplete explicit mapping pair; a key node is missed; or followed by a non-tabulated empty line");
          }
          state.position += 1;
          ch = following;
        } else {
          _keyLine = state.line;
          _keyLineStart = state.lineStart;
          _keyPos = state.position;
          if (!composeNode(state, flowIndent, CONTEXT_FLOW_OUT, false, true)) {
            break;
          }
          if (state.line === _line) {
            ch = state.input.charCodeAt(state.position);
            while (isWhiteSpace(ch)) {
              ch = state.input.charCodeAt(++state.position);
            }
            if (ch === 58) {
              ch = state.input.charCodeAt(++state.position);
              if (!isWsOrEol(ch)) {
                throwError(state, "a whitespace character is expected after the key-value separator within a block mapping");
              }
              if (atExplicitKey) {
                storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
                keyTag = keyNode = valueNode = null;
              }
              detected = true;
              atExplicitKey = false;
              allowCompact = false;
              keyTag = state.tag;
              keyNode = state.result;
            } else if (detected) {
              throwError(state, "can not read an implicit mapping pair; a colon is missed");
            } else {
              state.tag = _tag;
              state.anchor = _anchor;
              return true;
            }
          } else if (detected) {
            throwError(state, "can not read a block mapping entry; a multiline key may not be an implicit key");
          } else {
            state.tag = _tag;
            state.anchor = _anchor;
            return true;
          }
        }
        if (state.line === _line || state.lineIndent > nodeIndent) {
          if (atExplicitKey) {
            _keyLine = state.line;
            _keyLineStart = state.lineStart;
            _keyPos = state.position;
          }
          if (composeNode(state, nodeIndent, CONTEXT_BLOCK_OUT, true, allowCompact)) {
            if (atExplicitKey) {
              keyNode = state.result;
            } else {
              valueNode = state.result;
            }
          }
          if (!atExplicitKey) {
            storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, valueNode, _keyLine, _keyLineStart, _keyPos);
            keyTag = keyNode = valueNode = null;
          }
          skipSeparationSpace(state, true, -1);
          ch = state.input.charCodeAt(state.position);
        }
        if ((state.line === _line || state.lineIndent > nodeIndent) && ch !== 0) {
          throwError(state, "bad indentation of a mapping entry");
        } else if (state.lineIndent < nodeIndent) {
          break;
        }
      }
      if (atExplicitKey) {
        storeMappingPair(state, _result, overridableKeys, keyTag, keyNode, null, _keyLine, _keyLineStart, _keyPos);
      }
      if (detected) {
        state.tag = _tag;
        state.anchor = _anchor;
        state.kind = "mapping";
        state.result = _result;
      }
      return detected;
    }
    function readTagProperty(state) {
      let isVerbatim = false;
      let isNamed = false;
      let tagHandle;
      let tagName;
      let ch = state.input.charCodeAt(state.position);
      if (ch !== 33) return false;
      if (state.tag !== null) {
        throwError(state, "duplication of a tag property");
      }
      ch = state.input.charCodeAt(++state.position);
      if (ch === 60) {
        isVerbatim = true;
        ch = state.input.charCodeAt(++state.position);
      } else if (ch === 33) {
        isNamed = true;
        tagHandle = "!!";
        ch = state.input.charCodeAt(++state.position);
      } else {
        tagHandle = "!";
      }
      let _position = state.position;
      if (isVerbatim) {
        do {
          ch = state.input.charCodeAt(++state.position);
        } while (ch !== 0 && ch !== 62);
        if (state.position < state.length) {
          tagName = state.input.slice(_position, state.position);
          ch = state.input.charCodeAt(++state.position);
        } else {
          throwError(state, "unexpected end of the stream within a verbatim tag");
        }
      } else {
        while (ch !== 0 && !isWsOrEol(ch)) {
          if (ch === 33) {
            if (!isNamed) {
              tagHandle = state.input.slice(_position - 1, state.position + 1);
              if (!PATTERN_TAG_HANDLE.test(tagHandle)) {
                throwError(state, "named tag handle cannot contain such characters");
              }
              isNamed = true;
              _position = state.position + 1;
            } else {
              throwError(state, "tag suffix cannot contain exclamation marks");
            }
          }
          ch = state.input.charCodeAt(++state.position);
        }
        tagName = state.input.slice(_position, state.position);
        if (PATTERN_FLOW_INDICATORS.test(tagName)) {
          throwError(state, "tag suffix cannot contain flow indicator characters");
        }
      }
      if (tagName && !PATTERN_TAG_URI.test(tagName)) {
        throwError(state, "tag name cannot contain such characters: " + tagName);
      }
      try {
        tagName = decodeURIComponent(tagName);
      } catch (err) {
        throwError(state, "tag name is malformed: " + tagName);
      }
      if (isVerbatim) {
        state.tag = tagName;
      } else if (_hasOwnProperty.call(state.tagMap, tagHandle)) {
        state.tag = state.tagMap[tagHandle] + tagName;
      } else if (tagHandle === "!") {
        state.tag = "!" + tagName;
      } else if (tagHandle === "!!") {
        state.tag = "tag:yaml.org,2002:" + tagName;
      } else {
        throwError(state, 'undeclared tag handle "' + tagHandle + '"');
      }
      return true;
    }
    function readAnchorProperty(state) {
      let ch = state.input.charCodeAt(state.position);
      if (ch !== 38) return false;
      if (state.anchor !== null) {
        throwError(state, "duplication of an anchor property");
      }
      ch = state.input.charCodeAt(++state.position);
      const _position = state.position;
      while (ch !== 0 && !isWsOrEol(ch) && !isFlowIndicator(ch)) {
        ch = state.input.charCodeAt(++state.position);
      }
      if (state.position === _position) {
        throwError(state, "name of an anchor node must contain at least one character");
      }
      state.anchor = state.input.slice(_position, state.position);
      return true;
    }
    function readAlias(state) {
      let ch = state.input.charCodeAt(state.position);
      if (ch !== 42) return false;
      ch = state.input.charCodeAt(++state.position);
      const _position = state.position;
      while (ch !== 0 && !isWsOrEol(ch) && !isFlowIndicator(ch)) {
        ch = state.input.charCodeAt(++state.position);
      }
      if (state.position === _position) {
        throwError(state, "name of an alias node must contain at least one character");
      }
      const alias = state.input.slice(_position, state.position);
      if (!_hasOwnProperty.call(state.anchorMap, alias)) {
        throwError(state, 'unidentified alias "' + alias + '"');
      }
      state.result = state.anchorMap[alias];
      skipSeparationSpace(state, true, -1);
      return true;
    }
    function tryReadBlockMappingFromProperty(state, propertyStart, nodeIndent, flowIndent) {
      const fallbackState = snapshotState(state);
      beginAnchorTransaction(state);
      restoreState(state, propertyStart);
      state.tag = null;
      state.anchor = null;
      state.kind = null;
      state.result = null;
      if (readBlockMapping(state, nodeIndent, flowIndent) && state.kind === "mapping") {
        commitAnchorTransaction(state);
        return true;
      }
      rollbackAnchorTransaction(state);
      restoreState(state, fallbackState);
      return false;
    }
    function composeNode(state, parentIndent, nodeContext, allowToSeek, allowCompact) {
      let allowBlockScalars;
      let allowBlockCollections;
      let indentStatus = 1;
      let atNewLine = false;
      let hasContent = false;
      let propertyStart = null;
      let type;
      let flowIndent;
      let blockIndent;
      if (state.depth >= state.maxDepth) {
        throwError(state, "nesting exceeded maxDepth (" + state.maxDepth + ")");
      }
      state.depth += 1;
      if (state.listener !== null) {
        state.listener("open", state);
      }
      state.tag = null;
      state.anchor = null;
      state.kind = null;
      state.result = null;
      const allowBlockStyles = allowBlockScalars = allowBlockCollections = CONTEXT_BLOCK_OUT === nodeContext || CONTEXT_BLOCK_IN === nodeContext;
      if (allowToSeek) {
        if (skipSeparationSpace(state, true, -1)) {
          atNewLine = true;
          if (state.lineIndent > parentIndent) {
            indentStatus = 1;
          } else if (state.lineIndent === parentIndent) {
            indentStatus = 0;
          } else if (state.lineIndent < parentIndent) {
            indentStatus = -1;
          }
        }
      }
      if (indentStatus === 1) {
        while (true) {
          const ch = state.input.charCodeAt(state.position);
          const propertyState = snapshotState(state);
          if (atNewLine && (ch === 33 && state.tag !== null || ch === 38 && state.anchor !== null)) {
            break;
          }
          if (!readTagProperty(state) && !readAnchorProperty(state)) {
            break;
          }
          if (propertyStart === null) {
            propertyStart = propertyState;
          }
          if (skipSeparationSpace(state, true, -1)) {
            atNewLine = true;
            allowBlockCollections = allowBlockStyles;
            if (state.lineIndent > parentIndent) {
              indentStatus = 1;
            } else if (state.lineIndent === parentIndent) {
              indentStatus = 0;
            } else if (state.lineIndent < parentIndent) {
              indentStatus = -1;
            }
          } else {
            allowBlockCollections = false;
          }
        }
      }
      if (allowBlockCollections) {
        allowBlockCollections = atNewLine || allowCompact;
      }
      if (indentStatus === 1 || CONTEXT_BLOCK_OUT === nodeContext) {
        if (CONTEXT_FLOW_IN === nodeContext || CONTEXT_FLOW_OUT === nodeContext) {
          flowIndent = parentIndent;
        } else {
          flowIndent = parentIndent + 1;
        }
        blockIndent = state.position - state.lineStart;
        if (indentStatus === 1) {
          if (allowBlockCollections && (readBlockSequence(state, blockIndent) || readBlockMapping(state, blockIndent, flowIndent)) || readFlowCollection(state, flowIndent)) {
            hasContent = true;
          } else {
            const ch = state.input.charCodeAt(state.position);
            if (propertyStart !== null && allowBlockStyles && !allowBlockCollections && ch !== 124 && ch !== 62 && tryReadBlockMappingFromProperty(
              state,
              propertyStart,
              propertyStart.position - propertyStart.lineStart,
              flowIndent
            )) {
              hasContent = true;
            } else if (allowBlockScalars && readBlockScalar(state, flowIndent) || readSingleQuotedScalar(state, flowIndent) || readDoubleQuotedScalar(state, flowIndent)) {
              hasContent = true;
            } else if (readAlias(state)) {
              hasContent = true;
              if (state.tag !== null || state.anchor !== null) {
                throwError(state, "alias node should not have any properties");
              }
            } else if (readPlainScalar(state, flowIndent, CONTEXT_FLOW_IN === nodeContext)) {
              hasContent = true;
              if (state.tag === null) {
                state.tag = "?";
              }
            }
            if (state.anchor !== null) {
              storeAnchor(state, state.anchor, state.result);
            }
          }
        } else if (indentStatus === 0) {
          hasContent = allowBlockCollections && readBlockSequence(state, blockIndent);
        }
      }
      if (state.tag === null) {
        if (state.anchor !== null) {
          storeAnchor(state, state.anchor, state.result);
        }
      } else if (state.tag === "?") {
        if (state.result !== null && state.kind !== "scalar") {
          throwError(state, 'unacceptable node kind for !<?> tag; it should be "scalar", not "' + state.kind + '"');
        }
        for (let typeIndex = 0, typeQuantity = state.implicitTypes.length; typeIndex < typeQuantity; typeIndex += 1) {
          type = state.implicitTypes[typeIndex];
          if (type.resolve(state.result)) {
            state.result = type.construct(state.result);
            state.tag = type.tag;
            if (state.anchor !== null) {
              storeAnchor(state, state.anchor, state.result);
            }
            break;
          }
        }
      } else if (state.tag !== "!") {
        if (_hasOwnProperty.call(state.typeMap[state.kind || "fallback"], state.tag)) {
          type = state.typeMap[state.kind || "fallback"][state.tag];
        } else {
          type = null;
          const typeList = state.typeMap.multi[state.kind || "fallback"];
          for (let typeIndex = 0, typeQuantity = typeList.length; typeIndex < typeQuantity; typeIndex += 1) {
            if (state.tag.slice(0, typeList[typeIndex].tag.length) === typeList[typeIndex].tag) {
              type = typeList[typeIndex];
              break;
            }
          }
        }
        if (!type) {
          throwError(state, "unknown tag !<" + state.tag + ">");
        }
        if (state.result !== null && type.kind !== state.kind) {
          throwError(state, "unacceptable node kind for !<" + state.tag + '> tag; it should be "' + type.kind + '", not "' + state.kind + '"');
        }
        if (!type.resolve(state.result, state.tag)) {
          throwError(state, "cannot resolve a node with !<" + state.tag + "> explicit tag");
        } else {
          state.result = type.construct(state.result, state.tag);
          if (state.anchor !== null) {
            storeAnchor(state, state.anchor, state.result);
          }
        }
      }
      if (state.listener !== null) {
        state.listener("close", state);
      }
      state.depth -= 1;
      return state.tag !== null || state.anchor !== null || hasContent;
    }
    function readDocument(state) {
      const documentStart = state.position;
      let hasDirectives = false;
      let ch;
      state.version = null;
      state.checkLineBreaks = state.legacy;
      state.tagMap = /* @__PURE__ */ Object.create(null);
      state.anchorMap = /* @__PURE__ */ Object.create(null);
      while ((ch = state.input.charCodeAt(state.position)) !== 0) {
        skipSeparationSpace(state, true, -1);
        ch = state.input.charCodeAt(state.position);
        if (state.lineIndent > 0 || ch !== 37) {
          break;
        }
        hasDirectives = true;
        ch = state.input.charCodeAt(++state.position);
        let _position = state.position;
        while (ch !== 0 && !isWsOrEol(ch)) {
          ch = state.input.charCodeAt(++state.position);
        }
        const directiveName = state.input.slice(_position, state.position);
        const directiveArgs = [];
        if (directiveName.length < 1) {
          throwError(state, "directive name must not be less than one character in length");
        }
        while (ch !== 0) {
          while (isWhiteSpace(ch)) {
            ch = state.input.charCodeAt(++state.position);
          }
          if (ch === 35) {
            do {
              ch = state.input.charCodeAt(++state.position);
            } while (ch !== 0 && !isEol(ch));
            break;
          }
          if (isEol(ch)) break;
          _position = state.position;
          while (ch !== 0 && !isWsOrEol(ch)) {
            ch = state.input.charCodeAt(++state.position);
          }
          directiveArgs.push(state.input.slice(_position, state.position));
        }
        if (ch !== 0) readLineBreak(state);
        if (_hasOwnProperty.call(directiveHandlers, directiveName)) {
          directiveHandlers[directiveName](state, directiveName, directiveArgs);
        } else {
          throwWarning(state, 'unknown document directive "' + directiveName + '"');
        }
      }
      skipSeparationSpace(state, true, -1);
      if (state.lineIndent === 0 && state.input.charCodeAt(state.position) === 45 && state.input.charCodeAt(state.position + 1) === 45 && state.input.charCodeAt(state.position + 2) === 45) {
        state.position += 3;
        skipSeparationSpace(state, true, -1);
      } else if (hasDirectives) {
        throwError(state, "directives end mark is expected");
      }
      composeNode(state, state.lineIndent - 1, CONTEXT_BLOCK_OUT, false, true);
      skipSeparationSpace(state, true, -1);
      if (state.checkLineBreaks && PATTERN_NON_ASCII_LINE_BREAKS.test(state.input.slice(documentStart, state.position))) {
        throwWarning(state, "non-ASCII line breaks are interpreted as content");
      }
      state.documents.push(state.result);
      if (state.position === state.lineStart && testDocumentSeparator(state)) {
        if (state.input.charCodeAt(state.position) === 46) {
          state.position += 3;
          skipSeparationSpace(state, true, -1);
        }
        return;
      }
      if (state.position < state.length - 1) {
        throwError(state, "end of the stream or a document separator is expected");
      }
    }
    function loadDocuments(input, options) {
      input = String(input);
      options = options || {};
      if (input.length !== 0) {
        if (input.charCodeAt(input.length - 1) !== 10 && input.charCodeAt(input.length - 1) !== 13) {
          input += "\n";
        }
        if (input.charCodeAt(0) === 65279) {
          input = input.slice(1);
        }
      }
      const state = new State(input, options);
      const nullpos = input.indexOf("\0");
      if (nullpos !== -1) {
        state.position = nullpos;
        throwError(state, "null byte is not allowed in input");
      }
      state.input += "\0";
      while (state.input.charCodeAt(state.position) === 32) {
        state.lineIndent += 1;
        state.position += 1;
      }
      while (state.position < state.length - 1) {
        readDocument(state);
      }
      return state.documents;
    }
    function loadAll(input, iterator, options) {
      if (iterator !== null && typeof iterator === "object" && typeof options === "undefined") {
        options = iterator;
        iterator = null;
      }
      const documents = loadDocuments(input, options);
      if (typeof iterator !== "function") {
        return documents;
      }
      for (let index = 0, length = documents.length; index < length; index += 1) {
        iterator(documents[index]);
      }
    }
    function load(input, options) {
      const documents = loadDocuments(input, options);
      if (documents.length === 0) {
        return void 0;
      } else if (documents.length === 1) {
        return documents[0];
      }
      throw new YAMLException("expected a single document in the stream, but found more");
    }
    module2.exports.loadAll = loadAll;
    module2.exports.load = load;
  }
});

// node_modules/js-yaml/lib/dumper.js
var require_dumper = __commonJS({
  "node_modules/js-yaml/lib/dumper.js"(exports2, module2) {
    "use strict";
    var common = require_common();
    var YAMLException = require_exception();
    var DEFAULT_SCHEMA = require_default();
    var _toString = Object.prototype.toString;
    var _hasOwnProperty = Object.prototype.hasOwnProperty;
    var CHAR_BOM = 65279;
    var CHAR_TAB = 9;
    var CHAR_LINE_FEED = 10;
    var CHAR_CARRIAGE_RETURN = 13;
    var CHAR_SPACE = 32;
    var CHAR_EXCLAMATION = 33;
    var CHAR_DOUBLE_QUOTE = 34;
    var CHAR_SHARP = 35;
    var CHAR_PERCENT = 37;
    var CHAR_AMPERSAND = 38;
    var CHAR_SINGLE_QUOTE = 39;
    var CHAR_ASTERISK = 42;
    var CHAR_COMMA = 44;
    var CHAR_MINUS = 45;
    var CHAR_COLON = 58;
    var CHAR_EQUALS = 61;
    var CHAR_GREATER_THAN = 62;
    var CHAR_QUESTION = 63;
    var CHAR_COMMERCIAL_AT = 64;
    var CHAR_LEFT_SQUARE_BRACKET = 91;
    var CHAR_RIGHT_SQUARE_BRACKET = 93;
    var CHAR_GRAVE_ACCENT = 96;
    var CHAR_LEFT_CURLY_BRACKET = 123;
    var CHAR_VERTICAL_LINE = 124;
    var CHAR_RIGHT_CURLY_BRACKET = 125;
    var ESCAPE_SEQUENCES = {};
    ESCAPE_SEQUENCES[0] = "\\0";
    ESCAPE_SEQUENCES[7] = "\\a";
    ESCAPE_SEQUENCES[8] = "\\b";
    ESCAPE_SEQUENCES[9] = "\\t";
    ESCAPE_SEQUENCES[10] = "\\n";
    ESCAPE_SEQUENCES[11] = "\\v";
    ESCAPE_SEQUENCES[12] = "\\f";
    ESCAPE_SEQUENCES[13] = "\\r";
    ESCAPE_SEQUENCES[27] = "\\e";
    ESCAPE_SEQUENCES[34] = '\\"';
    ESCAPE_SEQUENCES[92] = "\\\\";
    ESCAPE_SEQUENCES[133] = "\\N";
    ESCAPE_SEQUENCES[160] = "\\_";
    ESCAPE_SEQUENCES[8232] = "\\L";
    ESCAPE_SEQUENCES[8233] = "\\P";
    var DEPRECATED_BOOLEANS_SYNTAX = [
      "y",
      "Y",
      "yes",
      "Yes",
      "YES",
      "on",
      "On",
      "ON",
      "n",
      "N",
      "no",
      "No",
      "NO",
      "off",
      "Off",
      "OFF"
    ];
    var DEPRECATED_BASE60_SYNTAX = /^[-+]?[0-9_]+(?::[0-9_]+)+(?:\.[0-9_]*)?$/;
    function compileStyleMap(schema, map) {
      if (map === null) return {};
      const result = {};
      const keys = Object.keys(map);
      for (let index = 0, length = keys.length; index < length; index += 1) {
        let tag = keys[index];
        let style = String(map[tag]);
        if (tag.slice(0, 2) === "!!") {
          tag = "tag:yaml.org,2002:" + tag.slice(2);
        }
        const type = schema.compiledTypeMap["fallback"][tag];
        if (type && _hasOwnProperty.call(type.styleAliases, style)) {
          style = type.styleAliases[style];
        }
        result[tag] = style;
      }
      return result;
    }
    function encodeHex(character) {
      let handle;
      let length;
      const string = character.toString(16).toUpperCase();
      if (character <= 255) {
        handle = "x";
        length = 2;
      } else if (character <= 65535) {
        handle = "u";
        length = 4;
      } else if (character <= 4294967295) {
        handle = "U";
        length = 8;
      } else {
        throw new YAMLException("code point within a string may not be greater than 0xFFFFFFFF");
      }
      return "\\" + handle + common.repeat("0", length - string.length) + string;
    }
    var QUOTING_TYPE_SINGLE = 1;
    var QUOTING_TYPE_DOUBLE = 2;
    function State(options) {
      this.schema = options["schema"] || DEFAULT_SCHEMA;
      this.indent = Math.max(1, options["indent"] || 2);
      this.noArrayIndent = options["noArrayIndent"] || false;
      this.skipInvalid = options["skipInvalid"] || false;
      this.flowLevel = common.isNothing(options["flowLevel"]) ? -1 : options["flowLevel"];
      this.styleMap = compileStyleMap(this.schema, options["styles"] || null);
      this.sortKeys = options["sortKeys"] || false;
      this.lineWidth = options["lineWidth"] || 80;
      this.noRefs = options["noRefs"] || false;
      this.noCompatMode = options["noCompatMode"] || false;
      this.condenseFlow = options["condenseFlow"] || false;
      this.quotingType = options["quotingType"] === '"' ? QUOTING_TYPE_DOUBLE : QUOTING_TYPE_SINGLE;
      this.forceQuotes = options["forceQuotes"] || false;
      this.replacer = typeof options["replacer"] === "function" ? options["replacer"] : null;
      this.implicitTypes = this.schema.compiledImplicit;
      this.explicitTypes = this.schema.compiledExplicit;
      this.tag = null;
      this.result = "";
      this.duplicates = [];
      this.usedDuplicates = null;
    }
    function indentString(string, spaces) {
      const ind = common.repeat(" ", spaces);
      let position = 0;
      let result = "";
      const length = string.length;
      while (position < length) {
        let line;
        const next = string.indexOf("\n", position);
        if (next === -1) {
          line = string.slice(position);
          position = length;
        } else {
          line = string.slice(position, next + 1);
          position = next + 1;
        }
        if (line.length && line !== "\n") result += ind;
        result += line;
      }
      return result;
    }
    function generateNextLine(state, level) {
      return "\n" + common.repeat(" ", state.indent * level);
    }
    function testImplicitResolving(state, str) {
      for (let index = 0, length = state.implicitTypes.length; index < length; index += 1) {
        const type = state.implicitTypes[index];
        if (type.resolve(str)) {
          return true;
        }
      }
      return false;
    }
    function isWhitespace(c) {
      return c === CHAR_SPACE || c === CHAR_TAB;
    }
    function isPrintable(c) {
      return c >= 32 && c <= 126 || c >= 161 && c <= 55295 && c !== 8232 && c !== 8233 || c >= 57344 && c <= 65533 && c !== CHAR_BOM || c >= 65536 && c <= 1114111;
    }
    function isNsCharOrWhitespace(c) {
      return isPrintable(c) && c !== CHAR_BOM && // - b-char
      c !== CHAR_CARRIAGE_RETURN && c !== CHAR_LINE_FEED;
    }
    function isPlainSafe(c, prev, inblock) {
      const cIsNsCharOrWhitespace = isNsCharOrWhitespace(c);
      const cIsNsChar = cIsNsCharOrWhitespace && !isWhitespace(c);
      return (
        // ns-plain-safe
        (inblock ? cIsNsCharOrWhitespace : cIsNsCharOrWhitespace && // - c-flow-indicator
        c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET) && // ns-plain-char
        c !== CHAR_SHARP && // false on '#'
        !(prev === CHAR_COLON && !cIsNsChar) || // false on ': '
        isNsCharOrWhitespace(prev) && !isWhitespace(prev) && c === CHAR_SHARP || // change to true on '[^ ]#'
        prev === CHAR_COLON && cIsNsChar
      );
    }
    function isPlainSafeFirst(c) {
      return isPrintable(c) && c !== CHAR_BOM && !isWhitespace(c) && // - s-white
      // - (c-indicator ::=
      // “-” | “?” | “:” | “,” | “[” | “]” | “{” | “}”
      c !== CHAR_MINUS && c !== CHAR_QUESTION && c !== CHAR_COLON && c !== CHAR_COMMA && c !== CHAR_LEFT_SQUARE_BRACKET && c !== CHAR_RIGHT_SQUARE_BRACKET && c !== CHAR_LEFT_CURLY_BRACKET && c !== CHAR_RIGHT_CURLY_BRACKET && // | “#” | “&” | “*” | “!” | “|” | “=” | “>” | “'” | “"”
      c !== CHAR_SHARP && c !== CHAR_AMPERSAND && c !== CHAR_ASTERISK && c !== CHAR_EXCLAMATION && c !== CHAR_VERTICAL_LINE && c !== CHAR_EQUALS && c !== CHAR_GREATER_THAN && c !== CHAR_SINGLE_QUOTE && c !== CHAR_DOUBLE_QUOTE && // | “%” | “@” | “`”)
      c !== CHAR_PERCENT && c !== CHAR_COMMERCIAL_AT && c !== CHAR_GRAVE_ACCENT;
    }
    function isPlainSafeLast(c) {
      return !isWhitespace(c) && c !== CHAR_COLON;
    }
    function codePointAt(string, pos) {
      const first = string.charCodeAt(pos);
      let second;
      if (first >= 55296 && first <= 56319 && pos + 1 < string.length) {
        second = string.charCodeAt(pos + 1);
        if (second >= 56320 && second <= 57343) {
          return (first - 55296) * 1024 + second - 56320 + 65536;
        }
      }
      return first;
    }
    function needIndentIndicator(string) {
      const leadingSpaceRe = /^\n* /;
      return leadingSpaceRe.test(string);
    }
    var STYLE_PLAIN = 1;
    var STYLE_SINGLE = 2;
    var STYLE_LITERAL = 3;
    var STYLE_FOLDED = 4;
    var STYLE_DOUBLE = 5;
    function chooseScalarStyle(string, singleLineOnly, indentPerLevel, lineWidth, testAmbiguousType, quotingType, forceQuotes, inblock) {
      let i;
      let char = 0;
      let prevChar = null;
      let hasLineBreak = false;
      let hasFoldableLine = false;
      const shouldTrackWidth = lineWidth !== -1;
      let previousLineBreak = -1;
      let plain = isPlainSafeFirst(codePointAt(string, 0)) && isPlainSafeLast(codePointAt(string, string.length - 1));
      if (singleLineOnly || forceQuotes) {
        for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
          char = codePointAt(string, i);
          if (!isPrintable(char)) {
            return STYLE_DOUBLE;
          }
          plain = plain && isPlainSafe(char, prevChar, inblock);
          prevChar = char;
        }
      } else {
        for (i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
          char = codePointAt(string, i);
          if (char === CHAR_LINE_FEED) {
            hasLineBreak = true;
            if (shouldTrackWidth) {
              hasFoldableLine = hasFoldableLine || // Foldable line = too long, and not more-indented.
              i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ";
              previousLineBreak = i;
            }
          } else if (!isPrintable(char)) {
            return STYLE_DOUBLE;
          }
          plain = plain && isPlainSafe(char, prevChar, inblock);
          prevChar = char;
        }
        hasFoldableLine = hasFoldableLine || shouldTrackWidth && (i - previousLineBreak - 1 > lineWidth && string[previousLineBreak + 1] !== " ");
      }
      if (!hasLineBreak && !hasFoldableLine) {
        if (plain && !forceQuotes && !testAmbiguousType(string)) {
          return STYLE_PLAIN;
        }
        return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
      }
      if (indentPerLevel > 9 && needIndentIndicator(string)) {
        return STYLE_DOUBLE;
      }
      if (!forceQuotes) {
        return hasFoldableLine ? STYLE_FOLDED : STYLE_LITERAL;
      }
      return quotingType === QUOTING_TYPE_DOUBLE ? STYLE_DOUBLE : STYLE_SINGLE;
    }
    function writeScalar(state, string, level, iskey, inblock) {
      state.dump = (function() {
        if (string.length === 0) {
          return state.quotingType === QUOTING_TYPE_DOUBLE ? '""' : "''";
        }
        if (!state.noCompatMode) {
          if (DEPRECATED_BOOLEANS_SYNTAX.indexOf(string) !== -1 || DEPRECATED_BASE60_SYNTAX.test(string)) {
            return state.quotingType === QUOTING_TYPE_DOUBLE ? '"' + string + '"' : "'" + string + "'";
          }
        }
        const indent = state.indent * Math.max(1, level);
        const lineWidth = state.lineWidth === -1 ? -1 : Math.max(Math.min(state.lineWidth, 40), state.lineWidth - indent);
        const singleLineOnly = iskey || // No block styles in flow mode.
        state.flowLevel > -1 && level >= state.flowLevel;
        function testAmbiguity(string2) {
          return testImplicitResolving(state, string2);
        }
        switch (chooseScalarStyle(
          string,
          singleLineOnly,
          state.indent,
          lineWidth,
          testAmbiguity,
          state.quotingType,
          state.forceQuotes && !iskey,
          inblock
        )) {
          case STYLE_PLAIN:
            return string;
          case STYLE_SINGLE:
            return "'" + string.replace(/'/g, "''") + "'";
          case STYLE_LITERAL:
            return "|" + blockHeader(string, state.indent) + dropEndingNewline(indentString(string, indent));
          case STYLE_FOLDED:
            return ">" + blockHeader(string, state.indent) + dropEndingNewline(indentString(foldString(string, lineWidth), indent));
          case STYLE_DOUBLE:
            return '"' + escapeString(string, lineWidth) + '"';
          default:
            throw new YAMLException("impossible error: invalid scalar style");
        }
      })();
    }
    function blockHeader(string, indentPerLevel) {
      const indentIndicator = needIndentIndicator(string) ? String(indentPerLevel) : "";
      const clip = string[string.length - 1] === "\n";
      const keep = clip && (string[string.length - 2] === "\n" || string === "\n");
      const chomp = keep ? "+" : clip ? "" : "-";
      return indentIndicator + chomp + "\n";
    }
    function dropEndingNewline(string) {
      return string[string.length - 1] === "\n" ? string.slice(0, -1) : string;
    }
    function foldString(string, width) {
      const lineRe = /(\n+)([^\n]*)/g;
      let result = (function() {
        let nextLF = string.indexOf("\n");
        nextLF = nextLF !== -1 ? nextLF : string.length;
        lineRe.lastIndex = nextLF;
        return foldLine(string.slice(0, nextLF), width);
      })();
      let prevMoreIndented = string[0] === "\n" || string[0] === " ";
      let moreIndented;
      let match;
      while (match = lineRe.exec(string)) {
        const prefix = match[1];
        const line = match[2];
        moreIndented = line[0] === " ";
        result += prefix + (!prevMoreIndented && !moreIndented && line !== "" ? "\n" : "") + foldLine(line, width);
        prevMoreIndented = moreIndented;
      }
      return result;
    }
    function foldLine(line, width) {
      if (line === "" || line[0] === " ") return line;
      const breakRe = / [^ ]/g;
      let match;
      let start = 0;
      let end;
      let curr = 0;
      let next = 0;
      let result = "";
      while (match = breakRe.exec(line)) {
        next = match.index;
        if (next - start > width) {
          end = curr > start ? curr : next;
          result += "\n" + line.slice(start, end);
          start = end + 1;
        }
        curr = next;
      }
      result += "\n";
      if (line.length - start > width && curr > start) {
        result += line.slice(start, curr) + "\n" + line.slice(curr + 1);
      } else {
        result += line.slice(start);
      }
      return result.slice(1);
    }
    function escapeString(string) {
      let result = "";
      let char = 0;
      for (let i = 0; i < string.length; char >= 65536 ? i += 2 : i++) {
        char = codePointAt(string, i);
        const escapeSeq = ESCAPE_SEQUENCES[char];
        if (!escapeSeq && isPrintable(char)) {
          result += string[i];
          if (char >= 65536) result += string[i + 1];
        } else {
          result += escapeSeq || encodeHex(char);
        }
      }
      return result;
    }
    function writeFlowSequence(state, level, object) {
      let _result = "";
      const _tag = state.tag;
      for (let index = 0, length = object.length; index < length; index += 1) {
        let value = object[index];
        if (state.replacer) {
          value = state.replacer.call(object, String(index), value);
        }
        if (writeNode(state, level, value, false, false) || typeof value === "undefined" && writeNode(state, level, null, false, false)) {
          if (_result !== "") _result += "," + (!state.condenseFlow ? " " : "");
          _result += state.dump;
        }
      }
      state.tag = _tag;
      state.dump = "[" + _result + "]";
    }
    function writeBlockSequence(state, level, object, compact) {
      let _result = "";
      const _tag = state.tag;
      for (let index = 0, length = object.length; index < length; index += 1) {
        let value = object[index];
        if (state.replacer) {
          value = state.replacer.call(object, String(index), value);
        }
        if (writeNode(state, level + 1, value, true, true, false, true) || typeof value === "undefined" && writeNode(state, level + 1, null, true, true, false, true)) {
          if (!compact || _result !== "") {
            _result += generateNextLine(state, level);
          }
          if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
            _result += "-";
          } else {
            _result += "- ";
          }
          _result += state.dump;
        }
      }
      state.tag = _tag;
      state.dump = _result || "[]";
    }
    function writeFlowMapping(state, level, object) {
      let _result = "";
      const _tag = state.tag;
      const objectKeyList = Object.keys(object);
      for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
        let pairBuffer = "";
        if (_result !== "") pairBuffer += ", ";
        if (state.condenseFlow) pairBuffer += '"';
        const objectKey = objectKeyList[index];
        let objectValue = object[objectKey];
        if (state.replacer) {
          objectValue = state.replacer.call(object, objectKey, objectValue);
        }
        if (!writeNode(state, level, objectKey, false, false)) {
          continue;
        }
        if (state.dump.length > 1024) pairBuffer += "? ";
        pairBuffer += state.dump + (state.condenseFlow ? '"' : "") + ":" + (state.condenseFlow ? "" : " ");
        if (!writeNode(state, level, objectValue, false, false)) {
          continue;
        }
        pairBuffer += state.dump;
        _result += pairBuffer;
      }
      state.tag = _tag;
      state.dump = "{" + _result + "}";
    }
    function writeBlockMapping(state, level, object, compact) {
      let _result = "";
      const _tag = state.tag;
      const objectKeyList = Object.keys(object);
      if (state.sortKeys === true) {
        objectKeyList.sort();
      } else if (typeof state.sortKeys === "function") {
        objectKeyList.sort(state.sortKeys);
      } else if (state.sortKeys) {
        throw new YAMLException("sortKeys must be a boolean or a function");
      }
      for (let index = 0, length = objectKeyList.length; index < length; index += 1) {
        let pairBuffer = "";
        if (!compact || _result !== "") {
          pairBuffer += generateNextLine(state, level);
        }
        const objectKey = objectKeyList[index];
        let objectValue = object[objectKey];
        if (state.replacer) {
          objectValue = state.replacer.call(object, objectKey, objectValue);
        }
        if (!writeNode(state, level + 1, objectKey, true, true, true)) {
          continue;
        }
        const explicitPair = state.tag !== null && state.tag !== "?" || state.dump && state.dump.length > 1024;
        if (explicitPair) {
          if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
            pairBuffer += "?";
          } else {
            pairBuffer += "? ";
          }
        }
        pairBuffer += state.dump;
        if (explicitPair) {
          pairBuffer += generateNextLine(state, level);
        }
        if (!writeNode(state, level + 1, objectValue, true, explicitPair)) {
          continue;
        }
        if (state.dump && CHAR_LINE_FEED === state.dump.charCodeAt(0)) {
          pairBuffer += ":";
        } else {
          pairBuffer += ": ";
        }
        pairBuffer += state.dump;
        _result += pairBuffer;
      }
      state.tag = _tag;
      state.dump = _result || "{}";
    }
    function detectType(state, object, explicit) {
      const typeList = explicit ? state.explicitTypes : state.implicitTypes;
      for (let index = 0, length = typeList.length; index < length; index += 1) {
        const type = typeList[index];
        if ((type.instanceOf || type.predicate) && (!type.instanceOf || typeof object === "object" && object instanceof type.instanceOf) && (!type.predicate || type.predicate(object))) {
          if (explicit) {
            if (type.multi && type.representName) {
              state.tag = type.representName(object);
            } else {
              state.tag = type.tag;
            }
          } else {
            state.tag = "?";
          }
          if (type.represent) {
            const style = state.styleMap[type.tag] || type.defaultStyle;
            let _result;
            if (_toString.call(type.represent) === "[object Function]") {
              _result = type.represent(object, style);
            } else if (_hasOwnProperty.call(type.represent, style)) {
              _result = type.represent[style](object, style);
            } else {
              throw new YAMLException("!<" + type.tag + '> tag resolver accepts not "' + style + '" style');
            }
            state.dump = _result;
          }
          return true;
        }
      }
      return false;
    }
    function writeNode(state, level, object, block, compact, iskey, isblockseq) {
      state.tag = null;
      state.dump = object;
      if (!detectType(state, object, false)) {
        detectType(state, object, true);
      }
      const type = _toString.call(state.dump);
      const inblock = block;
      if (block) {
        block = state.flowLevel < 0 || state.flowLevel > level;
      }
      const objectOrArray = type === "[object Object]" || type === "[object Array]";
      let duplicateIndex;
      let duplicate;
      if (objectOrArray) {
        duplicateIndex = state.duplicates.indexOf(object);
        duplicate = duplicateIndex !== -1;
      }
      if (state.tag !== null && state.tag !== "?" || duplicate || state.indent !== 2 && level > 0) {
        compact = false;
      }
      if (duplicate && state.usedDuplicates[duplicateIndex]) {
        state.dump = "*ref_" + duplicateIndex;
      } else {
        if (objectOrArray && duplicate && !state.usedDuplicates[duplicateIndex]) {
          state.usedDuplicates[duplicateIndex] = true;
        }
        if (type === "[object Object]") {
          if (block && Object.keys(state.dump).length !== 0) {
            writeBlockMapping(state, level, state.dump, compact);
            if (duplicate) {
              state.dump = "&ref_" + duplicateIndex + state.dump;
            }
          } else {
            writeFlowMapping(state, level, state.dump);
            if (duplicate) {
              state.dump = "&ref_" + duplicateIndex + " " + state.dump;
            }
          }
        } else if (type === "[object Array]") {
          if (block && state.dump.length !== 0) {
            if (state.noArrayIndent && !isblockseq && level > 0) {
              writeBlockSequence(state, level - 1, state.dump, compact);
            } else {
              writeBlockSequence(state, level, state.dump, compact);
            }
            if (duplicate) {
              state.dump = "&ref_" + duplicateIndex + state.dump;
            }
          } else {
            writeFlowSequence(state, level, state.dump);
            if (duplicate) {
              state.dump = "&ref_" + duplicateIndex + " " + state.dump;
            }
          }
        } else if (type === "[object String]") {
          if (state.tag !== "?") {
            writeScalar(state, state.dump, level, iskey, inblock);
          }
        } else if (type === "[object Undefined]") {
          return false;
        } else {
          if (state.skipInvalid) return false;
          throw new YAMLException("unacceptable kind of an object to dump " + type);
        }
        if (state.tag !== null && state.tag !== "?") {
          let tagStr = encodeURI(
            state.tag[0] === "!" ? state.tag.slice(1) : state.tag
          ).replace(/!/g, "%21");
          if (state.tag[0] === "!") {
            tagStr = "!" + tagStr;
          } else if (tagStr.slice(0, 18) === "tag:yaml.org,2002:") {
            tagStr = "!!" + tagStr.slice(18);
          } else {
            tagStr = "!<" + tagStr + ">";
          }
          state.dump = tagStr + " " + state.dump;
        }
      }
      return true;
    }
    function getDuplicateReferences(object, state) {
      const objects = [];
      const duplicatesIndexes = [];
      inspectNode(object, objects, duplicatesIndexes);
      const length = duplicatesIndexes.length;
      for (let index = 0; index < length; index += 1) {
        state.duplicates.push(objects[duplicatesIndexes[index]]);
      }
      state.usedDuplicates = new Array(length);
    }
    function inspectNode(object, objects, duplicatesIndexes) {
      if (object !== null && typeof object === "object") {
        const index = objects.indexOf(object);
        if (index !== -1) {
          if (duplicatesIndexes.indexOf(index) === -1) {
            duplicatesIndexes.push(index);
          }
        } else {
          objects.push(object);
          if (Array.isArray(object)) {
            for (let i = 0, length = object.length; i < length; i += 1) {
              inspectNode(object[i], objects, duplicatesIndexes);
            }
          } else {
            const objectKeyList = Object.keys(object);
            for (let i = 0, length = objectKeyList.length; i < length; i += 1) {
              inspectNode(object[objectKeyList[i]], objects, duplicatesIndexes);
            }
          }
        }
      }
    }
    function dump(input, options) {
      options = options || {};
      const state = new State(options);
      if (!state.noRefs) getDuplicateReferences(input, state);
      let value = input;
      if (state.replacer) {
        value = state.replacer.call({ "": value }, "", value);
      }
      if (writeNode(state, 0, value, true, true)) return state.dump + "\n";
      return "";
    }
    module2.exports.dump = dump;
  }
});

// node_modules/js-yaml/index.js
var require_js_yaml = __commonJS({
  "node_modules/js-yaml/index.js"(exports2, module2) {
    "use strict";
    var loader = require_loader();
    var dumper = require_dumper();
    function renamed(from, to) {
      return function() {
        throw new Error("Function yaml." + from + " is removed in js-yaml 4. Use yaml." + to + " instead, which is now safe by default.");
      };
    }
    module2.exports.Type = require_type();
    module2.exports.Schema = require_schema();
    module2.exports.FAILSAFE_SCHEMA = require_failsafe();
    module2.exports.JSON_SCHEMA = require_json();
    module2.exports.CORE_SCHEMA = require_core();
    module2.exports.DEFAULT_SCHEMA = require_default();
    module2.exports.load = loader.load;
    module2.exports.loadAll = loader.loadAll;
    module2.exports.dump = dumper.dump;
    module2.exports.YAMLException = require_exception();
    module2.exports.types = {
      binary: require_binary(),
      float: require_float(),
      map: require_map(),
      null: require_null(),
      pairs: require_pairs(),
      set: require_set(),
      timestamp: require_timestamp(),
      bool: require_bool(),
      int: require_int(),
      merge: require_merge(),
      omap: require_omap(),
      seq: require_seq(),
      str: require_str()
    };
    module2.exports.safeLoad = renamed("safeLoad", "load");
    module2.exports.safeLoadAll = renamed("safeLoadAll", "loadAll");
    module2.exports.safeDump = renamed("safeDump", "dump");
  }
});

// node_modules/commander/lib/error.js
var CommanderError, InvalidArgumentError;
var init_error = __esm({
  "node_modules/commander/lib/error.js"() {
    CommanderError = class extends Error {
      /**
       * Constructs the CommanderError class
       * @param {number} exitCode suggested exit code which could be used with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       */
      constructor(exitCode, code, message) {
        super(message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
        this.code = code;
        this.exitCode = exitCode;
        this.nestedError = void 0;
      }
    };
    InvalidArgumentError = class extends CommanderError {
      /**
       * Constructs the InvalidArgumentError class
       * @param {string} [message] explanation of why argument is invalid
       */
      constructor(message) {
        super(1, "commander.invalidArgument", message);
        Error.captureStackTrace(this, this.constructor);
        this.name = this.constructor.name;
      }
    };
  }
});

// node_modules/commander/lib/argument.js
function humanReadableArgName(arg) {
  const nameOutput = arg.name() + (arg.variadic === true ? "..." : "");
  return arg.required ? "<" + nameOutput + ">" : "[" + nameOutput + "]";
}
var Argument;
var init_argument = __esm({
  "node_modules/commander/lib/argument.js"() {
    init_error();
    Argument = class {
      /**
       * Initialize a new command argument with the given name and description.
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @param {string} name
       * @param {string} [description]
       */
      constructor(name, description) {
        this.description = description || "";
        this.variadic = false;
        this.parseArg = void 0;
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.argChoices = void 0;
        switch (name[0]) {
          case "<":
            this.required = true;
            this._name = name.slice(1, -1);
            break;
          case "[":
            this.required = false;
            this._name = name.slice(1, -1);
            break;
          default:
            this.required = true;
            this._name = name;
            break;
        }
        if (this._name.endsWith("...")) {
          this.variadic = true;
          this._name = this._name.slice(0, -3);
        }
      }
      /**
       * Return argument name.
       *
       * @return {string}
       */
      name() {
        return this._name;
      }
      /**
       * @package
       */
      _collectValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        previous.push(value);
        return previous;
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Argument}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Set the custom handler for processing CLI command arguments into argument values.
       *
       * @param {Function} [fn]
       * @return {Argument}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Only allow argument value to be one of choices.
       *
       * @param {string[]} values
       * @return {Argument}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._collectValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Make argument required.
       *
       * @returns {Argument}
       */
      argRequired() {
        this.required = true;
        return this;
      }
      /**
       * Make argument optional.
       *
       * @returns {Argument}
       */
      argOptional() {
        this.required = false;
        return this;
      }
    };
  }
});

// node_modules/commander/lib/help.js
var import_node_util, Help;
var init_help = __esm({
  "node_modules/commander/lib/help.js"() {
    init_argument();
    import_node_util = require("node:util");
    Help = class {
      constructor() {
        this.helpWidth = void 0;
        this.minWidthToWrap = 40;
        this.sortSubcommands = false;
        this.sortOptions = false;
        this.showGlobalOptions = false;
      }
      /**
       * prepareContext is called by Commander after applying overrides from `Command.configureHelp()`
       * and just before calling `formatHelp()`.
       *
       * Commander just uses the helpWidth and the rest is provided for optional use by more complex subclasses.
       *
       * @param {{ error?: boolean, helpWidth?: number, outputHasColors?: boolean }} contextOptions
       */
      prepareContext(contextOptions) {
        this.helpWidth = this.helpWidth ?? contextOptions.helpWidth ?? 80;
      }
      /**
       * Get an array of the visible subcommands. Includes a placeholder for the implicit help command, if there is one.
       *
       * @param {Command} cmd
       * @returns {Command[]}
       */
      visibleCommands(cmd) {
        const visibleCommands = cmd.commands.filter((cmd2) => !cmd2._hidden);
        const helpCommand = cmd._getHelpCommand();
        if (helpCommand && !helpCommand._hidden) {
          visibleCommands.push(helpCommand);
        }
        if (this.sortSubcommands) {
          visibleCommands.sort((a, b) => {
            return a.name().localeCompare(b.name());
          });
        }
        return visibleCommands;
      }
      /**
       * Compare options for sort.
       *
       * @param {Option} a
       * @param {Option} b
       * @returns {number}
       */
      compareOptions(a, b) {
        const getSortKey = (option) => {
          return option.short ? option.short.replace(/^-/, "") : option.long.replace(/^--/, "");
        };
        return getSortKey(a).localeCompare(getSortKey(b));
      }
      /**
       * Get an array of the visible options. Includes a placeholder for the implicit help option, if there is one.
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleOptions(cmd) {
        const visibleOptions = cmd.options.filter((option) => !option.hidden);
        const helpOption = cmd._getHelpOption();
        if (helpOption && !helpOption.hidden) {
          const removeShort = helpOption.short && cmd._findOption(helpOption.short);
          const removeLong = helpOption.long && cmd._findOption(helpOption.long);
          if (!removeShort && !removeLong) {
            visibleOptions.push(helpOption);
          } else if (helpOption.long && !removeLong) {
            visibleOptions.push(
              cmd.createOption(helpOption.long, helpOption.description).helpGroup(helpOption.helpGroupHeading)
            );
          } else if (helpOption.short && !removeShort) {
            visibleOptions.push(
              cmd.createOption(helpOption.short, helpOption.description).helpGroup(helpOption.helpGroupHeading)
            );
          }
        }
        if (this.sortOptions) {
          visibleOptions.sort(this.compareOptions);
        }
        return visibleOptions;
      }
      /**
       * Get an array of the visible global options. (Not including help.)
       *
       * @param {Command} cmd
       * @returns {Option[]}
       */
      visibleGlobalOptions(cmd) {
        if (!this.showGlobalOptions) return [];
        const globalOptions = [];
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          const visibleOptions = ancestorCmd.options.filter(
            (option) => !option.hidden
          );
          globalOptions.push(...visibleOptions);
        }
        if (this.sortOptions) {
          globalOptions.sort(this.compareOptions);
        }
        return globalOptions;
      }
      /**
       * Get an array of the arguments if any have a description.
       *
       * @param {Command} cmd
       * @returns {Argument[]}
       */
      visibleArguments(cmd) {
        if (cmd._argsDescription) {
          cmd.registeredArguments.forEach((argument) => {
            argument.description = argument.description || cmd._argsDescription[argument.name()] || "";
          });
        }
        if (cmd.registeredArguments.find((argument) => argument.description)) {
          return cmd.registeredArguments;
        }
        return [];
      }
      /**
       * Get the command term to show in the list of subcommands.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandTerm(cmd) {
        const args = cmd.registeredArguments.map((arg) => humanReadableArgName(arg)).join(" ");
        return cmd._name + (cmd._aliases[0] ? "|" + cmd._aliases[0] : "") + (cmd.options.length ? " [options]" : "") + // simplistic check for non-help option
        (args ? " " + args : "");
      }
      /**
       * Get the option term to show in the list of options.
       *
       * @param {Option} option
       * @returns {string}
       */
      optionTerm(option) {
        return option.flags;
      }
      /**
       * Get the argument term to show in the list of arguments.
       *
       * @param {Argument} argument
       * @returns {string}
       */
      argumentTerm(argument) {
        return argument.name();
      }
      /**
       * Get the longest command term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestSubcommandTermLength(cmd, helper) {
        return helper.visibleCommands(cmd).reduce((max, command) => {
          return Math.max(
            max,
            this.displayWidth(
              helper.styleSubcommandTerm(helper.subcommandTerm(command))
            )
          );
        }, 0);
      }
      /**
       * Get the longest option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestOptionTermLength(cmd, helper) {
        return helper.visibleOptions(cmd).reduce((max, option) => {
          return Math.max(
            max,
            this.displayWidth(helper.styleOptionTerm(helper.optionTerm(option)))
          );
        }, 0);
      }
      /**
       * Get the longest global option term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestGlobalOptionTermLength(cmd, helper) {
        return helper.visibleGlobalOptions(cmd).reduce((max, option) => {
          return Math.max(
            max,
            this.displayWidth(helper.styleOptionTerm(helper.optionTerm(option)))
          );
        }, 0);
      }
      /**
       * Get the longest argument term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      longestArgumentTermLength(cmd, helper) {
        return helper.visibleArguments(cmd).reduce((max, argument) => {
          return Math.max(
            max,
            this.displayWidth(
              helper.styleArgumentTerm(helper.argumentTerm(argument))
            )
          );
        }, 0);
      }
      /**
       * Get the command usage to be displayed at the top of the built-in help.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandUsage(cmd) {
        let cmdName = cmd._name;
        if (cmd._aliases[0]) {
          cmdName = cmdName + "|" + cmd._aliases[0];
        }
        let ancestorCmdNames = "";
        for (let ancestorCmd = cmd.parent; ancestorCmd; ancestorCmd = ancestorCmd.parent) {
          ancestorCmdNames = ancestorCmd.name() + " " + ancestorCmdNames;
        }
        return ancestorCmdNames + cmdName + " " + cmd.usage();
      }
      /**
       * Get the description for the command.
       *
       * @param {Command} cmd
       * @returns {string}
       */
      commandDescription(cmd) {
        return cmd.description();
      }
      /**
       * Get the subcommand summary to show in the list of subcommands.
       * (Fallback to description for backwards compatibility.)
       *
       * @param {Command} cmd
       * @returns {string}
       */
      subcommandDescription(cmd) {
        return cmd.summary() || cmd.description();
      }
      /**
       * Get the option description to show in the list of options.
       *
       * @param {Option} option
       * @return {string}
       */
      optionDescription(option) {
        const extraInfo = [];
        if (option.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${option.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (option.defaultValue !== void 0) {
          const showDefault = option.required || option.optional || option.isBoolean() && typeof option.defaultValue === "boolean";
          if (showDefault) {
            extraInfo.push(
              `default: ${option.defaultValueDescription || JSON.stringify(option.defaultValue)}`
            );
          }
        }
        if (option.presetArg !== void 0 && option.optional) {
          extraInfo.push(`preset: ${JSON.stringify(option.presetArg)}`);
        }
        if (option.envVar !== void 0) {
          extraInfo.push(`env: ${option.envVar}`);
        }
        if (extraInfo.length > 0) {
          const extraDescription = `(${extraInfo.join(", ")})`;
          if (option.description) {
            return `${option.description} ${extraDescription}`;
          }
          return extraDescription;
        }
        return option.description;
      }
      /**
       * Get the argument description to show in the list of arguments.
       *
       * @param {Argument} argument
       * @return {string}
       */
      argumentDescription(argument) {
        const extraInfo = [];
        if (argument.argChoices) {
          extraInfo.push(
            // use stringify to match the display of the default value
            `choices: ${argument.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`
          );
        }
        if (argument.defaultValue !== void 0) {
          extraInfo.push(
            `default: ${argument.defaultValueDescription || JSON.stringify(argument.defaultValue)}`
          );
        }
        if (extraInfo.length > 0) {
          const extraDescription = `(${extraInfo.join(", ")})`;
          if (argument.description) {
            return `${argument.description} ${extraDescription}`;
          }
          return extraDescription;
        }
        return argument.description;
      }
      /**
       * Format a list of items, given a heading and an array of formatted items.
       *
       * @param {string} heading
       * @param {string[]} items
       * @param {Help} helper
       * @returns string[]
       */
      formatItemList(heading, items, helper) {
        if (items.length === 0) return [];
        return [helper.styleTitle(heading), ...items, ""];
      }
      /**
       * Group items by their help group heading.
       *
       * @param {Command[] | Option[]} unsortedItems
       * @param {Command[] | Option[]} visibleItems
       * @param {Function} getGroup
       * @returns {Map<string, Command[] | Option[]>}
       */
      groupItems(unsortedItems, visibleItems, getGroup) {
        const result = /* @__PURE__ */ new Map();
        unsortedItems.forEach((item) => {
          const group = getGroup(item);
          if (!result.has(group)) result.set(group, []);
        });
        visibleItems.forEach((item) => {
          const group = getGroup(item);
          if (!result.has(group)) {
            result.set(group, []);
          }
          result.get(group).push(item);
        });
        return result;
      }
      /**
       * Generate the built-in help text.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {string}
       */
      formatHelp(cmd, helper) {
        const termWidth = helper.padWidth(cmd, helper);
        const helpWidth = helper.helpWidth ?? 80;
        function callFormatItem(term, description) {
          return helper.formatItem(term, termWidth, description, helper);
        }
        let output = [
          `${helper.styleTitle("Usage:")} ${helper.styleUsage(helper.commandUsage(cmd))}`,
          ""
        ];
        const commandDescription = helper.commandDescription(cmd);
        if (commandDescription.length > 0) {
          output = output.concat([
            helper.boxWrap(
              helper.styleCommandDescription(commandDescription),
              helpWidth
            ),
            ""
          ]);
        }
        const argumentList = helper.visibleArguments(cmd).map((argument) => {
          return callFormatItem(
            helper.styleArgumentTerm(helper.argumentTerm(argument)),
            helper.styleArgumentDescription(helper.argumentDescription(argument))
          );
        });
        output = output.concat(
          this.formatItemList("Arguments:", argumentList, helper)
        );
        const optionGroups = this.groupItems(
          cmd.options,
          helper.visibleOptions(cmd),
          (option) => option.helpGroupHeading ?? "Options:"
        );
        optionGroups.forEach((options, group) => {
          const optionList = options.map((option) => {
            return callFormatItem(
              helper.styleOptionTerm(helper.optionTerm(option)),
              helper.styleOptionDescription(helper.optionDescription(option))
            );
          });
          output = output.concat(this.formatItemList(group, optionList, helper));
        });
        if (helper.showGlobalOptions) {
          const globalOptionList = helper.visibleGlobalOptions(cmd).map((option) => {
            return callFormatItem(
              helper.styleOptionTerm(helper.optionTerm(option)),
              helper.styleOptionDescription(helper.optionDescription(option))
            );
          });
          output = output.concat(
            this.formatItemList("Global Options:", globalOptionList, helper)
          );
        }
        const commandGroups = this.groupItems(
          cmd.commands,
          helper.visibleCommands(cmd),
          (sub) => sub.helpGroup() || "Commands:"
        );
        commandGroups.forEach((commands, group) => {
          const commandList = commands.map((sub) => {
            return callFormatItem(
              helper.styleSubcommandTerm(helper.subcommandTerm(sub)),
              helper.styleSubcommandDescription(helper.subcommandDescription(sub))
            );
          });
          output = output.concat(this.formatItemList(group, commandList, helper));
        });
        return output.join("\n");
      }
      /**
       * Return display width of string, ignoring ANSI escape sequences. Used in padding and wrapping calculations.
       *
       * @param {string} str
       * @returns {number}
       */
      displayWidth(str) {
        return (0, import_node_util.stripVTControlCharacters)(str).length;
      }
      /**
       * Style the title for displaying in the help. Called with 'Usage:', 'Options:', etc.
       *
       * @param {string} str
       * @returns {string}
       */
      styleTitle(str) {
        return str;
      }
      styleUsage(str) {
        return str.split(" ").map((word) => {
          if (word === "[options]") return this.styleOptionText(word);
          if (word === "[command]") return this.styleSubcommandText(word);
          if (word[0] === "[" || word[0] === "<")
            return this.styleArgumentText(word);
          return this.styleCommandText(word);
        }).join(" ");
      }
      styleCommandDescription(str) {
        return this.styleDescriptionText(str);
      }
      styleOptionDescription(str) {
        return this.styleDescriptionText(str);
      }
      styleSubcommandDescription(str) {
        return this.styleDescriptionText(str);
      }
      styleArgumentDescription(str) {
        return this.styleDescriptionText(str);
      }
      styleDescriptionText(str) {
        return str;
      }
      styleOptionTerm(str) {
        return this.styleOptionText(str);
      }
      styleSubcommandTerm(str) {
        return str.split(" ").map((word) => {
          if (word === "[options]") return this.styleOptionText(word);
          if (word[0] === "[" || word[0] === "<")
            return this.styleArgumentText(word);
          return this.styleSubcommandText(word);
        }).join(" ");
      }
      styleArgumentTerm(str) {
        return this.styleArgumentText(str);
      }
      styleOptionText(str) {
        return str;
      }
      styleArgumentText(str) {
        return str;
      }
      styleSubcommandText(str) {
        return str;
      }
      styleCommandText(str) {
        return str;
      }
      /**
       * Calculate the pad width from the maximum term length.
       *
       * @param {Command} cmd
       * @param {Help} helper
       * @returns {number}
       */
      padWidth(cmd, helper) {
        return Math.max(
          helper.longestOptionTermLength(cmd, helper),
          helper.longestGlobalOptionTermLength(cmd, helper),
          helper.longestSubcommandTermLength(cmd, helper),
          helper.longestArgumentTermLength(cmd, helper)
        );
      }
      /**
       * Detect manually wrapped and indented strings by checking for line break followed by whitespace.
       *
       * @param {string} str
       * @returns {boolean}
       */
      preformatted(str) {
        return /\n[^\S\r\n]/.test(str);
      }
      /**
       * Format the "item", which consists of a term and description. Pad the term and wrap the description, indenting the following lines.
       *
       * So "TTT", 5, "DDD DDDD DD DDD" might be formatted for this.helpWidth=17 like so:
       *   TTT  DDD DDDD
       *        DD DDD
       *
       * @param {string} term
       * @param {number} termWidth
       * @param {string} description
       * @param {Help} helper
       * @returns {string}
       */
      formatItem(term, termWidth, description, helper) {
        const itemIndent = 2;
        const itemIndentStr = " ".repeat(itemIndent);
        if (!description) return itemIndentStr + term;
        const paddedTerm = term.padEnd(
          termWidth + term.length - helper.displayWidth(term)
        );
        const spacerWidth = 2;
        const helpWidth = this.helpWidth ?? 80;
        const remainingWidth = helpWidth - termWidth - spacerWidth - itemIndent;
        let formattedDescription;
        if (remainingWidth < this.minWidthToWrap || helper.preformatted(description)) {
          formattedDescription = description;
        } else {
          const wrappedDescription = helper.boxWrap(description, remainingWidth);
          formattedDescription = wrappedDescription.replace(
            /\n/g,
            "\n" + " ".repeat(termWidth + spacerWidth)
          );
        }
        return itemIndentStr + paddedTerm + " ".repeat(spacerWidth) + formattedDescription.replace(/\n/g, `
${itemIndentStr}`);
      }
      /**
       * Wrap a string at whitespace, preserving existing line breaks.
       * Wrapping is skipped if the width is less than `minWidthToWrap`.
       *
       * @param {string} str
       * @param {number} width
       * @returns {string}
       */
      boxWrap(str, width) {
        if (width < this.minWidthToWrap) return str;
        const rawLines = str.split(/\r\n|\n/);
        const chunkPattern = /[\s]*[^\s]+/g;
        const wrappedLines = [];
        rawLines.forEach((line) => {
          const chunks = line.match(chunkPattern);
          if (chunks === null) {
            wrappedLines.push("");
            return;
          }
          let sumChunks = [chunks.shift()];
          let sumWidth = this.displayWidth(sumChunks[0]);
          chunks.forEach((chunk) => {
            const visibleWidth = this.displayWidth(chunk);
            if (sumWidth + visibleWidth <= width) {
              sumChunks.push(chunk);
              sumWidth += visibleWidth;
              return;
            }
            wrappedLines.push(sumChunks.join(""));
            const nextChunk = chunk.trimStart();
            sumChunks = [nextChunk];
            sumWidth = this.displayWidth(nextChunk);
          });
          wrappedLines.push(sumChunks.join(""));
        });
        return wrappedLines.join("\n");
      }
    };
  }
});

// node_modules/commander/lib/option.js
function camelcase(str) {
  return str.split("-").reduce((str2, word) => {
    return str2 + word[0].toUpperCase() + word.slice(1);
  });
}
function splitOptionFlags(flags) {
  let shortFlag;
  let longFlag;
  const shortFlagExp = /^-[^-]$/;
  const longFlagExp = /^--[^-]/;
  const flagParts = flags.split(/[ |,]+/).concat("guard");
  if (shortFlagExp.test(flagParts[0])) shortFlag = flagParts.shift();
  if (longFlagExp.test(flagParts[0])) longFlag = flagParts.shift();
  if (!shortFlag && shortFlagExp.test(flagParts[0]))
    shortFlag = flagParts.shift();
  if (!shortFlag && longFlagExp.test(flagParts[0])) {
    shortFlag = longFlag;
    longFlag = flagParts.shift();
  }
  if (flagParts[0].startsWith("-")) {
    const unsupportedFlag = flagParts[0];
    const baseError = `option creation failed due to '${unsupportedFlag}' in option flags '${flags}'`;
    if (/^-[^-][^-]/.test(unsupportedFlag))
      throw new Error(
        `${baseError}
- a short flag is a single dash and a single character
  - either use a single dash and a single character (for a short flag)
  - or use a double dash for a long option (and can have two, like '--ws, --workspace')`
      );
    if (shortFlagExp.test(unsupportedFlag))
      throw new Error(`${baseError}
- too many short flags`);
    if (longFlagExp.test(unsupportedFlag))
      throw new Error(`${baseError}
- too many long flags`);
    throw new Error(`${baseError}
- unrecognised flag format`);
  }
  if (shortFlag === void 0 && longFlag === void 0)
    throw new Error(
      `option creation failed due to no flags found in '${flags}'.`
    );
  return { shortFlag, longFlag };
}
var Option, DualOptions;
var init_option = __esm({
  "node_modules/commander/lib/option.js"() {
    init_error();
    Option = class {
      /**
       * Initialize a new `Option` with the given `flags` and `description`.
       *
       * @param {string} flags
       * @param {string} [description]
       */
      constructor(flags, description) {
        this.flags = flags;
        this.description = description || "";
        this.required = flags.includes("<");
        this.optional = flags.includes("[");
        this.variadic = new RegExp("\\p{ID_Continue}\\.\\.\\.[>\\]]$", "u").test(flags);
        this.mandatory = false;
        const optionFlags = splitOptionFlags(flags);
        this.short = optionFlags.shortFlag;
        this.long = optionFlags.longFlag;
        this.negate = false;
        if (this.long) {
          this.negate = this.long.startsWith("--no-");
        }
        this.defaultValue = void 0;
        this.defaultValueDescription = void 0;
        this.presetArg = void 0;
        this.envVar = void 0;
        this.parseArg = void 0;
        this.hidden = false;
        this.argChoices = void 0;
        this.conflictsWith = [];
        this.implied = void 0;
        this.helpGroupHeading = void 0;
      }
      /**
       * Set the default value, and optionally supply the description to be displayed in the help.
       *
       * @param {*} value
       * @param {string} [description]
       * @return {Option}
       */
      default(value, description) {
        this.defaultValue = value;
        this.defaultValueDescription = description;
        return this;
      }
      /**
       * Preset to use when option used without option-argument, especially optional but also boolean and negated.
       * The custom processing (parseArg) is called.
       *
       * @example
       * new Option('--color').default('GREYSCALE').preset('RGB');
       * new Option('--donate [amount]').preset('20').argParser(parseFloat);
       *
       * @param {*} arg
       * @return {Option}
       */
      preset(arg) {
        this.presetArg = arg;
        return this;
      }
      /**
       * Add option name(s) that conflict with this option.
       * An error will be displayed if conflicting options are found during parsing.
       *
       * @example
       * new Option('--rgb').conflicts('cmyk');
       * new Option('--js').conflicts(['ts', 'jsx']);
       *
       * @param {(string | string[])} names
       * @return {Option}
       */
      conflicts(names) {
        this.conflictsWith = this.conflictsWith.concat(names);
        return this;
      }
      /**
       * Specify implied option values for when this option is set and the implied options are not.
       *
       * The custom processing (parseArg) is not called on the implied values.
       *
       * @example
       * program
       *   .addOption(new Option('--log', 'write logging information to file'))
       *   .addOption(new Option('--trace', 'log extra details').implies({ log: 'trace.txt' }));
       *
       * @param {object} impliedOptionValues
       * @return {Option}
       */
      implies(impliedOptionValues) {
        let newImplied = impliedOptionValues;
        if (typeof impliedOptionValues === "string") {
          newImplied = { [impliedOptionValues]: true };
        }
        this.implied = Object.assign(this.implied || {}, newImplied);
        return this;
      }
      /**
       * Set environment variable to check for option value.
       *
       * An environment variable is only used if when processed the current option value is
       * undefined, or the source of the current value is 'default' or 'config' or 'env'.
       *
       * @param {string} name
       * @return {Option}
       */
      env(name) {
        this.envVar = name;
        return this;
      }
      /**
       * Set the custom handler for processing CLI option arguments into option values.
       *
       * @param {Function} [fn]
       * @return {Option}
       */
      argParser(fn) {
        this.parseArg = fn;
        return this;
      }
      /**
       * Whether the option is mandatory and must have a value after parsing.
       *
       * @param {boolean} [mandatory=true]
       * @return {Option}
       */
      makeOptionMandatory(mandatory = true) {
        this.mandatory = !!mandatory;
        return this;
      }
      /**
       * Hide option in help.
       *
       * @param {boolean} [hide=true]
       * @return {Option}
       */
      hideHelp(hide = true) {
        this.hidden = !!hide;
        return this;
      }
      /**
       * @package
       */
      _collectValue(value, previous) {
        if (previous === this.defaultValue || !Array.isArray(previous)) {
          return [value];
        }
        previous.push(value);
        return previous;
      }
      /**
       * Only allow option value to be one of choices.
       *
       * @param {string[]} values
       * @return {Option}
       */
      choices(values) {
        this.argChoices = values.slice();
        this.parseArg = (arg, previous) => {
          if (!this.argChoices.includes(arg)) {
            throw new InvalidArgumentError(
              `Allowed choices are ${this.argChoices.join(", ")}.`
            );
          }
          if (this.variadic) {
            return this._collectValue(arg, previous);
          }
          return arg;
        };
        return this;
      }
      /**
       * Return option name.
       *
       * @return {string}
       */
      name() {
        if (this.long) {
          return this.long.replace(/^--/, "");
        }
        return this.short.replace(/^-/, "");
      }
      /**
       * Return option name, in a camelcase format that can be used
       * as an object attribute key.
       *
       * @return {string}
       */
      attributeName() {
        if (this.negate) {
          return camelcase(this.name().replace(/^no-/, ""));
        }
        return camelcase(this.name());
      }
      /**
       * Set the help group heading.
       *
       * @param {string} heading
       * @return {Option}
       */
      helpGroup(heading) {
        this.helpGroupHeading = heading;
        return this;
      }
      /**
       * Check if `arg` matches the short or long flag.
       *
       * @param {string} arg
       * @return {boolean}
       * @package
       */
      is(arg) {
        return this.short === arg || this.long === arg;
      }
      /**
       * Return whether a boolean option.
       *
       * Options are one of boolean, negated, required argument, or optional argument.
       *
       * @return {boolean}
       * @package
       */
      isBoolean() {
        return !this.required && !this.optional && !this.negate;
      }
    };
    DualOptions = class {
      /**
       * @param {Option[]} options
       */
      constructor(options) {
        this.positiveOptions = /* @__PURE__ */ new Map();
        this.negativeOptions = /* @__PURE__ */ new Map();
        this.dualOptions = /* @__PURE__ */ new Set();
        options.forEach((option) => {
          if (option.negate) {
            this.negativeOptions.set(option.attributeName(), option);
          } else {
            this.positiveOptions.set(option.attributeName(), option);
          }
        });
        this.negativeOptions.forEach((value, key) => {
          if (this.positiveOptions.has(key)) {
            this.dualOptions.add(key);
          }
        });
      }
      /**
       * Did the value come from the option, and not from possible matching dual option?
       *
       * @param {*} value
       * @param {Option} option
       * @returns {boolean}
       */
      valueFromOption(value, option) {
        const optionKey = option.attributeName();
        if (!this.dualOptions.has(optionKey)) return true;
        const preset = this.negativeOptions.get(optionKey).presetArg;
        const negativeValue = preset !== void 0 ? preset : false;
        return option.negate === (negativeValue === value);
      }
    };
  }
});

// node_modules/commander/lib/suggestSimilar.js
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > maxDistance)
    return Math.max(a.length, b.length);
  const d = [];
  for (let i = 0; i <= a.length; i++) {
    d[i] = [i];
  }
  for (let j = 0; j <= b.length; j++) {
    d[0][j] = j;
  }
  for (let j = 1; j <= b.length; j++) {
    for (let i = 1; i <= a.length; i++) {
      let cost;
      if (a[i - 1] === b[j - 1]) {
        cost = 0;
      } else {
        cost = 1;
      }
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        // deletion
        d[i][j - 1] + 1,
        // insertion
        d[i - 1][j - 1] + cost
        // substitution
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}
function suggestSimilar(word, candidates) {
  if (!candidates || candidates.length === 0) return "";
  candidates = Array.from(new Set(candidates));
  const searchingOptions = word.startsWith("--");
  if (searchingOptions) {
    word = word.slice(2);
    candidates = candidates.map((candidate) => candidate.slice(2));
  }
  let similar = [];
  let bestDistance = maxDistance;
  const minSimilarity = 0.4;
  candidates.forEach((candidate) => {
    if (candidate.length <= 1) return;
    const distance = editDistance(word, candidate);
    const length = Math.max(word.length, candidate.length);
    const similarity = (length - distance) / length;
    if (similarity > minSimilarity) {
      if (distance < bestDistance) {
        bestDistance = distance;
        similar = [candidate];
      } else if (distance === bestDistance) {
        similar.push(candidate);
      }
    }
  });
  similar.sort((a, b) => a.localeCompare(b));
  if (searchingOptions) {
    similar = similar.map((candidate) => `--${candidate}`);
  }
  if (similar.length > 1) {
    return `
(Did you mean one of ${similar.join(", ")}?)`;
  }
  if (similar.length === 1) {
    return `
(Did you mean ${similar[0]}?)`;
  }
  return "";
}
var maxDistance;
var init_suggestSimilar = __esm({
  "node_modules/commander/lib/suggestSimilar.js"() {
    maxDistance = 3;
  }
});

// node_modules/commander/lib/command.js
function incrementNodeInspectorPort(args) {
  return args.map((arg) => {
    if (!arg.startsWith("--inspect")) {
      return arg;
    }
    let debugOption;
    let debugHost = "127.0.0.1";
    let debugPort = "9229";
    let match;
    if ((match = arg.match(/^(--inspect(-brk|-wait)?)$/)) !== null) {
      debugOption = match[1];
    } else if ((match = arg.match(
      /^(--inspect(-brk|-port|-wait)?)=(\[[^\]]+\]|[^:]+)$/
    )) !== null) {
      debugOption = match[1];
      if (/^\d+$/.test(match[3])) {
        debugPort = match[3];
      } else {
        debugHost = match[3];
      }
    } else if ((match = arg.match(
      /^(--inspect(-brk|-port|-wait)?)=(\[[^\]]+\]|[^:]+):(\d+)$/
    )) !== null) {
      debugOption = match[1];
      debugHost = match[3];
      debugPort = match[4];
    }
    if (debugOption && debugPort !== "0") {
      return `${debugOption}=${debugHost}:${parseInt(debugPort) + 1}`;
    }
    return arg;
  });
}
function useColor() {
  if (import_node_process.default.env.NO_COLOR || import_node_process.default.env.FORCE_COLOR === "0" || import_node_process.default.env.FORCE_COLOR === "false")
    return false;
  if (import_node_process.default.env.FORCE_COLOR || import_node_process.default.env.CLICOLOR_FORCE !== void 0)
    return true;
  return void 0;
}
var import_node_events, import_node_child_process, import_node_path, import_node_fs, import_node_process, import_node_util2, Command;
var init_command = __esm({
  "node_modules/commander/lib/command.js"() {
    import_node_events = require("node:events");
    import_node_child_process = __toESM(require("node:child_process"), 1);
    import_node_path = __toESM(require("node:path"), 1);
    import_node_fs = __toESM(require("node:fs"), 1);
    import_node_process = __toESM(require("node:process"), 1);
    import_node_util2 = require("node:util");
    init_argument();
    init_error();
    init_help();
    init_option();
    init_suggestSimilar();
    Command = class _Command extends import_node_events.EventEmitter {
      /**
       * Initialize a new `Command`.
       *
       * @param {string} [name]
       */
      constructor(name) {
        super();
        this.commands = [];
        this.options = [];
        this.parent = null;
        this._allowUnknownOption = false;
        this._allowExcessArguments = false;
        this.registeredArguments = [];
        this._args = this.registeredArguments;
        this.args = [];
        this.rawArgs = [];
        this.processedArgs = [];
        this._scriptPath = null;
        this._name = name || "";
        this._optionValues = {};
        this._optionValueSources = {};
        this._storeOptionsAsProperties = false;
        this._actionHandler = null;
        this._executableHandler = false;
        this._executableFile = null;
        this._executableDir = null;
        this._defaultCommandName = null;
        this._exitCallback = null;
        this._aliases = [];
        this._combineFlagAndOptionalValue = true;
        this._description = "";
        this._summary = "";
        this._argsDescription = void 0;
        this._enablePositionalOptions = false;
        this._passThroughOptions = false;
        this._lifeCycleHooks = {};
        this._showHelpAfterError = false;
        this._showSuggestionAfterError = true;
        this._savedState = null;
        this._outputConfiguration = {
          writeOut: (str) => import_node_process.default.stdout.write(str),
          writeErr: (str) => import_node_process.default.stderr.write(str),
          outputError: (str, write) => write(str),
          getOutHelpWidth: () => import_node_process.default.stdout.isTTY ? import_node_process.default.stdout.columns : void 0,
          getErrHelpWidth: () => import_node_process.default.stderr.isTTY ? import_node_process.default.stderr.columns : void 0,
          getOutHasColors: () => useColor() ?? (import_node_process.default.stdout.isTTY && import_node_process.default.stdout.hasColors?.()),
          getErrHasColors: () => useColor() ?? (import_node_process.default.stderr.isTTY && import_node_process.default.stderr.hasColors?.()),
          stripColor: (str) => (0, import_node_util2.stripVTControlCharacters)(str)
        };
        this._hidden = false;
        this._helpOption = void 0;
        this._addImplicitHelpCommand = void 0;
        this._helpCommand = void 0;
        this._helpConfiguration = {};
        this._helpGroupHeading = void 0;
        this._defaultCommandGroup = void 0;
        this._defaultOptionGroup = void 0;
      }
      /**
       * Copy settings that are useful to have in common across root command and subcommands.
       *
       * (Used internally when adding a command using `.command()` so subcommands inherit parent settings.)
       *
       * @param {Command} sourceCommand
       * @return {Command} `this` command for chaining
       */
      copyInheritedSettings(sourceCommand) {
        this._outputConfiguration = sourceCommand._outputConfiguration;
        this._helpOption = sourceCommand._helpOption;
        this._helpCommand = sourceCommand._helpCommand;
        this._helpConfiguration = sourceCommand._helpConfiguration;
        this._exitCallback = sourceCommand._exitCallback;
        this._storeOptionsAsProperties = sourceCommand._storeOptionsAsProperties;
        this._combineFlagAndOptionalValue = sourceCommand._combineFlagAndOptionalValue;
        this._allowExcessArguments = sourceCommand._allowExcessArguments;
        this._enablePositionalOptions = sourceCommand._enablePositionalOptions;
        this._showHelpAfterError = sourceCommand._showHelpAfterError;
        this._showSuggestionAfterError = sourceCommand._showSuggestionAfterError;
        return this;
      }
      /**
       * @returns {Command[]}
       * @private
       */
      _getCommandAndAncestors() {
        const result = [];
        for (let command = this; command; command = command.parent) {
          result.push(command);
        }
        return result;
      }
      /**
       * Define a command.
       *
       * There are two styles of command: pay attention to where to put the description.
       *
       * @example
       * // Command implemented using action handler (description is supplied separately to `.command`)
       * program
       *   .command('clone <source> [destination]')
       *   .description('clone a repository into a newly created directory')
       *   .action((source, destination) => {
       *     console.log('clone command called');
       *   });
       *
       * // Command implemented using separate executable file (description is second parameter to `.command`)
       * program
       *   .command('start <service>', 'start named service')
       *   .command('stop [service]', 'stop named service, or all if no name supplied');
       *
       * @param {string} nameAndArgs - command name and arguments, args are `<required>` or `[optional]` and last may also be `variadic...`
       * @param {(object | string)} [actionOptsOrExecDesc] - configuration options (for action), or description (for executable)
       * @param {object} [execOpts] - configuration options (for executable)
       * @return {Command} returns new command for action handler, or `this` for executable command
       */
      command(nameAndArgs, actionOptsOrExecDesc, execOpts) {
        let desc = actionOptsOrExecDesc;
        let opts = execOpts;
        if (typeof desc === "object" && desc !== null) {
          opts = desc;
          desc = null;
        }
        opts = opts || {};
        const [, name, args] = nameAndArgs.match(/([^ ]+) *(.*)/);
        const cmd = this.createCommand(name);
        if (desc) {
          cmd.description(desc);
          cmd._executableHandler = true;
        }
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        cmd._hidden = !!(opts.noHelp || opts.hidden);
        cmd._executableFile = opts.executableFile || null;
        if (args) cmd.arguments(args);
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd.copyInheritedSettings(this);
        if (desc) return this;
        return cmd;
      }
      /**
       * Factory routine to create a new unattached command.
       *
       * See .command() for creating an attached subcommand, which uses this routine to
       * create the command. You can override createCommand to customise subcommands.
       *
       * @param {string} [name]
       * @return {Command} new command
       */
      createCommand(name) {
        return new _Command(name);
      }
      /**
       * You can customise the help with a subclass of Help by overriding createHelp,
       * or by overriding Help properties using configureHelp().
       *
       * @return {Help}
       */
      createHelp() {
        return Object.assign(new Help(), this.configureHelp());
      }
      /**
       * You can customise the help by overriding Help properties using configureHelp(),
       * or with a subclass of Help by overriding createHelp().
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureHelp(configuration) {
        if (configuration === void 0) return this._helpConfiguration;
        this._helpConfiguration = configuration;
        return this;
      }
      /**
       * The default output goes to stdout and stderr. You can customise this for special
       * applications. You can also customise the display of errors by overriding outputError.
       *
       * The configuration properties are all functions:
       *
       *     // change how output being written, defaults to stdout and stderr
       *     writeOut(str)
       *     writeErr(str)
       *     // change how output being written for errors, defaults to writeErr
       *     outputError(str, write) // used for displaying errors and not used for displaying help
       *     // specify width for wrapping help
       *     getOutHelpWidth()
       *     getErrHelpWidth()
       *     // color support, currently only used with Help
       *     getOutHasColors()
       *     getErrHasColors()
       *     stripColor() // used to remove ANSI escape codes if output does not have colors
       *
       * @param {object} [configuration] - configuration options
       * @return {(Command | object)} `this` command for chaining, or stored configuration
       */
      configureOutput(configuration) {
        if (configuration === void 0) return this._outputConfiguration;
        this._outputConfiguration = {
          ...this._outputConfiguration,
          ...configuration
        };
        return this;
      }
      /**
       * Display the help or a custom message after an error occurs.
       *
       * @param {(boolean|string)} [displayHelp]
       * @return {Command} `this` command for chaining
       */
      showHelpAfterError(displayHelp = true) {
        if (typeof displayHelp !== "string") displayHelp = !!displayHelp;
        this._showHelpAfterError = displayHelp;
        return this;
      }
      /**
       * Display suggestion of similar commands for unknown commands, or options for unknown options.
       *
       * @param {boolean} [displaySuggestion]
       * @return {Command} `this` command for chaining
       */
      showSuggestionAfterError(displaySuggestion = true) {
        this._showSuggestionAfterError = !!displaySuggestion;
        return this;
      }
      /**
       * Add a prepared subcommand.
       *
       * See .command() for creating an attached subcommand which inherits settings from its parent.
       *
       * @param {Command} cmd - new subcommand
       * @param {object} [opts] - configuration options
       * @return {Command} `this` command for chaining
       */
      addCommand(cmd, opts) {
        if (!cmd._name) {
          throw new Error(`Command passed to .addCommand() must have a name
- specify the name in Command constructor or using .name()`);
        }
        opts = opts || {};
        if (opts.isDefault) this._defaultCommandName = cmd._name;
        if (opts.noHelp || opts.hidden) cmd._hidden = true;
        this._registerCommand(cmd);
        cmd.parent = this;
        cmd._checkForBrokenPassThrough();
        return this;
      }
      /**
       * Factory routine to create a new unattached argument.
       *
       * See .argument() for creating an attached argument, which uses this routine to
       * create the argument. You can override createArgument to return a custom argument.
       *
       * @param {string} name
       * @param {string} [description]
       * @return {Argument} new argument
       */
      createArgument(name, description) {
        return new Argument(name, description);
      }
      /**
       * Define argument syntax for command.
       *
       * The default is that the argument is required, and you can explicitly
       * indicate this with <> around the name. Put [] around the name for an optional argument.
       *
       * @example
       * program.argument('<input-file>');
       * program.argument('[output-file]');
       *
       * @param {string} name
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom argument processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      argument(name, description, parseArg, defaultValue) {
        const argument = this.createArgument(name, description);
        if (typeof parseArg === "function") {
          argument.default(defaultValue).argParser(parseArg);
        } else {
          argument.default(parseArg);
        }
        this.addArgument(argument);
        return this;
      }
      /**
       * Define argument syntax for command, adding multiple at once (without descriptions).
       *
       * See also .argument().
       *
       * @example
       * program.arguments('<cmd> [env]');
       *
       * @param {string} names
       * @return {Command} `this` command for chaining
       */
      arguments(names) {
        names.trim().split(/ +/).forEach((detail) => {
          this.argument(detail);
        });
        return this;
      }
      /**
       * Define argument syntax for command, adding a prepared argument.
       *
       * @param {Argument} argument
       * @return {Command} `this` command for chaining
       */
      addArgument(argument) {
        const previousArgument = this.registeredArguments.slice(-1)[0];
        if (previousArgument?.variadic) {
          throw new Error(
            `only the last argument can be variadic '${previousArgument.name()}'`
          );
        }
        if (argument.required && argument.defaultValue !== void 0 && argument.parseArg === void 0) {
          throw new Error(
            `a default value for a required argument is never used: '${argument.name()}'`
          );
        }
        this.registeredArguments.push(argument);
        return this;
      }
      /**
       * Customise or override default help command. By default a help command is automatically added if your command has subcommands.
       *
       * @example
       *    program.helpCommand('help [cmd]');
       *    program.helpCommand('help [cmd]', 'show help');
       *    program.helpCommand(false); // suppress default help command
       *    program.helpCommand(true); // add help command even if no subcommands
       *
       * @param {string|boolean} enableOrNameAndArgs - enable with custom name and/or arguments, or boolean to override whether added
       * @param {string} [description] - custom description
       * @return {Command} `this` command for chaining
       */
      helpCommand(enableOrNameAndArgs, description) {
        if (typeof enableOrNameAndArgs === "boolean") {
          this._addImplicitHelpCommand = enableOrNameAndArgs;
          if (enableOrNameAndArgs && this._defaultCommandGroup) {
            this._initCommandGroup(this._getHelpCommand());
          }
          return this;
        }
        const nameAndArgs = enableOrNameAndArgs ?? "help [command]";
        const [, helpName, helpArgs] = nameAndArgs.match(/([^ ]+) *(.*)/);
        const helpDescription = description ?? "display help for command";
        const helpCommand = this.createCommand(helpName);
        helpCommand.helpOption(false);
        if (helpArgs) helpCommand.arguments(helpArgs);
        if (helpDescription) helpCommand.description(helpDescription);
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        if (enableOrNameAndArgs || description) this._initCommandGroup(helpCommand);
        return this;
      }
      /**
       * Add prepared custom help command.
       *
       * @param {(Command|string|boolean)} helpCommand - custom help command, or deprecated enableOrNameAndArgs as for `.helpCommand()`
       * @param {string} [deprecatedDescription] - deprecated custom description used with custom name only
       * @return {Command} `this` command for chaining
       */
      addHelpCommand(helpCommand, deprecatedDescription) {
        if (typeof helpCommand !== "object") {
          this.helpCommand(helpCommand, deprecatedDescription);
          return this;
        }
        this._addImplicitHelpCommand = true;
        this._helpCommand = helpCommand;
        this._initCommandGroup(helpCommand);
        return this;
      }
      /**
       * Lazy create help command.
       *
       * @return {(Command|null)}
       * @package
       */
      _getHelpCommand() {
        const hasImplicitHelpCommand = this._addImplicitHelpCommand ?? (this.commands.length && !this._actionHandler && !this._findCommand("help"));
        if (hasImplicitHelpCommand) {
          if (this._helpCommand === void 0) {
            this.helpCommand(void 0, void 0);
          }
          return this._helpCommand;
        }
        return null;
      }
      /**
       * Add hook for life cycle event.
       *
       * @param {string} event
       * @param {Function} listener
       * @return {Command} `this` command for chaining
       */
      hook(event, listener) {
        const allowedValues = ["preSubcommand", "preAction", "postAction"];
        if (!allowedValues.includes(event)) {
          throw new Error(`Unexpected value for event passed to hook : '${event}'.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        if (this._lifeCycleHooks[event]) {
          this._lifeCycleHooks[event].push(listener);
        } else {
          this._lifeCycleHooks[event] = [listener];
        }
        return this;
      }
      /**
       * Register callback to use as replacement for calling process.exit.
       *
       * @param {Function} [fn] optional callback which will be passed a CommanderError, defaults to throwing
       * @return {Command} `this` command for chaining
       */
      exitOverride(fn) {
        if (fn) {
          this._exitCallback = fn;
        } else {
          this._exitCallback = (err) => {
            if (err.code !== "commander.executeSubCommandAsync") {
              throw err;
            } else {
            }
          };
        }
        return this;
      }
      /**
       * Call process.exit, and _exitCallback if defined.
       *
       * @param {number} exitCode exit code for using with process.exit
       * @param {string} code an id string representing the error
       * @param {string} message human-readable description of the error
       * @return never
       * @private
       */
      _exit(exitCode, code, message) {
        if (this._exitCallback) {
          this._exitCallback(new CommanderError(exitCode, code, message));
        }
        import_node_process.default.exit(exitCode);
      }
      /**
       * Register callback `fn` for the command.
       *
       * @example
       * program
       *   .command('serve')
       *   .description('start service')
       *   .action(function() {
       *      // do work here
       *   });
       *
       * @param {Function} fn
       * @return {Command} `this` command for chaining
       */
      action(fn) {
        const listener = (args) => {
          const expectedArgsCount = this.registeredArguments.length;
          const actionArgs = args.slice(0, expectedArgsCount);
          if (this._storeOptionsAsProperties) {
            actionArgs[expectedArgsCount] = this;
          } else {
            actionArgs[expectedArgsCount] = this.opts();
          }
          actionArgs.push(this);
          return fn.apply(this, actionArgs);
        };
        this._actionHandler = listener;
        return this;
      }
      /**
       * Factory routine to create a new unattached option.
       *
       * See .option() for creating an attached option, which uses this routine to
       * create the option. You can override createOption to return a custom option.
       *
       * @param {string} flags
       * @param {string} [description]
       * @return {Option} new option
       */
      createOption(flags, description) {
        return new Option(flags, description);
      }
      /**
       * Wrap parseArgs to catch 'commander.invalidArgument'.
       *
       * @param {(Option | Argument)} target
       * @param {string} value
       * @param {*} previous
       * @param {string} invalidArgumentMessage
       * @private
       */
      _callParseArg(target, value, previous, invalidArgumentMessage) {
        try {
          return target.parseArg(value, previous);
        } catch (err) {
          if (err.code === "commander.invalidArgument") {
            const message = `${invalidArgumentMessage} ${err.message}`;
            this.error(message, { exitCode: err.exitCode, code: err.code });
          }
          throw err;
        }
      }
      /**
       * Check for option flag conflicts.
       * Register option if no conflicts found, or throw on conflict.
       *
       * @param {Option} option
       * @private
       */
      _registerOption(option) {
        const matchingOption = option.short && this._findOption(option.short) || option.long && this._findOption(option.long);
        if (matchingOption) {
          const matchingFlag = option.long && this._findOption(option.long) ? option.long : option.short;
          throw new Error(`Cannot add option '${option.flags}'${this._name && ` to command '${this._name}'`} due to conflicting flag '${matchingFlag}'
-  already used by option '${matchingOption.flags}'`);
        }
        this._initOptionGroup(option);
        this.options.push(option);
      }
      /**
       * Check for command name and alias conflicts with existing commands.
       * Register command if no conflicts found, or throw on conflict.
       *
       * @param {Command} command
       * @private
       */
      _registerCommand(command) {
        const knownBy = (cmd) => {
          return [cmd.name()].concat(cmd.aliases());
        };
        const alreadyUsed = knownBy(command).find(
          (name) => this._findCommand(name)
        );
        if (alreadyUsed) {
          const existingCmd = knownBy(this._findCommand(alreadyUsed)).join("|");
          const newCmd = knownBy(command).join("|");
          throw new Error(
            `cannot add command '${newCmd}' as already have command '${existingCmd}'`
          );
        }
        this._initCommandGroup(command);
        this.commands.push(command);
      }
      /**
       * Add an option.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addOption(option) {
        this._registerOption(option);
        const oname = option.name();
        const name = option.attributeName();
        if (option.defaultValue !== void 0) {
          this.setOptionValueWithSource(name, option.defaultValue, "default");
        }
        const handleOptionValue = (val, invalidValueMessage, valueSource) => {
          if (val == null && option.presetArg !== void 0) {
            val = option.presetArg;
          }
          const oldValue = this.getOptionValue(name);
          if (val !== null && option.parseArg) {
            val = this._callParseArg(option, val, oldValue, invalidValueMessage);
          } else if (val !== null && option.variadic) {
            val = option._collectValue(val, oldValue);
          }
          if (val == null) {
            if (option.negate) {
              val = false;
            } else if (option.isBoolean() || option.optional) {
              val = true;
            } else {
              val = "";
            }
          }
          this.setOptionValueWithSource(name, val, valueSource);
        };
        this.on("option:" + oname, (val) => {
          const invalidValueMessage = `error: option '${option.flags}' argument '${val}' is invalid.`;
          handleOptionValue(val, invalidValueMessage, "cli");
        });
        if (option.envVar) {
          this.on("optionEnv:" + oname, (val) => {
            const invalidValueMessage = `error: option '${option.flags}' value '${val}' from env '${option.envVar}' is invalid.`;
            handleOptionValue(val, invalidValueMessage, "env");
          });
        }
        return this;
      }
      /**
       * Internal implementation shared by .option() and .requiredOption()
       *
       * @return {Command} `this` command for chaining
       * @private
       */
      _optionEx(config, flags, description, fn, defaultValue) {
        if (typeof flags === "object" && flags instanceof Option) {
          throw new Error(
            "To add an Option object use addOption() instead of option() or requiredOption()"
          );
        }
        const option = this.createOption(flags, description);
        option.makeOptionMandatory(!!config.mandatory);
        if (typeof fn === "function") {
          option.default(defaultValue).argParser(fn);
        } else if (fn instanceof RegExp) {
          const regex = fn;
          fn = (val, def) => {
            const m = regex.exec(val);
            return m ? m[0] : def;
          };
          option.default(defaultValue).argParser(fn);
        } else {
          option.default(fn);
        }
        return this.addOption(option);
      }
      /**
       * Define option with `flags`, `description`, and optional argument parsing function or `defaultValue` or both.
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space. A required
       * option-argument is indicated by `<>` and an optional option-argument by `[]`.
       *
       * See the README for more details, and see also addOption() and requiredOption().
       *
       * @example
       * program
       *     .option('-p, --pepper', 'add pepper')
       *     .option('--pt, --pizza-type <TYPE>', 'type of pizza') // required option-argument
       *     .option('-c, --cheese [CHEESE]', 'add extra cheese', 'mozzarella') // optional option-argument with default
       *     .option('-t, --tip <VALUE>', 'add tip to purchase cost', parseFloat) // custom parse function
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      option(flags, description, parseArg, defaultValue) {
        return this._optionEx({}, flags, description, parseArg, defaultValue);
      }
      /**
       * Add a required option which must have a value after parsing. This usually means
       * the option must be specified on the command line. (Otherwise the same as .option().)
       *
       * The `flags` string contains the short and/or long flags, separated by comma, a pipe or space.
       *
       * @param {string} flags
       * @param {string} [description]
       * @param {(Function|*)} [parseArg] - custom option processing function or default value
       * @param {*} [defaultValue]
       * @return {Command} `this` command for chaining
       */
      requiredOption(flags, description, parseArg, defaultValue) {
        return this._optionEx(
          { mandatory: true },
          flags,
          description,
          parseArg,
          defaultValue
        );
      }
      /**
       * Alter parsing of short flags with optional values.
       *
       * @example
       * // for `.option('-f,--flag [value]'):
       * program.combineFlagAndOptionalValue(true);  // `-f80` is treated like `--flag=80`, this is the default behaviour
       * program.combineFlagAndOptionalValue(false) // `-fb` is treated like `-f -b`
       *
       * @param {boolean} [combine] - if `true` or omitted, an optional value can be specified directly after the flag.
       * @return {Command} `this` command for chaining
       */
      combineFlagAndOptionalValue(combine = true) {
        this._combineFlagAndOptionalValue = !!combine;
        return this;
      }
      /**
       * Allow unknown options on the command line.
       *
       * @param {boolean} [allowUnknown] - if `true` or omitted, no error will be thrown for unknown options.
       * @return {Command} `this` command for chaining
       */
      allowUnknownOption(allowUnknown = true) {
        this._allowUnknownOption = !!allowUnknown;
        return this;
      }
      /**
       * Allow excess command-arguments on the command line. Pass false to make excess arguments an error.
       *
       * @param {boolean} [allowExcess] - if `true` or omitted, no error will be thrown for excess arguments.
       * @return {Command} `this` command for chaining
       */
      allowExcessArguments(allowExcess = true) {
        this._allowExcessArguments = !!allowExcess;
        return this;
      }
      /**
       * Enable positional options. Positional means global options are specified before subcommands which lets
       * subcommands reuse the same option names, and also enables subcommands to turn on passThroughOptions.
       * The default behaviour is non-positional and global options may appear anywhere on the command line.
       *
       * @param {boolean} [positional]
       * @return {Command} `this` command for chaining
       */
      enablePositionalOptions(positional = true) {
        this._enablePositionalOptions = !!positional;
        return this;
      }
      /**
       * Pass through options that come after command-arguments rather than treat them as command-options,
       * so actual command-options come before command-arguments. Turning this on for a subcommand requires
       * positional options to have been enabled on the program (parent commands).
       * The default behaviour is non-positional and options may appear before or after command-arguments.
       *
       * @param {boolean} [passThrough] for unknown options.
       * @return {Command} `this` command for chaining
       */
      passThroughOptions(passThrough = true) {
        this._passThroughOptions = !!passThrough;
        this._checkForBrokenPassThrough();
        return this;
      }
      /**
       * @private
       */
      _checkForBrokenPassThrough() {
        if (this.parent && this._passThroughOptions && !this.parent._enablePositionalOptions) {
          throw new Error(
            `passThroughOptions cannot be used for '${this._name}' without turning on enablePositionalOptions for parent command(s)`
          );
        }
      }
      /**
       * Whether to store option values as properties on command object,
       * or store separately (specify false). In both cases the option values can be accessed using .opts().
       *
       * @param {boolean} [storeAsProperties=true]
       * @return {Command} `this` command for chaining
       */
      storeOptionsAsProperties(storeAsProperties = true) {
        if (this.options.length) {
          throw new Error("call .storeOptionsAsProperties() before adding options");
        }
        if (Object.keys(this._optionValues).length) {
          throw new Error(
            "call .storeOptionsAsProperties() before setting option values"
          );
        }
        this._storeOptionsAsProperties = !!storeAsProperties;
        return this;
      }
      /**
       * Retrieve option value.
       *
       * @param {string} key
       * @return {object} value
       */
      getOptionValue(key) {
        if (this._storeOptionsAsProperties) {
          return this[key];
        }
        return this._optionValues[key];
      }
      /**
       * Store option value.
       *
       * @param {string} key
       * @param {object} value
       * @return {Command} `this` command for chaining
       */
      setOptionValue(key, value) {
        return this.setOptionValueWithSource(key, value, void 0);
      }
      /**
       * Store option value and where the value came from.
       *
       * @param {string} key
       * @param {object} value
       * @param {string} source - expected values are default/config/env/cli/implied
       * @return {Command} `this` command for chaining
       */
      setOptionValueWithSource(key, value, source) {
        if (this._storeOptionsAsProperties) {
          this[key] = value;
        } else {
          this._optionValues[key] = value;
        }
        this._optionValueSources[key] = source;
        return this;
      }
      /**
       * Get source of option value.
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSource(key) {
        return this._optionValueSources[key];
      }
      /**
       * Get source of option value. See also .optsWithGlobals().
       * Expected values are default | config | env | cli | implied
       *
       * @param {string} key
       * @return {string}
       */
      getOptionValueSourceWithGlobals(key) {
        let source;
        this._getCommandAndAncestors().forEach((cmd) => {
          if (Object.hasOwn(cmd._optionValueSources, key)) {
            source = cmd.getOptionValueSource(key);
          }
        });
        return source;
      }
      /**
       * Get user arguments from implied or explicit arguments.
       * Side-effects: set _scriptPath if args included script. Used for default program name, and subcommand searches.
       *
       * @private
       */
      _prepareUserArgs(argv, parseOptions) {
        if (argv !== void 0 && !Array.isArray(argv)) {
          throw new Error("first parameter to parse must be array or undefined");
        }
        parseOptions = parseOptions || {};
        if (argv === void 0 && parseOptions.from === void 0) {
          if (import_node_process.default.versions?.electron) {
            parseOptions.from = "electron";
          }
          const execArgv = import_node_process.default.execArgv ?? [];
          if (execArgv.includes("-e") || execArgv.includes("--eval") || execArgv.includes("-p") || execArgv.includes("--print")) {
            parseOptions.from = "eval";
          }
        }
        if (argv === void 0) {
          argv = import_node_process.default.argv;
        }
        this.rawArgs = argv.slice();
        let userArgs;
        switch (parseOptions.from) {
          case void 0:
          case "node":
            this._scriptPath = argv[1];
            userArgs = argv.slice(2);
            break;
          case "electron":
            if (import_node_process.default.defaultApp) {
              this._scriptPath = argv[1];
              userArgs = argv.slice(2);
            } else {
              userArgs = argv.slice(1);
            }
            break;
          case "user":
            userArgs = argv.slice(0);
            break;
          case "eval":
            userArgs = argv.slice(1);
            break;
          default:
            throw new Error(
              `unexpected parse option { from: '${parseOptions.from}' }`
            );
        }
        if (!this._name && this._scriptPath)
          this.nameFromFilename(this._scriptPath);
        this._name = this._name || "program";
        return userArgs;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Use parseAsync instead of parse if any of your action handlers are async.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * program.parse(); // parse process.argv and auto-detect electron and special node flags
       * program.parse(process.argv); // assume argv[0] is app and argv[1] is script
       * program.parse(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv] - optional, defaults to process.argv
       * @param {object} [parseOptions] - optionally specify style of options with from: node/user/electron
       * @param {string} [parseOptions.from] - where the args are from: 'node', 'user', 'electron'
       * @return {Command} `this` command for chaining
       */
      parse(argv, parseOptions) {
        this._prepareForParse();
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        this._parseCommand([], userArgs);
        return this;
      }
      /**
       * Parse `argv`, setting options and invoking commands when defined.
       *
       * Call with no parameters to parse `process.argv`. Detects Electron and special node options like `node --eval`. Easy mode!
       *
       * Or call with an array of strings to parse, and optionally where the user arguments start by specifying where the arguments are `from`:
       * - `'node'`: default, `argv[0]` is the application and `argv[1]` is the script being run, with user arguments after that
       * - `'electron'`: `argv[0]` is the application and `argv[1]` varies depending on whether the electron application is packaged
       * - `'user'`: just user arguments
       *
       * @example
       * await program.parseAsync(); // parse process.argv and auto-detect electron and special node flags
       * await program.parseAsync(process.argv); // assume argv[0] is app and argv[1] is script
       * await program.parseAsync(my-args, { from: 'user' }); // just user supplied arguments, nothing special about argv[0]
       *
       * @param {string[]} [argv]
       * @param {object} [parseOptions]
       * @param {string} parseOptions.from - where the args are from: 'node', 'user', 'electron'
       * @return {Promise}
       */
      async parseAsync(argv, parseOptions) {
        this._prepareForParse();
        const userArgs = this._prepareUserArgs(argv, parseOptions);
        await this._parseCommand([], userArgs);
        return this;
      }
      _prepareForParse() {
        if (this._savedState === null) {
          this.options.filter(
            (option) => option.negate && option.defaultValue === void 0 && this.getOptionValue(option.attributeName()) === void 0
          ).forEach((option) => {
            const positiveLongFlag = option.long.replace(/^--no-/, "--");
            if (!this._findOption(positiveLongFlag)) {
              this.setOptionValueWithSource(
                option.attributeName(),
                true,
                "default"
              );
            }
          });
          this.saveStateBeforeParse();
        } else {
          this.restoreStateBeforeParse();
        }
      }
      /**
       * Called the first time parse is called to save state and allow a restore before subsequent calls to parse.
       * Not usually called directly, but available for subclasses to save their custom state.
       *
       * This is called in a lazy way. Only commands used in parsing chain will have state saved.
       */
      saveStateBeforeParse() {
        this._savedState = {
          // name is stable if supplied by author, but may be unspecified for root command and deduced during parsing
          _name: this._name,
          // option values before parse have default values (including false for negated options)
          // shallow clones
          _optionValues: { ...this._optionValues },
          _optionValueSources: { ...this._optionValueSources }
        };
      }
      /**
       * Restore state before parse for calls after the first.
       * Not usually called directly, but available for subclasses to save their custom state.
       *
       * This is called in a lazy way. Only commands used in parsing chain will have state restored.
       */
      restoreStateBeforeParse() {
        if (this._storeOptionsAsProperties)
          throw new Error(`Can not call parse again when storeOptionsAsProperties is true.
- either make a new Command for each call to parse, or stop storing options as properties`);
        this._name = this._savedState._name;
        this._scriptPath = null;
        this.rawArgs = [];
        this._optionValues = { ...this._savedState._optionValues };
        this._optionValueSources = { ...this._savedState._optionValueSources };
        this.args = [];
        this.processedArgs = [];
      }
      /**
       * Throw if expected executable is missing. Add lots of help for author.
       *
       * @param {string} executableFile
       * @param {string} executableDir
       * @param {string} subcommandName
       */
      _checkForMissingExecutable(executableFile, executableDir, subcommandName) {
        if (import_node_fs.default.existsSync(executableFile)) return;
        const executableDirMessage = executableDir ? `searched for local subcommand relative to directory '${executableDir}'` : "no directory for search for local subcommand, use .executableDir() to supply a custom directory";
        const executableMissing = `'${executableFile}' does not exist
 - if '${subcommandName}' is not meant to be an executable command, remove description parameter from '.command()' and use '.description()' instead
 - if the default executable name is not suitable, use the executableFile option to supply a custom name or path
 - ${executableDirMessage}`;
        throw new Error(executableMissing);
      }
      /**
       * Execute a sub-command executable.
       *
       * @private
       */
      _executeSubCommand(subcommand, args) {
        args = args.slice();
        const sourceExt = [".js", ".ts", ".tsx", ".mjs", ".cjs"];
        function findFile(baseDir, baseName) {
          const localBin = import_node_path.default.resolve(baseDir, baseName);
          if (import_node_fs.default.existsSync(localBin)) return localBin;
          if (sourceExt.includes(import_node_path.default.extname(baseName))) return void 0;
          const foundExt = sourceExt.find(
            (ext) => import_node_fs.default.existsSync(`${localBin}${ext}`)
          );
          if (foundExt) return `${localBin}${foundExt}`;
          return void 0;
        }
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        let executableFile = subcommand._executableFile || `${this._name}-${subcommand._name}`;
        let executableDir = this._executableDir || "";
        if (this._scriptPath) {
          let resolvedScriptPath;
          try {
            resolvedScriptPath = import_node_fs.default.realpathSync(this._scriptPath);
          } catch {
            resolvedScriptPath = this._scriptPath;
          }
          executableDir = import_node_path.default.resolve(
            import_node_path.default.dirname(resolvedScriptPath),
            executableDir
          );
        }
        if (executableDir) {
          let localFile = findFile(executableDir, executableFile);
          if (!localFile && !subcommand._executableFile && this._scriptPath) {
            const legacyName = import_node_path.default.basename(
              this._scriptPath,
              import_node_path.default.extname(this._scriptPath)
            );
            if (legacyName !== this._name) {
              localFile = findFile(
                executableDir,
                `${legacyName}-${subcommand._name}`
              );
            }
          }
          executableFile = localFile || executableFile;
        }
        const launchWithNode = sourceExt.includes(import_node_path.default.extname(executableFile));
        let proc;
        if (import_node_process.default.platform !== "win32") {
          if (launchWithNode) {
            args.unshift(executableFile);
            args = incrementNodeInspectorPort(import_node_process.default.execArgv).concat(args);
            proc = import_node_child_process.default.spawn(import_node_process.default.argv[0], args, { stdio: "inherit" });
          } else {
            proc = import_node_child_process.default.spawn(executableFile, args, { stdio: "inherit" });
          }
        } else {
          this._checkForMissingExecutable(
            executableFile,
            executableDir,
            subcommand._name
          );
          args.unshift(executableFile);
          args = incrementNodeInspectorPort(import_node_process.default.execArgv).concat(args);
          proc = import_node_child_process.default.spawn(import_node_process.default.execPath, args, { stdio: "inherit" });
        }
        if (!proc.killed) {
          const signals = ["SIGUSR1", "SIGUSR2", "SIGTERM", "SIGINT", "SIGHUP"];
          signals.forEach((signal) => {
            import_node_process.default.on(signal, () => {
              if (proc.killed === false && proc.exitCode === null) {
                proc.kill(signal);
              }
            });
          });
        }
        const exitCallback = this._exitCallback;
        proc.on("close", (code) => {
          code = code ?? 1;
          if (!exitCallback) {
            import_node_process.default.exit(code);
          } else {
            exitCallback(
              new CommanderError(
                code,
                "commander.executeSubCommandAsync",
                "(close)"
              )
            );
          }
        });
        proc.on("error", (err) => {
          if (err.code === "ENOENT") {
            this._checkForMissingExecutable(
              executableFile,
              executableDir,
              subcommand._name
            );
          } else if (err.code === "EACCES") {
            throw new Error(`'${executableFile}' not executable`);
          }
          if (!exitCallback) {
            import_node_process.default.exit(1);
          } else {
            const wrappedError = new CommanderError(
              1,
              "commander.executeSubCommandAsync",
              "(error)"
            );
            wrappedError.nestedError = err;
            exitCallback(wrappedError);
          }
        });
        this.runningCommand = proc;
      }
      /**
       * @private
       */
      _dispatchSubcommand(commandName, operands, unknown) {
        const subCommand = this._findCommand(commandName);
        if (!subCommand) this.help({ error: true });
        subCommand._prepareForParse();
        let promiseChain;
        promiseChain = this._chainOrCallSubCommandHook(
          promiseChain,
          subCommand,
          "preSubcommand"
        );
        promiseChain = this._chainOrCall(promiseChain, () => {
          if (subCommand._executableHandler) {
            this._executeSubCommand(subCommand, operands.concat(unknown));
          } else {
            return subCommand._parseCommand(operands, unknown);
          }
        });
        return promiseChain;
      }
      /**
       * Invoke help directly if possible, or dispatch if necessary.
       * e.g. help foo
       *
       * @private
       */
      _dispatchHelpCommand(subcommandName) {
        if (!subcommandName) {
          this.help();
        }
        const subCommand = this._findCommand(subcommandName);
        if (subCommand && !subCommand._executableHandler) {
          subCommand.help();
        }
        return this._dispatchSubcommand(
          subcommandName,
          [],
          [this._getHelpOption()?.long ?? this._getHelpOption()?.short ?? "--help"]
        );
      }
      /**
       * Check this.args against expected this.registeredArguments.
       *
       * @private
       */
      _checkNumberOfArguments() {
        this.registeredArguments.forEach((arg, i) => {
          if (arg.required && this.args[i] == null) {
            this.missingArgument(arg.name());
          }
        });
        if (this.registeredArguments.length > 0 && this.registeredArguments[this.registeredArguments.length - 1].variadic) {
          return;
        }
        if (this.args.length > this.registeredArguments.length) {
          this._excessArguments(this.args);
        }
      }
      /**
       * Process this.args using this.registeredArguments and save as this.processedArgs!
       *
       * @private
       */
      _processArguments() {
        const myParseArg = (argument, value, previous) => {
          let parsedValue = value;
          if (value !== null && argument.parseArg) {
            const invalidValueMessage = `error: command-argument value '${value}' is invalid for argument '${argument.name()}'.`;
            parsedValue = this._callParseArg(
              argument,
              value,
              previous,
              invalidValueMessage
            );
          }
          return parsedValue;
        };
        this._checkNumberOfArguments();
        const processedArgs = [];
        this.registeredArguments.forEach((declaredArg, index) => {
          let value = declaredArg.defaultValue;
          if (declaredArg.variadic) {
            if (index < this.args.length) {
              value = this.args.slice(index);
              if (declaredArg.parseArg) {
                value = value.reduce((processed, v) => {
                  return myParseArg(declaredArg, v, processed);
                }, declaredArg.defaultValue);
              }
            } else if (value === void 0) {
              value = [];
            }
          } else if (index < this.args.length) {
            value = this.args[index];
            if (declaredArg.parseArg) {
              value = myParseArg(declaredArg, value, declaredArg.defaultValue);
            }
          }
          processedArgs[index] = value;
        });
        this.processedArgs = processedArgs;
      }
      /**
       * Once we have a promise we chain, but call synchronously until then.
       *
       * @param {(Promise|undefined)} promise
       * @param {Function} fn
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCall(promise, fn) {
        if (promise?.then && typeof promise.then === "function") {
          return promise.then(() => fn());
        }
        return fn();
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallHooks(promise, event) {
        let result = promise;
        const hooks = [];
        this._getCommandAndAncestors().reverse().filter((cmd) => cmd._lifeCycleHooks[event] !== void 0).forEach((hookedCommand) => {
          hookedCommand._lifeCycleHooks[event].forEach((callback) => {
            hooks.push({ hookedCommand, callback });
          });
        });
        if (event === "postAction") {
          hooks.reverse();
        }
        hooks.forEach((hookDetail) => {
          result = this._chainOrCall(result, () => {
            return hookDetail.callback(hookDetail.hookedCommand, this);
          });
        });
        return result;
      }
      /**
       *
       * @param {(Promise|undefined)} promise
       * @param {Command} subCommand
       * @param {string} event
       * @return {(Promise|undefined)}
       * @private
       */
      _chainOrCallSubCommandHook(promise, subCommand, event) {
        let result = promise;
        if (this._lifeCycleHooks[event] !== void 0) {
          this._lifeCycleHooks[event].forEach((hook) => {
            result = this._chainOrCall(result, () => {
              return hook(this, subCommand);
            });
          });
        }
        return result;
      }
      /**
       * Process arguments in context of this command.
       * Returns action result, in case it is a promise.
       *
       * @private
       */
      _parseCommand(operands, unknown) {
        const parsed = this.parseOptions(unknown);
        this._parseOptionsEnv();
        this._parseOptionsImplied();
        operands = operands.concat(parsed.operands);
        unknown = parsed.unknown;
        this.args = operands.concat(unknown);
        if (operands && this._findCommand(operands[0])) {
          return this._dispatchSubcommand(operands[0], operands.slice(1), unknown);
        }
        if (this._getHelpCommand() && operands[0] === this._getHelpCommand().name()) {
          return this._dispatchHelpCommand(operands[1]);
        }
        if (this._defaultCommandName) {
          this._outputHelpIfRequested(unknown);
          return this._dispatchSubcommand(
            this._defaultCommandName,
            operands,
            unknown
          );
        }
        if (this.commands.length && this.args.length === 0 && !this._actionHandler && !this._defaultCommandName) {
          this.help({ error: true });
        }
        this._outputHelpIfRequested(parsed.unknown);
        this._checkForMissingMandatoryOptions();
        this._checkForConflictingOptions();
        const checkForUnknownOptions = () => {
          if (parsed.unknown.length > 0) {
            this.unknownOption(parsed.unknown[0]);
          }
        };
        const commandEvent = `command:${this.name()}`;
        if (this._actionHandler) {
          checkForUnknownOptions();
          this._processArguments();
          let promiseChain;
          promiseChain = this._chainOrCallHooks(promiseChain, "preAction");
          promiseChain = this._chainOrCall(
            promiseChain,
            () => this._actionHandler(this.processedArgs)
          );
          if (this.parent) {
            promiseChain = this._chainOrCall(promiseChain, () => {
              this.parent.emit(commandEvent, operands, unknown);
            });
          }
          promiseChain = this._chainOrCallHooks(promiseChain, "postAction");
          return promiseChain;
        }
        if (this.parent?.listenerCount(commandEvent)) {
          checkForUnknownOptions();
          this._processArguments();
          this.parent.emit(commandEvent, operands, unknown);
        } else if (operands.length) {
          if (this._findCommand("*")) {
            return this._dispatchSubcommand("*", operands, unknown);
          }
          if (this.listenerCount("command:*")) {
            this.emit("command:*", operands, unknown);
          } else if (this.commands.length) {
            this.unknownCommand();
          } else {
            checkForUnknownOptions();
            this._processArguments();
          }
        } else if (this.commands.length) {
          checkForUnknownOptions();
          this.help({ error: true });
        } else {
          checkForUnknownOptions();
          this._processArguments();
        }
      }
      /**
       * Find matching command.
       *
       * @private
       * @return {Command | undefined}
       */
      _findCommand(name) {
        if (!name) return void 0;
        return this.commands.find(
          (cmd) => cmd._name === name || cmd._aliases.includes(name)
        );
      }
      /**
       * Return an option matching `arg` if any.
       *
       * @param {string} arg
       * @return {Option}
       * @package
       */
      _findOption(arg) {
        return this.options.find((option) => option.is(arg));
      }
      /**
       * Display an error message if a mandatory option does not have a value.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForMissingMandatoryOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd.options.forEach((anOption) => {
            if (anOption.mandatory && cmd.getOptionValue(anOption.attributeName()) === void 0) {
              cmd.missingMandatoryOptionValue(anOption);
            }
          });
        });
      }
      /**
       * Display an error message if conflicting options are used together in this.
       *
       * @private
       */
      _checkForConflictingLocalOptions() {
        const definedNonDefaultOptions = this.options.filter((option) => {
          const optionKey = option.attributeName();
          if (this.getOptionValue(optionKey) === void 0) {
            return false;
          }
          return this.getOptionValueSource(optionKey) !== "default";
        });
        const optionsWithConflicting = definedNonDefaultOptions.filter(
          (option) => option.conflictsWith.length > 0
        );
        optionsWithConflicting.forEach((option) => {
          const conflictingAndDefined = definedNonDefaultOptions.find(
            (defined) => option.conflictsWith.includes(defined.attributeName())
          );
          if (conflictingAndDefined) {
            this._conflictingOption(option, conflictingAndDefined);
          }
        });
      }
      /**
       * Display an error message if conflicting options are used together.
       * Called after checking for help flags in leaf subcommand.
       *
       * @private
       */
      _checkForConflictingOptions() {
        this._getCommandAndAncestors().forEach((cmd) => {
          cmd._checkForConflictingLocalOptions();
        });
      }
      /**
       * Parse options from `argv` removing known options,
       * and return argv split into operands and unknown arguments.
       *
       * Side effects: modifies command by storing options. Does not reset state if called again.
       *
       * Examples:
       *
       *     argv => operands, unknown
       *     --known kkk op => [op], []
       *     op --known kkk => [op], []
       *     sub --unknown uuu op => [sub], [--unknown uuu op]
       *     sub -- --unknown uuu op => [sub --unknown uuu op], []
       *
       * @param {string[]} args
       * @return {{operands: string[], unknown: string[]}}
       */
      parseOptions(args) {
        const operands = [];
        const unknown = [];
        let dest = operands;
        function maybeOption(arg) {
          return arg.length > 1 && arg[0] === "-";
        }
        const negativeNumberArg = (arg) => {
          if (!/^-(\d+|\d*\.\d+)([eE][+-]?\d+)?$/.test(arg)) return false;
          return !this._getCommandAndAncestors().some(
            (cmd) => cmd.options.map((opt) => opt.short).some((short) => /^-\d$/.test(short))
          );
        };
        let activeVariadicOption = null;
        let activeGroup = null;
        let i = 0;
        while (i < args.length || activeGroup) {
          const arg = activeGroup ?? args[i++];
          activeGroup = null;
          if (arg === "--") {
            if (dest === unknown) dest.push(arg);
            dest.push(...args.slice(i));
            break;
          }
          if (activeVariadicOption && (!maybeOption(arg) || negativeNumberArg(arg))) {
            this.emit(`option:${activeVariadicOption.name()}`, arg);
            continue;
          }
          activeVariadicOption = null;
          if (maybeOption(arg)) {
            const option = this._findOption(arg);
            if (option) {
              if (option.required) {
                const value = args[i++];
                if (value === void 0) this.optionMissingArgument(option);
                this.emit(`option:${option.name()}`, value);
              } else if (option.optional) {
                let value = null;
                if (i < args.length && (!maybeOption(args[i]) || negativeNumberArg(args[i]))) {
                  value = args[i++];
                }
                this.emit(`option:${option.name()}`, value);
              } else {
                this.emit(`option:${option.name()}`);
              }
              activeVariadicOption = option.variadic ? option : null;
              continue;
            }
          }
          if (arg.length > 2 && arg[0] === "-" && arg[1] !== "-") {
            const option = this._findOption(`-${arg[1]}`);
            if (option) {
              if (option.required || option.optional && this._combineFlagAndOptionalValue) {
                this.emit(`option:${option.name()}`, arg.slice(2));
              } else {
                this.emit(`option:${option.name()}`);
                activeGroup = `-${arg.slice(2)}`;
              }
              continue;
            }
          }
          if (/^--[^=]+=/.test(arg)) {
            const index = arg.indexOf("=");
            const option = this._findOption(arg.slice(0, index));
            if (option && (option.required || option.optional)) {
              this.emit(`option:${option.name()}`, arg.slice(index + 1));
              continue;
            }
          }
          if (dest === operands && maybeOption(arg) && !(this.commands.length === 0 && negativeNumberArg(arg))) {
            dest = unknown;
          }
          if ((this._enablePositionalOptions || this._passThroughOptions) && operands.length === 0 && unknown.length === 0) {
            if (this._findCommand(arg)) {
              operands.push(arg);
              unknown.push(...args.slice(i));
              break;
            } else if (this._getHelpCommand() && arg === this._getHelpCommand().name()) {
              operands.push(arg, ...args.slice(i));
              break;
            } else if (this._defaultCommandName) {
              unknown.push(arg, ...args.slice(i));
              break;
            }
          }
          if (this._passThroughOptions) {
            dest.push(arg, ...args.slice(i));
            break;
          }
          dest.push(arg);
        }
        return { operands, unknown };
      }
      /**
       * Return an object containing local option values as key-value pairs.
       *
       * @return {object}
       */
      opts() {
        if (this._storeOptionsAsProperties) {
          const result = {};
          const len = this.options.length;
          for (let i = 0; i < len; i++) {
            const key = this.options[i].attributeName();
            result[key] = key === this._versionOptionName ? this._version : this[key];
          }
          return result;
        }
        return this._optionValues;
      }
      /**
       * Return an object containing merged local and global option values as key-value pairs.
       *
       * @return {object}
       */
      optsWithGlobals() {
        return this._getCommandAndAncestors().reduce(
          (combinedOptions, cmd) => Object.assign(combinedOptions, cmd.opts()),
          {}
        );
      }
      /**
       * Display error message and exit (or call exitOverride).
       *
       * @param {string} message
       * @param {object} [errorOptions]
       * @param {string} [errorOptions.code] - an id string representing the error
       * @param {number} [errorOptions.exitCode] - used with process.exit
       */
      error(message, errorOptions) {
        this._outputConfiguration.outputError(
          `${message}
`,
          this._outputConfiguration.writeErr
        );
        if (typeof this._showHelpAfterError === "string") {
          this._outputConfiguration.writeErr(`${this._showHelpAfterError}
`);
        } else if (this._showHelpAfterError) {
          this._outputConfiguration.writeErr("\n");
          this.outputHelp({ error: true });
        }
        const config = errorOptions || {};
        const exitCode = config.exitCode || 1;
        const code = config.code || "commander.error";
        this._exit(exitCode, code, message);
      }
      /**
       * Apply any option related environment variables, if option does
       * not have a value from cli or client code.
       *
       * @private
       */
      _parseOptionsEnv() {
        this.options.forEach((option) => {
          if (option.envVar && option.envVar in import_node_process.default.env) {
            const optionKey = option.attributeName();
            if (this.getOptionValue(optionKey) === void 0 || ["default", "config", "env"].includes(
              this.getOptionValueSource(optionKey)
            )) {
              if (option.required || option.optional) {
                this.emit(`optionEnv:${option.name()}`, import_node_process.default.env[option.envVar]);
              } else {
                this.emit(`optionEnv:${option.name()}`);
              }
            }
          }
        });
      }
      /**
       * Apply any implied option values, if option is undefined or default value.
       *
       * @private
       */
      _parseOptionsImplied() {
        const dualHelper = new DualOptions(this.options);
        const hasCustomOptionValue = (optionKey) => {
          return this.getOptionValue(optionKey) !== void 0 && !["default", "implied"].includes(this.getOptionValueSource(optionKey));
        };
        this.options.filter(
          (option) => option.implied !== void 0 && hasCustomOptionValue(option.attributeName()) && dualHelper.valueFromOption(
            this.getOptionValue(option.attributeName()),
            option
          )
        ).forEach((option) => {
          Object.keys(option.implied).filter((impliedKey) => !hasCustomOptionValue(impliedKey)).forEach((impliedKey) => {
            this.setOptionValueWithSource(
              impliedKey,
              option.implied[impliedKey],
              "implied"
            );
          });
        });
      }
      /**
       * Argument `name` is missing.
       *
       * @param {string} name
       * @private
       */
      missingArgument(name) {
        const message = `error: missing required argument '${name}'`;
        this.error(message, { code: "commander.missingArgument" });
      }
      /**
       * `Option` is missing an argument.
       *
       * @param {Option} option
       * @private
       */
      optionMissingArgument(option) {
        const message = `error: option '${option.flags}' argument missing`;
        this.error(message, { code: "commander.optionMissingArgument" });
      }
      /**
       * `Option` does not have a value, and is a mandatory option.
       *
       * @param {Option} option
       * @private
       */
      missingMandatoryOptionValue(option) {
        const message = `error: required option '${option.flags}' not specified`;
        this.error(message, { code: "commander.missingMandatoryOptionValue" });
      }
      /**
       * `Option` conflicts with another option.
       *
       * @param {Option} option
       * @param {Option} conflictingOption
       * @private
       */
      _conflictingOption(option, conflictingOption) {
        const findBestOptionFromValue = (option2) => {
          const optionKey = option2.attributeName();
          const optionValue = this.getOptionValue(optionKey);
          const negativeOption = this.options.find(
            (target) => target.negate && optionKey === target.attributeName()
          );
          const positiveOption = this.options.find(
            (target) => !target.negate && optionKey === target.attributeName()
          );
          if (negativeOption && (negativeOption.presetArg === void 0 && optionValue === false || negativeOption.presetArg !== void 0 && optionValue === negativeOption.presetArg)) {
            return negativeOption;
          }
          return positiveOption || option2;
        };
        const getErrorMessage = (option2) => {
          const bestOption = findBestOptionFromValue(option2);
          const optionKey = bestOption.attributeName();
          const source = this.getOptionValueSource(optionKey);
          if (source === "env") {
            return `environment variable '${bestOption.envVar}'`;
          }
          return `option '${bestOption.flags}'`;
        };
        const message = `error: ${getErrorMessage(option)} cannot be used with ${getErrorMessage(conflictingOption)}`;
        this.error(message, { code: "commander.conflictingOption" });
      }
      /**
       * Unknown option `flag`.
       *
       * @param {string} flag
       * @private
       */
      unknownOption(flag) {
        if (this._allowUnknownOption) return;
        let suggestion = "";
        if (flag.startsWith("--") && this._showSuggestionAfterError) {
          let candidateFlags = [];
          let command = this;
          do {
            const moreFlags = command.createHelp().visibleOptions(command).filter((option) => option.long).map((option) => option.long);
            candidateFlags = candidateFlags.concat(moreFlags);
            command = command.parent;
          } while (command && !command._enablePositionalOptions);
          suggestion = suggestSimilar(flag, candidateFlags);
        }
        const message = `error: unknown option '${flag}'${suggestion}`;
        this.error(message, { code: "commander.unknownOption" });
      }
      /**
       * Excess arguments, more than expected.
       *
       * @param {string[]} receivedArgs
       * @private
       */
      _excessArguments(receivedArgs) {
        if (this._allowExcessArguments) return;
        const expected = this.registeredArguments.length;
        const s = expected === 1 ? "" : "s";
        const received = receivedArgs.length;
        const forSubcommand = this.parent ? ` for '${this.name()}'` : "";
        const details = receivedArgs.join(", ");
        const message = `error: too many arguments${forSubcommand}. Expected ${expected} argument${s} but got ${received}: ${details}.`;
        this.error(message, { code: "commander.excessArguments" });
      }
      /**
       * Unknown command.
       *
       * @private
       */
      unknownCommand() {
        const unknownName = this.args[0];
        let suggestion = "";
        if (this._showSuggestionAfterError) {
          const candidateNames = [];
          this.createHelp().visibleCommands(this).forEach((command) => {
            candidateNames.push(command.name());
            if (command.alias()) candidateNames.push(command.alias());
          });
          suggestion = suggestSimilar(unknownName, candidateNames);
        }
        const message = `error: unknown command '${unknownName}'${suggestion}`;
        this.error(message, { code: "commander.unknownCommand" });
      }
      /**
       * Get or set the program version.
       *
       * This method auto-registers the "-V, --version" option which will print the version number.
       *
       * You can optionally supply the flags and description to override the defaults.
       *
       * @param {string} [str]
       * @param {string} [flags]
       * @param {string} [description]
       * @return {(this | string | undefined)} `this` command for chaining, or version string if no arguments
       */
      version(str, flags, description) {
        if (str === void 0) return this._version;
        this._version = str;
        flags = flags || "-V, --version";
        description = description || "output the version number";
        const versionOption = this.createOption(flags, description);
        this._versionOptionName = versionOption.attributeName();
        this._registerOption(versionOption);
        this.on("option:" + versionOption.name(), () => {
          this._outputConfiguration.writeOut(`${str}
`);
          this._exit(0, "commander.version", str);
        });
        return this;
      }
      /**
       * Set the description.
       *
       * @param {string} [str]
       * @param {object} [argsDescription]
       * @return {(string|Command)}
       */
      description(str, argsDescription) {
        if (str === void 0 && argsDescription === void 0)
          return this._description;
        this._description = str;
        if (argsDescription) {
          this._argsDescription = argsDescription;
        }
        return this;
      }
      /**
       * Set the summary. Used when listed as subcommand of parent.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      summary(str) {
        if (str === void 0) return this._summary;
        this._summary = str;
        return this;
      }
      /**
       * Set an alias for the command.
       *
       * You may call more than once to add multiple aliases. Only the first alias is shown in the auto-generated help.
       *
       * @param {string} [alias]
       * @return {(string|Command)}
       */
      alias(alias) {
        if (alias === void 0) return this._aliases[0];
        let command = this;
        if (this.commands.length !== 0 && this.commands[this.commands.length - 1]._executableHandler) {
          command = this.commands[this.commands.length - 1];
        }
        if (alias === command._name)
          throw new Error("Command alias can't be the same as its name");
        const matchingCommand = this.parent?._findCommand(alias);
        if (matchingCommand) {
          const existingCmd = [matchingCommand.name()].concat(matchingCommand.aliases()).join("|");
          throw new Error(
            `cannot add alias '${alias}' to command '${this.name()}' as already have command '${existingCmd}'`
          );
        }
        command._aliases.push(alias);
        return this;
      }
      /**
       * Set aliases for the command.
       *
       * Only the first alias is shown in the auto-generated help.
       *
       * @param {string[]} [aliases]
       * @return {(string[]|Command)}
       */
      aliases(aliases) {
        if (aliases === void 0) return this._aliases;
        aliases.forEach((alias) => this.alias(alias));
        return this;
      }
      /**
       * Set / get the command usage `str`.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      usage(str) {
        if (str === void 0) {
          if (this._usage) return this._usage;
          const args = this.registeredArguments.map((arg) => {
            return humanReadableArgName(arg);
          });
          return [].concat(
            this.options.length || this._helpOption !== null ? "[options]" : [],
            this.commands.length ? "[command]" : [],
            this.registeredArguments.length ? args : []
          ).join(" ");
        }
        this._usage = str;
        return this;
      }
      /**
       * Get or set the name of the command.
       *
       * @param {string} [str]
       * @return {(string|Command)}
       */
      name(str) {
        if (str === void 0) return this._name;
        this._name = str;
        return this;
      }
      /**
       * Set/get the help group heading for this subcommand in parent command's help.
       *
       * @param {string} [heading]
       * @return {Command | string}
       */
      helpGroup(heading) {
        if (heading === void 0) return this._helpGroupHeading ?? "";
        this._helpGroupHeading = heading;
        return this;
      }
      /**
       * Set/get the default help group heading for subcommands added to this command.
       * (This does not override a group set directly on the subcommand using .helpGroup().)
       *
       * @example
       * program.commandsGroup('Development Commands:');
       * program.command('watch')...
       * program.command('lint')...
       * ...
       *
       * @param {string} [heading]
       * @returns {Command | string}
       */
      commandsGroup(heading) {
        if (heading === void 0) return this._defaultCommandGroup ?? "";
        this._defaultCommandGroup = heading;
        return this;
      }
      /**
       * Set/get the default help group heading for options added to this command.
       * (This does not override a group set directly on the option using .helpGroup().)
       *
       * @example
       * program
       *   .optionsGroup('Development Options:')
       *   .option('-d, --debug', 'output extra debugging')
       *   .option('-p, --profile', 'output profiling information')
       *
       * @param {string} [heading]
       * @returns {Command | string}
       */
      optionsGroup(heading) {
        if (heading === void 0) return this._defaultOptionGroup ?? "";
        this._defaultOptionGroup = heading;
        return this;
      }
      /**
       * @param {Option} option
       * @private
       */
      _initOptionGroup(option) {
        if (this._defaultOptionGroup && !option.helpGroupHeading)
          option.helpGroup(this._defaultOptionGroup);
      }
      /**
       * @param {Command} cmd
       * @private
       */
      _initCommandGroup(cmd) {
        if (this._defaultCommandGroup && !cmd.helpGroup())
          cmd.helpGroup(this._defaultCommandGroup);
      }
      /**
       * Set the name of the command from script filename, such as process.argv[1],
       * or import.meta.filename.
       *
       * (Used internally and public although not documented in README.)
       *
       * @example
       * program.nameFromFilename(import.meta.filename);
       *
       * @param {string} filename
       * @return {Command}
       */
      nameFromFilename(filename) {
        this._name = import_node_path.default.basename(filename, import_node_path.default.extname(filename));
        return this;
      }
      /**
       * Get or set the directory for searching for executable subcommands of this command.
       *
       * @example
       * program.executableDir(import.meta.dirname);
       * // or
       * program.executableDir('subcommands');
       *
       * @param {string} [path]
       * @return {(string|null|Command)}
       */
      executableDir(path3) {
        if (path3 === void 0) return this._executableDir;
        this._executableDir = path3;
        return this;
      }
      /**
       * Return program help documentation.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to wrap for stderr instead of stdout
       * @return {string}
       */
      helpInformation(contextOptions) {
        const helper = this.createHelp();
        const context = this._getOutputContext(contextOptions);
        helper.prepareContext({
          error: context.error,
          helpWidth: context.helpWidth,
          outputHasColors: context.hasColors
        });
        const text = helper.formatHelp(this, helper);
        if (context.hasColors) return text;
        return this._outputConfiguration.stripColor(text);
      }
      /**
       * @typedef HelpContext
       * @type {object}
       * @property {boolean} error
       * @property {number} helpWidth
       * @property {boolean} hasColors
       * @property {function} write - includes stripColor if needed
       *
       * @returns {HelpContext}
       * @private
       */
      _getOutputContext(contextOptions) {
        contextOptions = contextOptions || {};
        const error = !!contextOptions.error;
        let baseWrite;
        let hasColors;
        let helpWidth;
        if (error) {
          baseWrite = (str) => this._outputConfiguration.writeErr(str);
          hasColors = this._outputConfiguration.getErrHasColors();
          helpWidth = this._outputConfiguration.getErrHelpWidth();
        } else {
          baseWrite = (str) => this._outputConfiguration.writeOut(str);
          hasColors = this._outputConfiguration.getOutHasColors();
          helpWidth = this._outputConfiguration.getOutHelpWidth();
        }
        const write = (str) => {
          if (!hasColors) str = this._outputConfiguration.stripColor(str);
          return baseWrite(str);
        };
        return { error, write, hasColors, helpWidth };
      }
      /**
       * Output help information for this command.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean } | Function} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      outputHelp(contextOptions) {
        let deprecatedCallback;
        if (typeof contextOptions === "function") {
          deprecatedCallback = contextOptions;
          contextOptions = void 0;
        }
        const outputContext = this._getOutputContext(contextOptions);
        const eventContext = {
          error: outputContext.error,
          write: outputContext.write,
          command: this
        };
        this._getCommandAndAncestors().reverse().forEach((command) => command.emit("beforeAllHelp", eventContext));
        this.emit("beforeHelp", eventContext);
        let helpInformation = this.helpInformation({ error: outputContext.error });
        if (deprecatedCallback) {
          helpInformation = deprecatedCallback(helpInformation);
          if (typeof helpInformation !== "string" && !Buffer.isBuffer(helpInformation)) {
            throw new Error("outputHelp callback must return a string or a Buffer");
          }
        }
        outputContext.write(helpInformation);
        if (this._getHelpOption()?.long) {
          this.emit(this._getHelpOption().long);
        }
        this.emit("afterHelp", eventContext);
        this._getCommandAndAncestors().forEach(
          (command) => command.emit("afterAllHelp", eventContext)
        );
      }
      /**
       * You can pass in flags and a description to customise the built-in help option.
       * Pass in false to disable the built-in help option.
       *
       * @example
       * program.helpOption('-?, --help', 'show help'); // customise
       * program.helpOption(false); // disable
       *
       * @param {(string | boolean)} flags
       * @param {string} [description]
       * @return {Command} `this` command for chaining
       */
      helpOption(flags, description) {
        if (typeof flags === "boolean") {
          if (flags) {
            if (this._helpOption === null) this._helpOption = void 0;
            if (this._defaultOptionGroup) {
              this._initOptionGroup(this._getHelpOption());
            }
          } else {
            this._helpOption = null;
          }
          return this;
        }
        this._helpOption = this.createOption(
          flags ?? "-h, --help",
          description ?? "display help for command"
        );
        if (flags || description) this._initOptionGroup(this._helpOption);
        return this;
      }
      /**
       * Lazy create help option.
       * Returns null if has been disabled with .helpOption(false).
       *
       * @returns {(Option | null)} the help option
       * @package
       */
      _getHelpOption() {
        if (this._helpOption === void 0) {
          this.helpOption(void 0, void 0);
        }
        return this._helpOption;
      }
      /**
       * Supply your own option to use for the built-in help option.
       * This is an alternative to using helpOption() to customise the flags and description etc.
       *
       * @param {Option} option
       * @return {Command} `this` command for chaining
       */
      addHelpOption(option) {
        this._helpOption = option;
        this._initOptionGroup(option);
        return this;
      }
      /**
       * Output help information and exit.
       *
       * Outputs built-in help, and custom text added using `.addHelpText()`.
       *
       * @param {{ error: boolean }} [contextOptions] - pass {error:true} to write to stderr instead of stdout
       */
      help(contextOptions) {
        this.outputHelp(contextOptions);
        let exitCode = Number(import_node_process.default.exitCode ?? 0);
        if (exitCode === 0 && contextOptions && typeof contextOptions !== "function" && contextOptions.error) {
          exitCode = 1;
        }
        this._exit(exitCode, "commander.help", "(outputHelp)");
      }
      /**
       * // Do a little typing to coordinate emit and listener for the help text events.
       * @typedef HelpTextEventContext
       * @type {object}
       * @property {boolean} error
       * @property {Command} command
       * @property {function} write
       */
      /**
       * Add additional text to be displayed with the built-in help.
       *
       * Position is 'before' or 'after' to affect just this command,
       * and 'beforeAll' or 'afterAll' to affect this command and all its subcommands.
       *
       * @param {string} position - before or after built-in help
       * @param {(string | Function)} text - string to add, or a function returning a string
       * @return {Command} `this` command for chaining
       */
      addHelpText(position, text) {
        const allowedValues = ["beforeAll", "before", "after", "afterAll"];
        if (!allowedValues.includes(position)) {
          throw new Error(`Unexpected value for position to addHelpText.
Expecting one of '${allowedValues.join("', '")}'`);
        }
        const helpEvent = `${position}Help`;
        this.on(helpEvent, (context) => {
          let helpStr;
          if (typeof text === "function") {
            helpStr = text({ error: context.error, command: context.command });
          } else {
            helpStr = text;
          }
          if (helpStr) {
            context.write(`${helpStr}
`);
          }
        });
        return this;
      }
      /**
       * Output help information if help flags specified
       *
       * @param {Array} args - array of options to search for help flags
       * @private
       */
      _outputHelpIfRequested(args) {
        const helpOption = this._getHelpOption();
        const helpRequested = helpOption && args.find((arg) => helpOption.is(arg));
        if (helpRequested) {
          this.outputHelp();
          this._exit(0, "commander.helpDisplayed", "(outputHelp)");
        }
      }
    };
  }
});

// node_modules/commander/index.js
var commander_exports = {};
__export(commander_exports, {
  Argument: () => Argument,
  Command: () => Command,
  CommanderError: () => CommanderError,
  Help: () => Help,
  InvalidArgumentError: () => InvalidArgumentError,
  InvalidOptionArgumentError: () => InvalidArgumentError,
  Option: () => Option,
  createArgument: () => createArgument,
  createCommand: () => createCommand,
  createOption: () => createOption,
  program: () => program
});
var program, createCommand, createOption, createArgument;
var init_commander = __esm({
  "node_modules/commander/index.js"() {
    init_argument();
    init_command();
    init_error();
    init_help();
    init_option();
    program = new Command();
    createCommand = (name) => new Command(name);
    createOption = (flags, description) => new Option(flags, description);
    createArgument = (name, description) => new Argument(name, description);
  }
});

// node_modules/graceful-fs/polyfills.js
var require_polyfills = __commonJS({
  "node_modules/graceful-fs/polyfills.js"(exports2, module2) {
    var constants = require("constants");
    var origCwd = process.cwd;
    var cwd = null;
    var platform = process.env.GRACEFUL_FS_PLATFORM || process.platform;
    process.cwd = function() {
      if (!cwd)
        cwd = origCwd.call(process);
      return cwd;
    };
    try {
      process.cwd();
    } catch (er) {
    }
    if (typeof process.chdir === "function") {
      chdir = process.chdir;
      process.chdir = function(d) {
        cwd = null;
        chdir.call(process, d);
      };
      if (Object.setPrototypeOf) Object.setPrototypeOf(process.chdir, chdir);
    }
    var chdir;
    module2.exports = patch;
    function patch(fs2) {
      if (constants.hasOwnProperty("O_SYMLINK") && process.version.match(/^v0\.6\.[0-2]|^v0\.5\./)) {
        patchLchmod(fs2);
      }
      if (!fs2.lutimes) {
        patchLutimes(fs2);
      }
      fs2.chown = chownFix(fs2.chown);
      fs2.fchown = chownFix(fs2.fchown);
      fs2.lchown = chownFix(fs2.lchown);
      fs2.chmod = chmodFix(fs2.chmod);
      fs2.fchmod = chmodFix(fs2.fchmod);
      fs2.lchmod = chmodFix(fs2.lchmod);
      fs2.chownSync = chownFixSync(fs2.chownSync);
      fs2.fchownSync = chownFixSync(fs2.fchownSync);
      fs2.lchownSync = chownFixSync(fs2.lchownSync);
      fs2.chmodSync = chmodFixSync(fs2.chmodSync);
      fs2.fchmodSync = chmodFixSync(fs2.fchmodSync);
      fs2.lchmodSync = chmodFixSync(fs2.lchmodSync);
      fs2.stat = statFix(fs2.stat);
      fs2.fstat = statFix(fs2.fstat);
      fs2.lstat = statFix(fs2.lstat);
      fs2.statSync = statFixSync(fs2.statSync);
      fs2.fstatSync = statFixSync(fs2.fstatSync);
      fs2.lstatSync = statFixSync(fs2.lstatSync);
      if (fs2.chmod && !fs2.lchmod) {
        fs2.lchmod = function(path3, mode, cb) {
          if (cb) process.nextTick(cb);
        };
        fs2.lchmodSync = function() {
        };
      }
      if (fs2.chown && !fs2.lchown) {
        fs2.lchown = function(path3, uid, gid, cb) {
          if (cb) process.nextTick(cb);
        };
        fs2.lchownSync = function() {
        };
      }
      if (platform === "win32") {
        fs2.rename = typeof fs2.rename !== "function" ? fs2.rename : (function(fs$rename) {
          function rename(from, to, cb) {
            var start = Date.now();
            var backoff = 0;
            fs$rename(from, to, function CB(er) {
              if (er && (er.code === "EACCES" || er.code === "EPERM" || er.code === "EBUSY") && Date.now() - start < 6e4) {
                setTimeout(function() {
                  fs2.stat(to, function(stater, st) {
                    if (stater && stater.code === "ENOENT")
                      fs$rename(from, to, CB);
                    else
                      cb(er);
                  });
                }, backoff);
                if (backoff < 100)
                  backoff += 10;
                return;
              }
              if (cb) cb(er);
            });
          }
          if (Object.setPrototypeOf) Object.setPrototypeOf(rename, fs$rename);
          return rename;
        })(fs2.rename);
      }
      fs2.read = typeof fs2.read !== "function" ? fs2.read : (function(fs$read) {
        function read(fd, buffer, offset, length, position, callback_) {
          var callback;
          if (callback_ && typeof callback_ === "function") {
            var eagCounter = 0;
            callback = function(er, _, __) {
              if (er && er.code === "EAGAIN" && eagCounter < 10) {
                eagCounter++;
                return fs$read.call(fs2, fd, buffer, offset, length, position, callback);
              }
              callback_.apply(this, arguments);
            };
          }
          return fs$read.call(fs2, fd, buffer, offset, length, position, callback);
        }
        if (Object.setPrototypeOf) Object.setPrototypeOf(read, fs$read);
        return read;
      })(fs2.read);
      fs2.readSync = typeof fs2.readSync !== "function" ? fs2.readSync : /* @__PURE__ */ (function(fs$readSync) {
        return function(fd, buffer, offset, length, position) {
          var eagCounter = 0;
          while (true) {
            try {
              return fs$readSync.call(fs2, fd, buffer, offset, length, position);
            } catch (er) {
              if (er.code === "EAGAIN" && eagCounter < 10) {
                eagCounter++;
                continue;
              }
              throw er;
            }
          }
        };
      })(fs2.readSync);
      function patchLchmod(fs3) {
        fs3.lchmod = function(path3, mode, callback) {
          fs3.open(
            path3,
            constants.O_WRONLY | constants.O_SYMLINK,
            mode,
            function(err, fd) {
              if (err) {
                if (callback) callback(err);
                return;
              }
              fs3.fchmod(fd, mode, function(err2) {
                fs3.close(fd, function(err22) {
                  if (callback) callback(err2 || err22);
                });
              });
            }
          );
        };
        fs3.lchmodSync = function(path3, mode) {
          var fd = fs3.openSync(path3, constants.O_WRONLY | constants.O_SYMLINK, mode);
          var threw = true;
          var ret;
          try {
            ret = fs3.fchmodSync(fd, mode);
            threw = false;
          } finally {
            if (threw) {
              try {
                fs3.closeSync(fd);
              } catch (er) {
              }
            } else {
              fs3.closeSync(fd);
            }
          }
          return ret;
        };
      }
      function patchLutimes(fs3) {
        if (constants.hasOwnProperty("O_SYMLINK") && fs3.futimes) {
          fs3.lutimes = function(path3, at, mt, cb) {
            fs3.open(path3, constants.O_SYMLINK, function(er, fd) {
              if (er) {
                if (cb) cb(er);
                return;
              }
              fs3.futimes(fd, at, mt, function(er2) {
                fs3.close(fd, function(er22) {
                  if (cb) cb(er2 || er22);
                });
              });
            });
          };
          fs3.lutimesSync = function(path3, at, mt) {
            var fd = fs3.openSync(path3, constants.O_SYMLINK);
            var ret;
            var threw = true;
            try {
              ret = fs3.futimesSync(fd, at, mt);
              threw = false;
            } finally {
              if (threw) {
                try {
                  fs3.closeSync(fd);
                } catch (er) {
                }
              } else {
                fs3.closeSync(fd);
              }
            }
            return ret;
          };
        } else if (fs3.futimes) {
          fs3.lutimes = function(_a, _b, _c, cb) {
            if (cb) process.nextTick(cb);
          };
          fs3.lutimesSync = function() {
          };
        }
      }
      function chmodFix(orig) {
        if (!orig) return orig;
        return function(target, mode, cb) {
          return orig.call(fs2, target, mode, function(er) {
            if (chownErOk(er)) er = null;
            if (cb) cb.apply(this, arguments);
          });
        };
      }
      function chmodFixSync(orig) {
        if (!orig) return orig;
        return function(target, mode) {
          try {
            return orig.call(fs2, target, mode);
          } catch (er) {
            if (!chownErOk(er)) throw er;
          }
        };
      }
      function chownFix(orig) {
        if (!orig) return orig;
        return function(target, uid, gid, cb) {
          return orig.call(fs2, target, uid, gid, function(er) {
            if (chownErOk(er)) er = null;
            if (cb) cb.apply(this, arguments);
          });
        };
      }
      function chownFixSync(orig) {
        if (!orig) return orig;
        return function(target, uid, gid) {
          try {
            return orig.call(fs2, target, uid, gid);
          } catch (er) {
            if (!chownErOk(er)) throw er;
          }
        };
      }
      function statFix(orig) {
        if (!orig) return orig;
        return function(target, options, cb) {
          if (typeof options === "function") {
            cb = options;
            options = null;
          }
          function callback(er, stats) {
            if (stats) {
              if (stats.uid < 0) stats.uid += 4294967296;
              if (stats.gid < 0) stats.gid += 4294967296;
            }
            if (cb) cb.apply(this, arguments);
          }
          return options ? orig.call(fs2, target, options, callback) : orig.call(fs2, target, callback);
        };
      }
      function statFixSync(orig) {
        if (!orig) return orig;
        return function(target, options) {
          var stats = options ? orig.call(fs2, target, options) : orig.call(fs2, target);
          if (stats) {
            if (stats.uid < 0) stats.uid += 4294967296;
            if (stats.gid < 0) stats.gid += 4294967296;
          }
          return stats;
        };
      }
      function chownErOk(er) {
        if (!er)
          return true;
        if (er.code === "ENOSYS")
          return true;
        var nonroot = !process.getuid || process.getuid() !== 0;
        if (nonroot) {
          if (er.code === "EINVAL" || er.code === "EPERM")
            return true;
        }
        return false;
      }
    }
  }
});

// node_modules/graceful-fs/legacy-streams.js
var require_legacy_streams = __commonJS({
  "node_modules/graceful-fs/legacy-streams.js"(exports2, module2) {
    var Stream = require("stream").Stream;
    module2.exports = legacy;
    function legacy(fs2) {
      return {
        ReadStream,
        WriteStream
      };
      function ReadStream(path3, options) {
        if (!(this instanceof ReadStream)) return new ReadStream(path3, options);
        Stream.call(this);
        var self = this;
        this.path = path3;
        this.fd = null;
        this.readable = true;
        this.paused = false;
        this.flags = "r";
        this.mode = 438;
        this.bufferSize = 64 * 1024;
        options = options || {};
        var keys = Object.keys(options);
        for (var index = 0, length = keys.length; index < length; index++) {
          var key = keys[index];
          this[key] = options[key];
        }
        if (this.encoding) this.setEncoding(this.encoding);
        if (this.start !== void 0) {
          if ("number" !== typeof this.start) {
            throw TypeError("start must be a Number");
          }
          if (this.end === void 0) {
            this.end = Infinity;
          } else if ("number" !== typeof this.end) {
            throw TypeError("end must be a Number");
          }
          if (this.start > this.end) {
            throw new Error("start must be <= end");
          }
          this.pos = this.start;
        }
        if (this.fd !== null) {
          process.nextTick(function() {
            self._read();
          });
          return;
        }
        fs2.open(this.path, this.flags, this.mode, function(err, fd) {
          if (err) {
            self.emit("error", err);
            self.readable = false;
            return;
          }
          self.fd = fd;
          self.emit("open", fd);
          self._read();
        });
      }
      function WriteStream(path3, options) {
        if (!(this instanceof WriteStream)) return new WriteStream(path3, options);
        Stream.call(this);
        this.path = path3;
        this.fd = null;
        this.writable = true;
        this.flags = "w";
        this.encoding = "binary";
        this.mode = 438;
        this.bytesWritten = 0;
        options = options || {};
        var keys = Object.keys(options);
        for (var index = 0, length = keys.length; index < length; index++) {
          var key = keys[index];
          this[key] = options[key];
        }
        if (this.start !== void 0) {
          if ("number" !== typeof this.start) {
            throw TypeError("start must be a Number");
          }
          if (this.start < 0) {
            throw new Error("start must be >= zero");
          }
          this.pos = this.start;
        }
        this.busy = false;
        this._queue = [];
        if (this.fd === null) {
          this._open = fs2.open;
          this._queue.push([this._open, this.path, this.flags, this.mode, void 0]);
          this.flush();
        }
      }
    }
  }
});

// node_modules/graceful-fs/clone.js
var require_clone = __commonJS({
  "node_modules/graceful-fs/clone.js"(exports2, module2) {
    "use strict";
    module2.exports = clone;
    var getPrototypeOf = Object.getPrototypeOf || function(obj) {
      return obj.__proto__;
    };
    function clone(obj) {
      if (obj === null || typeof obj !== "object")
        return obj;
      if (obj instanceof Object)
        var copy = { __proto__: getPrototypeOf(obj) };
      else
        var copy = /* @__PURE__ */ Object.create(null);
      Object.getOwnPropertyNames(obj).forEach(function(key) {
        Object.defineProperty(copy, key, Object.getOwnPropertyDescriptor(obj, key));
      });
      return copy;
    }
  }
});

// node_modules/graceful-fs/graceful-fs.js
var require_graceful_fs = __commonJS({
  "node_modules/graceful-fs/graceful-fs.js"(exports2, module2) {
    var fs2 = require("fs");
    var polyfills = require_polyfills();
    var legacy = require_legacy_streams();
    var clone = require_clone();
    var util = require("util");
    var gracefulQueue;
    var previousSymbol;
    if (typeof Symbol === "function" && typeof Symbol.for === "function") {
      gracefulQueue = /* @__PURE__ */ Symbol.for("graceful-fs.queue");
      previousSymbol = /* @__PURE__ */ Symbol.for("graceful-fs.previous");
    } else {
      gracefulQueue = "___graceful-fs.queue";
      previousSymbol = "___graceful-fs.previous";
    }
    function noop() {
    }
    function publishQueue(context, queue2) {
      Object.defineProperty(context, gracefulQueue, {
        get: function() {
          return queue2;
        }
      });
    }
    var debug = noop;
    if (util.debuglog)
      debug = util.debuglog("gfs4");
    else if (/\bgfs4\b/i.test(process.env.NODE_DEBUG || ""))
      debug = function() {
        var m = util.format.apply(util, arguments);
        m = "GFS4: " + m.split(/\n/).join("\nGFS4: ");
        console.error(m);
      };
    if (!fs2[gracefulQueue]) {
      queue = global[gracefulQueue] || [];
      publishQueue(fs2, queue);
      fs2.close = (function(fs$close) {
        function close(fd, cb) {
          return fs$close.call(fs2, fd, function(err) {
            if (!err) {
              resetQueue();
            }
            if (typeof cb === "function")
              cb.apply(this, arguments);
          });
        }
        Object.defineProperty(close, previousSymbol, {
          value: fs$close
        });
        return close;
      })(fs2.close);
      fs2.closeSync = (function(fs$closeSync) {
        function closeSync(fd) {
          fs$closeSync.apply(fs2, arguments);
          resetQueue();
        }
        Object.defineProperty(closeSync, previousSymbol, {
          value: fs$closeSync
        });
        return closeSync;
      })(fs2.closeSync);
      if (/\bgfs4\b/i.test(process.env.NODE_DEBUG || "")) {
        process.on("exit", function() {
          debug(fs2[gracefulQueue]);
          require("assert").equal(fs2[gracefulQueue].length, 0);
        });
      }
    }
    var queue;
    if (!global[gracefulQueue]) {
      publishQueue(global, fs2[gracefulQueue]);
    }
    module2.exports = patch(clone(fs2));
    if (process.env.TEST_GRACEFUL_FS_GLOBAL_PATCH && !fs2.__patched) {
      module2.exports = patch(fs2);
      fs2.__patched = true;
    }
    function patch(fs3) {
      polyfills(fs3);
      fs3.gracefulify = patch;
      fs3.createReadStream = createReadStream;
      fs3.createWriteStream = createWriteStream;
      var fs$readFile = fs3.readFile;
      fs3.readFile = readFile;
      function readFile(path3, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        return go$readFile(path3, options, cb);
        function go$readFile(path4, options2, cb2, startTime) {
          return fs$readFile(path4, options2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$readFile, [path4, options2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$writeFile = fs3.writeFile;
      fs3.writeFile = writeFile;
      function writeFile(path3, data, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        return go$writeFile(path3, data, options, cb);
        function go$writeFile(path4, data2, options2, cb2, startTime) {
          return fs$writeFile(path4, data2, options2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$writeFile, [path4, data2, options2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$appendFile = fs3.appendFile;
      if (fs$appendFile)
        fs3.appendFile = appendFile;
      function appendFile(path3, data, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        return go$appendFile(path3, data, options, cb);
        function go$appendFile(path4, data2, options2, cb2, startTime) {
          return fs$appendFile(path4, data2, options2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$appendFile, [path4, data2, options2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$copyFile = fs3.copyFile;
      if (fs$copyFile)
        fs3.copyFile = copyFile;
      function copyFile(src, dest, flags, cb) {
        if (typeof flags === "function") {
          cb = flags;
          flags = 0;
        }
        return go$copyFile(src, dest, flags, cb);
        function go$copyFile(src2, dest2, flags2, cb2, startTime) {
          return fs$copyFile(src2, dest2, flags2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$copyFile, [src2, dest2, flags2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$readdir = fs3.readdir;
      fs3.readdir = readdir;
      var noReaddirOptionVersions = /^v[0-5]\./;
      function readdir(path3, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        var go$readdir = noReaddirOptionVersions.test(process.version) ? function go$readdir2(path4, options2, cb2, startTime) {
          return fs$readdir(path4, fs$readdirCallback(
            path4,
            options2,
            cb2,
            startTime
          ));
        } : function go$readdir2(path4, options2, cb2, startTime) {
          return fs$readdir(path4, options2, fs$readdirCallback(
            path4,
            options2,
            cb2,
            startTime
          ));
        };
        return go$readdir(path3, options, cb);
        function fs$readdirCallback(path4, options2, cb2, startTime) {
          return function(err, files) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([
                go$readdir,
                [path4, options2, cb2],
                err,
                startTime || Date.now(),
                Date.now()
              ]);
            else {
              if (files && files.sort)
                files.sort();
              if (typeof cb2 === "function")
                cb2.call(this, err, files);
            }
          };
        }
      }
      if (process.version.substr(0, 4) === "v0.8") {
        var legStreams = legacy(fs3);
        ReadStream = legStreams.ReadStream;
        WriteStream = legStreams.WriteStream;
      }
      var fs$ReadStream = fs3.ReadStream;
      if (fs$ReadStream) {
        ReadStream.prototype = Object.create(fs$ReadStream.prototype);
        ReadStream.prototype.open = ReadStream$open;
      }
      var fs$WriteStream = fs3.WriteStream;
      if (fs$WriteStream) {
        WriteStream.prototype = Object.create(fs$WriteStream.prototype);
        WriteStream.prototype.open = WriteStream$open;
      }
      Object.defineProperty(fs3, "ReadStream", {
        get: function() {
          return ReadStream;
        },
        set: function(val) {
          ReadStream = val;
        },
        enumerable: true,
        configurable: true
      });
      Object.defineProperty(fs3, "WriteStream", {
        get: function() {
          return WriteStream;
        },
        set: function(val) {
          WriteStream = val;
        },
        enumerable: true,
        configurable: true
      });
      var FileReadStream = ReadStream;
      Object.defineProperty(fs3, "FileReadStream", {
        get: function() {
          return FileReadStream;
        },
        set: function(val) {
          FileReadStream = val;
        },
        enumerable: true,
        configurable: true
      });
      var FileWriteStream = WriteStream;
      Object.defineProperty(fs3, "FileWriteStream", {
        get: function() {
          return FileWriteStream;
        },
        set: function(val) {
          FileWriteStream = val;
        },
        enumerable: true,
        configurable: true
      });
      function ReadStream(path3, options) {
        if (this instanceof ReadStream)
          return fs$ReadStream.apply(this, arguments), this;
        else
          return ReadStream.apply(Object.create(ReadStream.prototype), arguments);
      }
      function ReadStream$open() {
        var that = this;
        open(that.path, that.flags, that.mode, function(err, fd) {
          if (err) {
            if (that.autoClose)
              that.destroy();
            that.emit("error", err);
          } else {
            that.fd = fd;
            that.emit("open", fd);
            that.read();
          }
        });
      }
      function WriteStream(path3, options) {
        if (this instanceof WriteStream)
          return fs$WriteStream.apply(this, arguments), this;
        else
          return WriteStream.apply(Object.create(WriteStream.prototype), arguments);
      }
      function WriteStream$open() {
        var that = this;
        open(that.path, that.flags, that.mode, function(err, fd) {
          if (err) {
            that.destroy();
            that.emit("error", err);
          } else {
            that.fd = fd;
            that.emit("open", fd);
          }
        });
      }
      function createReadStream(path3, options) {
        return new fs3.ReadStream(path3, options);
      }
      function createWriteStream(path3, options) {
        return new fs3.WriteStream(path3, options);
      }
      var fs$open = fs3.open;
      fs3.open = open;
      function open(path3, flags, mode, cb) {
        if (typeof mode === "function")
          cb = mode, mode = null;
        return go$open(path3, flags, mode, cb);
        function go$open(path4, flags2, mode2, cb2, startTime) {
          return fs$open(path4, flags2, mode2, function(err, fd) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$open, [path4, flags2, mode2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      return fs3;
    }
    function enqueue(elem) {
      debug("ENQUEUE", elem[0].name, elem[1]);
      fs2[gracefulQueue].push(elem);
      retry();
    }
    var retryTimer;
    function resetQueue() {
      var now = Date.now();
      for (var i = 0; i < fs2[gracefulQueue].length; ++i) {
        if (fs2[gracefulQueue][i].length > 2) {
          fs2[gracefulQueue][i][3] = now;
          fs2[gracefulQueue][i][4] = now;
        }
      }
      retry();
    }
    function retry() {
      clearTimeout(retryTimer);
      retryTimer = void 0;
      if (fs2[gracefulQueue].length === 0)
        return;
      var elem = fs2[gracefulQueue].shift();
      var fn = elem[0];
      var args = elem[1];
      var err = elem[2];
      var startTime = elem[3];
      var lastTime = elem[4];
      if (startTime === void 0) {
        debug("RETRY", fn.name, args);
        fn.apply(null, args);
      } else if (Date.now() - startTime >= 6e4) {
        debug("TIMEOUT", fn.name, args);
        var cb = args.pop();
        if (typeof cb === "function")
          cb.call(null, err);
      } else {
        var sinceAttempt = Date.now() - lastTime;
        var sinceStart = Math.max(lastTime - startTime, 1);
        var desiredDelay = Math.min(sinceStart * 1.2, 100);
        if (sinceAttempt >= desiredDelay) {
          debug("RETRY", fn.name, args);
          fn.apply(null, args.concat([startTime]));
        } else {
          fs2[gracefulQueue].push(elem);
        }
      }
      if (retryTimer === void 0) {
        retryTimer = setTimeout(retry, 0);
      }
    }
  }
});

// node_modules/retry/lib/retry_operation.js
var require_retry_operation = __commonJS({
  "node_modules/retry/lib/retry_operation.js"(exports2, module2) {
    function RetryOperation(timeouts, options) {
      if (typeof options === "boolean") {
        options = { forever: options };
      }
      this._originalTimeouts = JSON.parse(JSON.stringify(timeouts));
      this._timeouts = timeouts;
      this._options = options || {};
      this._maxRetryTime = options && options.maxRetryTime || Infinity;
      this._fn = null;
      this._errors = [];
      this._attempts = 1;
      this._operationTimeout = null;
      this._operationTimeoutCb = null;
      this._timeout = null;
      this._operationStart = null;
      if (this._options.forever) {
        this._cachedTimeouts = this._timeouts.slice(0);
      }
    }
    module2.exports = RetryOperation;
    RetryOperation.prototype.reset = function() {
      this._attempts = 1;
      this._timeouts = this._originalTimeouts;
    };
    RetryOperation.prototype.stop = function() {
      if (this._timeout) {
        clearTimeout(this._timeout);
      }
      this._timeouts = [];
      this._cachedTimeouts = null;
    };
    RetryOperation.prototype.retry = function(err) {
      if (this._timeout) {
        clearTimeout(this._timeout);
      }
      if (!err) {
        return false;
      }
      var currentTime = (/* @__PURE__ */ new Date()).getTime();
      if (err && currentTime - this._operationStart >= this._maxRetryTime) {
        this._errors.unshift(new Error("RetryOperation timeout occurred"));
        return false;
      }
      this._errors.push(err);
      var timeout = this._timeouts.shift();
      if (timeout === void 0) {
        if (this._cachedTimeouts) {
          this._errors.splice(this._errors.length - 1, this._errors.length);
          this._timeouts = this._cachedTimeouts.slice(0);
          timeout = this._timeouts.shift();
        } else {
          return false;
        }
      }
      var self = this;
      var timer = setTimeout(function() {
        self._attempts++;
        if (self._operationTimeoutCb) {
          self._timeout = setTimeout(function() {
            self._operationTimeoutCb(self._attempts);
          }, self._operationTimeout);
          if (self._options.unref) {
            self._timeout.unref();
          }
        }
        self._fn(self._attempts);
      }, timeout);
      if (this._options.unref) {
        timer.unref();
      }
      return true;
    };
    RetryOperation.prototype.attempt = function(fn, timeoutOps) {
      this._fn = fn;
      if (timeoutOps) {
        if (timeoutOps.timeout) {
          this._operationTimeout = timeoutOps.timeout;
        }
        if (timeoutOps.cb) {
          this._operationTimeoutCb = timeoutOps.cb;
        }
      }
      var self = this;
      if (this._operationTimeoutCb) {
        this._timeout = setTimeout(function() {
          self._operationTimeoutCb();
        }, self._operationTimeout);
      }
      this._operationStart = (/* @__PURE__ */ new Date()).getTime();
      this._fn(this._attempts);
    };
    RetryOperation.prototype.try = function(fn) {
      console.log("Using RetryOperation.try() is deprecated");
      this.attempt(fn);
    };
    RetryOperation.prototype.start = function(fn) {
      console.log("Using RetryOperation.start() is deprecated");
      this.attempt(fn);
    };
    RetryOperation.prototype.start = RetryOperation.prototype.try;
    RetryOperation.prototype.errors = function() {
      return this._errors;
    };
    RetryOperation.prototype.attempts = function() {
      return this._attempts;
    };
    RetryOperation.prototype.mainError = function() {
      if (this._errors.length === 0) {
        return null;
      }
      var counts = {};
      var mainError = null;
      var mainErrorCount = 0;
      for (var i = 0; i < this._errors.length; i++) {
        var error = this._errors[i];
        var message = error.message;
        var count = (counts[message] || 0) + 1;
        counts[message] = count;
        if (count >= mainErrorCount) {
          mainError = error;
          mainErrorCount = count;
        }
      }
      return mainError;
    };
  }
});

// node_modules/retry/lib/retry.js
var require_retry = __commonJS({
  "node_modules/retry/lib/retry.js"(exports2) {
    var RetryOperation = require_retry_operation();
    exports2.operation = function(options) {
      var timeouts = exports2.timeouts(options);
      return new RetryOperation(timeouts, {
        forever: options && options.forever,
        unref: options && options.unref,
        maxRetryTime: options && options.maxRetryTime
      });
    };
    exports2.timeouts = function(options) {
      if (options instanceof Array) {
        return [].concat(options);
      }
      var opts = {
        retries: 10,
        factor: 2,
        minTimeout: 1 * 1e3,
        maxTimeout: Infinity,
        randomize: false
      };
      for (var key in options) {
        opts[key] = options[key];
      }
      if (opts.minTimeout > opts.maxTimeout) {
        throw new Error("minTimeout is greater than maxTimeout");
      }
      var timeouts = [];
      for (var i = 0; i < opts.retries; i++) {
        timeouts.push(this.createTimeout(i, opts));
      }
      if (options && options.forever && !timeouts.length) {
        timeouts.push(this.createTimeout(i, opts));
      }
      timeouts.sort(function(a, b) {
        return a - b;
      });
      return timeouts;
    };
    exports2.createTimeout = function(attempt, opts) {
      var random = opts.randomize ? Math.random() + 1 : 1;
      var timeout = Math.round(random * opts.minTimeout * Math.pow(opts.factor, attempt));
      timeout = Math.min(timeout, opts.maxTimeout);
      return timeout;
    };
    exports2.wrap = function(obj, options, methods) {
      if (options instanceof Array) {
        methods = options;
        options = null;
      }
      if (!methods) {
        methods = [];
        for (var key in obj) {
          if (typeof obj[key] === "function") {
            methods.push(key);
          }
        }
      }
      for (var i = 0; i < methods.length; i++) {
        var method = methods[i];
        var original = obj[method];
        obj[method] = function retryWrapper(original2) {
          var op = exports2.operation(options);
          var args = Array.prototype.slice.call(arguments, 1);
          var callback = args.pop();
          args.push(function(err) {
            if (op.retry(err)) {
              return;
            }
            if (err) {
              arguments[0] = op.mainError();
            }
            callback.apply(this, arguments);
          });
          op.attempt(function() {
            original2.apply(obj, args);
          });
        }.bind(obj, original);
        obj[method].options = options;
      }
    };
  }
});

// node_modules/retry/index.js
var require_retry2 = __commonJS({
  "node_modules/retry/index.js"(exports2, module2) {
    module2.exports = require_retry();
  }
});

// node_modules/signal-exit/signals.js
var require_signals = __commonJS({
  "node_modules/signal-exit/signals.js"(exports2, module2) {
    module2.exports = [
      "SIGABRT",
      "SIGALRM",
      "SIGHUP",
      "SIGINT",
      "SIGTERM"
    ];
    if (process.platform !== "win32") {
      module2.exports.push(
        "SIGVTALRM",
        "SIGXCPU",
        "SIGXFSZ",
        "SIGUSR2",
        "SIGTRAP",
        "SIGSYS",
        "SIGQUIT",
        "SIGIOT"
        // should detect profiler and enable/disable accordingly.
        // see #21
        // 'SIGPROF'
      );
    }
    if (process.platform === "linux") {
      module2.exports.push(
        "SIGIO",
        "SIGPOLL",
        "SIGPWR",
        "SIGSTKFLT",
        "SIGUNUSED"
      );
    }
  }
});

// node_modules/signal-exit/index.js
var require_signal_exit = __commonJS({
  "node_modules/signal-exit/index.js"(exports2, module2) {
    var process3 = global.process;
    var processOk = function(process4) {
      return process4 && typeof process4 === "object" && typeof process4.removeListener === "function" && typeof process4.emit === "function" && typeof process4.reallyExit === "function" && typeof process4.listeners === "function" && typeof process4.kill === "function" && typeof process4.pid === "number" && typeof process4.on === "function";
    };
    if (!processOk(process3)) {
      module2.exports = function() {
        return function() {
        };
      };
    } else {
      assert = require("assert");
      signals = require_signals();
      isWin = /^win/i.test(process3.platform);
      EE = require("events");
      if (typeof EE !== "function") {
        EE = EE.EventEmitter;
      }
      if (process3.__signal_exit_emitter__) {
        emitter = process3.__signal_exit_emitter__;
      } else {
        emitter = process3.__signal_exit_emitter__ = new EE();
        emitter.count = 0;
        emitter.emitted = {};
      }
      if (!emitter.infinite) {
        emitter.setMaxListeners(Infinity);
        emitter.infinite = true;
      }
      module2.exports = function(cb, opts) {
        if (!processOk(global.process)) {
          return function() {
          };
        }
        assert.equal(typeof cb, "function", "a callback must be provided for exit handler");
        if (loaded === false) {
          load();
        }
        var ev = "exit";
        if (opts && opts.alwaysLast) {
          ev = "afterexit";
        }
        var remove = function() {
          emitter.removeListener(ev, cb);
          if (emitter.listeners("exit").length === 0 && emitter.listeners("afterexit").length === 0) {
            unload();
          }
        };
        emitter.on(ev, cb);
        return remove;
      };
      unload = function unload2() {
        if (!loaded || !processOk(global.process)) {
          return;
        }
        loaded = false;
        signals.forEach(function(sig) {
          try {
            process3.removeListener(sig, sigListeners[sig]);
          } catch (er) {
          }
        });
        process3.emit = originalProcessEmit;
        process3.reallyExit = originalProcessReallyExit;
        emitter.count -= 1;
      };
      module2.exports.unload = unload;
      emit = function emit2(event, code, signal) {
        if (emitter.emitted[event]) {
          return;
        }
        emitter.emitted[event] = true;
        emitter.emit(event, code, signal);
      };
      sigListeners = {};
      signals.forEach(function(sig) {
        sigListeners[sig] = function listener() {
          if (!processOk(global.process)) {
            return;
          }
          var listeners = process3.listeners(sig);
          if (listeners.length === emitter.count) {
            unload();
            emit("exit", null, sig);
            emit("afterexit", null, sig);
            if (isWin && sig === "SIGHUP") {
              sig = "SIGINT";
            }
            process3.kill(process3.pid, sig);
          }
        };
      });
      module2.exports.signals = function() {
        return signals;
      };
      loaded = false;
      load = function load2() {
        if (loaded || !processOk(global.process)) {
          return;
        }
        loaded = true;
        emitter.count += 1;
        signals = signals.filter(function(sig) {
          try {
            process3.on(sig, sigListeners[sig]);
            return true;
          } catch (er) {
            return false;
          }
        });
        process3.emit = processEmit;
        process3.reallyExit = processReallyExit;
      };
      module2.exports.load = load;
      originalProcessReallyExit = process3.reallyExit;
      processReallyExit = function processReallyExit2(code) {
        if (!processOk(global.process)) {
          return;
        }
        process3.exitCode = code || /* istanbul ignore next */
        0;
        emit("exit", process3.exitCode, null);
        emit("afterexit", process3.exitCode, null);
        originalProcessReallyExit.call(process3, process3.exitCode);
      };
      originalProcessEmit = process3.emit;
      processEmit = function processEmit2(ev, arg) {
        if (ev === "exit" && processOk(global.process)) {
          if (arg !== void 0) {
            process3.exitCode = arg;
          }
          var ret = originalProcessEmit.apply(this, arguments);
          emit("exit", process3.exitCode, null);
          emit("afterexit", process3.exitCode, null);
          return ret;
        } else {
          return originalProcessEmit.apply(this, arguments);
        }
      };
    }
    var assert;
    var signals;
    var isWin;
    var EE;
    var emitter;
    var unload;
    var emit;
    var sigListeners;
    var loaded;
    var load;
    var originalProcessReallyExit;
    var processReallyExit;
    var originalProcessEmit;
    var processEmit;
  }
});

// node_modules/proper-lockfile/lib/mtime-precision.js
var require_mtime_precision = __commonJS({
  "node_modules/proper-lockfile/lib/mtime-precision.js"(exports2, module2) {
    "use strict";
    var cacheSymbol = /* @__PURE__ */ Symbol();
    function probe(file, fs2, callback) {
      const cachedPrecision = fs2[cacheSymbol];
      if (cachedPrecision) {
        return fs2.stat(file, (err, stat) => {
          if (err) {
            return callback(err);
          }
          callback(null, stat.mtime, cachedPrecision);
        });
      }
      const mtime = new Date(Math.ceil(Date.now() / 1e3) * 1e3 + 5);
      fs2.utimes(file, mtime, mtime, (err) => {
        if (err) {
          return callback(err);
        }
        fs2.stat(file, (err2, stat) => {
          if (err2) {
            return callback(err2);
          }
          const precision = stat.mtime.getTime() % 1e3 === 0 ? "s" : "ms";
          Object.defineProperty(fs2, cacheSymbol, { value: precision });
          callback(null, stat.mtime, precision);
        });
      });
    }
    function getMtime(precision) {
      let now = Date.now();
      if (precision === "s") {
        now = Math.ceil(now / 1e3) * 1e3;
      }
      return new Date(now);
    }
    module2.exports.probe = probe;
    module2.exports.getMtime = getMtime;
  }
});

// node_modules/proper-lockfile/lib/lockfile.js
var require_lockfile = __commonJS({
  "node_modules/proper-lockfile/lib/lockfile.js"(exports2, module2) {
    "use strict";
    var path3 = require("path");
    var fs2 = require_graceful_fs();
    var retry = require_retry2();
    var onExit = require_signal_exit();
    var mtimePrecision = require_mtime_precision();
    var locks = {};
    function getLockFile(file, options) {
      return options.lockfilePath || `${file}.lock`;
    }
    function resolveCanonicalPath(file, options, callback) {
      if (!options.realpath) {
        return callback(null, path3.resolve(file));
      }
      options.fs.realpath(file, callback);
    }
    function acquireLock(file, options, callback) {
      const lockfilePath = getLockFile(file, options);
      options.fs.mkdir(lockfilePath, (err) => {
        if (!err) {
          return mtimePrecision.probe(lockfilePath, options.fs, (err2, mtime, mtimePrecision2) => {
            if (err2) {
              options.fs.rmdir(lockfilePath, () => {
              });
              return callback(err2);
            }
            callback(null, mtime, mtimePrecision2);
          });
        }
        if (err.code !== "EEXIST") {
          return callback(err);
        }
        if (options.stale <= 0) {
          return callback(Object.assign(new Error("Lock file is already being held"), { code: "ELOCKED", file }));
        }
        options.fs.stat(lockfilePath, (err2, stat) => {
          if (err2) {
            if (err2.code === "ENOENT") {
              return acquireLock(file, { ...options, stale: 0 }, callback);
            }
            return callback(err2);
          }
          if (!isLockStale(stat, options)) {
            return callback(Object.assign(new Error("Lock file is already being held"), { code: "ELOCKED", file }));
          }
          removeLock(file, options, (err3) => {
            if (err3) {
              return callback(err3);
            }
            acquireLock(file, { ...options, stale: 0 }, callback);
          });
        });
      });
    }
    function isLockStale(stat, options) {
      return stat.mtime.getTime() < Date.now() - options.stale;
    }
    function removeLock(file, options, callback) {
      options.fs.rmdir(getLockFile(file, options), (err) => {
        if (err && err.code !== "ENOENT") {
          return callback(err);
        }
        callback();
      });
    }
    function updateLock(file, options) {
      const lock2 = locks[file];
      if (lock2.updateTimeout) {
        return;
      }
      lock2.updateDelay = lock2.updateDelay || options.update;
      lock2.updateTimeout = setTimeout(() => {
        lock2.updateTimeout = null;
        options.fs.stat(lock2.lockfilePath, (err, stat) => {
          const isOverThreshold = lock2.lastUpdate + options.stale < Date.now();
          if (err) {
            if (err.code === "ENOENT" || isOverThreshold) {
              return setLockAsCompromised(file, lock2, Object.assign(err, { code: "ECOMPROMISED" }));
            }
            lock2.updateDelay = 1e3;
            return updateLock(file, options);
          }
          const isMtimeOurs = lock2.mtime.getTime() === stat.mtime.getTime();
          if (!isMtimeOurs) {
            return setLockAsCompromised(
              file,
              lock2,
              Object.assign(
                new Error("Unable to update lock within the stale threshold"),
                { code: "ECOMPROMISED" }
              )
            );
          }
          const mtime = mtimePrecision.getMtime(lock2.mtimePrecision);
          options.fs.utimes(lock2.lockfilePath, mtime, mtime, (err2) => {
            const isOverThreshold2 = lock2.lastUpdate + options.stale < Date.now();
            if (lock2.released) {
              return;
            }
            if (err2) {
              if (err2.code === "ENOENT" || isOverThreshold2) {
                return setLockAsCompromised(file, lock2, Object.assign(err2, { code: "ECOMPROMISED" }));
              }
              lock2.updateDelay = 1e3;
              return updateLock(file, options);
            }
            lock2.mtime = mtime;
            lock2.lastUpdate = Date.now();
            lock2.updateDelay = null;
            updateLock(file, options);
          });
        });
      }, lock2.updateDelay);
      if (lock2.updateTimeout.unref) {
        lock2.updateTimeout.unref();
      }
    }
    function setLockAsCompromised(file, lock2, err) {
      lock2.released = true;
      if (lock2.updateTimeout) {
        clearTimeout(lock2.updateTimeout);
      }
      if (locks[file] === lock2) {
        delete locks[file];
      }
      lock2.options.onCompromised(err);
    }
    function lock(file, options, callback) {
      options = {
        stale: 1e4,
        update: null,
        realpath: true,
        retries: 0,
        fs: fs2,
        onCompromised: (err) => {
          throw err;
        },
        ...options
      };
      options.retries = options.retries || 0;
      options.retries = typeof options.retries === "number" ? { retries: options.retries } : options.retries;
      options.stale = Math.max(options.stale || 0, 2e3);
      options.update = options.update == null ? options.stale / 2 : options.update || 0;
      options.update = Math.max(Math.min(options.update, options.stale / 2), 1e3);
      resolveCanonicalPath(file, options, (err, file2) => {
        if (err) {
          return callback(err);
        }
        const operation = retry.operation(options.retries);
        operation.attempt(() => {
          acquireLock(file2, options, (err2, mtime, mtimePrecision2) => {
            if (operation.retry(err2)) {
              return;
            }
            if (err2) {
              return callback(operation.mainError());
            }
            const lock2 = locks[file2] = {
              lockfilePath: getLockFile(file2, options),
              mtime,
              mtimePrecision: mtimePrecision2,
              options,
              lastUpdate: Date.now()
            };
            updateLock(file2, options);
            callback(null, (releasedCallback) => {
              if (lock2.released) {
                return releasedCallback && releasedCallback(Object.assign(new Error("Lock is already released"), { code: "ERELEASED" }));
              }
              unlock(file2, { ...options, realpath: false }, releasedCallback);
            });
          });
        });
      });
    }
    function unlock(file, options, callback) {
      options = {
        fs: fs2,
        realpath: true,
        ...options
      };
      resolveCanonicalPath(file, options, (err, file2) => {
        if (err) {
          return callback(err);
        }
        const lock2 = locks[file2];
        if (!lock2) {
          return callback(Object.assign(new Error("Lock is not acquired/owned by you"), { code: "ENOTACQUIRED" }));
        }
        lock2.updateTimeout && clearTimeout(lock2.updateTimeout);
        lock2.released = true;
        delete locks[file2];
        removeLock(file2, options, callback);
      });
    }
    function check(file, options, callback) {
      options = {
        stale: 1e4,
        realpath: true,
        fs: fs2,
        ...options
      };
      options.stale = Math.max(options.stale || 0, 2e3);
      resolveCanonicalPath(file, options, (err, file2) => {
        if (err) {
          return callback(err);
        }
        options.fs.stat(getLockFile(file2, options), (err2, stat) => {
          if (err2) {
            return err2.code === "ENOENT" ? callback(null, false) : callback(err2);
          }
          return callback(null, !isLockStale(stat, options));
        });
      });
    }
    function getLocks() {
      return locks;
    }
    onExit(() => {
      for (const file in locks) {
        const options = locks[file].options;
        try {
          options.fs.rmdirSync(getLockFile(file, options));
        } catch (e) {
        }
      }
    });
    module2.exports.lock = lock;
    module2.exports.unlock = unlock;
    module2.exports.check = check;
    module2.exports.getLocks = getLocks;
  }
});

// node_modules/proper-lockfile/lib/adapter.js
var require_adapter = __commonJS({
  "node_modules/proper-lockfile/lib/adapter.js"(exports2, module2) {
    "use strict";
    var fs2 = require_graceful_fs();
    function createSyncFs(fs3) {
      const methods = ["mkdir", "realpath", "stat", "rmdir", "utimes"];
      const newFs = { ...fs3 };
      methods.forEach((method) => {
        newFs[method] = (...args) => {
          const callback = args.pop();
          let ret;
          try {
            ret = fs3[`${method}Sync`](...args);
          } catch (err) {
            return callback(err);
          }
          callback(null, ret);
        };
      });
      return newFs;
    }
    function toPromise(method) {
      return (...args) => new Promise((resolve, reject) => {
        args.push((err, result) => {
          if (err) {
            reject(err);
          } else {
            resolve(result);
          }
        });
        method(...args);
      });
    }
    function toSync(method) {
      return (...args) => {
        let err;
        let result;
        args.push((_err, _result) => {
          err = _err;
          result = _result;
        });
        method(...args);
        if (err) {
          throw err;
        }
        return result;
      };
    }
    function toSyncOptions(options) {
      options = { ...options };
      options.fs = createSyncFs(options.fs || fs2);
      if (typeof options.retries === "number" && options.retries > 0 || options.retries && typeof options.retries.retries === "number" && options.retries.retries > 0) {
        throw Object.assign(new Error("Cannot use retries with the sync api"), { code: "ESYNC" });
      }
      return options;
    }
    module2.exports = {
      toPromise,
      toSync,
      toSyncOptions
    };
  }
});

// node_modules/proper-lockfile/index.js
var require_proper_lockfile = __commonJS({
  "node_modules/proper-lockfile/index.js"(exports2, module2) {
    "use strict";
    var lockfile = require_lockfile();
    var { toPromise, toSync, toSyncOptions } = require_adapter();
    async function lock(file, options) {
      const release = await toPromise(lockfile.lock)(file, options);
      return toPromise(release);
    }
    function lockSync(file, options) {
      const release = toSync(lockfile.lock)(file, toSyncOptions(options));
      return toSync(release);
    }
    function unlock(file, options) {
      return toPromise(lockfile.unlock)(file, options);
    }
    function unlockSync(file, options) {
      return toSync(lockfile.unlock)(file, toSyncOptions(options));
    }
    function check(file, options) {
      return toPromise(lockfile.check)(file, options);
    }
    function checkSync(file, options) {
      return toSync(lockfile.check)(file, toSyncOptions(options));
    }
    module2.exports = lock;
    module2.exports.lock = lock;
    module2.exports.unlock = unlock;
    module2.exports.lockSync = lockSync;
    module2.exports.unlockSync = unlockSync;
    module2.exports.check = check;
    module2.exports.checkSync = checkSync;
  }
});

// node_modules/write-file-atomic/node_modules/signal-exit/dist/cjs/signals.js
var require_signals2 = __commonJS({
  "node_modules/write-file-atomic/node_modules/signal-exit/dist/cjs/signals.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.signals = void 0;
    exports2.signals = [];
    exports2.signals.push("SIGHUP", "SIGINT", "SIGTERM");
    if (process.platform !== "win32") {
      exports2.signals.push(
        "SIGALRM",
        "SIGABRT",
        "SIGVTALRM",
        "SIGXCPU",
        "SIGXFSZ",
        "SIGUSR2",
        "SIGTRAP",
        "SIGSYS",
        "SIGQUIT",
        "SIGIOT"
        // should detect profiler and enable/disable accordingly.
        // see #21
        // 'SIGPROF'
      );
    }
    if (process.platform === "linux") {
      exports2.signals.push("SIGIO", "SIGPOLL", "SIGPWR", "SIGSTKFLT");
    }
  }
});

// node_modules/write-file-atomic/node_modules/signal-exit/dist/cjs/index.js
var require_cjs = __commonJS({
  "node_modules/write-file-atomic/node_modules/signal-exit/dist/cjs/index.js"(exports2) {
    "use strict";
    var _a;
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.unload = exports2.load = exports2.onExit = exports2.signals = void 0;
    var signals_js_1 = require_signals2();
    Object.defineProperty(exports2, "signals", { enumerable: true, get: function() {
      return signals_js_1.signals;
    } });
    var processOk = (process4) => !!process4 && typeof process4 === "object" && typeof process4.removeListener === "function" && typeof process4.emit === "function" && typeof process4.reallyExit === "function" && typeof process4.listeners === "function" && typeof process4.kill === "function" && typeof process4.pid === "number" && typeof process4.on === "function";
    var kExitEmitter = /* @__PURE__ */ Symbol.for("signal-exit emitter");
    var global2 = globalThis;
    var ObjectDefineProperty = Object.defineProperty.bind(Object);
    var Emitter = class {
      emitted = {
        afterExit: false,
        exit: false
      };
      listeners = {
        afterExit: [],
        exit: []
      };
      count = 0;
      id = Math.random();
      constructor() {
        if (global2[kExitEmitter]) {
          return global2[kExitEmitter];
        }
        ObjectDefineProperty(global2, kExitEmitter, {
          value: this,
          writable: false,
          enumerable: false,
          configurable: false
        });
      }
      on(ev, fn) {
        this.listeners[ev].push(fn);
      }
      removeListener(ev, fn) {
        const list = this.listeners[ev];
        const i = list.indexOf(fn);
        if (i === -1) {
          return;
        }
        if (i === 0 && list.length === 1) {
          list.length = 0;
        } else {
          list.splice(i, 1);
        }
      }
      emit(ev, code, signal) {
        if (this.emitted[ev]) {
          return false;
        }
        this.emitted[ev] = true;
        let ret = false;
        for (const fn of this.listeners[ev]) {
          ret = fn(code, signal) === true || ret;
        }
        if (ev === "exit") {
          ret = this.emit("afterExit", code, signal) || ret;
        }
        return ret;
      }
    };
    var SignalExitBase = class {
    };
    var signalExitWrap = (handler) => {
      return {
        onExit(cb, opts) {
          return handler.onExit(cb, opts);
        },
        load() {
          return handler.load();
        },
        unload() {
          return handler.unload();
        }
      };
    };
    var SignalExitFallback = class extends SignalExitBase {
      onExit() {
        return () => {
        };
      }
      load() {
      }
      unload() {
      }
    };
    var SignalExit = class extends SignalExitBase {
      // "SIGHUP" throws an `ENOSYS` error on Windows,
      // so use a supported signal instead
      /* c8 ignore start */
      #hupSig = process3.platform === "win32" ? "SIGINT" : "SIGHUP";
      /* c8 ignore stop */
      #emitter = new Emitter();
      #process;
      #originalProcessEmit;
      #originalProcessReallyExit;
      #sigListeners = {};
      #loaded = false;
      constructor(process4) {
        super();
        this.#process = process4;
        this.#sigListeners = {};
        for (const sig of signals_js_1.signals) {
          this.#sigListeners[sig] = () => {
            const listeners = this.#process.listeners(sig);
            let { count } = this.#emitter;
            const p = process4;
            if (typeof p.__signal_exit_emitter__ === "object" && typeof p.__signal_exit_emitter__.count === "number") {
              count += p.__signal_exit_emitter__.count;
            }
            if (listeners.length === count) {
              this.unload();
              const ret = this.#emitter.emit("exit", null, sig);
              const s = sig === "SIGHUP" ? this.#hupSig : sig;
              if (!ret)
                process4.kill(process4.pid, s);
            }
          };
        }
        this.#originalProcessReallyExit = process4.reallyExit;
        this.#originalProcessEmit = process4.emit;
      }
      onExit(cb, opts) {
        if (!processOk(this.#process)) {
          return () => {
          };
        }
        if (this.#loaded === false) {
          this.load();
        }
        const ev = opts?.alwaysLast ? "afterExit" : "exit";
        this.#emitter.on(ev, cb);
        return () => {
          this.#emitter.removeListener(ev, cb);
          if (this.#emitter.listeners["exit"].length === 0 && this.#emitter.listeners["afterExit"].length === 0) {
            this.unload();
          }
        };
      }
      load() {
        if (this.#loaded) {
          return;
        }
        this.#loaded = true;
        this.#emitter.count += 1;
        for (const sig of signals_js_1.signals) {
          try {
            const fn = this.#sigListeners[sig];
            if (fn)
              this.#process.on(sig, fn);
          } catch (_) {
          }
        }
        this.#process.emit = (ev, ...a) => {
          return this.#processEmit(ev, ...a);
        };
        this.#process.reallyExit = (code) => {
          return this.#processReallyExit(code);
        };
      }
      unload() {
        if (!this.#loaded) {
          return;
        }
        this.#loaded = false;
        signals_js_1.signals.forEach((sig) => {
          const listener = this.#sigListeners[sig];
          if (!listener) {
            throw new Error("Listener not defined for signal: " + sig);
          }
          try {
            this.#process.removeListener(sig, listener);
          } catch (_) {
          }
        });
        this.#process.emit = this.#originalProcessEmit;
        this.#process.reallyExit = this.#originalProcessReallyExit;
        this.#emitter.count -= 1;
      }
      #processReallyExit(code) {
        if (!processOk(this.#process)) {
          return 0;
        }
        this.#process.exitCode = code || 0;
        this.#emitter.emit("exit", this.#process.exitCode, null);
        return this.#originalProcessReallyExit.call(this.#process, this.#process.exitCode);
      }
      #processEmit(ev, ...args) {
        const og = this.#originalProcessEmit;
        if (ev === "exit" && processOk(this.#process)) {
          if (typeof args[0] === "number") {
            this.#process.exitCode = args[0];
          }
          const ret = og.call(this.#process, ev, ...args);
          this.#emitter.emit("exit", this.#process.exitCode, null);
          return ret;
        } else {
          return og.call(this.#process, ev, ...args);
        }
      }
    };
    var process3 = globalThis.process;
    _a = signalExitWrap(processOk(process3) ? new SignalExit(process3) : new SignalExitFallback()), /**
     * Called when the process is exiting, whether via signal, explicit
     * exit, or running out of stuff to do.
     *
     * If the global process object is not suitable for instrumentation,
     * then this will be a no-op.
     *
     * Returns a function that may be used to unload signal-exit.
     */
    exports2.onExit = _a.onExit, /**
     * Load the listeners.  Likely you never need to call this, unless
     * doing a rather deep integration with signal-exit functionality.
     * Mostly exposed for the benefit of testing.
     *
     * @internal
     */
    exports2.load = _a.load, /**
     * Unload the listeners.  Likely you never need to call this, unless
     * doing a rather deep integration with signal-exit functionality.
     * Mostly exposed for the benefit of testing.
     *
     * @internal
     */
    exports2.unload = _a.unload;
  }
});

// node_modules/write-file-atomic/lib/index.js
var require_lib = __commonJS({
  "node_modules/write-file-atomic/lib/index.js"(exports2, module2) {
    "use strict";
    module2.exports = writeFile;
    module2.exports.sync = writeFileSync;
    module2.exports._getTmpname = getTmpname;
    module2.exports._cleanupOnExit = cleanupOnExit;
    var fs2 = require("fs");
    var crypto = require("node:crypto");
    var { onExit } = require_cjs();
    var path3 = require("path");
    var { promisify } = require("util");
    var activeFiles = {};
    var threadId = (function getId() {
      try {
        const workerThreads = require("worker_threads");
        return workerThreads.threadId;
      } catch (e) {
        return 0;
      }
    })();
    var invocations = 0;
    function getTmpname(filename) {
      return filename + "." + crypto.createHash("sha1").update(__filename).update(String(process.pid)).update(String(threadId)).update(String(++invocations)).digest().readUInt32BE(0);
    }
    function cleanupOnExit(tmpfile) {
      return () => {
        try {
          fs2.unlinkSync(typeof tmpfile === "function" ? tmpfile() : tmpfile);
        } catch {
        }
      };
    }
    function serializeActiveFile(absoluteName) {
      return new Promise((resolve) => {
        if (!activeFiles[absoluteName]) {
          activeFiles[absoluteName] = [];
        }
        activeFiles[absoluteName].push(resolve);
        if (activeFiles[absoluteName].length === 1) {
          resolve();
        }
      });
    }
    function isChownErrOk(err) {
      if (err.code === "ENOSYS") {
        return true;
      }
      const nonroot = !process.getuid || process.getuid() !== 0;
      if (nonroot) {
        if (err.code === "EINVAL" || err.code === "EPERM") {
          return true;
        }
      }
      return false;
    }
    async function writeFileAsync(filename, data, options = {}) {
      if (typeof options === "string") {
        options = { encoding: options };
      }
      let fd;
      let tmpfile;
      const removeOnExitHandler = onExit(cleanupOnExit(() => tmpfile));
      const absoluteName = path3.resolve(filename);
      try {
        await serializeActiveFile(absoluteName);
        const truename = await promisify(fs2.realpath)(filename).catch(() => filename);
        tmpfile = getTmpname(truename);
        if (!options.mode || !options.chown) {
          const stats = await promisify(fs2.stat)(truename).catch(() => {
          });
          if (stats) {
            if (options.mode == null) {
              options.mode = stats.mode;
            }
            if (options.chown == null && process.getuid) {
              options.chown = { uid: stats.uid, gid: stats.gid };
            }
          }
        }
        fd = await promisify(fs2.open)(tmpfile, "w", options.mode);
        if (options.tmpfileCreated) {
          await options.tmpfileCreated(tmpfile);
        }
        if (ArrayBuffer.isView(data)) {
          await promisify(fs2.write)(fd, data, 0, data.length, 0);
        } else if (data != null) {
          await promisify(fs2.write)(fd, String(data), 0, String(options.encoding || "utf8"));
        }
        if (options.fsync !== false) {
          await promisify(fs2.fsync)(fd);
        }
        await promisify(fs2.close)(fd);
        fd = null;
        if (options.chown) {
          await promisify(fs2.chown)(tmpfile, options.chown.uid, options.chown.gid).catch((err) => {
            if (!isChownErrOk(err)) {
              throw err;
            }
          });
        }
        if (options.mode) {
          await promisify(fs2.chmod)(tmpfile, options.mode).catch((err) => {
            if (!isChownErrOk(err)) {
              throw err;
            }
          });
        }
        await promisify(fs2.rename)(tmpfile, truename);
      } finally {
        if (fd) {
          await promisify(fs2.close)(fd).catch(
            /* istanbul ignore next */
            () => {
            }
          );
        }
        removeOnExitHandler();
        await promisify(fs2.unlink)(tmpfile).catch(() => {
        });
        activeFiles[absoluteName].shift();
        if (activeFiles[absoluteName].length > 0) {
          activeFiles[absoluteName][0]();
        } else {
          delete activeFiles[absoluteName];
        }
      }
    }
    async function writeFile(filename, data, options, callback) {
      if (options instanceof Function) {
        callback = options;
        options = {};
      }
      const promise = writeFileAsync(filename, data, options);
      if (callback) {
        try {
          const result = await promise;
          return callback(result);
        } catch (err) {
          return callback(err);
        }
      }
      return promise;
    }
    function writeFileSync(filename, data, options) {
      if (typeof options === "string") {
        options = { encoding: options };
      } else if (!options) {
        options = {};
      }
      try {
        filename = fs2.realpathSync(filename);
      } catch (ex) {
      }
      const tmpfile = getTmpname(filename);
      if (!options.mode || !options.chown) {
        try {
          const stats = fs2.statSync(filename);
          options = Object.assign({}, options);
          if (!options.mode) {
            options.mode = stats.mode;
          }
          if (!options.chown && process.getuid) {
            options.chown = { uid: stats.uid, gid: stats.gid };
          }
        } catch (ex) {
        }
      }
      let fd;
      const cleanup = cleanupOnExit(tmpfile);
      const removeOnExitHandler = onExit(cleanup);
      let threw = true;
      try {
        fd = fs2.openSync(tmpfile, "w", options.mode || 438);
        if (options.tmpfileCreated) {
          options.tmpfileCreated(tmpfile);
        }
        if (ArrayBuffer.isView(data)) {
          fs2.writeSync(fd, data, 0, data.length, 0);
        } else if (data != null) {
          fs2.writeSync(fd, String(data), 0, String(options.encoding || "utf8"));
        }
        if (options.fsync !== false) {
          fs2.fsyncSync(fd);
        }
        fs2.closeSync(fd);
        fd = null;
        if (options.chown) {
          try {
            fs2.chownSync(tmpfile, options.chown.uid, options.chown.gid);
          } catch (err) {
            if (!isChownErrOk(err)) {
              throw err;
            }
          }
        }
        if (options.mode) {
          try {
            fs2.chmodSync(tmpfile, options.mode);
          } catch (err) {
            if (!isChownErrOk(err)) {
              throw err;
            }
          }
        }
        fs2.renameSync(tmpfile, filename);
        threw = false;
      } finally {
        if (fd) {
          try {
            fs2.closeSync(fd);
          } catch (ex) {
          }
        }
        removeOnExitHandler();
        if (threw) {
          cleanup();
        }
      }
    }
  }
});

// node_modules/date-fns/locale/en-US/_lib/formatDistance.cjs
var require_formatDistance = __commonJS({
  "node_modules/date-fns/locale/en-US/_lib/formatDistance.cjs"(exports2) {
    "use strict";
    exports2.formatDistance = void 0;
    var formatDistanceLocale = {
      lessThanXSeconds: {
        one: "less than a second",
        other: "less than {{count}} seconds"
      },
      xSeconds: {
        one: "1 second",
        other: "{{count}} seconds"
      },
      halfAMinute: "half a minute",
      lessThanXMinutes: {
        one: "less than a minute",
        other: "less than {{count}} minutes"
      },
      xMinutes: {
        one: "1 minute",
        other: "{{count}} minutes"
      },
      aboutXHours: {
        one: "about 1 hour",
        other: "about {{count}} hours"
      },
      xHours: {
        one: "1 hour",
        other: "{{count}} hours"
      },
      xDays: {
        one: "1 day",
        other: "{{count}} days"
      },
      aboutXWeeks: {
        one: "about 1 week",
        other: "about {{count}} weeks"
      },
      xWeeks: {
        one: "1 week",
        other: "{{count}} weeks"
      },
      aboutXMonths: {
        one: "about 1 month",
        other: "about {{count}} months"
      },
      xMonths: {
        one: "1 month",
        other: "{{count}} months"
      },
      aboutXYears: {
        one: "about 1 year",
        other: "about {{count}} years"
      },
      xYears: {
        one: "1 year",
        other: "{{count}} years"
      },
      overXYears: {
        one: "over 1 year",
        other: "over {{count}} years"
      },
      almostXYears: {
        one: "almost 1 year",
        other: "almost {{count}} years"
      }
    };
    var formatDistance = (token, count, options) => {
      let result;
      const tokenValue = formatDistanceLocale[token];
      if (typeof tokenValue === "string") {
        result = tokenValue;
      } else if (count === 1) {
        result = tokenValue.one;
      } else {
        result = tokenValue.other.replace("{{count}}", count.toString());
      }
      if (options?.addSuffix) {
        if (options.comparison && options.comparison > 0) {
          return "in " + result;
        } else {
          return result + " ago";
        }
      }
      return result;
    };
    exports2.formatDistance = formatDistance;
  }
});

// node_modules/date-fns/locale/_lib/buildFormatLongFn.cjs
var require_buildFormatLongFn = __commonJS({
  "node_modules/date-fns/locale/_lib/buildFormatLongFn.cjs"(exports2) {
    "use strict";
    exports2.buildFormatLongFn = buildFormatLongFn;
    function buildFormatLongFn(args) {
      return (options = {}) => {
        const width = options.width ? String(options.width) : args.defaultWidth;
        const format = args.formats[width] || args.formats[args.defaultWidth];
        return format;
      };
    }
  }
});

// node_modules/date-fns/locale/en-US/_lib/formatLong.cjs
var require_formatLong = __commonJS({
  "node_modules/date-fns/locale/en-US/_lib/formatLong.cjs"(exports2) {
    "use strict";
    exports2.formatLong = void 0;
    var _index = require_buildFormatLongFn();
    var dateFormats = {
      full: "EEEE, MMMM do, y",
      long: "MMMM do, y",
      medium: "MMM d, y",
      short: "MM/dd/yyyy"
    };
    var timeFormats = {
      full: "h:mm:ss a zzzz",
      long: "h:mm:ss a z",
      medium: "h:mm:ss a",
      short: "h:mm a"
    };
    var dateTimeFormats = {
      full: "{{date}} 'at' {{time}}",
      long: "{{date}} 'at' {{time}}",
      medium: "{{date}}, {{time}}",
      short: "{{date}}, {{time}}"
    };
    var formatLong = exports2.formatLong = {
      date: (0, _index.buildFormatLongFn)({
        formats: dateFormats,
        defaultWidth: "full"
      }),
      time: (0, _index.buildFormatLongFn)({
        formats: timeFormats,
        defaultWidth: "full"
      }),
      dateTime: (0, _index.buildFormatLongFn)({
        formats: dateTimeFormats,
        defaultWidth: "full"
      })
    };
  }
});

// node_modules/date-fns/locale/en-US/_lib/formatRelative.cjs
var require_formatRelative = __commonJS({
  "node_modules/date-fns/locale/en-US/_lib/formatRelative.cjs"(exports2) {
    "use strict";
    exports2.formatRelative = void 0;
    var formatRelativeLocale = {
      lastWeek: "'last' eeee 'at' p",
      yesterday: "'yesterday at' p",
      today: "'today at' p",
      tomorrow: "'tomorrow at' p",
      nextWeek: "eeee 'at' p",
      other: "P"
    };
    var formatRelative = (token, _date, _baseDate, _options) => formatRelativeLocale[token];
    exports2.formatRelative = formatRelative;
  }
});

// node_modules/date-fns/locale/_lib/buildLocalizeFn.cjs
var require_buildLocalizeFn = __commonJS({
  "node_modules/date-fns/locale/_lib/buildLocalizeFn.cjs"(exports2) {
    "use strict";
    exports2.buildLocalizeFn = buildLocalizeFn;
    function buildLocalizeFn(args) {
      return (value, options) => {
        const context = options?.context ? String(options.context) : "standalone";
        let valuesArray;
        if (context === "formatting" && args.formattingValues) {
          const defaultWidth = args.defaultFormattingWidth || args.defaultWidth;
          const width = options?.width ? String(options.width) : defaultWidth;
          valuesArray = args.formattingValues[width] || args.formattingValues[defaultWidth];
        } else {
          const defaultWidth = args.defaultWidth;
          const width = options?.width ? String(options.width) : args.defaultWidth;
          valuesArray = args.values[width] || args.values[defaultWidth];
        }
        const index = args.argumentCallback ? args.argumentCallback(value) : value;
        return valuesArray[index];
      };
    }
  }
});

// node_modules/date-fns/locale/en-US/_lib/localize.cjs
var require_localize = __commonJS({
  "node_modules/date-fns/locale/en-US/_lib/localize.cjs"(exports2) {
    "use strict";
    exports2.localize = void 0;
    var _index = require_buildLocalizeFn();
    var eraValues = {
      narrow: ["B", "A"],
      abbreviated: ["BC", "AD"],
      wide: ["Before Christ", "Anno Domini"]
    };
    var quarterValues = {
      narrow: ["1", "2", "3", "4"],
      abbreviated: ["Q1", "Q2", "Q3", "Q4"],
      wide: ["1st quarter", "2nd quarter", "3rd quarter", "4th quarter"]
    };
    var monthValues = {
      narrow: ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"],
      abbreviated: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec"
      ],
      wide: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December"
      ]
    };
    var dayValues = {
      narrow: ["S", "M", "T", "W", "T", "F", "S"],
      short: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
      abbreviated: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      wide: [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
      ]
    };
    var dayPeriodValues = {
      narrow: {
        am: "a",
        pm: "p",
        midnight: "mi",
        noon: "n",
        morning: "morning",
        afternoon: "afternoon",
        evening: "evening",
        night: "night"
      },
      abbreviated: {
        am: "AM",
        pm: "PM",
        midnight: "midnight",
        noon: "noon",
        morning: "morning",
        afternoon: "afternoon",
        evening: "evening",
        night: "night"
      },
      wide: {
        am: "a.m.",
        pm: "p.m.",
        midnight: "midnight",
        noon: "noon",
        morning: "morning",
        afternoon: "afternoon",
        evening: "evening",
        night: "night"
      }
    };
    var formattingDayPeriodValues = {
      narrow: {
        am: "a",
        pm: "p",
        midnight: "mi",
        noon: "n",
        morning: "in the morning",
        afternoon: "in the afternoon",
        evening: "in the evening",
        night: "at night"
      },
      abbreviated: {
        am: "AM",
        pm: "PM",
        midnight: "midnight",
        noon: "noon",
        morning: "in the morning",
        afternoon: "in the afternoon",
        evening: "in the evening",
        night: "at night"
      },
      wide: {
        am: "a.m.",
        pm: "p.m.",
        midnight: "midnight",
        noon: "noon",
        morning: "in the morning",
        afternoon: "in the afternoon",
        evening: "in the evening",
        night: "at night"
      }
    };
    var ordinalNumber = (dirtyNumber, _options) => {
      const number = Number(dirtyNumber);
      const rem100 = number % 100;
      if (rem100 > 20 || rem100 < 10) {
        switch (rem100 % 10) {
          case 1:
            return number + "st";
          case 2:
            return number + "nd";
          case 3:
            return number + "rd";
        }
      }
      return number + "th";
    };
    var localize = exports2.localize = {
      ordinalNumber,
      era: (0, _index.buildLocalizeFn)({
        values: eraValues,
        defaultWidth: "wide"
      }),
      quarter: (0, _index.buildLocalizeFn)({
        values: quarterValues,
        defaultWidth: "wide",
        argumentCallback: (quarter) => quarter - 1
      }),
      month: (0, _index.buildLocalizeFn)({
        values: monthValues,
        defaultWidth: "wide"
      }),
      day: (0, _index.buildLocalizeFn)({
        values: dayValues,
        defaultWidth: "wide"
      }),
      dayPeriod: (0, _index.buildLocalizeFn)({
        values: dayPeriodValues,
        defaultWidth: "wide",
        formattingValues: formattingDayPeriodValues,
        defaultFormattingWidth: "wide"
      })
    };
  }
});

// node_modules/date-fns/locale/_lib/buildMatchFn.cjs
var require_buildMatchFn = __commonJS({
  "node_modules/date-fns/locale/_lib/buildMatchFn.cjs"(exports2) {
    "use strict";
    exports2.buildMatchFn = buildMatchFn;
    function buildMatchFn(args) {
      return (string, options = {}) => {
        const width = options.width;
        const matchPattern = width && args.matchPatterns[width] || args.matchPatterns[args.defaultMatchWidth];
        const matchResult = string.match(matchPattern);
        if (!matchResult) {
          return null;
        }
        const matchedString = matchResult[0];
        const parsePatterns = width && args.parsePatterns[width] || args.parsePatterns[args.defaultParseWidth];
        const key = Array.isArray(parsePatterns) ? findIndex(parsePatterns, (pattern) => pattern.test(matchedString)) : (
          // [TODO] -- I challenge you to fix the type
          findKey(parsePatterns, (pattern) => pattern.test(matchedString))
        );
        let value;
        value = args.valueCallback ? args.valueCallback(key) : key;
        value = options.valueCallback ? (
          // [TODO] -- I challenge you to fix the type
          options.valueCallback(value)
        ) : value;
        const rest = string.slice(matchedString.length);
        return { value, rest };
      };
    }
    function findKey(object, predicate) {
      for (const key in object) {
        if (Object.prototype.hasOwnProperty.call(object, key) && predicate(object[key])) {
          return key;
        }
      }
      return void 0;
    }
    function findIndex(array, predicate) {
      for (let key = 0; key < array.length; key++) {
        if (predicate(array[key])) {
          return key;
        }
      }
      return void 0;
    }
  }
});

// node_modules/date-fns/locale/_lib/buildMatchPatternFn.cjs
var require_buildMatchPatternFn = __commonJS({
  "node_modules/date-fns/locale/_lib/buildMatchPatternFn.cjs"(exports2) {
    "use strict";
    exports2.buildMatchPatternFn = buildMatchPatternFn;
    function buildMatchPatternFn(args) {
      return (string, options = {}) => {
        const matchResult = string.match(args.matchPattern);
        if (!matchResult) return null;
        const matchedString = matchResult[0];
        const parseResult = string.match(args.parsePattern);
        if (!parseResult) return null;
        let value = args.valueCallback ? args.valueCallback(parseResult[0]) : parseResult[0];
        value = options.valueCallback ? options.valueCallback(value) : value;
        const rest = string.slice(matchedString.length);
        return { value, rest };
      };
    }
  }
});

// node_modules/date-fns/locale/en-US/_lib/match.cjs
var require_match = __commonJS({
  "node_modules/date-fns/locale/en-US/_lib/match.cjs"(exports2) {
    "use strict";
    exports2.match = void 0;
    var _index = require_buildMatchFn();
    var _index2 = require_buildMatchPatternFn();
    var matchOrdinalNumberPattern = /^(\d+)(th|st|nd|rd)?/i;
    var parseOrdinalNumberPattern = /\d+/i;
    var matchEraPatterns = {
      narrow: /^(b|a)/i,
      abbreviated: /^(b\.?\s?c\.?|b\.?\s?c\.?\s?e\.?|a\.?\s?d\.?|c\.?\s?e\.?)/i,
      wide: /^(before christ|before common era|anno domini|common era)/i
    };
    var parseEraPatterns = {
      any: [/^b/i, /^(a|c)/i]
    };
    var matchQuarterPatterns = {
      narrow: /^[1234]/i,
      abbreviated: /^q[1234]/i,
      wide: /^[1234](th|st|nd|rd)? quarter/i
    };
    var parseQuarterPatterns = {
      any: [/1/i, /2/i, /3/i, /4/i]
    };
    var matchMonthPatterns = {
      narrow: /^[jfmasond]/i,
      abbreviated: /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i,
      wide: /^(january|february|march|april|may|june|july|august|september|october|november|december)/i
    };
    var parseMonthPatterns = {
      narrow: [
        /^j/i,
        /^f/i,
        /^m/i,
        /^a/i,
        /^m/i,
        /^j/i,
        /^j/i,
        /^a/i,
        /^s/i,
        /^o/i,
        /^n/i,
        /^d/i
      ],
      any: [
        /^ja/i,
        /^f/i,
        /^mar/i,
        /^ap/i,
        /^may/i,
        /^jun/i,
        /^jul/i,
        /^au/i,
        /^s/i,
        /^o/i,
        /^n/i,
        /^d/i
      ]
    };
    var matchDayPatterns = {
      narrow: /^[smtwf]/i,
      short: /^(su|mo|tu|we|th|fr|sa)/i,
      abbreviated: /^(sun|mon|tue|wed|thu|fri|sat)/i,
      wide: /^(sunday|monday|tuesday|wednesday|thursday|friday|saturday)/i
    };
    var parseDayPatterns = {
      narrow: [/^s/i, /^m/i, /^t/i, /^w/i, /^t/i, /^f/i, /^s/i],
      any: [/^su/i, /^m/i, /^tu/i, /^w/i, /^th/i, /^f/i, /^sa/i]
    };
    var matchDayPeriodPatterns = {
      narrow: /^(a|p|mi|n|(in the|at) (morning|afternoon|evening|night))/i,
      any: /^([ap]\.?\s?m\.?|midnight|noon|(in the|at) (morning|afternoon|evening|night))/i
    };
    var parseDayPeriodPatterns = {
      any: {
        am: /^a/i,
        pm: /^p/i,
        midnight: /^mi/i,
        noon: /^no/i,
        morning: /morning/i,
        afternoon: /afternoon/i,
        evening: /evening/i,
        night: /night/i
      }
    };
    var match = exports2.match = {
      ordinalNumber: (0, _index2.buildMatchPatternFn)({
        matchPattern: matchOrdinalNumberPattern,
        parsePattern: parseOrdinalNumberPattern,
        valueCallback: (value) => parseInt(value, 10)
      }),
      era: (0, _index.buildMatchFn)({
        matchPatterns: matchEraPatterns,
        defaultMatchWidth: "wide",
        parsePatterns: parseEraPatterns,
        defaultParseWidth: "any"
      }),
      quarter: (0, _index.buildMatchFn)({
        matchPatterns: matchQuarterPatterns,
        defaultMatchWidth: "wide",
        parsePatterns: parseQuarterPatterns,
        defaultParseWidth: "any",
        valueCallback: (index) => index + 1
      }),
      month: (0, _index.buildMatchFn)({
        matchPatterns: matchMonthPatterns,
        defaultMatchWidth: "wide",
        parsePatterns: parseMonthPatterns,
        defaultParseWidth: "any"
      }),
      day: (0, _index.buildMatchFn)({
        matchPatterns: matchDayPatterns,
        defaultMatchWidth: "wide",
        parsePatterns: parseDayPatterns,
        defaultParseWidth: "any"
      }),
      dayPeriod: (0, _index.buildMatchFn)({
        matchPatterns: matchDayPeriodPatterns,
        defaultMatchWidth: "any",
        parsePatterns: parseDayPeriodPatterns,
        defaultParseWidth: "any"
      })
    };
  }
});

// node_modules/date-fns/locale/en-US.cjs
var require_en_US = __commonJS({
  "node_modules/date-fns/locale/en-US.cjs"(exports2) {
    "use strict";
    exports2.enUS = void 0;
    var _index = require_formatDistance();
    var _index2 = require_formatLong();
    var _index3 = require_formatRelative();
    var _index4 = require_localize();
    var _index5 = require_match();
    var enUS = exports2.enUS = {
      code: "en-US",
      formatDistance: _index.formatDistance,
      formatLong: _index2.formatLong,
      formatRelative: _index3.formatRelative,
      localize: _index4.localize,
      match: _index5.match,
      options: {
        weekStartsOn: 0,
        firstWeekContainsDate: 1
      }
    };
  }
});

// node_modules/date-fns/_lib/defaultLocale.cjs
var require_defaultLocale = __commonJS({
  "node_modules/date-fns/_lib/defaultLocale.cjs"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "defaultLocale", {
      enumerable: true,
      get: function() {
        return _index.enUS;
      }
    });
    var _index = require_en_US();
  }
});

// node_modules/date-fns/_lib/defaultOptions.cjs
var require_defaultOptions = __commonJS({
  "node_modules/date-fns/_lib/defaultOptions.cjs"(exports2) {
    "use strict";
    exports2.getDefaultOptions = getDefaultOptions;
    exports2.setDefaultOptions = setDefaultOptions;
    var defaultOptions = {};
    function getDefaultOptions() {
      return defaultOptions;
    }
    function setDefaultOptions(newOptions) {
      defaultOptions = newOptions;
    }
  }
});

// node_modules/date-fns/constants.cjs
var require_constants = __commonJS({
  "node_modules/date-fns/constants.cjs"(exports2) {
    "use strict";
    exports2.secondsInYear = exports2.secondsInWeek = exports2.secondsInQuarter = exports2.secondsInMonth = exports2.secondsInMinute = exports2.secondsInHour = exports2.secondsInDay = exports2.quartersInYear = exports2.monthsInYear = exports2.monthsInQuarter = exports2.minutesInYear = exports2.minutesInMonth = exports2.minutesInHour = exports2.minutesInDay = exports2.minTime = exports2.millisecondsInWeek = exports2.millisecondsInSecond = exports2.millisecondsInMinute = exports2.millisecondsInHour = exports2.millisecondsInDay = exports2.maxTime = exports2.daysInYear = exports2.daysInWeek = exports2.constructFromSymbol = void 0;
    var daysInWeek = exports2.daysInWeek = 7;
    var daysInYear = exports2.daysInYear = 365.2425;
    var maxTime = exports2.maxTime = Math.pow(10, 8) * 24 * 60 * 60 * 1e3;
    var minTime = exports2.minTime = -maxTime;
    var millisecondsInWeek = exports2.millisecondsInWeek = 6048e5;
    var millisecondsInDay = exports2.millisecondsInDay = 864e5;
    var millisecondsInMinute = exports2.millisecondsInMinute = 6e4;
    var millisecondsInHour = exports2.millisecondsInHour = 36e5;
    var millisecondsInSecond = exports2.millisecondsInSecond = 1e3;
    var minutesInYear = exports2.minutesInYear = 525600;
    var minutesInMonth = exports2.minutesInMonth = 43200;
    var minutesInDay = exports2.minutesInDay = 1440;
    var minutesInHour = exports2.minutesInHour = 60;
    var monthsInQuarter = exports2.monthsInQuarter = 3;
    var monthsInYear = exports2.monthsInYear = 12;
    var quartersInYear = exports2.quartersInYear = 4;
    var secondsInHour = exports2.secondsInHour = 3600;
    var secondsInMinute = exports2.secondsInMinute = 60;
    var secondsInDay = exports2.secondsInDay = secondsInHour * 24;
    var secondsInWeek = exports2.secondsInWeek = secondsInDay * 7;
    var secondsInYear = exports2.secondsInYear = secondsInDay * daysInYear;
    var secondsInMonth = exports2.secondsInMonth = secondsInYear / 12;
    var secondsInQuarter = exports2.secondsInQuarter = secondsInMonth * 3;
    var constructFromSymbol = exports2.constructFromSymbol = /* @__PURE__ */ Symbol.for("constructDateFrom");
  }
});

// node_modules/date-fns/constructFrom.cjs
var require_constructFrom = __commonJS({
  "node_modules/date-fns/constructFrom.cjs"(exports2) {
    "use strict";
    exports2.constructFrom = constructFrom;
    var _index = require_constants();
    function constructFrom(date, value) {
      if (typeof date === "function") return date(value);
      if (date && typeof date === "object" && _index.constructFromSymbol in date)
        return date[_index.constructFromSymbol](value);
      if (date instanceof Date) return new date.constructor(value);
      return new Date(value);
    }
  }
});

// node_modules/date-fns/toDate.cjs
var require_toDate = __commonJS({
  "node_modules/date-fns/toDate.cjs"(exports2) {
    "use strict";
    exports2.toDate = toDate;
    var _index = require_constructFrom();
    function toDate(argument, context) {
      return (0, _index.constructFrom)(context || argument, argument);
    }
  }
});

// node_modules/date-fns/_lib/getTimezoneOffsetInMilliseconds.cjs
var require_getTimezoneOffsetInMilliseconds = __commonJS({
  "node_modules/date-fns/_lib/getTimezoneOffsetInMilliseconds.cjs"(exports2) {
    "use strict";
    exports2.getTimezoneOffsetInMilliseconds = getTimezoneOffsetInMilliseconds;
    var _index = require_toDate();
    function getTimezoneOffsetInMilliseconds(date) {
      const _date = (0, _index.toDate)(date);
      const utcDate = new Date(
        Date.UTC(
          _date.getFullYear(),
          _date.getMonth(),
          _date.getDate(),
          _date.getHours(),
          _date.getMinutes(),
          _date.getSeconds(),
          _date.getMilliseconds()
        )
      );
      utcDate.setUTCFullYear(_date.getFullYear());
      return +date - +utcDate;
    }
  }
});

// node_modules/date-fns/_lib/normalizeDates.cjs
var require_normalizeDates = __commonJS({
  "node_modules/date-fns/_lib/normalizeDates.cjs"(exports2) {
    "use strict";
    exports2.normalizeDates = normalizeDates;
    var _index = require_constructFrom();
    function normalizeDates(context, ...dates) {
      const normalize = _index.constructFrom.bind(
        null,
        context || dates.find((date) => typeof date === "object")
      );
      return dates.map(normalize);
    }
  }
});

// node_modules/date-fns/startOfDay.cjs
var require_startOfDay = __commonJS({
  "node_modules/date-fns/startOfDay.cjs"(exports2) {
    "use strict";
    exports2.startOfDay = startOfDay;
    var _index = require_toDate();
    function startOfDay(date, options) {
      const _date = (0, _index.toDate)(date, options?.in);
      _date.setHours(0, 0, 0, 0);
      return _date;
    }
  }
});

// node_modules/date-fns/differenceInCalendarDays.cjs
var require_differenceInCalendarDays = __commonJS({
  "node_modules/date-fns/differenceInCalendarDays.cjs"(exports2) {
    "use strict";
    exports2.differenceInCalendarDays = differenceInCalendarDays;
    var _index = require_getTimezoneOffsetInMilliseconds();
    var _index2 = require_normalizeDates();
    var _index3 = require_constants();
    var _index4 = require_startOfDay();
    function differenceInCalendarDays(laterDate, earlierDate, options) {
      const [laterDate_, earlierDate_] = (0, _index2.normalizeDates)(
        options?.in,
        laterDate,
        earlierDate
      );
      const laterStartOfDay = (0, _index4.startOfDay)(laterDate_);
      const earlierStartOfDay = (0, _index4.startOfDay)(earlierDate_);
      const laterTimestamp = +laterStartOfDay - (0, _index.getTimezoneOffsetInMilliseconds)(laterStartOfDay);
      const earlierTimestamp = +earlierStartOfDay - (0, _index.getTimezoneOffsetInMilliseconds)(earlierStartOfDay);
      return Math.round(
        (laterTimestamp - earlierTimestamp) / _index3.millisecondsInDay
      );
    }
  }
});

// node_modules/date-fns/startOfYear.cjs
var require_startOfYear = __commonJS({
  "node_modules/date-fns/startOfYear.cjs"(exports2) {
    "use strict";
    exports2.startOfYear = startOfYear;
    var _index = require_toDate();
    function startOfYear(date, options) {
      const date_ = (0, _index.toDate)(date, options?.in);
      date_.setFullYear(date_.getFullYear(), 0, 1);
      date_.setHours(0, 0, 0, 0);
      return date_;
    }
  }
});

// node_modules/date-fns/getDayOfYear.cjs
var require_getDayOfYear = __commonJS({
  "node_modules/date-fns/getDayOfYear.cjs"(exports2) {
    "use strict";
    exports2.getDayOfYear = getDayOfYear;
    var _index = require_differenceInCalendarDays();
    var _index2 = require_startOfYear();
    var _index3 = require_toDate();
    function getDayOfYear(date, options) {
      const _date = (0, _index3.toDate)(date, options?.in);
      const diff = (0, _index.differenceInCalendarDays)(
        _date,
        (0, _index2.startOfYear)(_date)
      );
      const dayOfYear = diff + 1;
      return dayOfYear;
    }
  }
});

// node_modules/date-fns/startOfWeek.cjs
var require_startOfWeek = __commonJS({
  "node_modules/date-fns/startOfWeek.cjs"(exports2) {
    "use strict";
    exports2.startOfWeek = startOfWeek;
    var _index = require_defaultOptions();
    var _index2 = require_toDate();
    function startOfWeek(date, options) {
      const defaultOptions = (0, _index.getDefaultOptions)();
      const weekStartsOn = options?.weekStartsOn ?? options?.locale?.options?.weekStartsOn ?? defaultOptions.weekStartsOn ?? defaultOptions.locale?.options?.weekStartsOn ?? 0;
      const _date = (0, _index2.toDate)(date, options?.in);
      const day = _date.getDay();
      const diff = (day < weekStartsOn ? 7 : 0) + day - weekStartsOn;
      _date.setDate(_date.getDate() - diff);
      _date.setHours(0, 0, 0, 0);
      return _date;
    }
  }
});

// node_modules/date-fns/startOfISOWeek.cjs
var require_startOfISOWeek = __commonJS({
  "node_modules/date-fns/startOfISOWeek.cjs"(exports2) {
    "use strict";
    exports2.startOfISOWeek = startOfISOWeek;
    var _index = require_startOfWeek();
    function startOfISOWeek(date, options) {
      return (0, _index.startOfWeek)(date, { ...options, weekStartsOn: 1 });
    }
  }
});

// node_modules/date-fns/getISOWeekYear.cjs
var require_getISOWeekYear = __commonJS({
  "node_modules/date-fns/getISOWeekYear.cjs"(exports2) {
    "use strict";
    exports2.getISOWeekYear = getISOWeekYear;
    var _index = require_constructFrom();
    var _index2 = require_startOfISOWeek();
    var _index3 = require_toDate();
    function getISOWeekYear(date, options) {
      const _date = (0, _index3.toDate)(date, options?.in);
      const year = _date.getFullYear();
      const fourthOfJanuaryOfNextYear = (0, _index.constructFrom)(_date, 0);
      fourthOfJanuaryOfNextYear.setFullYear(year + 1, 0, 4);
      fourthOfJanuaryOfNextYear.setHours(0, 0, 0, 0);
      const startOfNextYear = (0, _index2.startOfISOWeek)(
        fourthOfJanuaryOfNextYear
      );
      const fourthOfJanuaryOfThisYear = (0, _index.constructFrom)(_date, 0);
      fourthOfJanuaryOfThisYear.setFullYear(year, 0, 4);
      fourthOfJanuaryOfThisYear.setHours(0, 0, 0, 0);
      const startOfThisYear = (0, _index2.startOfISOWeek)(
        fourthOfJanuaryOfThisYear
      );
      if (_date.getTime() >= startOfNextYear.getTime()) {
        return year + 1;
      } else if (_date.getTime() >= startOfThisYear.getTime()) {
        return year;
      } else {
        return year - 1;
      }
    }
  }
});

// node_modules/date-fns/startOfISOWeekYear.cjs
var require_startOfISOWeekYear = __commonJS({
  "node_modules/date-fns/startOfISOWeekYear.cjs"(exports2) {
    "use strict";
    exports2.startOfISOWeekYear = startOfISOWeekYear;
    var _index = require_constructFrom();
    var _index2 = require_getISOWeekYear();
    var _index3 = require_startOfISOWeek();
    function startOfISOWeekYear(date, options) {
      const year = (0, _index2.getISOWeekYear)(date, options);
      const fourthOfJanuary = (0, _index.constructFrom)(options?.in || date, 0);
      fourthOfJanuary.setFullYear(year, 0, 4);
      fourthOfJanuary.setHours(0, 0, 0, 0);
      return (0, _index3.startOfISOWeek)(fourthOfJanuary);
    }
  }
});

// node_modules/date-fns/getISOWeek.cjs
var require_getISOWeek = __commonJS({
  "node_modules/date-fns/getISOWeek.cjs"(exports2) {
    "use strict";
    exports2.getISOWeek = getISOWeek;
    var _index = require_constants();
    var _index2 = require_startOfISOWeek();
    var _index3 = require_startOfISOWeekYear();
    var _index4 = require_toDate();
    function getISOWeek(date, options) {
      const _date = (0, _index4.toDate)(date, options?.in);
      const diff = +(0, _index2.startOfISOWeek)(_date) - +(0, _index3.startOfISOWeekYear)(_date);
      return Math.round(diff / _index.millisecondsInWeek) + 1;
    }
  }
});

// node_modules/date-fns/getWeekYear.cjs
var require_getWeekYear = __commonJS({
  "node_modules/date-fns/getWeekYear.cjs"(exports2) {
    "use strict";
    exports2.getWeekYear = getWeekYear;
    var _index = require_defaultOptions();
    var _index2 = require_constructFrom();
    var _index3 = require_startOfWeek();
    var _index4 = require_toDate();
    function getWeekYear(date, options) {
      const _date = (0, _index4.toDate)(date, options?.in);
      const year = _date.getFullYear();
      const defaultOptions = (0, _index.getDefaultOptions)();
      const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions.firstWeekContainsDate ?? defaultOptions.locale?.options?.firstWeekContainsDate ?? 1;
      const firstWeekOfNextYear = (0, _index2.constructFrom)(
        options?.in || date,
        0
      );
      firstWeekOfNextYear.setFullYear(year + 1, 0, firstWeekContainsDate);
      firstWeekOfNextYear.setHours(0, 0, 0, 0);
      const startOfNextYear = (0, _index3.startOfWeek)(
        firstWeekOfNextYear,
        options
      );
      const firstWeekOfThisYear = (0, _index2.constructFrom)(
        options?.in || date,
        0
      );
      firstWeekOfThisYear.setFullYear(year, 0, firstWeekContainsDate);
      firstWeekOfThisYear.setHours(0, 0, 0, 0);
      const startOfThisYear = (0, _index3.startOfWeek)(
        firstWeekOfThisYear,
        options
      );
      if (+_date >= +startOfNextYear) {
        return year + 1;
      } else if (+_date >= +startOfThisYear) {
        return year;
      } else {
        return year - 1;
      }
    }
  }
});

// node_modules/date-fns/startOfWeekYear.cjs
var require_startOfWeekYear = __commonJS({
  "node_modules/date-fns/startOfWeekYear.cjs"(exports2) {
    "use strict";
    exports2.startOfWeekYear = startOfWeekYear;
    var _index = require_defaultOptions();
    var _index2 = require_constructFrom();
    var _index3 = require_getWeekYear();
    var _index4 = require_startOfWeek();
    function startOfWeekYear(date, options) {
      const defaultOptions = (0, _index.getDefaultOptions)();
      const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions.firstWeekContainsDate ?? defaultOptions.locale?.options?.firstWeekContainsDate ?? 1;
      const year = (0, _index3.getWeekYear)(date, options);
      const firstWeek = (0, _index2.constructFrom)(options?.in || date, 0);
      firstWeek.setFullYear(year, 0, firstWeekContainsDate);
      firstWeek.setHours(0, 0, 0, 0);
      const _date = (0, _index4.startOfWeek)(firstWeek, options);
      return _date;
    }
  }
});

// node_modules/date-fns/getWeek.cjs
var require_getWeek = __commonJS({
  "node_modules/date-fns/getWeek.cjs"(exports2) {
    "use strict";
    exports2.getWeek = getWeek;
    var _index = require_constants();
    var _index2 = require_startOfWeek();
    var _index3 = require_startOfWeekYear();
    var _index4 = require_toDate();
    function getWeek(date, options) {
      const _date = (0, _index4.toDate)(date, options?.in);
      const diff = +(0, _index2.startOfWeek)(_date, options) - +(0, _index3.startOfWeekYear)(_date, options);
      return Math.round(diff / _index.millisecondsInWeek) + 1;
    }
  }
});

// node_modules/date-fns/_lib/addLeadingZeros.cjs
var require_addLeadingZeros = __commonJS({
  "node_modules/date-fns/_lib/addLeadingZeros.cjs"(exports2) {
    "use strict";
    exports2.addLeadingZeros = addLeadingZeros;
    function addLeadingZeros(number, targetLength) {
      const sign = number < 0 ? "-" : "";
      const output = Math.abs(number).toString().padStart(targetLength, "0");
      return sign + output;
    }
  }
});

// node_modules/date-fns/_lib/format/lightFormatters.cjs
var require_lightFormatters = __commonJS({
  "node_modules/date-fns/_lib/format/lightFormatters.cjs"(exports2) {
    "use strict";
    exports2.lightFormatters = void 0;
    var _index = require_addLeadingZeros();
    var lightFormatters = exports2.lightFormatters = {
      // Year
      y(date, token) {
        const signedYear = date.getFullYear();
        const year = signedYear > 0 ? signedYear : 1 - signedYear;
        return (0, _index.addLeadingZeros)(
          token === "yy" ? year % 100 : year,
          token.length
        );
      },
      // Month
      M(date, token) {
        const month = date.getMonth();
        return token === "M" ? String(month + 1) : (0, _index.addLeadingZeros)(month + 1, 2);
      },
      // Day of the month
      d(date, token) {
        return (0, _index.addLeadingZeros)(date.getDate(), token.length);
      },
      // AM or PM
      a(date, token) {
        const dayPeriodEnumValue = date.getHours() / 12 >= 1 ? "pm" : "am";
        switch (token) {
          case "a":
          case "aa":
            return dayPeriodEnumValue.toUpperCase();
          case "aaa":
            return dayPeriodEnumValue;
          case "aaaaa":
            return dayPeriodEnumValue[0];
          case "aaaa":
          default:
            return dayPeriodEnumValue === "am" ? "a.m." : "p.m.";
        }
      },
      // Hour [1-12]
      h(date, token) {
        return (0, _index.addLeadingZeros)(
          date.getHours() % 12 || 12,
          token.length
        );
      },
      // Hour [0-23]
      H(date, token) {
        return (0, _index.addLeadingZeros)(date.getHours(), token.length);
      },
      // Minute
      m(date, token) {
        return (0, _index.addLeadingZeros)(date.getMinutes(), token.length);
      },
      // Second
      s(date, token) {
        return (0, _index.addLeadingZeros)(date.getSeconds(), token.length);
      },
      // Fraction of second
      S(date, token) {
        const numberOfDigits = token.length;
        const milliseconds = date.getMilliseconds();
        const fractionalSeconds = Math.trunc(
          milliseconds * Math.pow(10, numberOfDigits - 3)
        );
        return (0, _index.addLeadingZeros)(fractionalSeconds, token.length);
      }
    };
  }
});

// node_modules/date-fns/_lib/format/formatters.cjs
var require_formatters = __commonJS({
  "node_modules/date-fns/_lib/format/formatters.cjs"(exports2) {
    "use strict";
    exports2.formatters = void 0;
    var _index = require_getDayOfYear();
    var _index2 = require_getISOWeek();
    var _index3 = require_getISOWeekYear();
    var _index4 = require_getWeek();
    var _index5 = require_getWeekYear();
    var _index6 = require_addLeadingZeros();
    var _index7 = require_lightFormatters();
    var dayPeriodEnum = {
      am: "am",
      pm: "pm",
      midnight: "midnight",
      noon: "noon",
      morning: "morning",
      afternoon: "afternoon",
      evening: "evening",
      night: "night"
    };
    var formatters = exports2.formatters = {
      // Era
      G: function(date, token, localize) {
        const era = date.getFullYear() > 0 ? 1 : 0;
        switch (token) {
          // AD, BC
          case "G":
          case "GG":
          case "GGG":
            return localize.era(era, { width: "abbreviated" });
          // A, B
          case "GGGGG":
            return localize.era(era, { width: "narrow" });
          // Anno Domini, Before Christ
          case "GGGG":
          default:
            return localize.era(era, { width: "wide" });
        }
      },
      // Year
      y: function(date, token, localize) {
        if (token === "yo") {
          const signedYear = date.getFullYear();
          const year = signedYear > 0 ? signedYear : 1 - signedYear;
          return localize.ordinalNumber(year, { unit: "year" });
        }
        return _index7.lightFormatters.y(date, token);
      },
      // Local week-numbering year
      Y: function(date, token, localize, options) {
        const signedWeekYear = (0, _index5.getWeekYear)(date, options);
        const weekYear = signedWeekYear > 0 ? signedWeekYear : 1 - signedWeekYear;
        if (token === "YY") {
          const twoDigitYear = weekYear % 100;
          return (0, _index6.addLeadingZeros)(twoDigitYear, 2);
        }
        if (token === "Yo") {
          return localize.ordinalNumber(weekYear, { unit: "year" });
        }
        return (0, _index6.addLeadingZeros)(weekYear, token.length);
      },
      // ISO week-numbering year
      R: function(date, token) {
        const isoWeekYear = (0, _index3.getISOWeekYear)(date);
        return (0, _index6.addLeadingZeros)(isoWeekYear, token.length);
      },
      // Extended year. This is a single number designating the year of this calendar system.
      // The main difference between `y` and `u` localizers are B.C. years:
      // | Year | `y` | `u` |
      // |------|-----|-----|
      // | AC 1 |   1 |   1 |
      // | BC 1 |   1 |   0 |
      // | BC 2 |   2 |  -1 |
      // Also `yy` always returns the last two digits of a year,
      // while `uu` pads single digit years to 2 characters and returns other years unchanged.
      u: function(date, token) {
        const year = date.getFullYear();
        return (0, _index6.addLeadingZeros)(year, token.length);
      },
      // Quarter
      Q: function(date, token, localize) {
        const quarter = Math.ceil((date.getMonth() + 1) / 3);
        switch (token) {
          // 1, 2, 3, 4
          case "Q":
            return String(quarter);
          // 01, 02, 03, 04
          case "QQ":
            return (0, _index6.addLeadingZeros)(quarter, 2);
          // 1st, 2nd, 3rd, 4th
          case "Qo":
            return localize.ordinalNumber(quarter, { unit: "quarter" });
          // Q1, Q2, Q3, Q4
          case "QQQ":
            return localize.quarter(quarter, {
              width: "abbreviated",
              context: "formatting"
            });
          // 1, 2, 3, 4 (narrow quarter; could be not numerical)
          case "QQQQQ":
            return localize.quarter(quarter, {
              width: "narrow",
              context: "formatting"
            });
          // 1st quarter, 2nd quarter, ...
          case "QQQQ":
          default:
            return localize.quarter(quarter, {
              width: "wide",
              context: "formatting"
            });
        }
      },
      // Stand-alone quarter
      q: function(date, token, localize) {
        const quarter = Math.ceil((date.getMonth() + 1) / 3);
        switch (token) {
          // 1, 2, 3, 4
          case "q":
            return String(quarter);
          // 01, 02, 03, 04
          case "qq":
            return (0, _index6.addLeadingZeros)(quarter, 2);
          // 1st, 2nd, 3rd, 4th
          case "qo":
            return localize.ordinalNumber(quarter, { unit: "quarter" });
          // Q1, Q2, Q3, Q4
          case "qqq":
            return localize.quarter(quarter, {
              width: "abbreviated",
              context: "standalone"
            });
          // 1, 2, 3, 4 (narrow quarter; could be not numerical)
          case "qqqqq":
            return localize.quarter(quarter, {
              width: "narrow",
              context: "standalone"
            });
          // 1st quarter, 2nd quarter, ...
          case "qqqq":
          default:
            return localize.quarter(quarter, {
              width: "wide",
              context: "standalone"
            });
        }
      },
      // Month
      M: function(date, token, localize) {
        const month = date.getMonth();
        switch (token) {
          case "M":
          case "MM":
            return _index7.lightFormatters.M(date, token);
          // 1st, 2nd, ..., 12th
          case "Mo":
            return localize.ordinalNumber(month + 1, { unit: "month" });
          // Jan, Feb, ..., Dec
          case "MMM":
            return localize.month(month, {
              width: "abbreviated",
              context: "formatting"
            });
          // J, F, ..., D
          case "MMMMM":
            return localize.month(month, {
              width: "narrow",
              context: "formatting"
            });
          // January, February, ..., December
          case "MMMM":
          default:
            return localize.month(month, { width: "wide", context: "formatting" });
        }
      },
      // Stand-alone month
      L: function(date, token, localize) {
        const month = date.getMonth();
        switch (token) {
          // 1, 2, ..., 12
          case "L":
            return String(month + 1);
          // 01, 02, ..., 12
          case "LL":
            return (0, _index6.addLeadingZeros)(month + 1, 2);
          // 1st, 2nd, ..., 12th
          case "Lo":
            return localize.ordinalNumber(month + 1, { unit: "month" });
          // Jan, Feb, ..., Dec
          case "LLL":
            return localize.month(month, {
              width: "abbreviated",
              context: "standalone"
            });
          // J, F, ..., D
          case "LLLLL":
            return localize.month(month, {
              width: "narrow",
              context: "standalone"
            });
          // January, February, ..., December
          case "LLLL":
          default:
            return localize.month(month, { width: "wide", context: "standalone" });
        }
      },
      // Local week of year
      w: function(date, token, localize, options) {
        const week = (0, _index4.getWeek)(date, options);
        if (token === "wo") {
          return localize.ordinalNumber(week, { unit: "week" });
        }
        return (0, _index6.addLeadingZeros)(week, token.length);
      },
      // ISO week of year
      I: function(date, token, localize) {
        const isoWeek = (0, _index2.getISOWeek)(date);
        if (token === "Io") {
          return localize.ordinalNumber(isoWeek, { unit: "week" });
        }
        return (0, _index6.addLeadingZeros)(isoWeek, token.length);
      },
      // Day of the month
      d: function(date, token, localize) {
        if (token === "do") {
          return localize.ordinalNumber(date.getDate(), { unit: "date" });
        }
        return _index7.lightFormatters.d(date, token);
      },
      // Day of year
      D: function(date, token, localize) {
        const dayOfYear = (0, _index.getDayOfYear)(date);
        if (token === "Do") {
          return localize.ordinalNumber(dayOfYear, { unit: "dayOfYear" });
        }
        return (0, _index6.addLeadingZeros)(dayOfYear, token.length);
      },
      // Day of week
      E: function(date, token, localize) {
        const dayOfWeek = date.getDay();
        switch (token) {
          // Tue
          case "E":
          case "EE":
          case "EEE":
            return localize.day(dayOfWeek, {
              width: "abbreviated",
              context: "formatting"
            });
          // T
          case "EEEEE":
            return localize.day(dayOfWeek, {
              width: "narrow",
              context: "formatting"
            });
          // Tu
          case "EEEEEE":
            return localize.day(dayOfWeek, {
              width: "short",
              context: "formatting"
            });
          // Tuesday
          case "EEEE":
          default:
            return localize.day(dayOfWeek, {
              width: "wide",
              context: "formatting"
            });
        }
      },
      // Local day of week
      e: function(date, token, localize, options) {
        const dayOfWeek = date.getDay();
        const localDayOfWeek = (dayOfWeek - options.weekStartsOn + 8) % 7 || 7;
        switch (token) {
          // Numerical value (Nth day of week with current locale or weekStartsOn)
          case "e":
            return String(localDayOfWeek);
          // Padded numerical value
          case "ee":
            return (0, _index6.addLeadingZeros)(localDayOfWeek, 2);
          // 1st, 2nd, ..., 7th
          case "eo":
            return localize.ordinalNumber(localDayOfWeek, { unit: "day" });
          case "eee":
            return localize.day(dayOfWeek, {
              width: "abbreviated",
              context: "formatting"
            });
          // T
          case "eeeee":
            return localize.day(dayOfWeek, {
              width: "narrow",
              context: "formatting"
            });
          // Tu
          case "eeeeee":
            return localize.day(dayOfWeek, {
              width: "short",
              context: "formatting"
            });
          // Tuesday
          case "eeee":
          default:
            return localize.day(dayOfWeek, {
              width: "wide",
              context: "formatting"
            });
        }
      },
      // Stand-alone local day of week
      c: function(date, token, localize, options) {
        const dayOfWeek = date.getDay();
        const localDayOfWeek = (dayOfWeek - options.weekStartsOn + 8) % 7 || 7;
        switch (token) {
          // Numerical value (same as in `e`)
          case "c":
            return String(localDayOfWeek);
          // Padded numerical value
          case "cc":
            return (0, _index6.addLeadingZeros)(localDayOfWeek, token.length);
          // 1st, 2nd, ..., 7th
          case "co":
            return localize.ordinalNumber(localDayOfWeek, { unit: "day" });
          case "ccc":
            return localize.day(dayOfWeek, {
              width: "abbreviated",
              context: "standalone"
            });
          // T
          case "ccccc":
            return localize.day(dayOfWeek, {
              width: "narrow",
              context: "standalone"
            });
          // Tu
          case "cccccc":
            return localize.day(dayOfWeek, {
              width: "short",
              context: "standalone"
            });
          // Tuesday
          case "cccc":
          default:
            return localize.day(dayOfWeek, {
              width: "wide",
              context: "standalone"
            });
        }
      },
      // ISO day of week
      i: function(date, token, localize) {
        const dayOfWeek = date.getDay();
        const isoDayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek;
        switch (token) {
          // 2
          case "i":
            return String(isoDayOfWeek);
          // 02
          case "ii":
            return (0, _index6.addLeadingZeros)(isoDayOfWeek, token.length);
          // 2nd
          case "io":
            return localize.ordinalNumber(isoDayOfWeek, { unit: "day" });
          // Tue
          case "iii":
            return localize.day(dayOfWeek, {
              width: "abbreviated",
              context: "formatting"
            });
          // T
          case "iiiii":
            return localize.day(dayOfWeek, {
              width: "narrow",
              context: "formatting"
            });
          // Tu
          case "iiiiii":
            return localize.day(dayOfWeek, {
              width: "short",
              context: "formatting"
            });
          // Tuesday
          case "iiii":
          default:
            return localize.day(dayOfWeek, {
              width: "wide",
              context: "formatting"
            });
        }
      },
      // AM or PM
      a: function(date, token, localize) {
        const hours = date.getHours();
        const dayPeriodEnumValue = hours / 12 >= 1 ? "pm" : "am";
        switch (token) {
          case "a":
          case "aa":
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "abbreviated",
              context: "formatting"
            });
          case "aaa":
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "abbreviated",
              context: "formatting"
            }).toLowerCase();
          case "aaaaa":
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "narrow",
              context: "formatting"
            });
          case "aaaa":
          default:
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "wide",
              context: "formatting"
            });
        }
      },
      // AM, PM, midnight, noon
      b: function(date, token, localize) {
        const hours = date.getHours();
        let dayPeriodEnumValue;
        if (hours === 12) {
          dayPeriodEnumValue = dayPeriodEnum.noon;
        } else if (hours === 0) {
          dayPeriodEnumValue = dayPeriodEnum.midnight;
        } else {
          dayPeriodEnumValue = hours / 12 >= 1 ? "pm" : "am";
        }
        switch (token) {
          case "b":
          case "bb":
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "abbreviated",
              context: "formatting"
            });
          case "bbb":
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "abbreviated",
              context: "formatting"
            }).toLowerCase();
          case "bbbbb":
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "narrow",
              context: "formatting"
            });
          case "bbbb":
          default:
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "wide",
              context: "formatting"
            });
        }
      },
      // in the morning, in the afternoon, in the evening, at night
      B: function(date, token, localize) {
        const hours = date.getHours();
        let dayPeriodEnumValue;
        if (hours >= 17) {
          dayPeriodEnumValue = dayPeriodEnum.evening;
        } else if (hours >= 12) {
          dayPeriodEnumValue = dayPeriodEnum.afternoon;
        } else if (hours >= 4) {
          dayPeriodEnumValue = dayPeriodEnum.morning;
        } else {
          dayPeriodEnumValue = dayPeriodEnum.night;
        }
        switch (token) {
          case "B":
          case "BB":
          case "BBB":
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "abbreviated",
              context: "formatting"
            });
          case "BBBBB":
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "narrow",
              context: "formatting"
            });
          case "BBBB":
          default:
            return localize.dayPeriod(dayPeriodEnumValue, {
              width: "wide",
              context: "formatting"
            });
        }
      },
      // Hour [1-12]
      h: function(date, token, localize) {
        if (token === "ho") {
          let hours = date.getHours() % 12;
          if (hours === 0) hours = 12;
          return localize.ordinalNumber(hours, { unit: "hour" });
        }
        return _index7.lightFormatters.h(date, token);
      },
      // Hour [0-23]
      H: function(date, token, localize) {
        if (token === "Ho") {
          return localize.ordinalNumber(date.getHours(), { unit: "hour" });
        }
        return _index7.lightFormatters.H(date, token);
      },
      // Hour [0-11]
      K: function(date, token, localize) {
        const hours = date.getHours() % 12;
        if (token === "Ko") {
          return localize.ordinalNumber(hours, { unit: "hour" });
        }
        return (0, _index6.addLeadingZeros)(hours, token.length);
      },
      // Hour [1-24]
      k: function(date, token, localize) {
        let hours = date.getHours();
        if (hours === 0) hours = 24;
        if (token === "ko") {
          return localize.ordinalNumber(hours, { unit: "hour" });
        }
        return (0, _index6.addLeadingZeros)(hours, token.length);
      },
      // Minute
      m: function(date, token, localize) {
        if (token === "mo") {
          return localize.ordinalNumber(date.getMinutes(), { unit: "minute" });
        }
        return _index7.lightFormatters.m(date, token);
      },
      // Second
      s: function(date, token, localize) {
        if (token === "so") {
          return localize.ordinalNumber(date.getSeconds(), { unit: "second" });
        }
        return _index7.lightFormatters.s(date, token);
      },
      // Fraction of second
      S: function(date, token) {
        return _index7.lightFormatters.S(date, token);
      },
      // Timezone (ISO-8601. If offset is 0, output is always `'Z'`)
      X: function(date, token, _localize) {
        const timezoneOffset = date.getTimezoneOffset();
        if (timezoneOffset === 0) {
          return "Z";
        }
        switch (token) {
          // Hours and optional minutes
          case "X":
            return formatTimezoneWithOptionalMinutes(timezoneOffset);
          // Hours, minutes and optional seconds without `:` delimiter
          // Note: neither ISO-8601 nor JavaScript supports seconds in timezone offsets
          // so this token always has the same output as `XX`
          case "XXXX":
          case "XX":
            return formatTimezone(timezoneOffset);
          // Hours, minutes and optional seconds with `:` delimiter
          // Note: neither ISO-8601 nor JavaScript supports seconds in timezone offsets
          // so this token always has the same output as `XXX`
          case "XXXXX":
          case "XXX":
          // Hours and minutes with `:` delimiter
          default:
            return formatTimezone(timezoneOffset, ":");
        }
      },
      // Timezone (ISO-8601. If offset is 0, output is `'+00:00'` or equivalent)
      x: function(date, token, _localize) {
        const timezoneOffset = date.getTimezoneOffset();
        switch (token) {
          // Hours and optional minutes
          case "x":
            return formatTimezoneWithOptionalMinutes(timezoneOffset);
          // Hours, minutes and optional seconds without `:` delimiter
          // Note: neither ISO-8601 nor JavaScript supports seconds in timezone offsets
          // so this token always has the same output as `xx`
          case "xxxx":
          case "xx":
            return formatTimezone(timezoneOffset);
          // Hours, minutes and optional seconds with `:` delimiter
          // Note: neither ISO-8601 nor JavaScript supports seconds in timezone offsets
          // so this token always has the same output as `xxx`
          case "xxxxx":
          case "xxx":
          // Hours and minutes with `:` delimiter
          default:
            return formatTimezone(timezoneOffset, ":");
        }
      },
      // Timezone (GMT)
      O: function(date, token, _localize) {
        const timezoneOffset = date.getTimezoneOffset();
        switch (token) {
          // Short
          case "O":
          case "OO":
          case "OOO":
            return "GMT" + formatTimezoneShort(timezoneOffset, ":");
          // Long
          case "OOOO":
          default:
            return "GMT" + formatTimezone(timezoneOffset, ":");
        }
      },
      // Timezone (specific non-location)
      z: function(date, token, _localize) {
        const timezoneOffset = date.getTimezoneOffset();
        switch (token) {
          // Short
          case "z":
          case "zz":
          case "zzz":
            return "GMT" + formatTimezoneShort(timezoneOffset, ":");
          // Long
          case "zzzz":
          default:
            return "GMT" + formatTimezone(timezoneOffset, ":");
        }
      },
      // Seconds timestamp
      t: function(date, token, _localize) {
        const timestamp = Math.trunc(+date / 1e3);
        return (0, _index6.addLeadingZeros)(timestamp, token.length);
      },
      // Milliseconds timestamp
      T: function(date, token, _localize) {
        return (0, _index6.addLeadingZeros)(+date, token.length);
      }
    };
    function formatTimezoneShort(offset, delimiter = "") {
      const sign = offset > 0 ? "-" : "+";
      const absOffset = Math.abs(offset);
      const hours = Math.trunc(absOffset / 60);
      const minutes = absOffset % 60;
      if (minutes === 0) {
        return sign + String(hours);
      }
      return sign + String(hours) + delimiter + (0, _index6.addLeadingZeros)(minutes, 2);
    }
    function formatTimezoneWithOptionalMinutes(offset, delimiter) {
      if (offset % 60 === 0) {
        const sign = offset > 0 ? "-" : "+";
        return sign + (0, _index6.addLeadingZeros)(Math.abs(offset) / 60, 2);
      }
      return formatTimezone(offset, delimiter);
    }
    function formatTimezone(offset, delimiter = "") {
      const sign = offset > 0 ? "-" : "+";
      const absOffset = Math.abs(offset);
      const hours = (0, _index6.addLeadingZeros)(Math.trunc(absOffset / 60), 2);
      const minutes = (0, _index6.addLeadingZeros)(absOffset % 60, 2);
      return sign + hours + delimiter + minutes;
    }
  }
});

// node_modules/date-fns/_lib/format/longFormatters.cjs
var require_longFormatters = __commonJS({
  "node_modules/date-fns/_lib/format/longFormatters.cjs"(exports2) {
    "use strict";
    exports2.longFormatters = void 0;
    var dateLongFormatter = (pattern, formatLong) => {
      switch (pattern) {
        case "P":
          return formatLong.date({ width: "short" });
        case "PP":
          return formatLong.date({ width: "medium" });
        case "PPP":
          return formatLong.date({ width: "long" });
        case "PPPP":
        default:
          return formatLong.date({ width: "full" });
      }
    };
    var timeLongFormatter = (pattern, formatLong) => {
      switch (pattern) {
        case "p":
          return formatLong.time({ width: "short" });
        case "pp":
          return formatLong.time({ width: "medium" });
        case "ppp":
          return formatLong.time({ width: "long" });
        case "pppp":
        default:
          return formatLong.time({ width: "full" });
      }
    };
    var dateTimeLongFormatter = (pattern, formatLong) => {
      const matchResult = pattern.match(/(P+)(p+)?/) || [];
      const datePattern = matchResult[1];
      const timePattern = matchResult[2];
      if (!timePattern) {
        return dateLongFormatter(pattern, formatLong);
      }
      let dateTimeFormat;
      switch (datePattern) {
        case "P":
          dateTimeFormat = formatLong.dateTime({ width: "short" });
          break;
        case "PP":
          dateTimeFormat = formatLong.dateTime({ width: "medium" });
          break;
        case "PPP":
          dateTimeFormat = formatLong.dateTime({ width: "long" });
          break;
        case "PPPP":
        default:
          dateTimeFormat = formatLong.dateTime({ width: "full" });
          break;
      }
      return dateTimeFormat.replace("{{date}}", dateLongFormatter(datePattern, formatLong)).replace("{{time}}", timeLongFormatter(timePattern, formatLong));
    };
    var longFormatters = exports2.longFormatters = {
      p: timeLongFormatter,
      P: dateTimeLongFormatter
    };
  }
});

// node_modules/date-fns/_lib/protectedTokens.cjs
var require_protectedTokens = __commonJS({
  "node_modules/date-fns/_lib/protectedTokens.cjs"(exports2) {
    "use strict";
    exports2.isProtectedDayOfYearToken = isProtectedDayOfYearToken;
    exports2.isProtectedWeekYearToken = isProtectedWeekYearToken;
    exports2.warnOrThrowProtectedError = warnOrThrowProtectedError;
    var dayOfYearTokenRE = /^D+$/;
    var weekYearTokenRE = /^Y+$/;
    var throwTokens = ["D", "DD", "YY", "YYYY"];
    function isProtectedDayOfYearToken(token) {
      return dayOfYearTokenRE.test(token);
    }
    function isProtectedWeekYearToken(token) {
      return weekYearTokenRE.test(token);
    }
    function warnOrThrowProtectedError(token, format, input) {
      const _message = message(token, format, input);
      console.warn(_message);
      if (throwTokens.includes(token)) throw new RangeError(_message);
    }
    function message(token, format, input) {
      const subject = token[0] === "Y" ? "years" : "days of the month";
      return `Use \`${token.toLowerCase()}\` instead of \`${token}\` (in \`${format}\`) for formatting ${subject} to the input \`${input}\`; see: https://github.com/date-fns/date-fns/blob/master/docs/unicodeTokens.md`;
    }
  }
});

// node_modules/date-fns/isDate.cjs
var require_isDate = __commonJS({
  "node_modules/date-fns/isDate.cjs"(exports2) {
    "use strict";
    exports2.isDate = isDate;
    function isDate(value) {
      return value instanceof Date || typeof value === "object" && Object.prototype.toString.call(value) === "[object Date]";
    }
  }
});

// node_modules/date-fns/isValid.cjs
var require_isValid = __commonJS({
  "node_modules/date-fns/isValid.cjs"(exports2) {
    "use strict";
    exports2.isValid = isValid;
    var _index = require_isDate();
    var _index2 = require_toDate();
    function isValid(date) {
      return !(!(0, _index.isDate)(date) && typeof date !== "number" || isNaN(+(0, _index2.toDate)(date)));
    }
  }
});

// node_modules/date-fns/format.cjs
var require_format = __commonJS({
  "node_modules/date-fns/format.cjs"(exports2) {
    "use strict";
    exports2.format = exports2.formatDate = format;
    Object.defineProperty(exports2, "formatters", {
      enumerable: true,
      get: function() {
        return _index3.formatters;
      }
    });
    Object.defineProperty(exports2, "longFormatters", {
      enumerable: true,
      get: function() {
        return _index4.longFormatters;
      }
    });
    var _index = require_defaultLocale();
    var _index2 = require_defaultOptions();
    var _index3 = require_formatters();
    var _index4 = require_longFormatters();
    var _index5 = require_protectedTokens();
    var _index6 = require_isValid();
    var _index7 = require_toDate();
    var formattingTokensRegExp = /[yYQqMLwIdDecihHKkms]o|(\w)\1*|''|'(''|[^'])+('|$)|./g;
    var longFormattingTokensRegExp = /P+p+|P+|p+|''|'(''|[^'])+('|$)|./g;
    var escapedStringRegExp = /^'([^]*?)'?$/;
    var doubleQuoteRegExp = /''/g;
    var unescapedLatinCharacterRegExp = /[a-zA-Z]/;
    function format(date, formatStr, options) {
      const defaultOptions = (0, _index2.getDefaultOptions)();
      const locale = options?.locale ?? defaultOptions.locale ?? _index.defaultLocale;
      const firstWeekContainsDate = options?.firstWeekContainsDate ?? options?.locale?.options?.firstWeekContainsDate ?? defaultOptions.firstWeekContainsDate ?? defaultOptions.locale?.options?.firstWeekContainsDate ?? 1;
      const weekStartsOn = options?.weekStartsOn ?? options?.locale?.options?.weekStartsOn ?? defaultOptions.weekStartsOn ?? defaultOptions.locale?.options?.weekStartsOn ?? 0;
      const originalDate = (0, _index7.toDate)(date, options?.in);
      if (!(0, _index6.isValid)(originalDate)) {
        throw new RangeError("Invalid time value");
      }
      let parts = formatStr.match(longFormattingTokensRegExp).map((substring) => {
        const firstCharacter = substring[0];
        if (firstCharacter === "p" || firstCharacter === "P") {
          const longFormatter = _index4.longFormatters[firstCharacter];
          return longFormatter(substring, locale.formatLong);
        }
        return substring;
      }).join("").match(formattingTokensRegExp).map((substring) => {
        if (substring === "''") {
          return { isToken: false, value: "'" };
        }
        const firstCharacter = substring[0];
        if (firstCharacter === "'") {
          return { isToken: false, value: cleanEscapedString(substring) };
        }
        if (_index3.formatters[firstCharacter]) {
          return { isToken: true, value: substring };
        }
        if (firstCharacter.match(unescapedLatinCharacterRegExp)) {
          throw new RangeError(
            "Format string contains an unescaped latin alphabet character `" + firstCharacter + "`"
          );
        }
        return { isToken: false, value: substring };
      });
      if (locale.localize.preprocessor) {
        parts = locale.localize.preprocessor(originalDate, parts);
      }
      const formatterOptions = {
        firstWeekContainsDate,
        weekStartsOn,
        locale
      };
      return parts.map((part) => {
        if (!part.isToken) return part.value;
        const token = part.value;
        if (!options?.useAdditionalWeekYearTokens && (0, _index5.isProtectedWeekYearToken)(token) || !options?.useAdditionalDayOfYearTokens && (0, _index5.isProtectedDayOfYearToken)(token)) {
          (0, _index5.warnOrThrowProtectedError)(token, formatStr, String(date));
        }
        const formatter = _index3.formatters[token[0]];
        return formatter(originalDate, token, locale.localize, formatterOptions);
      }).join("");
    }
    function cleanEscapedString(input) {
      const matched = input.match(escapedStringRegExp);
      if (!matched) {
        return input;
      }
      return matched[1].replace(doubleQuoteRegExp, "'");
    }
  }
});

// node_modules/date-fns/parseISO.cjs
var require_parseISO = __commonJS({
  "node_modules/date-fns/parseISO.cjs"(exports2) {
    "use strict";
    exports2.parseISO = parseISO;
    var _index = require_constants();
    var _index2 = require_constructFrom();
    var _index3 = require_toDate();
    function parseISO(argument, options) {
      const invalidDate = () => (0, _index2.constructFrom)(options?.in, NaN);
      const additionalDigits = options?.additionalDigits ?? 2;
      const dateStrings = splitDateString(argument);
      let date;
      if (dateStrings.date) {
        const parseYearResult = parseYear(dateStrings.date, additionalDigits);
        date = parseDate(parseYearResult.restDateString, parseYearResult.year);
      }
      if (!date || isNaN(+date)) return invalidDate();
      const timestamp = +date;
      let time = 0;
      let offset;
      if (dateStrings.time) {
        time = parseTime(dateStrings.time);
        if (isNaN(time)) return invalidDate();
      }
      if (dateStrings.timezone) {
        offset = parseTimezone(dateStrings.timezone);
        if (isNaN(offset)) return invalidDate();
      } else {
        const tmpDate = new Date(timestamp + time);
        const result = (0, _index3.toDate)(0, options?.in);
        result.setFullYear(
          tmpDate.getUTCFullYear(),
          tmpDate.getUTCMonth(),
          tmpDate.getUTCDate()
        );
        result.setHours(
          tmpDate.getUTCHours(),
          tmpDate.getUTCMinutes(),
          tmpDate.getUTCSeconds(),
          tmpDate.getUTCMilliseconds()
        );
        return result;
      }
      return (0, _index3.toDate)(timestamp + time + offset, options?.in);
    }
    var patterns = {
      dateTimeDelimiter: /[T ]/,
      timeZoneDelimiter: /[Z ]/i,
      timezone: /([Z+-].*)$/
    };
    var dateRegex = /^-?(?:(\d{3})|(\d{2})(?:-?(\d{2}))?|W(\d{2})(?:-?(\d{1}))?|)$/;
    var timeRegex = /^(\d{2}(?:[.,]\d*)?)(?::?(\d{2}(?:[.,]\d*)?))?(?::?(\d{2}(?:[.,]\d*)?))?$/;
    var timezoneRegex = /^([+-])(\d{2})(?::?(\d{2}))?$/;
    function splitDateString(dateString) {
      const dateStrings = {};
      const array = dateString.split(patterns.dateTimeDelimiter);
      let timeString;
      if (array.length > 2) {
        return dateStrings;
      }
      if (/:/.test(array[0])) {
        timeString = array[0];
      } else {
        dateStrings.date = array[0];
        timeString = array[1];
        if (patterns.timeZoneDelimiter.test(dateStrings.date)) {
          dateStrings.date = dateString.split(patterns.timeZoneDelimiter)[0];
          timeString = dateString.substr(
            dateStrings.date.length,
            dateString.length
          );
        }
      }
      if (timeString) {
        const token = patterns.timezone.exec(timeString);
        if (token) {
          dateStrings.time = timeString.replace(token[1], "");
          dateStrings.timezone = token[1];
        } else {
          dateStrings.time = timeString;
        }
      }
      return dateStrings;
    }
    function parseYear(dateString, additionalDigits) {
      const regex = new RegExp(
        "^(?:(\\d{4}|[+-]\\d{" + (4 + additionalDigits) + "})|(\\d{2}|[+-]\\d{" + (2 + additionalDigits) + "})$)"
      );
      const captures = dateString.match(regex);
      if (!captures) return { year: NaN, restDateString: "" };
      const year = captures[1] ? parseInt(captures[1]) : null;
      const century = captures[2] ? parseInt(captures[2]) : null;
      return {
        year: century === null ? year : century * 100,
        restDateString: dateString.slice((captures[1] || captures[2]).length)
      };
    }
    function parseDate(dateString, year) {
      if (year === null) return /* @__PURE__ */ new Date(NaN);
      const captures = dateString.match(dateRegex);
      if (!captures) return /* @__PURE__ */ new Date(NaN);
      const isWeekDate = !!captures[4];
      const dayOfYear = parseDateUnit(captures[1]);
      const month = parseDateUnit(captures[2]) - 1;
      const day = parseDateUnit(captures[3]);
      const week = parseDateUnit(captures[4]);
      const dayOfWeek = parseDateUnit(captures[5]) - 1;
      if (isWeekDate) {
        if (!validateWeekDate(year, week, dayOfWeek)) {
          return /* @__PURE__ */ new Date(NaN);
        }
        return dayOfISOWeekYear(year, week, dayOfWeek);
      } else {
        const date = /* @__PURE__ */ new Date(0);
        if (!validateDate(year, month, day) || !validateDayOfYearDate(year, dayOfYear)) {
          return /* @__PURE__ */ new Date(NaN);
        }
        date.setUTCFullYear(year, month, Math.max(dayOfYear, day));
        return date;
      }
    }
    function parseDateUnit(value) {
      return value ? parseInt(value) : 1;
    }
    function parseTime(timeString) {
      const captures = timeString.match(timeRegex);
      if (!captures) return NaN;
      const hours = parseTimeUnit(captures[1]);
      const minutes = parseTimeUnit(captures[2]);
      const seconds = parseTimeUnit(captures[3]);
      if (!validateTime(hours, minutes, seconds)) {
        return NaN;
      }
      return hours * _index.millisecondsInHour + minutes * _index.millisecondsInMinute + seconds * 1e3;
    }
    function parseTimeUnit(value) {
      return value && parseFloat(value.replace(",", ".")) || 0;
    }
    function parseTimezone(timezoneString) {
      if (timezoneString === "Z") return 0;
      const captures = timezoneString.match(timezoneRegex);
      if (!captures) return 0;
      const sign = captures[1] === "+" ? -1 : 1;
      const hours = parseInt(captures[2]);
      const minutes = captures[3] && parseInt(captures[3]) || 0;
      if (!validateTimezone(hours, minutes)) {
        return NaN;
      }
      return sign * (hours * _index.millisecondsInHour + minutes * _index.millisecondsInMinute);
    }
    function dayOfISOWeekYear(isoWeekYear, week, day) {
      const date = /* @__PURE__ */ new Date(0);
      date.setUTCFullYear(isoWeekYear, 0, 4);
      const fourthOfJanuaryDay = date.getUTCDay() || 7;
      const diff = (week - 1) * 7 + day + 1 - fourthOfJanuaryDay;
      date.setUTCDate(date.getUTCDate() + diff);
      return date;
    }
    var daysInMonths = [31, null, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    function isLeapYearIndex(year) {
      return year % 400 === 0 || year % 4 === 0 && year % 100 !== 0;
    }
    function validateDate(year, month, date) {
      return month >= 0 && month <= 11 && date >= 1 && date <= (daysInMonths[month] || (isLeapYearIndex(year) ? 29 : 28));
    }
    function validateDayOfYearDate(year, dayOfYear) {
      return dayOfYear >= 1 && dayOfYear <= (isLeapYearIndex(year) ? 366 : 365);
    }
    function validateWeekDate(_year, week, day) {
      return week >= 1 && week <= 53 && day >= 0 && day <= 6;
    }
    function validateTime(hours, minutes, seconds) {
      if (hours === 24) {
        return minutes === 0 && seconds === 0;
      }
      return seconds >= 0 && seconds < 60 && minutes >= 0 && minutes < 60 && hours >= 0 && hours < 25;
    }
    function validateTimezone(_hours, minutes) {
      return minutes >= 0 && minutes <= 59;
    }
  }
});

// node_modules/date-fns/addDays.cjs
var require_addDays = __commonJS({
  "node_modules/date-fns/addDays.cjs"(exports2) {
    "use strict";
    exports2.addDays = addDays;
    var _index = require_constructFrom();
    var _index2 = require_toDate();
    function addDays(date, amount, options) {
      const _date = (0, _index2.toDate)(date, options?.in);
      if (isNaN(amount)) return (0, _index.constructFrom)(options?.in || date, NaN);
      if (!amount) return _date;
      _date.setDate(_date.getDate() + amount);
      return _date;
    }
  }
});

// node_modules/date-fns/addWeeks.cjs
var require_addWeeks = __commonJS({
  "node_modules/date-fns/addWeeks.cjs"(exports2) {
    "use strict";
    exports2.addWeeks = addWeeks;
    var _index = require_addDays();
    function addWeeks(date, amount, options) {
      return (0, _index.addDays)(date, amount * 7, options);
    }
  }
});

// node_modules/date-fns/subDays.cjs
var require_subDays = __commonJS({
  "node_modules/date-fns/subDays.cjs"(exports2) {
    "use strict";
    exports2.subDays = subDays;
    var _index = require_addDays();
    function subDays(date, amount, options) {
      return (0, _index.addDays)(date, -amount, options);
    }
  }
});

// node_modules/date-fns/addMilliseconds.cjs
var require_addMilliseconds = __commonJS({
  "node_modules/date-fns/addMilliseconds.cjs"(exports2) {
    "use strict";
    exports2.addMilliseconds = addMilliseconds;
    var _index = require_constructFrom();
    var _index2 = require_toDate();
    function addMilliseconds(date, amount, options) {
      return (0, _index.constructFrom)(
        options?.in || date,
        +(0, _index2.toDate)(date) + amount
      );
    }
  }
});

// node_modules/date-fns/addHours.cjs
var require_addHours = __commonJS({
  "node_modules/date-fns/addHours.cjs"(exports2) {
    "use strict";
    exports2.addHours = addHours;
    var _index = require_addMilliseconds();
    var _index2 = require_constants();
    function addHours(date, amount, options) {
      return (0, _index.addMilliseconds)(
        date,
        amount * _index2.millisecondsInHour,
        options
      );
    }
  }
});

// node_modules/date-fns/subHours.cjs
var require_subHours = __commonJS({
  "node_modules/date-fns/subHours.cjs"(exports2) {
    "use strict";
    exports2.subHours = subHours;
    var _index = require_addHours();
    function subHours(date, amount, options) {
      return (0, _index.addHours)(date, -amount, options);
    }
  }
});

// node_modules/date-fns/startOfSecond.cjs
var require_startOfSecond = __commonJS({
  "node_modules/date-fns/startOfSecond.cjs"(exports2) {
    "use strict";
    exports2.startOfSecond = startOfSecond;
    var _index = require_toDate();
    function startOfSecond(date, options) {
      const date_ = (0, _index.toDate)(date, options?.in);
      date_.setMilliseconds(0);
      return date_;
    }
  }
});

// node_modules/date-fns/startOfToday.cjs
var require_startOfToday = __commonJS({
  "node_modules/date-fns/startOfToday.cjs"(exports2) {
    "use strict";
    exports2.startOfToday = startOfToday;
    var _index = require_startOfDay();
    function startOfToday(options) {
      return (0, _index.startOfDay)(Date.now(), options);
    }
  }
});

// node_modules/date-fns/_lib/getRoundingMethod.cjs
var require_getRoundingMethod = __commonJS({
  "node_modules/date-fns/_lib/getRoundingMethod.cjs"(exports2) {
    "use strict";
    exports2.getRoundingMethod = getRoundingMethod;
    function getRoundingMethod(method) {
      return (number) => {
        const round = method ? Math[method] : Math.trunc;
        const result = round(number);
        return result === 0 ? 0 : result;
      };
    }
  }
});

// node_modules/date-fns/differenceInMilliseconds.cjs
var require_differenceInMilliseconds = __commonJS({
  "node_modules/date-fns/differenceInMilliseconds.cjs"(exports2) {
    "use strict";
    exports2.differenceInMilliseconds = differenceInMilliseconds;
    var _index = require_toDate();
    function differenceInMilliseconds(laterDate, earlierDate) {
      return +(0, _index.toDate)(laterDate) - +(0, _index.toDate)(earlierDate);
    }
  }
});

// node_modules/date-fns/differenceInSeconds.cjs
var require_differenceInSeconds = __commonJS({
  "node_modules/date-fns/differenceInSeconds.cjs"(exports2) {
    "use strict";
    exports2.differenceInSeconds = differenceInSeconds;
    var _index = require_getRoundingMethod();
    var _index2 = require_differenceInMilliseconds();
    function differenceInSeconds(laterDate, earlierDate, options) {
      const diff = (0, _index2.differenceInMilliseconds)(laterDate, earlierDate) / 1e3;
      return (0, _index.getRoundingMethod)(options?.roundingMethod)(diff);
    }
  }
});

// package.json
var require_package = __commonJS({
  "package.json"(exports2, module2) {
    module2.exports = {
      name: "obsidian-otask",
      version: "0.1.0",
      private: true,
      description: "otask: task tracking for people and AI agents inside Obsidian (plugin + CLI)",
      license: "MIT",
      engines: {
        node: ">=18"
      },
      scripts: {
        build: "node esbuild.config.mjs",
        dev: "node esbuild.config.mjs --watch",
        check: "node --check dist/otask.js && node --check dist/main.js"
      },
      dependencies: {
        commander: "^15.1.0",
        "date-fns": "^4.4.0",
        "js-yaml": "^4.3.3",
        "proper-lockfile": "^4.1.2",
        "write-file-atomic": "^8.0.0"
      },
      devDependencies: {
        esbuild: "^0.28.2"
      }
    };
  }
});

// src/otask.js
var require_otask = __commonJS({
  "src/otask.js"(exports2, module2) {
    "use strict";
    var fs2 = require("fs");
    var path3 = require("path");
    var os = require("os");
    var crypto = require("crypto");
    var childProcess2 = require("child_process");
    var yaml = require_js_yaml();
    var { Command: Command2, Option: Option2, CommanderError: CommanderError2, InvalidArgumentError: InvalidArgumentError2 } = (init_commander(), __toCommonJS(commander_exports));
    var lockfile = require_proper_lockfile();
    var writeFileAtomic = require_lib();
    var { format } = require_format();
    var { parseISO } = require_parseISO();
    var { isValid } = require_isValid();
    var { addDays } = require_addDays();
    var { addWeeks } = require_addWeeks();
    var { subDays } = require_subDays();
    var { subHours } = require_subHours();
    var { startOfSecond } = require_startOfSecond();
    var { startOfToday } = require_startOfToday();
    var { differenceInSeconds } = require_differenceInSeconds();
    var VERSION = require_package().version;
    var DOC = "obsidian-tasks: an Obsidian-backed task tracker (a Jira-like layer) for humans and AI agents.\n\nEvery read and write of the task vault goes through this script. Project and task notes are the data; every view (boards, tables, overviews, dashboards) is an Obsidian Base over them, so views stay current without regenerating anything. Run `obsidian-tasks --help` or `obsidian-tasks <command> --help`.";
    var STATUSES2 = ["todo", "in-progress", "review", "blocked", "done", "cancelled"];
    var CLOSED = /* @__PURE__ */ new Set(["done", "cancelled"]);
    var STATUS_ALIASES = {
      open: "todo",
      backlog: "todo",
      "to-do": "todo",
      to_do: "todo",
      new: "todo",
      doing: "in-progress",
      wip: "in-progress",
      progress: "in-progress",
      inprogress: "in-progress",
      in_progress: "in-progress",
      started: "in-progress",
      "in-review": "review",
      qa: "review",
      closed: "done",
      complete: "done",
      completed: "done",
      resolved: "done",
      canceled: "cancelled",
      wontfix: "cancelled"
    };
    var PRIORITIES2 = ["P0", "P1", "P2", "P3"];
    var PRIO_ALIASES = {
      critical: "P0",
      urgent: "P0",
      highest: "P0",
      high: "P1",
      medium: "P2",
      normal: "P2",
      low: "P3",
      lowest: "P3"
    };
    var PRIO_ICON = { P0: "🔥", P1: "⏫", P2: "🔼", P3: "🔽" };
    var TYPES2 = ["task", "feature", "bug", "chore", "research", "docs", "epic"];
    var TASK_KEYS = [
      "id",
      "title",
      "project",
      "type",
      "status",
      "priority",
      "assignee",
      "labels",
      "parent",
      "depends_on",
      "due",
      "estimate",
      "claimed_by",
      "claimed_at",
      "handoff_from",
      "handoff_to",
      "handoff_at",
      "created_by",
      "created",
      "updated",
      "started",
      "completed",
      "tags"
    ];
    var PROPERTY_TYPES = {
      id: "text",
      title: "text",
      project: "text",
      type: "text",
      status: "text",
      priority: "text",
      assignee: "text",
      labels: "multitext",
      parent: "text",
      depends_on: "multitext",
      due: "date",
      estimate: "text",
      claimed_by: "text",
      claimed_at: "datetime",
      handoff_from: "text",
      handoff_to: "text",
      handoff_at: "datetime",
      created_by: "text",
      created: "datetime",
      updated: "datetime",
      started: "datetime",
      completed: "datetime"
    };
    var AGENT_TAG = "agent";
    var KIND_ICON = { agent: "🤖", human: "👤" };
    var STALE_CLAIM_HOURS = 24;
    var STALE_WORK_HOURS = 48;
    var AUTO_START = "<!-- otask:auto:start -->";
    var AUTO_END = "<!-- otask:auto:end -->";
    var GEN_NOTE = "> [!note] Generated by `otask`. Edits here are overwritten.";
    var GEN_BASE = "# Generated by otask. Edits are overwritten on the next rebuild.\n";
    var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
    var DATETIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/;
    var KEY_RE = /^[A-Z][A-Z0-9]{1,9}$/;
    var ID_RE = /^([A-Z][A-Z0-9]{1,9})-(\d+)$/;
    var LABEL_RE = /^[\p{L}\p{N}_][\p{L}\p{N}_-]*(\/[\p{L}\p{N}_][\p{L}\p{N}_-]*)*$/u;
    var NAME_RE = /^[\p{L}\p{N}_.-]+$/u;
    var PLUGIN_ID = "otask";
    var OLD_CSS_NAME = "otask-kanban";
    var LOCK_STALE_MS = 6e4;
    var OtaskError = class extends Error {
    };
    function die(msg) {
      throw new OtaskError(msg);
    }
    var WS = "\\t\\n\\x0b\\x0c\\r\\x1c-\\x1f \\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";
    var WS_RUN_RE = new RegExp(`[${WS}]+`, "g");
    var WS_LEAD_RE = new RegExp(`^[${WS}]+`);
    var WS_TRAIL_RE = new RegExp(`[${WS}]+$`);
    function strip(s) {
      return s.replace(WS_LEAD_RE, "").replace(WS_TRAIL_RE, "");
    }
    function rstrip(s) {
      return s.replace(WS_TRAIL_RE, "");
    }
    function stripChars(s, chars, left = true, right = true) {
      let a = 0;
      let b = s.length;
      if (left) while (a < b && chars.includes(s[a])) a++;
      if (right) while (b > a && chars.includes(s[b - 1])) b--;
      return s.slice(a, b);
    }
    function splitlines(s) {
      if (!s) return [];
      const BR = /\r\n|[\n\r\x0b\x0c\x1c\x1d\x1e\x85\u2028\u2029]/;
      const parts = s.split(BR);
      if (new RegExp(`(?:${BR.source})$`).test(s)) parts.pop();
      return parts;
    }
    function truthy(v) {
      if (v === null || v === void 0 || v === false || v === 0 || v === "") return false;
      if (typeof v === "number" && Number.isNaN(v)) return true;
      if (Array.isArray(v)) return v.length > 0;
      if (v instanceof Map) return v.size > 0;
      if (typeof v === "object") return Object.keys(v).length > 0;
      return true;
    }
    var isDict = (v) => v !== null && typeof v === "object" && !Array.isArray(v) && !(v instanceof PyFloat);
    var PyFloat = class {
      constructor(v) {
        this.v = v;
      }
    };
    function floatRepr(x) {
      if (Number.isNaN(x)) return "nan";
      if (!Number.isFinite(x)) return x > 0 ? "inf" : "-inf";
      if (x === 0) return Object.is(x, -0) ? "-0.0" : "0.0";
      const ax = Math.abs(x);
      if (ax >= 1e16 || ax < 1e-4) {
        let [m, e] = x.toExponential().split("e");
        const n = Number(e);
        return `${m}e${n < 0 ? "-" : "+"}${String(Math.abs(n)).padStart(2, "0")}`;
      }
      const s = String(x);
      return /[.e]/.test(s) ? s : s + ".0";
    }
    function round1(x) {
      if (Number.isInteger(x * 4) && !Number.isInteger(x * 2)) {
        const t = x * 10;
        const lo = Math.floor(t);
        const hi = lo + 1;
        return (lo % 2 === 0 ? lo : hi) / 10;
      }
      return Number(x.toFixed(1));
    }
    function fmt1(x) {
      const r = round1(x);
      return r.toFixed(1);
    }
    function reprStr(s) {
      const q = s.includes("'") && !s.includes('"') ? '"' : "'";
      let out = q;
      for (const ch of s) {
        const c = ch.codePointAt(0);
        if (ch === q || ch === "\\") out += "\\" + ch;
        else if (ch === "	") out += "\\t";
        else if (ch === "\n") out += "\\n";
        else if (ch === "\r") out += "\\r";
        else if (c < 32 || c === 127) out += "\\x" + c.toString(16).padStart(2, "0");
        else if (c > 127 && ch !== " " && /[\p{Cc}\p{Cf}\p{Cs}\p{Co}\p{Cn}\p{Zl}\p{Zp}\p{Zs}]/u.test(ch)) {
          if (c <= 255) out += "\\x" + c.toString(16).padStart(2, "0");
          else if (c <= 65535) out += "\\u" + c.toString(16).padStart(4, "0");
          else out += "\\U" + c.toString(16).padStart(8, "0");
        } else out += ch;
      }
      return out + q;
    }
    function repr(v) {
      return typeof v === "string" ? reprStr(v) : pystr(v);
    }
    function pystr(v) {
      if (v === null || v === void 0) return "None";
      if (v === true) return "True";
      if (v === false) return "False";
      if (typeof v === "number") return Number.isInteger(v) && Math.abs(v) < 1e16 ? String(v) : floatRepr(v);
      if (v instanceof PyFloat) return floatRepr(v.v);
      if (typeof v === "string") return v;
      if (Array.isArray(v)) return "[" + v.map(repr).join(", ") + "]";
      if (typeof v === "object") return "{" + Object.entries(v).map(([k, x]) => `${repr(k)}: ${repr(x)}`).join(", ") + "}";
      return String(v);
    }
    var cpLen = (s) => Array.from(s).length;
    function ljust(v, n) {
      const s = pystr(v);
      const l = cpLen(s);
      return l >= n ? s : s + " ".repeat(n - l);
    }
    function cpSlice(s, a, b) {
      return Array.from(s).slice(a, b).join("");
    }
    function cmpStr(a, b) {
      if (a === b) return 0;
      const n = Math.min(a.length, b.length);
      for (let i = 0; i < n; i++) {
        const x = a.charCodeAt(i);
        const y = b.charCodeAt(i);
        if (x !== y) {
          const sx = x >= 55296 && x <= 57343;
          const sy = y >= 55296 && y <= 57343;
          if (sx || sy) return a.codePointAt(i) < b.codePointAt(i) ? -1 : 1;
          return x < y ? -1 : 1;
        }
      }
      return a.length < b.length ? -1 : 1;
    }
    function cmpTuple(a, b) {
      for (let i = 0; i < Math.min(a.length, b.length); i++) {
        const x = a[i];
        const y = b[i];
        const c = typeof x === "string" ? cmpStr(x, y) : x < y ? -1 : x > y ? 1 : 0;
        if (c) return c;
      }
      return a.length - b.length;
    }
    var sortedBy = (arr, keyf, reverse = false) => {
      const withKeys = arr.map((x, i) => [keyf(x), i, x]);
      withKeys.sort((p, q) => (reverse ? -cmpTuple(p[0], q[0]) : cmpTuple(p[0], q[0])) || p[1] - q[1]);
      return withKeys.map((p) => p[2]);
    };
    var sortedStrs = (arr) => [...arr].sort(cmpStr);
    function jsonStr(s, ensureAscii) {
      let out = '"';
      for (const ch of s) {
        const c = ch.codePointAt(0);
        if (ch === '"') out += '\\"';
        else if (ch === "\\") out += "\\\\";
        else if (ch === "\n") out += "\\n";
        else if (ch === "\r") out += "\\r";
        else if (ch === "	") out += "\\t";
        else if (ch === "\b") out += "\\b";
        else if (ch === "\f") out += "\\f";
        else if (c < 32) out += "\\u" + c.toString(16).padStart(4, "0");
        else if (ensureAscii && c > 126) {
          if (c > 65535) {
            const v = c - 65536;
            out += "\\u" + (55296 + (v >> 10)).toString(16) + "\\u" + (56320 + (v & 1023)).toString(16);
          } else out += "\\u" + c.toString(16).padStart(4, "0");
        } else out += ch;
      }
      return out + '"';
    }
    function pyJson(v, { indent = null, ensureAscii = true, sortKeys = false } = {}, level = 0) {
      const opts = { indent, ensureAscii, sortKeys };
      if (v === null || v === void 0) return "null";
      if (v === true) return "true";
      if (v === false) return "false";
      if (v instanceof PyFloat || typeof v === "number") {
        const x = v instanceof PyFloat ? v.v : v;
        if (Number.isNaN(x)) return "NaN";
        if (!Number.isFinite(x)) return x > 0 ? "Infinity" : "-Infinity";
        return v instanceof PyFloat || !Number.isInteger(x) ? floatRepr(x) : String(x);
      }
      if (typeof v === "string") return jsonStr(v, ensureAscii);
      let items;
      let open;
      let close;
      if (Array.isArray(v)) {
        items = v.map((x) => pyJson(x, opts, level + 1));
        open = "[";
        close = "]";
      } else {
        let ents = v instanceof Map ? [...v.entries()] : Object.entries(v);
        if (sortKeys) ents = sortedBy(ents, (e) => [String(e[0])]);
        items = ents.map(([k, x]) => `${jsonStr(String(k), ensureAscii)}: ${pyJson(x, opts, level + 1)}`);
        open = "{";
        close = "}";
      }
      if (!items.length) return open + close;
      if (indent === null) return open + items.join(", ") + close;
      const pad = " ".repeat(indent * (level + 1));
      return open + "\n" + pad + items.join(",\n" + pad) + "\n" + " ".repeat(indent * level) + close;
    }
    var YAML_LOAD = { schema: yaml.CORE_SCHEMA, json: true };
    var YAML_DUMP = { lineWidth: -1, noRefs: true, quotingType: "'", noArrayIndent: true };
    var yamlLoad = (text) => yaml.load(text, YAML_LOAD);
    var yamlDump = (v) => yaml.dump(v, YAML_DUMP);
    function yamlFlowScalar(s) {
      const one = (extra) => yaml.dump([s], { ...YAML_DUMP, flowLevel: 0, ...extra }).trim().slice(1, -1);
      const out = one({});
      if (!/^['"]/.test(out) && (/[:?]/.test(s) || s.startsWith("..."))) return one({ forceQuotes: true });
      return out;
    }
    var p2 = (n) => String(n).padStart(2, "0");
    var now = () => startOfSecond(/* @__PURE__ */ new Date());
    var fmtDate = (d) => format(d, "yyyy-MM-dd");
    var fmtDateTime = (d) => format(d, "yyyy-MM-dd'T'HH:mm:ss");
    var nowIso = () => fmtDateTime(now());
    var stamp = () => format(now(), "yyyy-MM-dd HH:mm");
    function parseDt(v) {
      if (!truthy(v)) return null;
      const s = strip(pystr(v)).replace(" ", "T");
      if (!/^\d{4}-?\d{2}-?\d{2}/.test(s)) return null;
      const d = parseISO(s);
      if (isValid(d)) return d;
      const day = parseISO(s.slice(0, 10));
      return isValid(day) ? day : null;
    }
    function parseDateArg(s) {
      if (s === null || s === void 0) return null;
      s = strip(s).toLowerCase();
      if (["", "none", "clear", "-"].includes(s)) return "";
      const t = startOfToday();
      if (s === "today") return fmtDate(t);
      if (s === "tomorrow") return fmtDate(addDays(t, 1));
      const m = /^\+(\d+)([dw])$/.exec(s);
      if (m) return fmtDate(m[2] === "w" ? addWeeks(t, Number(m[1])) : addDays(t, Number(m[1])));
      if (DATE_RE.test(s) && isValid(parseISO(s))) return s;
      die(`bad date ${reprStr(s)}: use YYYY-MM-DD, today, tomorrow, +3d, +2w or none`);
    }
    function ago(v) {
      const t = v instanceof Date ? v : parseDt(v);
      if (t === null) return "?";
      const sec = differenceInSeconds(now(), t);
      if (sec < 3600) return `${Math.max(Math.floor(sec / 60), 0)}m ago`;
      if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
      return `${Math.floor(sec / 86400)}d ago`;
    }
    var FM_RE = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(\r?\n|$)/;
    var TS_RE = /^([0-9]{4})-([0-9]{1,2})-([0-9]{1,2})(?:[Tt]|[ \t]+)([0-9]{1,2}):([0-9]{2}):([0-9]{2})(?:\.[0-9]*)?(?:[ \t]*(Z|([-+])([0-9]{1,2})(?::([0-9]{2}))?))?$/;
    function normTimestamp(s) {
      const m = TS_RE.exec(s);
      if (!m) return s;
      let out = `${m[1]}-${p2(+m[2])}-${p2(+m[3])}T${p2(+m[4])}:${m[5]}:${m[6]}`;
      if (m[7]) {
        if (!m[8]) out += "+00:00";
        else {
          const neg = m[8] === "-" && (+m[9] || +(m[10] || 0));
          out += `${neg ? "-" : "+"}${p2(+m[9])}:${p2(+(m[10] || 0))}`;
        }
      }
      return out;
    }
    function norm(v) {
      if (typeof v === "string") return normTimestamp(v);
      if (Array.isArray(v)) return v.map(norm);
      if (isDict(v)) {
        const o2 = {};
        for (const [k, x] of Object.entries(v)) o2[k] = norm(x);
        return o2;
      }
      return v;
    }
    function splitFm(text) {
      const m = FM_RE.exec(text);
      if (!m) return [{}, text];
      let data;
      try {
        data = yamlLoad(m[1]);
      } catch (e) {
        if (e instanceof yaml.YAMLException) throw new OtaskError(`invalid YAML frontmatter: ${e.message}`);
        throw e;
      }
      if (!truthy(data) || !isDict(data)) data = {};
      const out = {};
      for (const [k, v] of Object.entries(data)) out[String(k)] = norm(v);
      return [out, text.slice(m[0].length)];
    }
    function yscalar(v) {
      if (v === null || v === void 0 || v === "") return "";
      if (typeof v === "boolean") return v ? "true" : "false";
      if (typeof v === "number" || v instanceof PyFloat) return pystr(v);
      const s = pystr(v);
      if (DATE_RE.test(s) || DATETIME_RE.test(s)) return s;
      return yamlFlowScalar(s);
    }
    function dumpFm(fm, order = []) {
      const keys = [...order.filter((k) => k in fm), ...Object.keys(fm).filter((k) => !order.includes(k))];
      const out = ["---"];
      for (const k of keys) {
        const v = fm[k];
        if (v === null || v === void 0 || v === "") continue;
        if (Array.isArray(v)) {
          if (!v.length) {
            if (k === "labels" || k === "tags") out.push(`${k}: []`);
          } else {
            out.push(`${k}:`);
            for (const x of v) out.push(`  - ${yscalar(x)}`);
          }
        } else if (isDict(v)) {
          out.push(`${k}: ${pyJson(v, { ensureAscii: false })}`);
        } else {
          out.push(`${k}: ${yscalar(v)}`);
        }
      }
      out.push("---");
      return out.join("\n") + "\n";
    }
    function listOf(v) {
      if (v === null || v === void 0 || v === "") return [];
      if (Array.isArray(v)) return v.filter((x) => x !== null && x !== void 0 && strip(pystr(x))).map((x) => strip(pystr(x)));
      return pystr(v).split(",").map(strip).filter((p) => p);
    }
    function unlink(v) {
      let s = strip(truthy(v) ? pystr(v) : "");
      if (s.startsWith("[[") && s.endsWith("]]")) s = s.slice(2, -2);
      s = s.split("|")[0].split("#")[0];
      return strip(s.slice(s.lastIndexOf("/") + 1));
    }
    var wl = (tid) => `[[${tid}]]`;
    var oneLine = (s) => strip(pystr(truthy(s) ? s : "").replace(WS_RUN_RE, " "));
    var FENCE_RE = /^ {0,3}(`{3,}|~{3,})/;
    function sectionHeads(body) {
      const heads = [];
      let fence = null;
      let pos2 = 0;
      for (const l of body.split("\n")) {
        const f = l.match(FENCE_RE);
        if (fence) {
          if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
        } else if (f) {
          fence = f[1];
        } else if (l.startsWith("## ")) {
          heads.push({ at: pos2, end: pos2 + l.length, title: l.slice(3).replace(/[ \t]+$/, "") });
        }
        pos2 += l.length + 1;
      }
      return heads;
    }
    function findSection(body, name) {
      const heads = sectionHeads(body);
      const i = heads.findIndex((h) => h.title === name);
      if (i < 0) return null;
      return [heads[i].end, i + 1 < heads.length ? heads[i + 1].at : body.length];
    }
    function nestHeadings(text) {
      text = pystr(text || "");
      const lines = text.split("\n");
      let fence = null;
      const isHead = [];
      let min = 7;
      lines.forEach((l, i) => {
        const f = l.match(FENCE_RE);
        if (fence) {
          if (f && f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
          return;
        }
        if (f) {
          fence = f[1];
          return;
        }
        const m = l.match(/^(#{1,6})(?=[ \t]|$)/);
        if (m) {
          isHead[i] = m[1].length;
          min = Math.min(min, m[1].length);
        }
      });
      if (min >= 3) return text;
      const shift = 3 - min;
      return lines.map((l, i) => isHead[i] ? "#".repeat(Math.min(6, isHead[i] + shift)) + l.slice(isHead[i]) : l).join("\n");
    }
    function getSection(body, name) {
      const r = findSection(body, name);
      return r ? stripChars(body.slice(r[0], r[1]), "\n") : "";
    }
    function setSection(body, name, content) {
      content = stripChars(content, "\n");
      const block = strip(content) ? "\n\n" + content + "\n\n" : "\n\n";
      const r = findSection(body, name);
      if (!r) return stripChars(body, "\n", false, true) + `

## ${name}` + block;
      return body.slice(0, r[0]) + block + body.slice(r[1]);
    }
    function appendSection(body, name, text) {
      const cur = getSection(body, name);
      return setSection(body, name, strip(cur) ? `${cur}
${text}` : text);
    }
    function putAuto(body, content) {
      const block = `${AUTO_START}
${strip(content)}
${AUTO_END}`;
      if (body.includes(AUTO_START) && body.includes(AUTO_END)) {
        const a = body.indexOf(AUTO_START);
        const b = body.indexOf(AUTO_END) + AUTO_END.length;
        return body.slice(0, a) + block + body.slice(b);
      }
      return block + "\n\n" + stripChars(body, "\n", true, false);
    }
    function readText(p) {
      return fs2.readFileSync(p, "utf8").replace(/\r\n?/g, "\n");
    }
    var isFile = (p) => {
      try {
        return fs2.statSync(p).isFile();
      } catch (e) {
        return false;
      }
    };
    var isDir = (p) => {
      try {
        return fs2.statSync(p).isDirectory();
      } catch (e) {
        return false;
      }
    };
    var exists = (p) => fs2.existsSync(p);
    function listDir(p) {
      try {
        return fs2.readdirSync(p);
      } catch (e) {
        return [];
      }
    }
    function unlinkQuiet(p) {
      try {
        fs2.unlinkSync(p);
      } catch (e) {
        if (e.code !== "ENOENT") throw e;
      }
    }
    function writeIfChanged(p, content, mode = 420) {
      fs2.mkdirSync(path3.dirname(p), { recursive: true });
      if (exists(p) && readText(p) === content) return false;
      writeFileAtomic.sync(p, content, { mode });
      return true;
    }
    function homeDir(ctx) {
      return ctx.env.HOME || ctx.env.USERPROFILE || os.homedir();
    }
    function expanduser(p, ctx) {
      if (p === "~" || p.startsWith("~/") || process.platform === "win32" && p.startsWith("~\\")) return homeDir(ctx) + p.slice(1);
      return p;
    }
    function resolvePath(p, ctx) {
      let abs2 = path3.resolve(ctx.cwd, p);
      const tail = [];
      for (; ; ) {
        try {
          return path3.join(fs2.realpathSync(abs2), ...tail.reverse());
        } catch (e) {
          const parent = path3.dirname(abs2);
          if (parent === abs2) return path3.resolve(ctx.cwd, p);
          tail.push(path3.basename(abs2));
          abs2 = parent;
        }
      }
    }
    var abs = (p, ctx) => path3.resolve(ctx.cwd, p);
    function readInput(v, ctx) {
      if (v === null || v === void 0) return null;
      if (v === "-") {
        let s;
        if (typeof ctx.stdin === "string") s = ctx.stdin;
        else if (typeof ctx.stdin === "function") s = String(ctx.stdin());
        else s = fs2.readFileSync(0, "utf8");
        return s.replace(/\r\n?/g, "\n");
      }
      if (v.startsWith("@") && v.length > 1 && isFile(abs(expanduser(v.slice(1), ctx), ctx))) {
        return readText(abs(expanduser(v.slice(1), ctx), ctx));
      }
      return v;
    }
    var suffixOf = (name) => {
      const i = name.lastIndexOf(".");
      return i > 0 && i < name.length - 1 ? name.slice(i) : "";
    };
    var stemOf = (p) => {
      const name = path3.basename(p);
      return name.slice(0, name.length - suffixOf(name).length);
    };
    function which(name, ctx) {
      const PATH = ctx.env.PATH !== void 0 ? ctx.env.PATH : ctx.env.Path !== void 0 ? ctx.env.Path : "/bin:/usr/bin";
      const exts = process.platform === "win32" ? ["", ...(ctx.env.PATHEXT || ".COM;.EXE;.BAT;.CMD").split(";")] : [""];
      const seen = /* @__PURE__ */ new Set();
      for (const dir of PATH.split(path3.delimiter)) {
        if (seen.has(dir)) continue;
        seen.add(dir);
        for (const ext of exts) {
          const p = path3.join(dir, name + ext);
          try {
            fs2.accessSync(abs(p, ctx), fs2.constants.X_OK);
            if (!fs2.statSync(abs(p, ctx)).isDirectory()) return p;
          } catch (e) {
          }
        }
      }
      return null;
    }
    var Task = class {
      constructor(p, fm, body, archived = false) {
        this.path = p;
        this.fm = fm;
        this.body = body;
        this.archived = archived;
      }
      get id() {
        return pystr(truthy(this.fm.id) ? this.fm.id : stemOf(this.path));
      }
      get key() {
        const id = this.id;
        const i = id.lastIndexOf("-");
        return i < 0 ? id : id.slice(0, i);
      }
      get num() {
        const m = ID_RE.exec(this.id);
        return m ? Number(m[2]) : 0;
      }
      get title() {
        return truthy(this.fm.title) ? pystr(this.fm.title) : "";
      }
      get status() {
        return truthy(this.fm.status) ? pystr(this.fm.status) : "todo";
      }
      get priority() {
        return truthy(this.fm.priority) ? pystr(this.fm.priority) : "P2";
      }
      get type() {
        return truthy(this.fm.type) ? pystr(this.fm.type) : "task";
      }
      get assignee() {
        return truthy(this.fm.assignee) ? pystr(this.fm.assignee) : "";
      }
      get labels() {
        return listOf(this.fm.labels);
      }
      get deps() {
        return listOf(this.fm.depends_on).map(unlink);
      }
      get parent() {
        return truthy(this.fm.parent) ? unlink(this.fm.parent) : "";
      }
      get isOpen() {
        return !CLOSED.has(this.status);
      }
      get(k, d = null) {
        const v = this.fm[k];
        return v === null || v === void 0 || v === "" ? d : v;
      }
      log(agent, msg) {
        this.body = appendSection(this.body, "Log", `- ${stamp()} · ${pystr(agent)} · ${oneLine(msg)}`);
      }
      touch() {
        this.fm.updated = nowIso();
      }
      /** Work meant for an AI agent: marked by the `agent` tag (editable in Obsidian too). */
      get isAgent() {
        return listOf(this.fm.tags).includes(AGENT_TAG);
      }
      get kind() {
        return this.isAgent ? "agent" : "human";
      }
      setKind(agent) {
        if (agent === this.isAgent) return null;
        const tags = listOf(this.fm.tags).filter((x) => x !== AGENT_TAG);
        this.fm.tags = tags.concat(agent ? [AGENT_TAG] : []);
        return `for ${agent ? "human → agent" : "agent → human"}`;
      }
      save() {
        const agent = this.isAgent;
        const userTags = listOf(this.fm.tags).filter((t) => !t.startsWith("otask/") && !t.startsWith("label/") && t !== AGENT_TAG);
        const labels = this.labels;
        this.fm.tags = ["otask/task", ...agent ? [AGENT_TAG] : [], ...labels.map((l) => `label/${l}`), ...userTags];
        this.fm.labels = this.labels;
        const body = stripChars(this.body, "\n", false, true) + "\n";
        writeIfChanged(this.path, dumpFm(this.fm, TASK_KEYS) + body);
      }
      toDict(body = false) {
        const d = {};
        for (const k of TASK_KEYS) {
          const v = this.fm[k];
          if (k !== "tags" && v !== null && v !== void 0 && v !== "") d[k] = v;
        }
        d.parent = this.parent || null;
        d.depends_on = this.deps;
        d.path = this.path;
        d.archived = this.archived;
        if (body) d.body = this.body;
        const out = {};
        for (const [k, v] of Object.entries(d)) {
          if (!(v === null || v === void 0 || v === "" || Array.isArray(v) && !v.length)) out[k] = v;
        }
        out.labels = this.labels;
        out.for = this.kind;
        return out;
      }
      lastHandoff() {
        const sec = getSection(this.body, "Handoff");
        if (!sec.includes("### ")) return "";
        return "### " + strip(sec.slice(sec.lastIndexOf("### ") + 4));
      }
    };
    function configPath(ctx) {
      return expanduser(ctx.env.OTASK_CONFIG !== void 0 ? ctx.env.OTASK_CONFIG : "~/.config/otask/config.yaml", ctx);
    }
    function loadConfig(ctx) {
      const cfg = { vault: null, root: "Tasks", agent: "claude", user: "user", strict_labels: true };
      const p = abs(configPath(ctx), ctx);
      if (exists(p)) {
        let data;
        try {
          data = yamlLoad(readText(p));
        } catch (e) {
          if (e instanceof yaml.YAMLException) die(`invalid config ${configPath(ctx)}: ${e.message}`);
          throw e;
        }
        if (truthy(data)) {
          if (!isDict(data)) die(`invalid config ${configPath(ctx)}: not a mapping`);
          Object.assign(cfg, data);
        }
      }
      for (const [env, k] of [["OTASK_VAULT", "vault"], ["OTASK_ROOT", "root"], ["OTASK_AGENT", "agent"], ["OTASK_USER", "user"]]) {
        if (ctx.env[env]) cfg[k] = ctx.env[env];
      }
      return cfg;
    }
    function obsidianConfigDirs(ctx) {
      const home = homeDir(ctx);
      const dirs = [
        path3.join(home, ".config/obsidian"),
        // Linux (AppImage/deb)
        path3.join(home, ".var/app/md.obsidian.Obsidian/config/obsidian"),
        // Linux flatpak
        path3.join(home, "snap/obsidian/current/.config/obsidian"),
        // Linux snap
        path3.join(home, "Library/Application Support/obsidian")
      ];
      if (ctx.env.APPDATA) dirs.push(path3.join(ctx.env.APPDATA, "obsidian"));
      if (ctx.env.XDG_CONFIG_HOME) dirs.unshift(path3.join(ctx.env.XDG_CONFIG_HOME, "obsidian"));
      return dirs;
    }
    function listVaults(ctx) {
      const seen = /* @__PURE__ */ new Set();
      const out = [];
      for (const d of obsidianConfigDirs(ctx)) {
        let vaults;
        try {
          const data = JSON.parse(fs2.readFileSync(abs(path3.join(d, "obsidian.json"), ctx), "utf8"));
          vaults = isDict(data) && data.vaults !== void 0 ? data.vaults : {};
        } catch (e) {
          continue;
        }
        for (const v of Object.values(vaults || {})) {
          const p = isDict(v) ? v.path : null;
          if (p && !seen.has(p) && isDir(abs(p, ctx))) {
            seen.add(p);
            out.push({ path: p, name: path3.basename(p), open: truthy(v.open) });
          }
        }
      }
      return out;
    }
    function detectVault(ctx) {
      const vs = listVaults(ctx);
      if (vs.length === 1) return vs[0].path;
      const opened = vs.filter((v) => v.open);
      return opened.length === 1 ? opened[0].path : null;
    }
    function pluginEnabled(obs) {
      if (!isFile(path3.join(obs, "plugins", PLUGIN_ID, "manifest.json"))) return false;
      try {
        const on = JSON.parse(fs2.readFileSync(path3.join(obs, "community-plugins.json"), "utf8"));
        return Array.isArray(on) && on.includes(PLUGIN_ID);
      } catch (e) {
        return false;
      }
    }
    function obsidianChecks(vault, ctx) {
      const warn = [];
      const obs = path3.join(vault, ".obsidian");
      if (!isDir(obs)) {
        warn.push(`${vault} has no .obsidian folder yet: open it once as a vault in Obsidian`);
        return warn;
      }
      try {
        const core = JSON.parse(fs2.readFileSync(path3.join(obs, "core-plugins.json"), "utf8"));
        if (isDict(core) && core.bases === false) {
          warn.push("core plugin 'Bases' is off: Settings → Core plugins → Bases (needed for boards and views)");
        }
      } catch (e) {
      }
      if (!pluginEnabled(obs)) {
        warn.push(`Obsidian plugin '${PLUGIN_ID}' is not installed/enabled: run setup, then Settings → Community plugins`);
      }
      if (!process.versions.electron && which("obsidian", ctx)) {
        try {
          const r = childProcess2.spawnSync("obsidian", ["version"], { encoding: "utf8", timeout: 1e4, env: ctx.env, cwd: ctx.cwd });
          const m = /(\d+)\.(\d+)\.(\d+)/.exec(r.stdout || "");
          if (m && (+m[1] < 1 || +m[1] === 1 && +m[2] < 14)) {
            warn.push(`Obsidian ${m[0]} is older than 1.14: Bases kanban views need 1.14+`);
          }
        } catch (e) {
        }
      }
      return warn;
    }
    var Store = class {
      constructor(cfg, ctx) {
        if (!truthy(cfg.vault)) die("no vault configured: run `obsidian-tasks init --vault <path>`");
        this.ctx = ctx;
        this.cfg = cfg;
        this.vault = resolvePath(expanduser(pystr(cfg.vault), ctx), ctx);
        this.rootname = stripChars(pystr(truthy(cfg.root) ? cfg.root : "Tasks"), "/");
        this.root = path3.join(this.vault, this.rootname);
        this.meta = path3.join(this.root, ".otask");
        this.projectsDir = path3.join(this.root, "Projects");
        this.labelsDir = path3.join(this.root, "Labels");
        this.agentsDir = path3.join(this.root, "Assignees");
        this.viewsDir = path3.join(this.root, "Views");
        this._tasks = null;
      }
      // paths / links
      rel(p) {
        const parts = path3.relative(this.vault, p).split(path3.sep);
        const last = parts.pop();
        parts.push(last.slice(0, last.length - suffixOf(last).length));
        return parts.join("/");
      }
      link(p, alias = null) {
        return alias ? `[[${this.rel(p)}|${alias}]]` : `[[${this.rel(p)}]]`;
      }
      dashboard() {
        return path3.join(this.root, "Dashboard.md");
      }
      projectDir(key) {
        return path3.join(this.projectsDir, key);
      }
      projectPage(key) {
        return path3.join(this.projectDir(key), `${key}.md`);
      }
      tasksBase() {
        return path3.join(this.root, "All Tasks.base");
      }
      projectsBase() {
        return path3.join(this.root, "Project List.base");
      }
      humans() {
        const s = new Set(listOf(this.cfg.humans).map(pystr));
        s.add(pystr(truthy(this.cfg.user) ? this.cfg.user : "user"));
        return s;
      }
      isHuman(name) {
        return truthy(name) && this.humans().has(name);
      }
      /** Run fn holding the vault write lock (proper-lockfile on .otask; reentrant within one run). */
      async withLock(fn) {
        const held = this.ctx.locks;
        if (held.has(this.meta)) return fn();
        fs2.mkdirSync(this.meta, { recursive: true });
        const lockPath = path3.join(this.meta, "write.lock");
        let release;
        try {
          release = await lockfile.lock(this.meta, {
            lockfilePath: lockPath,
            stale: LOCK_STALE_MS,
            realpath: false,
            retries: { retries: 200, factor: 1, minTimeout: 100, maxTimeout: 200, randomize: true },
            // ~30 s
            onCompromised: () => {
            }
            // never throw from a timer (it would take Obsidian down); the next writer re-checks
          });
        } catch (e) {
          if (e.code === "ELOCKED") {
            die(`the task vault is busy: another otask holds ${lockPath} (released when it finishes; taken over after 60 s)`);
          }
          throw e;
        }
        held.add(this.meta);
        try {
          return await fn();
        } finally {
          held.delete(this.meta);
          try {
            await release();
          } catch (e) {
          }
        }
      }
      readJson(name, dflt) {
        try {
          return JSON.parse(fs2.readFileSync(path3.join(this.meta, name), "utf8"));
        } catch (e) {
          return dflt;
        }
      }
      writeJson(name, data) {
        writeIfChanged(path3.join(this.meta, name), pyJson(data, { indent: 1, ensureAscii: false, sortKeys: true }) + "\n");
      }
      requireInit() {
        if (!isDir(this.projectsDir)) die(`task vault not initialised at ${this.root}: run \`obsidian-tasks init\``);
      }
      // projects
      projects() {
        const out = /* @__PURE__ */ new Map();
        if (!isDir(this.projectsDir)) return out;
        for (const name of sortedStrs(listDir(this.projectsDir))) {
          const d = path3.join(this.projectsDir, name);
          const p = path3.join(d, `${name}.md`);
          if (isDir(d) && exists(p)) {
            const [fm, body] = splitFm(readText(p));
            out.set(name, { fm, body, path: p });
          }
        }
        return out;
      }
      requireProject(key) {
        key = key.toUpperCase();
        const pr = this.projects().get(key);
        if (!pr) die(`unknown project ${reprStr(key)}; known: ${[...this.projects().keys()].join(", ") || "(none)"}`);
        return pr;
      }
      // labels: a registry in .otask/labels.json ({name: {description, color, created, created_by}})
      labels() {
        const raw = this.readJson("labels.json", {});
        const out = /* @__PURE__ */ new Map();
        for (const k of sortedStrs(Object.keys(raw))) out.set(k, { fm: Object.assign({ label: k }, raw[k]) });
        return out;
      }
      saveLabels(labels) {
        const data = /* @__PURE__ */ new Map();
        for (const [k, v] of labels) {
          const e = {};
          for (const f of ["description", "color", "created", "created_by"]) e[f] = v.fm[f] !== void 0 ? v.fm[f] : "";
          data.set(k, e);
        }
        this.writeJson("labels.json", data);
      }
      // tasks
      allTasks(reload = false) {
        if (this._tasks !== null && !reload) return this._tasks;
        const tasks = [];
        if (isDir(this.projectsDir)) {
          for (const [sub, archived] of [["Tasks", false], ["Archive", true]]) {
            const files = [];
            for (const proj of listDir(this.projectsDir)) {
              const d = path3.join(this.projectsDir, proj, sub);
              if (!isDir(d)) continue;
              for (const f of listDir(d)) {
                if ((process.platform === "win32" ? f.toLowerCase() : f).endsWith(".md")) files.push([proj, f]);
              }
            }
            for (const [proj, f] of sortedBy(files, (x) => x)) {
              const p = path3.join(this.projectsDir, proj, sub, f);
              let fm;
              let body;
              try {
                [fm, body] = splitFm(readText(p));
              } catch (e) {
                if (!(e instanceof OtaskError)) throw e;
                this.ctx.eprint(`obsidian-tasks: warning: ${p}: ${e.message}`);
                continue;
              }
              tasks.push(new Task(p, fm, body, archived));
            }
          }
        }
        this._tasks = sortedBy(tasks, (t) => [t.key, t.num]);
        return this._tasks;
      }
      taskMap() {
        const m = /* @__PURE__ */ new Map();
        for (const t of this.allTasks()) m.set(t.id, t);
        return m;
      }
      find(tid) {
        tid = normId(tid);
        const key = tid.slice(0, tid.lastIndexOf("-"));
        for (const [sub, archived] of [["Tasks", false], ["Archive", true]]) {
          const p = path3.join(this.projectDir(key), sub, `${tid}.md`);
          if (exists(p)) {
            const [fm, body] = splitFm(readText(p));
            return new Task(p, fm, body, archived);
          }
        }
        return null;
      }
      get(tid) {
        const t = this.find(tid);
        if (!t) die(`no such task ${normId(tid)}`);
        return t;
      }
      nextId(key) {
        const counters = this.readJson("counters.json", {});
        let hi = counters[key] !== void 0 ? counters[key] : 0;
        for (const sub of ["Tasks", "Archive"]) {
          for (const f of listDir(path3.join(this.projectDir(key), sub))) {
            if (!f.startsWith(`${key}-`) || !f.endsWith(".md")) continue;
            const m = ID_RE.exec(stemOf(f));
            if (m && m[1] === key) hi = Math.max(hi, Number(m[2]));
          }
        }
        counters[key] = hi + 1;
        this.writeJson("counters.json", counters);
        return `${key}-${hi + 1}`;
      }
    };
    function normId(tid) {
      tid = strip(unlink(tid)).toUpperCase();
      if (!ID_RE.test(tid)) die(`bad task id ${reprStr(tid)}: expected KEY-123`);
      return tid;
    }
    function normStatus(s) {
      s = strip(s).toLowerCase().replace(/ /g, "-");
      s = Object.prototype.hasOwnProperty.call(STATUS_ALIASES, s) ? STATUS_ALIASES[s] : s;
      if (!STATUSES2.includes(s)) die(`bad status ${reprStr(s)}; use one of: ${STATUSES2.join(", ")}`);
      return s;
    }
    function normPriority(s) {
      s = strip(s);
      s = Object.prototype.hasOwnProperty.call(PRIO_ALIASES, s.toLowerCase()) ? PRIO_ALIASES[s.toLowerCase()] : s.toUpperCase();
      if (/^[0-3]$/.test(s)) s = "P" + s;
      if (!PRIORITIES2.includes(s)) die(`bad priority ${reprStr(s)}; use P0 (critical), P1 (high), P2 (medium), P3 (low)`);
      return s;
    }
    function normType(s) {
      s = strip(s).toLowerCase();
      if (!TYPES2.includes(s)) die(`bad type ${reprStr(s)}; use one of: ${TYPES2.join(", ")}`);
      return s;
    }
    function normLabel(s) {
      s = stripChars(strip(s), "#", true, false).toLowerCase().replace(/ /g, "-");
      if (s.startsWith("label/")) s = s.slice(6);
      if (!LABEL_RE.test(s)) die(`bad label ${reprStr(s)}: letters, digits, '-', '_' and '/' for nesting`);
      return s;
    }
    function normName(s) {
      s = stripChars(strip(s), "@", true, false);
      if (!NAME_RE.test(s)) die(`bad agent name ${reprStr(s)}: letters, digits, '.', '_' and '-'`);
      return s;
    }
    function splitCsv(vals) {
      const out = [];
      for (const v of vals || []) out.push(...pystr(v).split(",").map(strip).filter((p) => p));
      return out;
    }
    function setStatus(t, nw) {
      const old = t.status;
      if (nw === old) return null;
      t.fm.status = nw;
      statusEffects(t, old, nw);
      return `status ${old} → ${nw}`;
    }
    function statusEffects(t, old, nw) {
      if (nw === "in-progress" && !truthy(t.get("started"))) t.fm.started = nowIso();
      if (CLOSED.has(nw)) {
        t.fm.completed = nowIso();
        delete t.fm.claimed_by;
        delete t.fm.claimed_at;
        delete t.fm.handoff_to;
      } else if (CLOSED.has(old)) {
        delete t.fm.completed;
      }
      t.touch();
    }
    function claim(t, agent, force) {
      const msgs = [];
      const holder = t.get("claimed_by");
      if (truthy(holder) && holder !== agent && !force) {
        const times = [parseDt(t.get("claimed_at")), parseDt(t.get("updated"))].filter((x) => x !== null);
        const last = times.length ? new Date(Math.max(...times.map((x) => x.getTime()))) : null;
        if (last !== null && (now() - last) / 1e3 < STALE_CLAIM_HOURS * 3600) {
          die(`${t.id} is claimed by ${pystr(holder)} (active ${ago(last)}); coordinate via handoff or pass --force to take over`);
        }
        msgs.push(`took over stale claim from ${pystr(holder)}`);
      }
      const ho = t.get("handoff_to");
      if (ho === agent || ho === "any") {
        msgs.push(`accepted handoff from ${pystr(t.get("handoff_from", "?"))}`);
        delete t.fm.handoff_to;
      }
      if (holder !== agent) msgs.push("claimed");
      t.fm.claimed_by = agent;
      t.fm.claimed_at = nowIso();
      if (t.assignee !== agent) {
        msgs.push(`assignee ${t.assignee || "—"} → ${agent}`);
        t.fm.assignee = agent;
      }
      t.touch();
      return msgs;
    }
    function handoffFor(st, t, who) {
      const to = t.get("handoff_to");
      if (to === who) return true;
      return to === "any" && !st.isHuman(who) && t.get("handoff_from") !== who;
    }
    function unmetDeps(t, tmap) {
      return t.deps.filter((d) => !tmap.has(d) || !CLOSED.has(tmap.get(d).status));
    }
    function newBody(tid, title, desc, acs) {
      const ac = acs.map((a) => `- [ ] ${oneLine(a)}`).join("\n");
      return `# ${tid} · ${title}

## Description

${strip(nestHeadings(desc))}

## Acceptance criteria

${ac}

## Handoff

## Notes

## Log
`;
    }
    function checkKindAssignee(st, agentTask, who) {
      if (agentTask && st.isHuman(who)) {
        die(`${who} is a person, but --for agent makes this an agent task; drop --for, or use --for human`);
      }
      if (!agentTask && !st.isHuman(who)) {
        die(`${who} is not a person (not you or one of \`humans\` in the config), but --for human makes this your own task; drop --for, use --for agent, or add them with \`obsidian-tasks init --human NAME\``);
      }
    }
    function strictLabels(cfg) {
      return "strict_labels" in cfg ? truthy(cfg.strict_labels) : true;
    }
    function ensureLabels(st, labels, create, agent) {
      const known = st.labels();
      const missing = labels.filter((l) => !known.has(l));
      if (missing.length && !create && strictLabels(st.cfg)) {
        die(`unknown label(s): ${missing.join(", ")}. Known: ${[...known.keys()].join(", ") || "(none)"}. Create with \`obsidian-tasks label add <name> --desc ...\` or pass --create-labels`);
      }
      for (const l of missing) makeLabel(st, l, "", null, agent);
      return missing;
    }
    function makeLabel(st, name, desc, color, agent) {
      const labs = st.labels();
      labs.set(name, { fm: { description: desc || "", color: color || "", created: nowIso(), created_by: agent } });
      st.saveLabels(labs);
    }
    function resolveProject(st, given, required = true) {
      const ctx = st.ctx;
      if (given) {
        const key = given.toUpperCase();
        st.requireProject(key);
        return key;
      }
      const env = ctx.env.OTASK_PROJECT;
      if (env) return env.toUpperCase();
      let d = path3.resolve(ctx.cwd);
      for (; ; ) {
        const f = path3.join(d, ".otask-project");
        if (isFile(f)) {
          const key = strip(readText(f)).toUpperCase();
          if (key) return key;
        }
        const parent = path3.dirname(d);
        if (parent === d) break;
        d = parent;
      }
      const projs = [...st.projects().keys()];
      if (projs.length === 1) return projs[0];
      if (required) {
        die(`which project? pass -p KEY (or run \`obsidian-tasks project link KEY\` in the repo). Known: ${projs.join(", ") || "(none: `obsidian-tasks project add KEY Name`)"}`);
      }
      return null;
    }
    function syncExternal(st, user) {
      const snapRaw = st.readJson("statuses.json", null);
      const snap = truthy(snapRaw) ? snapRaw : {};
      let changed = 0;
      for (const t of st.allTasks()) {
        const raw = t.status;
        const old = Object.prototype.hasOwnProperty.call(snap, t.id) ? snap[t.id] : null;
        let nw;
        try {
          nw = normStatus(raw);
        } catch (e) {
          if (e instanceof OtaskError) continue;
          throw e;
        }
        if (nw === raw && (!truthy(old) || old === raw)) continue;
        t.fm.status = nw;
        if (truthy(old) && old !== raw && old !== nw) {
          statusEffects(t, old, nw);
          t.log(user, `status ${pystr(old)} → ${nw} (edited in Obsidian)`);
        } else {
          t.log("otask", `status ${raw} → ${nw} (normalised)`);
        }
        t.save();
        changed++;
      }
      if (changed) st.allTasks(true);
      return changed;
    }
    function createTask(st, key, title, agent, o2) {
      const {
        status = "todo",
        priority = "P2",
        type = "task",
        assignee = null,
        labels = [],
        parent = null,
        deps = [],
        due = null,
        estimate = null,
        desc = null,
        acs = [],
        logSuffix = "",
        agentTask = true
      } = o2;
      const tid = st.nextId(key);
      const ts = nowIso();
      const fm = {
        id: tid,
        title,
        project: key,
        type,
        status,
        priority,
        assignee: assignee || "",
        labels: [...labels],
        parent: parent ? wl(parent) : "",
        depends_on: deps.map(wl),
        due: due || "",
        estimate: estimate || "",
        created_by: agent,
        created: ts,
        updated: ts
      };
      if (status === "in-progress") fm.started = ts;
      if (CLOSED.has(status)) fm.completed = ts;
      fm.tags = agentTask ? [AGENT_TAG] : [];
      const t = new Task(path3.join(st.projectDir(key), "Tasks", `${tid}.md`), fm, newBody(tid, title, desc, [...acs]));
      t.log(agent, `created${logSuffix} for ${agentTask ? "agent" : "human"}` + (assignee ? `, assignee ${assignee}` : ""));
      t.save();
      st._tasks = null;
      return t;
    }
    var Counter = class extends Map {
      inc(k, n = 1) {
        this.set(k, (this.get(k) || 0) + n);
      }
      g(k) {
        return this.get(k) || 0;
      }
    };
    var DefaultMap = class extends Map {
      constructor(factory) {
        super();
        this.factory = factory;
      }
      at(k) {
        if (!this.has(k)) this.set(k, this.factory());
        return this.get(k);
      }
    };
    var sortedMap = (m, f = (v) => v) => new Map(sortedBy([...m.entries()], (e) => [e[0]]).map(([k, v]) => [k, f(v)]));
    function computeStats(tasks, days = 14) {
      const td = startOfToday();
      const tmap = new Map(tasks.map((t) => [t.id, t]));
      const live = [...tasks];
      const open = live.filter((t) => t.isOpen);
      const s = { generated: nowIso(), total: live.length, open: open.length };
      s.by_status = Object.fromEntries(STATUSES2.map((k) => [k, live.filter((t) => t.status === k).length]));
      s.open_by_priority = Object.fromEntries(PRIORITIES2.map((k) => [k, open.filter((t) => t.priority === k).length]));
      const types = new Counter();
      for (const t of open) types.inc(t.type);
      s.open_by_type = new Map(sortedBy([...types.entries()], (e) => [e[1]], true));
      s.open_by_kind = { human: open.filter((t) => !t.isAgent).length, agent: open.filter((t) => t.isAgent).length };
      const monthAgo = subDays(now(), 30);
      const doneSince = (t, cut) => {
        const c = parseDt(t.get("completed"));
        return t.status === "done" && c !== null && c >= cut;
      };
      s.done_30d_by_kind = Object.fromEntries(["human", "agent"].map((k) => [k, live.filter((t) => t.kind === k && doneSince(t, monthAgo)).length]));
      const proj = new DefaultMap(() => new Counter());
      for (const t of live) proj.at(t.key).inc(t.status);
      s.by_project = sortedMap(proj, (v) => new Map(v));
      const weekAgo = subDays(now(), 7);
      const ag = new DefaultMap(() => new Counter());
      for (const t of live) {
        const who = t.assignee || "(unassigned)";
        if (t.isOpen) {
          ag.at(who).inc("open");
          ag.at(who).inc(t.status);
        }
        const c = parseDt(t.get("completed"));
        if (t.status === "done" && c !== null && c >= weekAgo) ag.at(who).inc("done_7d");
      }
      s.by_assignee = sortedMap(ag, (v) => new Map(v));
      const lab = new DefaultMap(() => new Counter());
      for (const t of live) {
        for (const l of t.labels) {
          lab.at(l).inc("total");
          lab.at(l).inc(t.isOpen ? "open" : "closed");
        }
      }
      s.by_label = sortedMap(lab, (v) => new Map(v));
      const span = [];
      for (let i = days - 1; i >= 0; i--) span.push(fmtDate(subDays(td, i)));
      const created = new Counter();
      const completed = new Counter();
      for (const t of live) {
        const c = parseDt(t.get("created"));
        if (c !== null) created.inc(fmtDate(c));
        const e = parseDt(t.get("completed"));
        if (t.status === "done" && e !== null) completed.inc(fmtDate(e));
      }
      const openOn = (d) => {
        let n = 0;
        for (const t of live) {
          const c = parseDt(t.get("created"));
          const e = parseDt(t.get("completed"));
          if (c !== null && fmtDate(c) <= d && !(e !== null && fmtDate(e) <= d && CLOSED.has(t.status))) n++;
        }
        return n;
      };
      s.daily = span.map((d) => ({ date: d, created: created.g(d), completed: completed.g(d), open: openOn(d) }));
      const cyc = [];
      const lead = [];
      for (const t of live) {
        const c = parseDt(t.get("completed"));
        if (t.status !== "done" || c === null || c < monthAgo) continue;
        const st0 = parseDt(t.get("started"));
        if (st0 !== null) cyc.push((c - st0) / 1e3 / 3600);
        const cr = parseDt(t.get("created"));
        if (cr !== null) lead.push((c - cr) / 1e3 / 3600);
      }
      const avg = (xs) => xs.length ? new PyFloat(round1(xs.reduce((a, b) => a + b, 0) / xs.length)) : null;
      s.done_30d = live.filter((t) => doneSince(t, monthAgo)).length;
      s.avg_cycle_hours_30d = avg(cyc);
      s.avg_lead_hours_30d = avg(lead);
      const tdIso = fmtDate(td);
      s.overdue = open.filter((t) => truthy(t.get("due")) && cmpStr(pystr(t.get("due")), tdIso) < 0).map((t) => t.id);
      const staleCut = subHours(now(), STALE_WORK_HOURS);
      s.stale = open.filter((t) => {
        if (t.status !== "in-progress") return false;
        const u = parseDt(t.get("updated"));
        return (u !== null ? u : now()) < staleCut;
      }).map((t) => t.id);
      s.blocked = open.filter((t) => t.status === "blocked" || unmetDeps(t, tmap).length).map((t) => t.id);
      s.handoffs_pending = open.filter((t) => truthy(t.get("handoff_to"))).map((t) => t.id);
      return s;
    }
    function fmtHours(h) {
      if (h === null) return "—";
      const x = h instanceof PyFloat ? h.v : h;
      return x < 48 ? `${fmt1(x)}h` : `${fmt1(x / 24)}d`;
    }
    function sortTasks(tasks, by = "priority") {
      if (by === "updated") return sortedBy(tasks, (t) => [pystr(t.get("updated", ""))], true);
      if (by === "completed") return sortedBy(tasks, (t) => [pystr(t.get("completed", ""))], true);
      if (by === "id") return sortedBy(tasks, (t) => [t.key, t.num]);
      return sortedBy(tasks, (t) => [
        PRIORITIES2.includes(t.priority) ? PRIORITIES2.indexOf(t.priority) : 9,
        pystr(truthy(t.get("due")) ? t.get("due") : "9999"),
        t.key,
        t.num
      ]);
    }
    var LIST_COLS = [
      "file.name",
      "note.title",
      "note.status",
      "note.priority",
      "note.type",
      "note.project",
      "note.assignee",
      "note.labels",
      "note.due",
      "note.updated"
    ];
    var CARD_COLS = ["file.name", "note.title", "formula.meta", "formula.who", "note.labels"];
    var BOARD = "· Board";
    var SUMMARY = "· Summary";
    var TABLE = "· Table";
    var KANBAN = `All ${BOARD}`;
    var MY_BOARD = `Mine ${BOARD}`;
    var AGENT_BOARD = `Agents ${BOARD}`;
    var TYPE_ICON = { task: "☑️", feature: "✨", bug: "🐞", chore: "🧹", research: "🔬", docs: "📝", epic: "🏔️" };
    var BOARD_FILTER = ['status != "cancelled"', 'status != "done" || completed >= today() - "14d"'];
    function tasksBaseDoc(st) {
      const root = st.rootname;
      const flt = [
        `file.inFolder("${root}/Projects")`,
        'file.hasTag("otask/task")',
        "this.key.isEmpty() || project == this.key"
      ];
      const me = pystr(truthy(st.cfg.user) ? st.cfg.user : "user");
      const agent = `file.hasTag("${AGENT_TAG}")`;
      const live = '!file.path.contains("/Archive/")';
      const isOpen = 'status != "done" && status != "cancelled"';
      const k = `${root}/.k/`;
      const prioTxt = PRIORITIES2.map((p) => `if(priority == "${p}", "${PRIO_ICON[p]} ${p}", `).join("") + "priority" + ")".repeat(PRIORITIES2.length);
      const typeEntries = Object.entries(TYPE_ICON);
      const typeTxt = typeEntries.map(([t, i]) => `if(type == "${t}", "${i} ${t}", `).join("") + "type" + ")".repeat(typeEntries.length);
      const meta = [
        `link("${k}prio-" + priority, ${prioTxt})`,
        `if(${agent}, link("${k}agent", "🤖 agent"), "👤 human")`,
        typeTxt,
        "project"
      ];
      meta.push(`if(due && date(due) < today() && status != "done", link("${k}overdue", "⏰ " + due), if(due, "📅 " + due, ""))`);
      const one = (cond) => `if(${cond}, 1, 0)`;
      const formulas = {
        proj: `link("${root}/Projects/" + project + "/" + project, project)`,
        meta: "[" + meta.join(", ") + "]",
        who: `if(handoff_to, link("${k}handoff", "📨 → " + handoff_to), if(assignee, assignee, "—"))`,
        kind: `if(${agent}, "🤖", "👤")`,
        why: '[if(due && date(due) < today(), "⏰ overdue"), if(status == "blocked", "⛔ blocked"), if(status == "in-progress" && date(updated) < now() - "48h", "🐢 stale"), if(handoff_to, "📨 handoff → " + handoff_to)].filter(value)',
        n_open: one('status != "done"'),
        n_mine: one(`status != "done" && !${agent}`),
        n_agent: one(`status != "done" && ${agent}`),
        n_doing: one('status == "in-progress"'),
        n_review: one('status == "review"'),
        n_blocked: one('status == "blocked"'),
        n_overdue: one('status != "done" && due && date(due) < today()'),
        n_done: one('status == "done"'),
        progress: one('status == "done"')
      };
      const pct = "(values.filter(value == 1).length / values.length * 10).round()";
      const summaries = {
        progress: `"█".repeat(${pct}) + "░".repeat(10 - ${pct}) + " " + (values.filter(value == 1).length / values.length * 100).round() + "%"`
      };
      const byPrio = [{ property: "note.priority", direction: "ASC" }, { property: "note.updated", direction: "DESC" }];
      const byProj = { property: "formula.proj", direction: "ASC" };
      function view(name, filters = [], order = null, { group = byProj, sort = byPrio, typ = "table", ...kw } = {}) {
        const v = { type: typ, name };
        if (filters.length) v.filters = { and: [...filters] };
        v.order = order || LIST_COLS;
        if (group) v.groupBy = group;
        if (typ === "kanban") v.groupOrder = STATUSES2.filter((s) => s !== "cancelled");
        if (sort) v.sort = sort;
        Object.assign(v, kw);
        return v;
      }
      function overview(name, cols, group) {
        const summ = {};
        for (const c of cols) summ[`formula.${c}`] = c === "progress" ? "progress" : "Sum";
        return view(name, ['status != "cancelled"'], cols.map((c) => `formula.${c}`), { group, sort: null, summaries: summ });
      }
      const byStatus = { property: "note.status", direction: "ASC" };
      const counts = ["n_open", "n_mine", "n_agent", "n_doing", "n_review", "n_blocked", "n_overdue", "n_done", "progress"];
      const views = [
        view(KANBAN, [...BOARD_FILTER, live], CARD_COLS, { group: byStatus, typ: "kanban" }),
        view(MY_BOARD, [...BOARD_FILTER, live, `!${agent}`], CARD_COLS, { group: byStatus, typ: "kanban" }),
        view(AGENT_BOARD, [...BOARD_FILTER, live, agent], CARD_COLS, { group: byStatus, typ: "kanban" }),
        overview(`Projects ${SUMMARY}`, counts, byProj),
        overview(`Totals ${SUMMARY}`, counts, null),
        Object.assign(overview(
          `Epics ${SUMMARY}`,
          ["n_open", "n_doing", "n_done", "progress"],
          { property: "note.parent", direction: "ASC" }
        ), { filters: { and: ['status != "cancelled"', "parent"] } }),
        Object.assign(overview(
          `Assignees ${SUMMARY}`,
          ["n_doing", "n_open", "n_review", "n_blocked", "n_done"],
          { property: "note.assignee", direction: "ASC" }
        ), { filters: { and: ['status != "cancelled"', "assignee"] } }),
        view(
          `My tasks ${TABLE}`,
          [live, isOpen, `!${agent}`, `assignee.isEmpty() || assignee == "${me}"`],
          ["file.name", "note.title", "note.status", "note.priority", "note.labels", "note.due"]
        ),
        view(
          `To review ${TABLE}`,
          [live, 'status == "review"', agent],
          ["file.name", "note.title", "note.priority", "formula.who", "note.updated"]
        ),
        view(
          `Needs attention ${TABLE}`,
          [live, isOpen, "formula.why.length > 0"],
          ["file.name", "note.title", "formula.why", "note.status", "note.priority", "formula.kind", "formula.who", "note.due"]
        ),
        view(
          `In progress ${TABLE}`,
          [live, 'status == "in-progress"'],
          ["file.name", "note.title", "note.priority", "formula.kind", "formula.who", "note.updated"]
        ),
        view(
          `Up next ${TABLE}`,
          [live, 'status == "todo"'],
          ["file.name", "note.title", "note.priority", "formula.kind", "formula.who", "note.labels", "note.due"]
        ),
        view(
          `Recently done ${TABLE}`,
          [live, 'status == "done"', 'completed >= today() - "14d"'],
          ["file.name", "note.title", "formula.kind", "note.assignee", "note.completed"],
          { group: null, sort: [{ property: "note.completed", direction: "DESC" }], limit: 10 }
        ),
        view(`Agent tasks ${TABLE}`, [live, isOpen, agent]),
        view(`By status ${TABLE}`, [live, isOpen], null, { group: byStatus }),
        view(
          `Handoffs ${TABLE}`,
          [live, isOpen, "handoff_to"],
          ["file.name", "note.title", "note.status", "note.handoff_from", "note.handoff_to", "note.handoff_at"]
        ),
        view(`By assignee ${TABLE}`, [live, isOpen], null, { group: { property: "note.assignee", direction: "ASC" } }),
        view(`By type ${TABLE}`, [live, isOpen], null, { group: { property: "note.type", direction: "ASC" } }),
        view(`Done ${TABLE}`, ['status == "done"'], [
          "file.name",
          "note.title",
          "note.assignee",
          "note.labels",
          "note.started",
          "note.completed"
        ], { sort: [{ property: "note.completed", direction: "DESC" }] }),
        view(`All ${TABLE}`, [], null, { sort: [{ property: "note.updated", direction: "DESC" }] })
      ];
      const names = {
        proj: "Project",
        meta: "Info",
        who: "Who",
        kind: "For",
        why: "Why",
        n_open: "Open",
        n_mine: "👤 Yours",
        n_agent: "🤖 Agents",
        n_doing: "In progress",
        n_review: "Review",
        n_blocked: "Blocked",
        n_overdue: "Overdue",
        n_done: "Done",
        progress: "Progress"
      };
      const props = {};
      for (const [f, n] of Object.entries(names)) props[`formula.${f}`] = { displayName: n };
      for (const [p, n] of [
        ["title", "Title"],
        ["status", "Status"],
        ["priority", "Prio"],
        ["type", "Type"],
        ["project", "Project"],
        ["assignee", "Assignee"],
        ["labels", "Labels"],
        ["due", "Due"],
        ["updated", "Updated"],
        ["parent", "Epic"],
        ["completed", "Completed"],
        ["started", "Started"],
        ["handoff_from", "From"],
        ["handoff_to", "Handoff to"],
        ["handoff_at", "Handoff at"]
      ]) props[`note.${p}`] = { displayName: n };
      props["file.name"] = { displayName: "ID" };
      const doc = { filters: { and: flt }, formulas, summaries, properties: props, views };
      return GEN_BASE + yamlDump(doc);
    }
    function projectsBaseDoc(st) {
      const doc = {
        filters: { and: [`file.inFolder("${st.rootname}/Projects")`, 'file.hasTag("otask/project")'] },
        properties: {
          "file.name": { displayName: "Key" },
          "note.name": { displayName: "Name" },
          "note.status": { displayName: "State" },
          "note.description": { displayName: "Description" },
          "note.repo": { displayName: "Repo" }
        },
        views: [[`Active ${TABLE}`, ['status != "done"', 'status != "archived"']], [`All ${TABLE}`, []]].map(([name, flt]) => Object.assign(
          { type: "table", name },
          flt.length ? { filters: { and: flt } } : {},
          {
            order: ["file.name", "note.name", "note.status", "note.description", "note.repo"],
            sort: [{ property: "file.name", direction: "ASC" }]
          }
        ))
      };
      return GEN_BASE + yamlDump(doc);
    }
    function genPage(title, links, sections, tags = ["otask/index"]) {
      const out = [dumpFm({ "otask-generated": true, tags: [...tags] }) + `# ${title}`, "", links, "", GEN_NOTE, ""];
      for (const [head, body] of sections) out.push(`## ${head}`, "", body, "");
      return rstrip(out.join("\n")) + "\n";
    }
    function dashboardSections(base, project) {
      const emb = (v) => `![[${base}#${v}]]`;
      const top = project ? [["📊 Progress", emb(`Totals ${SUMMARY}`)], ["🗂 Board", emb(KANBAN)]] : [["📊 Progress by project", emb(`Projects ${SUMMARY}`)]];
      return top.concat([
        ["👤 My tasks", emb(`My tasks ${TABLE}`)],
        ["🟣 Agent work waiting for your review", emb(`To review ${TABLE}`)],
        ["⚠️ Needs attention", emb(`Needs attention ${TABLE}`)],
        ["▶ In progress", emb(`In progress ${TABLE}`)],
        ["⏭ Up next (to do)", emb(`Up next ${TABLE}`)],
        ["🏔 Epics", emb(`Epics ${SUMMARY}`)],
        ["👥 Assignees", emb(`Assignees ${SUMMARY}`)],
        ["🟢 Recently done (14 days)", emb(`Recently done ${TABLE}`)]
      ]);
    }
    function rebuild(st) {
      st.requireInit();
      const tasks = st.allTasks(true);
      const projects = st.projects();
      migrateLayout(st);
      const tb = `${st.rel(st.tasksBase())}.base`;
      const pb = `${st.rel(st.projectsBase())}.base`;
      const home = st.link(st.dashboard(), "🏠 All projects");
      for (const pr of projects.values()) {
        const page = st.rel(pr.path);
        const auto = [
          `[[${page}#🗂 Board|🗂 Board]] · [[${tb}|📋 All views]] · ${home}`,
          "",
          "> [!note] Views generated by `otask`. Write your own notes under **Notes** at the bottom: they are kept.",
          ""
        ];
        for (const [head, body2] of dashboardSections(tb, true)) auto.push(`## ${head}`, "", body2, "");
        const body = putAuto(pr.body, auto.join("\n"));
        writeIfChanged(pr.path, dumpFm(pr.fm, ["key", "name", "status", "description", "repo"]) + rstrip(body) + "\n");
      }
      writeGenerated(st, st.tasksBase(), tasksBaseDoc(st));
      writeGenerated(st, st.projectsBase(), projectsBaseDoc(st));
      const links = `[[${tb}#${KANBAN}|🗂 Board]] · [[${tb}|📋 All views]] · [[${pb}|📁 Project list]]`;
      writeGenerated(st, st.dashboard(), genPage(
        "🏠 Task Dashboard",
        links,
        [["📁 Projects", `![[${pb}#Active ${TABLE}]]`], ...dashboardSections(tb, false)],
        ["otask/index", "otask/home"]
      ));
      st.writeJson("statuses.json", new Map(tasks.map((t) => [t.id, t.status])));
      mergePropertyTypes(st);
    }
    function writeGenerated(st, p, content) {
      const rec = st.readJson("generated.json", {});
      const rel = st.rel(p) + suffixOf(path3.basename(p));
      const h = crypto.createHash("sha256").update(content, "utf8").digest("hex").slice(0, 16);
      if (exists(p) && rec[rel] === h) return;
      writeIfChanged(p, content);
      rec[rel] = h;
      st.writeJson("generated.json", rec);
    }
    function head300(p) {
      return cpSlice(fs2.readFileSync(p, "utf8").replace(/\r\n?/g, "\n").replace(/�/g, ""), 0, 300);
    }
    function removeGenerated(p) {
      if (!isFile(p)) return;
      const head = head300(p);
      if (head.includes("otask-generated: true") || head.startsWith(strip(GEN_BASE))) fs2.unlinkSync(p);
    }
    function rglob(d, pred) {
      const out = [];
      const walk = (dir) => {
        for (const name of listDir(dir)) {
          const p = path3.join(dir, name);
          let st;
          try {
            st = fs2.statSync(p);
          } catch (e) {
            continue;
          }
          if (pred(name, st)) out.push(p);
          if (st.isDirectory()) walk(p);
        }
      };
      walk(d);
      return out;
    }
    function migrateLayout(st) {
      if (isDir(st.labelsDir)) {
        const reg = st.readJson("labels.json", {});
        const files = rglob(st.labelsDir, (n, s) => n.endsWith(".md") && !s.isDirectory()).sort((a, b) => cmpTuple(path3.relative(st.labelsDir, a).split(path3.sep), path3.relative(st.labelsDir, b).split(path3.sep)));
        for (const p of files) {
          const text = readText(p);
          const [fm, body] = splitFm(text);
          if (truthy(fm.label)) {
            const name = pystr(fm.label);
            if (!Object.prototype.hasOwnProperty.call(reg, name)) {
              const e = {};
              for (const k of ["description", "color", "created", "created_by"]) e[k] = fm[k] !== void 0 ? fm[k] : "";
              reg[name] = e;
            }
            const rest = body.replace(/<!-- otask:auto:start -->[\s\S]*?<!-- otask:auto:end -->/g, "");
            if (!strip(rest.split("## Notes").join(""))) fs2.unlinkSync(p);
          } else if (cpSlice(text, 0, 300).includes("otask-generated: true")) {
            fs2.unlinkSync(p);
          }
        }
        st.writeJson("labels.json", reg);
        pruneEmptyDirs(st.labelsDir);
      }
      for (const d of [st.agentsDir, path3.join(st.root, "Agents")]) {
        if (isDir(d)) {
          for (const p of rglob(d, (n) => n.endsWith(".md"))) removeGenerated(p);
          pruneEmptyDirs(d);
        }
      }
      if (isDir(st.viewsDir)) {
        for (const name of ["Tasks.base", "Dashboard.base", "Stats.md", "Board.md"]) unlinkQuiet(path3.join(st.viewsDir, name));
        pruneEmptyDirs(st.viewsDir);
      }
      removeGenerated(path3.join(st.projectsDir, "Projects.md"));
      const oldBases = [path3.join(st.root, "Tasks.base"), path3.join(st.root, "Projects.base")];
      for (const key of st.projects().keys()) {
        removeGenerated(path3.join(st.projectDir(key), `${key} Stats.md`));
        removeGenerated(path3.join(st.projectDir(key), `${key} Board.md`));
        oldBases.push(path3.join(st.projectDir(key), `${key}.base`));
        removeGenerated(path3.join(st.projectDir(key), `${key} Dashboard.md`));
      }
      const rec = {};
      for (const [k, v] of Object.entries(st.readJson("generated.json", {}))) if (exists(path3.join(st.vault, k))) rec[k] = v;
      for (const p of oldBases) {
        const key = st.rel(p) + ".base";
        if (isFile(p)) {
          const text = fs2.readFileSync(p, "utf8").replace(/\r\n?/g, "\n");
          if (Object.prototype.hasOwnProperty.call(rec, key) || text.startsWith(strip(GEN_BASE)) || text.includes("otask/task") || text.includes("otask/project")) fs2.unlinkSync(p);
        }
        delete rec[key];
      }
      st.writeJson("generated.json", rec);
      unlinkQuiet(path3.join(st.meta, "boards.json"));
      unlinkQuiet(path3.join(st.meta, "lock"));
    }
    function pruneEmptyDirs(d) {
      const dirs = rglob(d, (n, s) => s.isDirectory());
      const depth = (p) => p.split(path3.sep).length;
      for (const sub of sortedBy(dirs, (p) => [-depth(p)])) {
        try {
          fs2.rmdirSync(sub);
        } catch (e) {
        }
      }
      try {
        fs2.rmdirSync(d);
      } catch (e) {
      }
    }
    function removeCssSnippet(st) {
      const obs = path3.join(st.vault, ".obsidian");
      unlinkQuiet(path3.join(obs, "snippets", `${OLD_CSS_NAME}.css`));
      const p = path3.join(obs, "appearance.json");
      if (!isFile(p)) return;
      let data;
      try {
        data = JSON.parse(fs2.readFileSync(p, "utf8"));
      } catch (e) {
        return;
      }
      if (isDict(data) && Array.isArray(data.enabledCssSnippets) && data.enabledCssSnippets.includes(OLD_CSS_NAME)) {
        data.enabledCssSnippets = data.enabledCssSnippets.filter((x) => x !== OLD_CSS_NAME);
        writeIfChanged(p, pyJson(data, { indent: 2 }) + "\n");
      }
    }
    var PLUGIN_FILES = ["manifest.json", "main.js", "styles.css", "otask.js"];
    var pluginDir = (st) => path3.join(st.vault, ".obsidian", "plugins", PLUGIN_ID);
    function pluginSource(vault) {
      const dst = path3.join(vault, ".obsidian", "plugins", PLUGIN_ID);
      let src = __dirname;
      try {
        src = fs2.realpathSync(__dirname);
      } catch (e) {
      }
      try {
        if (fs2.realpathSync(dst) === src) return null;
      } catch (e) {
      }
      const missing = PLUGIN_FILES.filter((n) => !isFile(path3.join(src, n)));
      if (missing.length) {
        die(`cannot install the Obsidian plugin: ${missing.join(", ")} not found in ${src}. Build it first (npm run build in the plugin folder), then run dist/otask.js`);
      }
      return src;
    }
    function installPlugin(st, enable = false) {
      const ctx = st.ctx;
      const obs = path3.join(st.vault, ".obsidian");
      if (!isDir(obs)) return null;
      const dst = pluginDir(st);
      const src = pluginSource(st.vault);
      if (src) {
        for (const name of PLUGIN_FILES) {
          writeIfChanged(path3.join(dst, name), fs2.readFileSync(path3.join(src, name), "utf8"), name === "otask.js" ? 493 : 420);
        }
      }
      if (!enable) return dst;
      const dataP = path3.join(dst, "data.json");
      let data = {};
      try {
        if (exists(dataP)) data = JSON.parse(fs2.readFileSync(dataP, "utf8"));
      } catch (e) {
        data = {};
      }
      if (!isDict(data)) data = {};
      delete data.uv;
      delete data.script;
      Object.assign(data, { config: ctx.env.OTASK_CONFIG || "", user: pystr(truthy(st.cfg.user) ? st.cfg.user : ""), root: st.rootname });
      writeIfChanged(dataP, pyJson(data, { indent: 2, ensureAscii: false }) + "\n");
      const p = path3.join(obs, "community-plugins.json");
      let on;
      try {
        on = exists(p) ? JSON.parse(fs2.readFileSync(p, "utf8")) : [];
      } catch (e) {
        return dst;
      }
      if (Array.isArray(on) && !on.includes(PLUGIN_ID)) writeIfChanged(p, pyJson([...on, PLUGIN_ID], { indent: 2 }) + "\n");
      return dst;
    }
    function mergePropertyTypes(st) {
      const p = path3.join(st.vault, ".obsidian", "types.json");
      if (!isDir(path3.dirname(p))) return;
      let data;
      try {
        data = exists(p) ? JSON.parse(fs2.readFileSync(p, "utf8")) : {};
      } catch (e) {
        return;
      }
      if (!isDict(data.types)) {
        if (data.types !== void 0) return;
        data.types = {};
      }
      const types = data.types;
      let changed = false;
      for (const [k, v] of Object.entries(PROPERTY_TYPES)) {
        if (!(k in types)) {
          types[k] = v;
          changed = true;
        }
      }
      if (changed) writeIfChanged(p, pyJson(data, { indent: 2 }) + "\n");
    }
    function outJson(ctx, data) {
      ctx.print(pyJson(data, { indent: 1, ensureAscii: false }));
    }
    function line(t, tmap = null) {
      const extra = [];
      if (t.assignee) extra.push(`@${t.assignee}`);
      if (t.labels.length) extra.push(t.labels.join(","));
      if (truthy(t.get("due"))) extra.push(`due ${pystr(t.get("due"))}`);
      if (truthy(t.get("handoff_to"))) extra.push(`handoff ${pystr(t.get("handoff_from", "?"))}→${pystr(t.get("handoff_to"))}`);
      if (tmap !== null && t.isOpen) {
        const u = unmetDeps(t, tmap);
        if (u.length) extra.push("waits " + u.join(","));
      }
      return `${KIND_ICON[t.kind]} ${ljust(t.id, 10)} ${ljust(t.status, 11)} ${ljust(t.priority, 3)} ${ljust(t.type, 8)} ${t.title}` + (extra.length ? `  [${extra.join(" | ")}]` : "");
    }
    function printTask(ctx, t) {
      ctx.print(`${t.id} · ${t.title}`);
      ctx.print(`path: ${t.path}` + (t.archived ? "  (archived)" : ""));
      for (const k of TASK_KEYS) {
        if (["for", "id", "title", "tags"].includes(k)) continue;
        let v = t.fm[k];
        if (v === null || v === void 0 || v === "" || Array.isArray(v) && !v.length) continue;
        if (k === "parent") v = unlink(v);
        if (k === "depends_on") v = t.deps.join(", ");
        if (Array.isArray(v)) v = v.map(pystr).join(", ");
        ctx.print(`${k}: ${pystr(v)}`);
      }
      ctx.print();
      let body = t.body.replace(/^# [^\n]*\n+/, "");
      body = body.replace(new RegExp(`(?<![^\\n])## [^\\n]+\\n[${WS}]*(?=(?<![^\\n])## |$)`, "g"), "");
      ctx.print(rstrip(body));
    }
    function cmdVaults(st, a, cfg, ctx) {
      const vs = listVaults(ctx);
      if (a.json) outJson(ctx, vs);
      else if (vs.length) {
        for (const v of vs) {
          const mark = truthy(cfg.vault) && resolvePath(expanduser(pystr(cfg.vault), ctx), ctx) === resolvePath(v.path, ctx) ? " (configured)" : "";
          ctx.print(`${v.path}${v.open ? "  [open]" : ""}${mark}`);
        }
      } else {
        ctx.print("(no Obsidian vaults found: open/create a vault in Obsidian first, or pass --vault <folder>)");
      }
      return false;
    }
    function cliScript() {
      const main = !process.versions.electron && typeof require !== "undefined" && require.main && require.main.filename;
      if (main) return main;
      const p = path3.join(__dirname, "otask.js");
      return isFile(p) ? p : null;
    }
    function cmdEnv(st, a, cfg, ctx) {
      let ok = true;
      ctx.print(`node     ${process.version}`);
      const script = cliScript();
      ctx.print(`script   ${script ? resolvePath(script, ctx) : "(not found: inside Obsidian, or not built)"}`);
      const w = which("obsidian-tasks", ctx) || which("otask", ctx);
      ctx.print(`on PATH  ${w || "no (run: node setup.js)"}`);
      const cp = configPath(ctx);
      ctx.print(`config   ${cp}${exists(abs(cp, ctx)) ? "" : " (missing: run obsidian-tasks init)"}`);
      if (!truthy(cfg.vault)) {
        ctx.print("vault    not configured");
        return false;
      }
      st = new Store(cfg, ctx);
      ctx.print(`vault    ${st.vault}  root: ${st.rootname}/`);
      let humans = cfg.humans;
      if (typeof humans === "string") humans = Array.from(humans);
      ctx.print(`people   you: ${pystr(cfg.user)}` + (truthy(cfg.humans) ? ` · humans: ${(humans || []).map(pystr).join(", ")}` : "") + ` · default agent: ${pystr(cfg.agent)}`);
      if ([null, void 0, "", "user"].includes(cfg.user)) {
        ctx.print("⚠ your name is not set: obsidian-tasks init --user NAME (your 👤 tasks and Dashboard → My tasks use it)");
        ok = false;
      }
      if (!isDir(st.projectsDir)) {
        ctx.print("✗ task folder not initialised: run obsidian-tasks init");
        ok = false;
      }
      for (const wmsg of obsidianChecks(st.vault, ctx)) {
        ctx.print("⚠ " + wmsg);
        ok = false;
      }
      ctx.print(ok ? "✔ all good" : "(fix the items above)");
      return false;
    }
    function getuser(ctx) {
      for (const k of ["LOGNAME", "USER", "LNAME", "USERNAME"]) if (ctx.env[k]) return ctx.env[k];
      return os.userInfo().username;
    }
    async function cmdInit(st, a, cfg, ctx) {
      const notes = [];
      let vault = a.vault || (truthy(cfg.vault) ? cfg.vault : null) || detectVault(ctx);
      if (!vault) {
        const vs = listVaults(ctx);
        die("cannot pick the Obsidian vault automatically: pass --vault <path>" + (vs.length ? vs.map((v) => `
  candidate: ${v.path}`).join("") : ""));
      }
      vault = resolvePath(expanduser(pystr(vault), ctx), ctx);
      if (!isDir(vault)) die(`vault folder ${vault} does not exist`);
      if (isDir(path3.join(vault, ".obsidian"))) pluginSource(vault);
      const newcfg = Object.assign({}, cfg);
      Object.assign(newcfg, { vault, root: a.root || (truthy(cfg.root) ? cfg.root : null) || "Tasks" });
      if (a.agent_default) newcfg.agent = a.agent_default;
      if (a.user) newcfg.user = a.user;
      else if ([null, void 0, "", "user"].includes(cfg.user)) {
        try {
          newcfg.user = getuser(ctx);
        } catch (e) {
        }
        const msg = `user not given: using your login name '${pystr(newcfg.user)}' (change: obsidian-tasks init --user NAME)`;
        notes.push(msg);
        if (!a.json) ctx.print("  " + msg);
      }
      const cp = configPath(ctx);
      const humans = (truthy(newcfg.humans) ? typeof newcfg.humans === "string" ? Array.from(newcfg.humans) : newcfg.humans : []).map(pystr);
      for (const h of a.human || []) if (!humans.includes(h)) humans.push(h);
      newcfg.humans = humans;
      const keep = {};
      for (const k of ["vault", "root", "agent", "user", "humans", "strict_labels"]) keep[k] = newcfg[k];
      writeIfChanged(abs(cp, ctx), yamlDump(keep));
      st = new Store(newcfg, ctx);
      for (const d of [st.projectsDir, st.meta]) fs2.mkdirSync(d, { recursive: true });
      let plugin = null;
      await st.withLock(() => {
        rebuild(st);
        removeCssSnippet(st);
        plugin = installPlugin(st, true);
      });
      const warnings = obsidianChecks(st.vault, ctx);
      if (a.json) {
        outJson(ctx, {
          vault: st.vault,
          root: st.rootname,
          config: cp,
          dashboard: st.dashboard(),
          plugin_dir: pluginDir(st),
          plugin_installed: plugin !== null,
          user: newcfg.user === void 0 ? null : newcfg.user,
          agent: newcfg.agent === void 0 ? null : newcfg.agent,
          humans,
          warnings: [...notes, ...warnings]
        });
        return false;
      }
      ctx.print(`✔ obsidian-tasks ready: vault ${st.vault}, root ${st.rootname}/ (config ${cp})`);
      ctx.print(`  you: ${pystr(newcfg.user)} (👤 tasks) · default agent: ${pystr(newcfg.agent)} (🤖 tasks, tag #${AGENT_TAG})` + (humans.length ? ` · other people: ${humans.join(", ")}` : ""));
      ctx.print(`  dashboard: ${st.dashboard()}`);
      if (plugin) ctx.print(`  plugin: ${plugin} (Obsidian plugin '${PLUGIN_ID}'; enable it in Settings → Community plugins if it is off)`);
      for (const wmsg of warnings) ctx.print("  ⚠ " + wmsg);
      return false;
    }
    function cmdProject(st, a, cfg, ctx) {
      const agent = a.agent;
      if (a.pcmd === "add") {
        const key = a.key.toUpperCase();
        if (!KEY_RE.test(key)) die("project key must be 2-10 chars, A-Z/0-9, starting with a letter (e.g. WEB, AGENT2)");
        if (exists(st.projectPage(key))) die(`project ${key} already exists`);
        const fm = {
          key,
          name: a.name,
          status: "active",
          description: oneLine(a.desc || ""),
          repo: a.repo || "",
          created: nowIso(),
          created_by: agent,
          tags: ["otask/project"]
        };
        fs2.mkdirSync(path3.join(st.projectDir(key), "Tasks"), { recursive: true });
        writeIfChanged(st.projectPage(key), dumpFm(fm) + putAuto("\n## Notes\n\n", ""));
        ctx.print(`✔ project ${key} · ${a.name}
  page: ${st.projectPage(key)}`);
        return true;
      }
      if (a.pcmd === "list") {
        const tasks = st.allTasks();
        const rows = [];
        for (const [key, pr] of st.projects()) {
          const pts = tasks.filter((t) => t.key === key);
          const g = (k, d) => pr.fm[k] !== void 0 ? pr.fm[k] : d;
          rows.push({
            key,
            name: g("name", null),
            status: g("status", "active"),
            open: pts.filter((t) => t.isOpen).length,
            done: pts.filter((t) => t.status === "done").length,
            description: g("description", ""),
            repo: g("repo", "")
          });
        }
        if (a.json) outJson(ctx, rows);
        else {
          for (const r of rows) {
            ctx.print(`${ljust(r.key, 10)} ${ljust(r.status, 9)} open ${ljust(r.open, 4)} done ${ljust(r.done, 4)} ${pystr(r.name)}` + (truthy(r.description) ? ` · ${pystr(r.description)}` : ""));
          }
          if (!rows.length) ctx.print('(no projects: `obsidian-tasks project add KEY "Name"`)');
        }
        return false;
      }
      if (a.pcmd === "show") {
        const key = resolveProject(st, a.key);
        const pr = st.requireProject(key);
        const tasks = st.allTasks().filter((t) => t.key === key);
        const tmap = st.taskMap();
        if (a.json) {
          outJson(ctx, { project: pr.fm, tasks: tasks.map((t) => t.toDict()) });
          return false;
        }
        const fm = pr.fm;
        ctx.print(`${key} · ${pystr(fm.name !== void 0 ? fm.name : null)} [${pystr(fm.status !== void 0 ? fm.status : "active")}]`);
        if (truthy(fm.description)) ctx.print(pystr(fm.description));
        ctx.print(`page: ${pr.path}`);
        ctx.print(STATUSES2.map((s) => `${s} ${tasks.filter((t) => t.status === s).length}`).join(" · "));
        for (const t of sortTasks(tasks.filter((t2) => t2.isOpen))) ctx.print("  " + line(t, tmap));
        return false;
      }
      if (a.pcmd === "set") {
        const key = a.key.toUpperCase();
        const pr = st.requireProject(key);
        const fm = pr.fm;
        for (const k of ["name", "status", "repo"]) if (a[k] !== null && a[k] !== void 0) fm[k] = a[k];
        if (a.desc !== null && a.desc !== void 0) fm.description = oneLine(a.desc);
        writeIfChanged(pr.path, dumpFm(fm, ["key", "name", "status", "description", "repo"]) + pr.body);
        ctx.print(`✔ project ${key} updated`);
        return true;
      }
      if (a.pcmd === "link") {
        const key = a.key.toUpperCase();
        st.requireProject(key);
        const f = path3.join(ctx.cwd, ".otask-project");
        fs2.writeFileSync(abs(f, ctx), key + "\n", "utf8");
        ctx.print(`✔ ${f} → ${key} (commands run below this folder default to -p ${key})`);
        return false;
      }
      die("usage: obsidian-tasks project {add,list,show,set,link}");
    }
    function cmdLabel(st, a, cfg, ctx) {
      if (a.lcmd === "add") {
        const name = normLabel(a.name);
        if (st.labels().has(name)) die(`label ${name} already exists`);
        makeLabel(st, name, a.desc || "", a.color, a.agent);
        ctx.print(`✔ label ${name}`);
        return true;
      }
      if (a.lcmd === "list") {
        const used = new Counter();
        const openc = new Counter();
        for (const t of st.allTasks()) {
          for (const l of t.labels) {
            used.inc(l);
            if (t.isOpen) openc.inc(l);
          }
        }
        const labs = st.labels();
        const rows = sortedStrs([.../* @__PURE__ */ new Set([...labs.keys(), ...used.keys()])]).map((n) => ({
          label: n,
          description: labs.has(n) ? labs.get(n).fm.description !== void 0 ? labs.get(n).fm.description : "" : "(unregistered)",
          open: openc.g(n),
          total: used.g(n)
        }));
        if (a.json) outJson(ctx, rows);
        else {
          for (const r of rows) ctx.print(`${ljust(r.label, 24)} open ${ljust(r.open, 4)} total ${ljust(r.total, 4)} ${pystr(r.description)}`);
          if (!rows.length) ctx.print("(no labels: `obsidian-tasks label add NAME --desc ...`)");
        }
        return false;
      }
      if (a.lcmd === "rename" || a.lcmd === "rm") {
        const old = normLabel(a.name);
        const nw = a.lcmd === "rename" ? normLabel(a.new) : null;
        const labs = st.labels();
        if (!labs.has(old) && !st.allTasks().some((t) => t.labels.includes(old))) die(`no label ${reprStr(old)}; see \`obsidian-tasks label list\``);
        if (nw && labs.has(nw)) die(`label ${nw} already exists`);
        let n = 0;
        for (const t of st.allTasks()) {
          if (t.labels.includes(old)) {
            const ls = t.labels.filter((l) => l !== old);
            if (nw && !ls.includes(nw)) ls.push(nw);
            t.fm.labels = ls;
            t.touch();
            t.log(a.agent, nw ? `label ${old} → ${nw}` : `label ${old} removed`);
            t.save();
            n++;
          }
        }
        const entry = labs.has(old) ? labs.get(old) : null;
        labs.delete(old);
        if (nw) labs.set(nw, entry || { fm: { description: "", created: nowIso(), created_by: a.agent } });
        st.saveLabels(labs);
        ctx.print(`✔ label ${old} ${nw ? "renamed to " + nw : "removed"} (${n} tasks updated)`);
        return true;
      }
      die("usage: obsidian-tasks label {add,list,rename,rm}");
    }
    function cmdAdd(st, a, cfg, ctx) {
      const key = resolveProject(st, a.project);
      st.requireProject(key);
      const labels = splitCsv(a.label).map(normLabel);
      const created = ensureLabels(st, labels, a.create_labels, a.agent);
      const tmap = st.taskMap();
      const deps = splitCsv(a.dep).map(normId);
      for (const d of [...deps, ...a.parent ? [normId(a.parent)] : []]) if (!tmap.has(d)) die(`no such task ${d}`);
      let assignee = null;
      if (a.assignee) assignee = a.assignee === "me" ? a.agent : normName(a.assignee);
      if (a.for_ && assignee) checkKindAssignee(st, a.for_ === "agent", assignee);
      let agentTask;
      if (a.for_) agentTask = a.for_ === "agent";
      else if (assignee) agentTask = !st.isHuman(assignee);
      else agentTask = !st.isHuman(a.agent);
      const title = oneLine(a.title);
      const o2 = { agentTask };
      o2.status = normStatus(a.status);
      o2.priority = normPriority(a.priority);
      o2.type = normType(a.type);
      o2.assignee = assignee;
      o2.labels = labels;
      o2.parent = a.parent ? normId(a.parent) : null;
      o2.deps = deps;
      o2.due = parseDateArg(a.due);
      o2.estimate = a.estimate;
      o2.desc = readInput(a.desc, ctx);
      o2.acs = a.ac || [];
      const t = createTask(st, key, title, a.agent, o2);
      if (a.json) outJson(ctx, t.toDict());
      else {
        ctx.print(`✔ created ${t.id} · ${t.title}  (${KIND_ICON[t.kind]} ${t.kind} task)
  path: ${t.path}` + (created.length ? `
  new labels: ${created.join(", ")}` : ""));
      }
      return true;
    }
    function filterTasks(st, a) {
      let tasks = st.allTasks();
      if (a.project || a.here) {
        const key = resolveProject(st, a.project);
        tasks = tasks.filter((t) => t.key === key);
      }
      const statuses = splitCsv(a.status).map(normStatus);
      if (statuses.length) tasks = tasks.filter((t) => statuses.includes(t.status));
      else if (!a.all) tasks = tasks.filter((t) => t.isOpen);
      if (!a.archived) tasks = tasks.filter((t) => !t.archived);
      for (let l of splitCsv(a.label)) {
        l = normLabel(l);
        tasks = tasks.filter((t) => t.labels.includes(l) || t.labels.some((x) => x.startsWith(l + "/")));
      }
      if (a.for_) tasks = tasks.filter((t) => t.kind === a.for_);
      if (a.assignee) {
        let who = a.assignee;
        if (who === "me") who = a.agent;
        tasks = tasks.filter((t) => who === "none" ? !t.assignee : t.assignee === who);
      }
      const prios = splitCsv(a.priority).map(normPriority);
      if (prios.length) tasks = tasks.filter((t) => prios.includes(t.priority));
      const types = splitCsv(a.type).map(normType);
      if (types.length) tasks = tasks.filter((t) => types.includes(t.type));
      if (a.parent) {
        const pid = normId(a.parent);
        tasks = tasks.filter((t) => t.parent === pid);
      }
      return tasks;
    }
    function cmdList(st, a, cfg, ctx) {
      let tasks = sortTasks(filterTasks(st, a), a.sort);
      if (a.limit) tasks = tasks.slice(0, a.limit);
      if (a.json) {
        outJson(ctx, tasks.map((t) => t.toDict()));
        return false;
      }
      const tmap = st.taskMap();
      for (const t of tasks) ctx.print(line(t, tmap));
      if (!tasks.length) ctx.print("(no matching tasks)");
      return false;
    }
    function cmdShow(st, a, cfg, ctx) {
      const ts = a.ids.map((i) => st.get(i));
      if (a.json) {
        outJson(ctx, ts.length > 1 ? ts.map((t) => t.toDict(true)) : ts[0].toDict(true));
        return false;
      }
      ts.forEach((t, i) => {
        if (i) ctx.print("\n" + "─".repeat(60));
        printTask(ctx, t);
      });
      return false;
    }
    function cmdUpdate(st, a, cfg, ctx) {
      const t = st.get(a.id);
      const agent = a.agent;
      const changes = [];
      if (a.title) {
        const old = t.title;
        t.fm.title = oneLine(a.title);
        t.body = t.body.replace(/^# [^\n]*/, () => `# ${t.id} · ${t.fm.title}`);
        changes.push(`title “${old}” → “${t.fm.title}”`);
      }
      if (a.type) {
        changes.push(`type ${t.type} → ${normType(a.type)}`);
        t.fm.type = normType(a.type);
      }
      if (a.for_) {
        const m = t.setKind(a.for_ === "agent");
        if (m) changes.push(m);
      }
      if (a.priority) {
        const p = normPriority(a.priority);
        if (p !== t.priority) {
          changes.push(`priority ${t.priority} → ${p}`);
          t.fm.priority = p;
        }
      }
      if (a.status) {
        const m = setStatus(t, normStatus(a.status));
        if (m) changes.push(m);
      }
      if (a.assignee !== null && a.assignee !== void 0) {
        const who = ["none", ""].includes(a.assignee) ? "" : a.assignee === "me" ? agent : normName(a.assignee);
        if (who && a.for_) checkKindAssignee(st, a.for_ === "agent", who);
        if (who !== t.assignee) {
          changes.push(`assignee ${t.assignee || "—"} → ${who || "—"}`);
          t.fm.assignee = who;
          if (who && !a.for_) {
            const km = t.setKind(!st.isHuman(who));
            if (km) changes.push(km);
          }
          if (truthy(t.get("claimed_by")) && t.get("claimed_by") !== who) {
            delete t.fm.claimed_by;
            delete t.fm.claimed_at;
          }
        }
      }
      if (a.due !== null && a.due !== void 0) {
        const d = parseDateArg(a.due);
        changes.push(`due → ${d || "—"}`);
        t.fm.due = d;
      }
      if (a.estimate !== null && a.estimate !== void 0) {
        t.fm.estimate = a.estimate;
        changes.push(`estimate → ${a.estimate}`);
      }
      let tmap = null;
      if (a.parent !== null && a.parent !== void 0) {
        if (["none", ""].includes(a.parent)) {
          delete t.fm.parent;
          changes.push("parent removed");
        } else {
          const pid = normId(a.parent);
          tmap = st.taskMap();
          if (!tmap.has(pid) || pid === t.id) die(`bad parent ${pid}`);
          t.fm.parent = wl(pid);
          changes.push(`parent → ${pid}`);
        }
      }
      const addL = splitCsv(a.add_label).map(normLabel);
      const rmL = splitCsv(a.rm_label).map(normLabel);
      if (addL.length) ensureLabels(st, addL, a.create_labels, agent);
      if (addL.length || rmL.length) {
        const cur = t.labels;
        const ls = [...cur.filter((l) => !rmL.includes(l)), ...addL.filter((l) => !cur.includes(l))];
        if (ls.length !== cur.length || ls.some((l, i) => l !== cur[i])) {
          changes.push(`labels → ${ls.join(", ") || "—"}`);
          t.fm.labels = ls;
        }
      }
      const addD = splitCsv(a.add_dep).map(normId);
      const rmD = splitCsv(a.rm_dep).map(normId);
      if (addD.length || rmD.length) {
        tmap = tmap && tmap.size ? tmap : st.taskMap();
        for (const d of addD) if (!tmap.has(d) || d === t.id) die(`bad dependency ${d}`);
        const cur = t.deps;
        const ds = [...cur.filter((d) => !rmD.includes(d)), ...addD.filter((d) => !cur.includes(d))];
        if (wouldCycle(t.id, ds, tmap)) die("dependency cycle");
        t.fm.depends_on = ds.map(wl);
        changes.push(`depends on → ${ds.join(", ") || "—"}`);
      }
      if (a.desc !== null && a.desc !== void 0) {
        t.body = setSection(t.body, "Description", nestHeadings(readInput(a.desc, ctx) || ""));
        changes.push("description updated");
      }
      for (const ac of a.add_ac || []) {
        t.body = appendSection(t.body, "Acceptance criteria", `- [ ] ${oneLine(ac)}`);
        changes.push(`criterion added: ${oneLine(ac)}`);
      }
      if (!changes.length) {
        ctx.print("nothing to change");
        return false;
      }
      t.touch();
      t.log(agent, changes.join("; "));
      t.save();
      ctx.print(`✔ ${t.id}: ` + changes.join("; "));
      return true;
    }
    function wouldCycle(tid, deps, tmap) {
      const seen = /* @__PURE__ */ new Set();
      const stack = [...deps];
      while (stack.length) {
        const d = stack.pop();
        if (d === tid) return true;
        if (seen.has(d) || !tmap.has(d)) continue;
        seen.add(d);
        stack.push(...tmap.get(d).deps);
      }
      return false;
    }
    function cmdMove(st, a, cfg, ctx) {
      const out = [];
      for (const tid of a.ids) {
        const t = st.get(tid);
        const nw = normStatus(a.status);
        const msgs = nw === "in-progress" ? claim(t, a.agent, a.force) : [];
        const m = setStatus(t, nw);
        if (m) msgs.push(m);
        if (a.note) msgs.push(`note: ${oneLine(a.note)}`);
        if (!msgs.length) {
          out.push(`${t.id} already ${nw}`);
          continue;
        }
        t.log(a.agent, msgs.join("; "));
        t.save();
        out.push(`✔ ${t.id}: ` + msgs.join("; "));
      }
      ctx.print(out.join("\n"));
      return true;
    }
    function cmdClaim(st, a, cfg, ctx) {
      const t = st.get(a.id);
      const tmap = st.taskMap();
      if (!t.isAgent && !st.isHuman(a.agent) && !a.force) {
        die(`${t.id} is the user's own task (no #${AGENT_TAG} tag). Ask the user first; then \`obsidian-tasks update ${t.id} --for agent\` or pass --force`);
      }
      const msgs = claim(t, a.agent, a.force);
      if (a.cmd === "start") {
        const u = unmetDeps(t, tmap);
        if (u.length && !a.force) die(`${t.id} waits on unfinished ${u.join(", ")} (pass --force to start anyway)`);
        const m = setStatus(t, "in-progress");
        if (m) msgs.push(m);
      }
      if (msgs.length) t.log(a.agent, msgs.join("; "));
      t.save();
      ctx.print(`✔ ${t.id} · ${t.title}: ` + (msgs.join("; ") || "already yours"));
      ctx.print(`  path: ${t.path}`);
      if (t.lastHandoff()) ctx.print("\nLatest handoff:\n" + t.lastHandoff());
      return true;
    }
    function cmdRelease(st, a, cfg, ctx) {
      const t = st.get(a.id);
      if (truthy(t.get("claimed_by")) && t.get("claimed_by") !== a.agent && !a.force) {
        die(`${t.id} is claimed by ${pystr(t.get("claimed_by"))}, not ${a.agent}`);
      }
      delete t.fm.claimed_by;
      delete t.fm.claimed_at;
      const msgs = ["released claim"];
      if (a.unassign) {
        t.fm.assignee = "";
        msgs.push("unassigned");
      }
      if (a.status) {
        const m = setStatus(t, normStatus(a.status));
        if (m) msgs.push(m);
      }
      t.touch();
      t.log(a.agent, msgs.join("; "));
      t.save();
      ctx.print(`✔ ${t.id}: ` + msgs.join("; "));
      return true;
    }
    function cmdDone(st, a, cfg, ctx) {
      for (const tid of a.ids) {
        const t = st.get(tid);
        const msgs = [];
        if (a.check_all) {
          t.body = toggleAc(t.body, null, true);
          msgs.push("all criteria checked");
        }
        const openAc = splitlines(getSection(t.body, "Acceptance criteria")).filter((l) => strip(l).startsWith("- [ ]"));
        const target = a.cmd === "cancel" ? "cancelled" : "done";
        const m = setStatus(t, target);
        if (m) msgs.push(m);
        if (a.note) {
          const note = readInput(a.note, ctx);
          t.body = appendSection(t.body, "Notes", `### ${stamp()} · ${a.agent} · ${target === "done" ? "resolution" : "cancelled"}

${strip(nestHeadings(note))}`);
          msgs.push(`note: ${cpSlice(oneLine(note), 0, 120)}`);
        }
        if (msgs.length) t.log(a.agent, msgs.join("; "));
        t.save();
        ctx.print(`✔ ${t.id} · ${t.title}: ` + msgs.join("; "));
        if (openAc.length && target === "done" && !a.check_all) {
          ctx.print(`  ⚠ ${openAc.length} acceptance criteria still unchecked (obsidian-tasks check ${t.id} N, or --check-all)`);
        }
      }
      return true;
    }
    function toggleAc(body, idx, val) {
      const sec = getSection(body, "Acceptance criteria");
      const lines = splitlines(sec);
      let n = 0;
      const re = new RegExp(`^([${WS}]*- \\[)([ xX])(\\] [^\\n]*)$`);
      lines.forEach((l, i) => {
        const m = re.exec(l);
        if (m) {
          n++;
          if (idx === null || idx.includes(n)) lines[i] = m[1] + (val ? "x" : " ") + m[3];
        }
      });
      if (idx && idx.length && Math.max(...idx) > n) die(`only ${n} acceptance criteria`);
      return setSection(body, "Acceptance criteria", lines.join("\n"));
    }
    function cmdCheck(st, a, cfg, ctx) {
      const t = st.get(a.id);
      let idx = null;
      if (!a.all) {
        idx = splitCsv(a.n === null || a.n === void 0 ? [] : [a.n]).map((x) => {
          if (!/^[\s]*[-+]?\d+(_\d+)*[\s]*$/.test(x)) die(`bad criterion number ${reprStr(x)}`);
          return parseInt(x.replace(/_/g, ""), 10);
        });
      }
      if (!a.all && !idx.length) {
        const sec = getSection(t.body, "Acceptance criteria");
        const items = splitlines(sec).filter((l) => new RegExp(`^[${WS}]*- \\[[ xX]\\]`).test(l));
        items.forEach((l, i) => ctx.print(`${i + 1}. ${strip(l)}`));
        return false;
      }
      t.body = toggleAc(t.body, idx, !a.uncheck);
      t.touch();
      t.log(a.agent, `criteria ${idx === null ? "all" : idx.join(",")} ${a.uncheck ? "un" : ""}checked`);
      t.save();
      ctx.print(`✔ ${t.id}: criteria updated`);
      return true;
    }
    function cmdLog(st, a, cfg, ctx) {
      const t = st.get(a.id);
      const msg = readInput(a.message, ctx);
      if (a.cmd === "note" || strip(msg).includes("\n")) {
        t.body = appendSection(t.body, "Notes", `### ${stamp()} · ${a.agent}

${strip(nestHeadings(msg))}`);
        t.log(a.agent, "note: " + cpSlice(oneLine(msg), 0, 140));
      } else {
        t.log(a.agent, msg);
      }
      t.touch();
      t.save();
      ctx.print(`✔ ${t.id}: logged`);
      return true;
    }
    function cmdHandoff(st, a, cfg, ctx) {
      const t = st.get(a.id);
      const to = a.to ? normName(a.to) : "any";
      const lines = [`### ${stamp()} · ${a.agent} → ${to}`, "", `**Summary:** ${oneLine(readInput(a.summary, ctx))}`];
      if (a.next) lines.push("", "**Next steps:**", ...a.next.map((x) => `- [ ] ${oneLine(x)}`));
      if (a.blocker) lines.push("", "**Blockers / open questions:**", ...a.blocker.map((x) => `- ${oneLine(x)}`));
      const files = splitCsv(a.files);
      if (files.length) lines.push("", "**Files / refs:** " + files.map((f) => `\`${f}\``).join(", "));
      if (a.context) lines.push("", "**Context:**", "", strip(nestHeadings(readInput(a.context, ctx))));
      t.body = appendSection(t.body, "Handoff", lines.join("\n"));
      t.fm.handoff_from = a.agent;
      t.fm.handoff_to = to;
      t.fm.handoff_at = nowIso();
      delete t.fm.claimed_by;
      delete t.fm.claimed_at;
      t.fm.assignee = to === "any" ? "" : to;
      const nw = a.status ? normStatus(a.status) : t.status === "in-progress" ? "todo" : t.status;
      const msgs = [`handoff → ${to}: ${cpSlice(oneLine(a.summary), 0, 120)}`];
      const km = t.setKind(!st.isHuman(to));
      if (km) msgs.push(km);
      const m = setStatus(t, nw);
      if (m) msgs.push(m);
      t.touch();
      t.log(a.agent, msgs.join("; "));
      t.save();
      ctx.print(`✔ ${t.id} handed off to ${to} (status ${t.status})`);
      return true;
    }
    function pickNext(st, agent, key) {
      const tmap = st.taskMap();
      const want = st.isHuman(agent) ? "human" : "agent";
      const tasks = st.allTasks().filter((t) => t.isOpen && !t.archived && (!key || t.key === key));
      const out = [];
      const seen = /* @__PURE__ */ new Set();
      const add = (reason, ts) => {
        for (const t of sortTasks(ts)) {
          if (!seen.has(t.id)) {
            seen.add(t.id);
            out.push([reason, t]);
          }
        }
      };
      add("handoff", tasks.filter((t) => handoffFor(st, t, agent)));
      add("resume", tasks.filter((t) => t.status === "in-progress" && t.get("claimed_by") === agent));
      add("todo", tasks.filter((t) => t.status === "todo" && t.type !== "epic" && t.kind === want && ["", agent].includes(t.assignee) && [null, "", agent].includes(t.get("claimed_by")) && !unmetDeps(t, tmap).length));
      return out;
    }
    function cmdNext(st, a, cfg, ctx) {
      const key = resolveProject(st, a.project, false);
      const cands = pickNext(st, a.agent, key);
      if (a.json) {
        outJson(ctx, cands.slice(0, a.n).map(([r, t]) => Object.assign({ reason: r }, t.toDict())));
        return false;
      }
      if (!cands.length) {
        ctx.print("nothing ready: no handoffs, nothing in progress, no unblocked todo" + (key ? ` in ${key}` : ""));
        return false;
      }
      if (a.claim) {
        const [r, t] = cands[0];
        a.id = t.id;
        a.cmd = "start";
        ctx.print(`→ picking ${t.id} (${r})`);
        return cmdClaim(st, a, cfg, ctx);
      }
      const tmap = st.taskMap();
      for (const [r, t] of cands.slice(0, a.n)) ctx.print(`[${ljust(r, 7)}] ` + line(t, tmap));
      return false;
    }
    function cmdBrief(st, a, cfg, ctx) {
      const key = resolveProject(st, a.project, false);
      const agent = a.agent;
      const human = st.isHuman(agent);
      const want = human ? "human" : "agent";
      const tasks = st.allTasks().filter((t) => !t.archived && (!key || t.key === key));
      const tmap = st.taskMap();
      const inbox = tasks.filter((t) => t.isOpen && handoffFor(st, t, agent));
      const mine = tasks.filter((t) => t.status === "in-progress" && (t.get("claimed_by") === agent || t.assignee === agent));
      const review = tasks.filter((t) => t.status === "review" && (human || t.kind === want));
      const blocked = tasks.filter((t) => t.isOpen && t.kind === want && (t.status === "blocked" || unmetDeps(t, tmap).length && t.status === "todo"));
      const nxt = pickNext(st, agent, key).filter(([r]) => r === "todo").map(([, t]) => t).slice(0, a.n);
      const others = tasks.filter((t) => t.status === "in-progress" && !mine.includes(t) && (human || t.kind === "agent"));
      const worker = (t) => pystr(t.get("claimed_by") || t.assignee || "");
      const agentsAtWork = human ? others.filter((t) => worker(t) ? !st.isHuman(worker(t)) : t.kind === "agent") : [];
      const peopleAtWork = human ? others.filter((t) => !agentsAtWork.includes(t)) : others;
      if (a.json) {
        outJson(ctx, {
          agent,
          project: key,
          inbox: inbox.map((t) => Object.assign(t.toDict(), { handoff: t.lastHandoff() })),
          in_progress_mine: mine.map((t) => t.toDict()),
          in_progress_others: others.map((t) => t.toDict()),
          review: review.map((t) => t.toDict()),
          blocked: blocked.map((t) => t.toDict()),
          next: nxt.map((t) => t.toDict())
        });
        return false;
      }
      ctx.print(`== obsidian-tasks brief · ${KIND_ICON[want]} ${agent} (${want} tasks)` + (key ? ` · project ${key}` : " · all projects") + " ==");
      const sec = [
        ["📥 Handoffs to you", inbox],
        ["▶ Your in-progress", mine],
        ["⏭ Next up", nxt],
        ["🟣 Waiting for review", review],
        ["⛔ Blocked", blocked],
        ["🤖 Agents at work", agentsAtWork],
        ["👥 Others in progress", peopleAtWork]
      ];
      for (const [title, ts] of sec) {
        if (!ts.length) continue;
        ctx.print(`
${title} (${ts.length})`);
        for (const t of sortTasks(ts).slice(0, 15)) {
          ctx.print("  " + line(t, tmap));
          if (title.startsWith("📥") && t.lastHandoff()) {
            for (const l of splitlines(t.lastHandoff()).slice(1, 12)) if (strip(l)) ctx.print("      " + l);
          }
          if ((title.startsWith("👥") || title.startsWith("🤖")) && truthy(t.get("claimed_by"))) {
            ctx.print(`      claimed by ${pystr(t.get("claimed_by"))} · updated ${ago(t.get("updated"))}`);
          }
        }
      }
      if (!sec.some(([, ts]) => ts.length)) ctx.print("\nNo open work. Create tasks with `obsidian-tasks add`.");
      ctx.print(`
dashboard: ${st.dashboard()}`);
      return false;
    }
    function cmdSearch(st, a, cfg, ctx) {
      const q = a.query.toLowerCase();
      const tasks = a.project || truthy(a.status) ? filterTasks(st, a) : st.allTasks();
      const hits = [];
      for (const t of tasks) {
        const hay = `${t.title}
${t.body}`.toLowerCase();
        if (hay.includes(q) || q.toUpperCase() === t.id) {
          const iu = hay.indexOf(q);
          let snip = "";
          if (iu >= 0) {
            const i = cpLen(hay.slice(0, iu));
            snip = oneLine(cpSlice(hay, Math.max(0, i - 50), i + 80));
          }
          hits.push([t, snip]);
        }
      }
      if (a.json) {
        outJson(ctx, hits.map(([t, s]) => Object.assign(t.toDict(), { snippet: s })));
        return false;
      }
      for (const [t, s] of hits) {
        ctx.print(line(t));
        if (s && !t.title.toLowerCase().includes(q)) ctx.print(`           …${s}…`);
      }
      if (!hits.length) ctx.print("(no match)");
      return false;
    }
    function cmdStats(st, a, cfg, ctx) {
      let tasks = st.allTasks();
      if (a.project) {
        const key = resolveProject(st, a.project);
        tasks = tasks.filter((t) => t.key === key);
      }
      const s = computeStats(tasks);
      if (a.json) {
        outJson(ctx, s);
        return false;
      }
      ctx.print(`total ${s.total} · open ${s.open} · done 30d ${s.done_30d} · avg cycle ${fmtHours(s.avg_cycle_hours_30d)} · avg lead ${fmtHours(s.avg_lead_hours_30d)}`);
      ctx.print("status:   " + Object.entries(s.by_status).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(" · "));
      ctx.print(`kind:     👤 human ${s.open_by_kind.human} open · 🤖 agent ${s.open_by_kind.agent} open`);
      ctx.print("priority: " + Object.entries(s.open_by_priority).filter(([, v]) => v).map(([k, v]) => `${k} ${v}`).join(" · ") + " (open)");
      for (const [k, v] of s.by_project) ctx.print(`  ${ljust(k, 10)} ` + STATUSES2.filter((x) => v.get(x)).map((x) => `${x} ${v.get(x) || 0}`).join(" · "));
      ctx.print("assignee: " + [...s.by_assignee].map(([k, v]) => `${k} ${v.get("open") || 0} open/${v.get("done_7d") || 0} done7d`).join(" · "));
      for (const name of ["overdue", "blocked", "stale", "handoffs_pending"]) {
        if (s[name].length) ctx.print(`${name}: ${s[name].join(", ")}`);
      }
      return false;
    }
    function cmdAgents(st, a, cfg, ctx) {
      const tasks = st.allTasks();
      const names = sortedStrs([.../* @__PURE__ */ new Set([
        ...tasks.filter((t) => t.assignee).map((t) => t.assignee),
        ...tasks.filter((t) => truthy(t.get("handoff_to"))).map((t) => pystr(t.get("handoff_to")))
      ])]);
      const rows = names.map((n) => ({
        agent: n,
        in_progress: tasks.filter((t) => t.assignee === n && t.status === "in-progress").length,
        open: tasks.filter((t) => t.assignee === n && t.isOpen).length,
        inbox: tasks.filter((t) => t.isOpen && t.get("handoff_to") === n).length,
        done: tasks.filter((t) => t.assignee === n && t.status === "done").length
      }));
      if (a.json) outJson(ctx, rows);
      else {
        for (const r of rows) {
          ctx.print(`${ljust(r.agent, 16)} in-progress ${ljust(r.in_progress, 3)} open ${ljust(r.open, 3)} inbox ${ljust(r.inbox, 3)} done ${r.done}`);
        }
      }
      return false;
    }
    function cmdDoctor(st, a, cfg, ctx) {
      const tasks = st.allTasks();
      const tmap = /* @__PURE__ */ new Map();
      const issues = [];
      const labels = st.labels();
      const projects = st.projects();
      for (const t of tasks) {
        if (tmap.has(t.id)) issues.push(`${t.id}: duplicate id (${t.path} and ${tmap.get(t.id).path})`);
        tmap.set(t.id, t);
        if (stemOf(t.path) !== t.id) issues.push(`${t.path}: file name does not match id ${t.id}`);
        if (!projects.has(t.key)) issues.push(`${t.id}: project ${t.key} has no project page`);
        if (!STATUSES2.includes(t.status)) issues.push(`${t.id}: bad status ${reprStr(t.status)}`);
        if (!PRIORITIES2.includes(t.priority)) issues.push(`${t.id}: bad priority ${reprStr(t.priority)}`);
        if (!TYPES2.includes(t.type)) issues.push(`${t.id}: bad type ${reprStr(t.type)}`);
        if (truthy(t.get("project")) && pystr(t.get("project")) !== t.key) {
          issues.push(`${t.id}: project field ${repr(t.get("project"))} does not match id prefix`);
        }
        for (const l of t.labels) if (!labels.has(l)) issues.push(`${t.id}: label ${reprStr(l)} is not registered`);
        if (truthy(t.get("claimed_by")) && t.isOpen) {
          const last = parseDt(t.get("updated"));
          if (last !== null && (now() - last) / 1e3 > STALE_CLAIM_HOURS * 3600) {
            issues.push(`${t.id}: stale claim by ${pystr(t.get("claimed_by"))} (updated ${ago(t.get("updated"))})`);
          }
        }
      }
      for (const t of tasks) {
        for (const d of t.deps) if (!tmap.has(d)) issues.push(`${t.id}: depends on missing ${d}`);
        if (t.parent && !tmap.has(t.parent)) issues.push(`${t.id}: parent ${t.parent} missing`);
        if (wouldCycle(t.id, t.deps, tmap)) issues.push(`${t.id}: dependency cycle`);
      }
      let fixed = 0;
      if (a.fix) {
        for (const t of tasks) {
          let changed = false;
          if (!STATUSES2.includes(t.status)) {
            const s = STATUS_ALIASES[t.status.toLowerCase().replace(/ /g, "-")];
            if (s && Object.prototype.hasOwnProperty.call(STATUS_ALIASES, t.status.toLowerCase().replace(/ /g, "-"))) {
              t.fm.status = s;
              changed = true;
            }
          }
          if (!PRIORITIES2.includes(t.priority)) {
            const pl = t.priority.toLowerCase();
            const p = Object.prototype.hasOwnProperty.call(PRIO_ALIASES, pl) && PRIO_ALIASES[pl] || ("0123".includes(t.priority) ? "P" + t.priority : null);
            if (p) {
              t.fm.priority = p;
              changed = true;
            }
          }
          if (t.get("project") !== t.key) {
            t.fm.project = t.key;
            changed = true;
          }
          if (!truthy(t.fm.id)) {
            t.fm.id = stemOf(t.path);
            changed = true;
          }
          if (changed) {
            t.log("otask", "doctor --fix normalised fields");
            t.save();
            fixed++;
          }
        }
        const unknown = sortedStrs([...new Set(tasks.flatMap((t) => t.labels))].filter((l) => !labels.has(l)));
        if (unknown.length && strictLabels(cfg)) {
          ctx.print("! not registering unknown labels (strict_labels): add them with `obsidian-tasks label add NAME` or remove them from the tasks: " + unknown.join(", "));
        } else {
          for (const l of unknown) {
            makeLabel(st, l, "", null, "otask");
            fixed++;
          }
        }
      }
      for (const i of issues) ctx.print("✗ " + i);
      ctx.print(`${tasks.length} tasks checked · ${issues.length} issue(s)` + (a.fix ? ` · ${fixed} fixed (re-run to verify)` : ""));
      return fixed > 0;
    }
    function cmdArchive(st, a, cfg, ctx) {
      const cut = subDays(now(), a.days);
      let n = 0;
      for (const t of st.allTasks()) {
        const c = parseDt(t.get("completed"));
        if (!t.archived && !t.isOpen && c !== null && c < cut) {
          const destDir = path3.join(path3.dirname(path3.dirname(t.path)), "Archive");
          fs2.mkdirSync(destDir, { recursive: true });
          fs2.renameSync(t.path, path3.join(destDir, path3.basename(t.path)));
          n++;
        }
      }
      ctx.print(`✔ archived ${n} task(s) closed more than ${a.days} days ago`);
      return n > 0;
    }
    function cmdPath(st, a, cfg, ctx) {
      ctx.print(a.id ? st.get(a.id).path : st.root);
      return false;
    }
    function cmdRebuild() {
      return true;
    }
    var o = (flags, x = {}) => Object.assign({ flags, action: "store" }, x);
    var pos = (dest, x = {}) => Object.assign({ dest, nargs: 1 }, x);
    var COMMON = [
      o(["--as"], { dest: "agent", metavar: "AGENT", help: "who is acting (default: $OTASK_AGENT or config 'agent')" }),
      o(["--json"], { action: "store_true", help: "machine-readable output" })
    ];
    var FOR_CHOICES = ["agent", "human"];
    var COMMANDS = [
      { name: "init", help: "set up the task vault (once)", func: cmdInit, args: [
        o(["--vault"], { help: "Obsidian vault folder (auto-detected if only one)" }),
        o(["--root"], { help: 'folder inside the vault (default "Tasks")' }),
        o(["--agent-default"], { help: "default agent name for this machine (default claude)" }),
        o(["--user"], { help: "your name: owner of your own (human) tasks and of edits made in Obsidian (default: your login name)" }),
        o(["--human"], { action: "append", metavar: "NAME", help: "another person (not an agent) who can own tasks; repeatable, added to `humans`" })
      ] },
      { name: "vaults", help: "list Obsidian vaults found on this machine", func: cmdVaults, args: [] },
      { name: "env", help: "check the installation (node, PATH, config, Obsidian)", func: cmdEnv, args: [] },
      { name: "project", help: "manage projects", func: cmdProject, args: [], sub: { dest: "pcmd", cmds: [
        { name: "add", help: "create a project", args: [
          pos("key", { help: "short uppercase key, e.g. WEB" }),
          pos("name"),
          o(["--desc", "-d"]),
          o(["--repo"], { help: "path or URL of the code repo" })
        ] },
        { name: "list", help: "list projects", args: [] },
        { name: "show", help: "project summary and open tasks", args: [pos("key", { nargs: "?" })] },
        { name: "set", help: "change name/description/status/repo", args: [
          pos("key"),
          o(["--name"]),
          o(["--desc", "-d"]),
          o(["--status"], { choices: ["active", "paused", "done", "archived"] }),
          o(["--repo"])
        ] },
        { name: "link", help: "write .otask-project here so -p defaults to KEY", args: [pos("key")] }
      ] } },
      { name: "label", help: "manage labels", func: cmdLabel, args: [], sub: { dest: "lcmd", cmds: [
        { name: "add", help: "register a label", args: [
          pos("name", { help: "lowercase, '/' for groups: area/backend" }),
          o(["--desc", "-d"]),
          o(["--color"])
        ] },
        { name: "list", help: "list labels with counts", args: [] },
        { name: "rename", help: "rename a label on every task", args: [pos("name"), pos("new")] },
        { name: "rm", help: "delete a label and remove it from tasks", args: [pos("name")] }
      ] } },
      { name: "add", aliases: ["create", "new"], help: "create a task", func: cmdAdd, args: [
        pos("title"),
        o(["-p", "--project"]),
        o(["-t", "--type"], { default: "task", help: TYPES2.join("|") }),
        o(["-P", "--priority"], { default: "P2", help: "P0 critical · P1 high · P2 medium · P3 low" }),
        o(["-s", "--status"], { default: "todo" }),
        o(["-l", "--label"], { action: "append", help: "comma separated, repeatable" }),
        o(["-a", "--assignee"], { help: "agent/person, or 'me'" }),
        o(["-d", "--desc"], { help: "markdown description; '-' = stdin, '@file' = file" }),
        o(["--ac"], { action: "append", help: "acceptance criterion (repeatable)" }),
        o(["--parent"], { help: "parent task/epic id" }),
        o(["--dep"], { action: "append", help: "depends on task id(s)" }),
        o(["--due"], { help: "YYYY-MM-DD, today, tomorrow, +3d, +2w" }),
        o(["--estimate"], { help: "free text, e.g. 2h, 3pt" }),
        o(["--create-labels"], { action: "store_true", help: "register unknown labels" }),
        o(["--for"], { dest: "for_", choices: FOR_CHOICES, help: "agent = work for AI agents (tag #agent); human = the user's own task. Default: from the assignee, else from who is creating it" })
      ] },
      { name: "list", aliases: ["ls"], help: "list tasks (open by default)", func: cmdList, args: [
        o(["-p", "--project"]),
        o(["-s", "--status"], { action: "append" }),
        o(["-l", "--label"], { action: "append" }),
        o(["-a", "--assignee"], { help: "name, 'me' or 'none'" }),
        o(["-P", "--priority"], { action: "append" }),
        o(["-t", "--type"], { action: "append" }),
        o(["--parent"]),
        o(["--for"], { dest: "for_", choices: FOR_CHOICES, help: "only agent work / only the user's tasks" }),
        o(["--all"], { action: "store_true", help: "include done/cancelled" }),
        o(["--archived"], { action: "store_true", help: "include archived" }),
        o(["--sort"], { choices: ["priority", "updated", "id", "completed"], default: "priority" }),
        o(["-n", "--limit"], { type: "int" })
      ] },
      { name: "show", aliases: ["view"], help: "show task(s) with full body", func: cmdShow, args: [pos("ids", { nargs: "+" })] },
      { name: "update", aliases: ["edit", "set"], help: "change task fields", func: cmdUpdate, args: [
        pos("id"),
        o(["--title"]),
        o(["-t", "--type"]),
        o(["-P", "--priority"]),
        o(["-s", "--status"]),
        o(["-a", "--assignee"], { help: "name, 'me' or 'none'" }),
        o(["--due"]),
        o(["--estimate"]),
        o(["--parent"], { help: "id or 'none'" }),
        o(["--add-label"], { action: "append" }),
        o(["--rm-label"], { action: "append" }),
        o(["--add-dep"], { action: "append" }),
        o(["--rm-dep"], { action: "append" }),
        o(["-d", "--desc"], { help: "replace description; '-' = stdin, '@file'" }),
        o(["--add-ac"], { action: "append" }),
        o(["--create-labels"], { action: "store_true" }),
        o(["--for"], { dest: "for_", choices: FOR_CHOICES, help: "switch between agent work and the user's task" })
      ] },
      { name: "move", aliases: ["mv", "status"], help: "set status of task(s)", func: cmdMove, args: [
        pos("ids", { nargs: "+", metavar: "ID" }),
        o(["--to"], { dest: "status", required: true, help: STATUSES2.join("|") }),
        o(["-m", "--note"]),
        o(["--force"], { action: "store_true" })
      ] },
      ...[["claim", "take ownership (no status change)"], ["start", "claim + in-progress"]].map(([name, h]) => ({
        name,
        help: h,
        func: cmdClaim,
        args: [
          pos("id"),
          o(["--force"], { action: "store_true", help: "take over another agent's claim / ignore deps" })
        ]
      })),
      { name: "release", help: "drop your claim", func: cmdRelease, args: [
        pos("id"),
        o(["--unassign"], { action: "store_true" }),
        o(["-s", "--status"]),
        o(["--force"], { action: "store_true" })
      ] },
      ...[["done", "mark done"], ["cancel", "mark cancelled"]].map(([name, h]) => ({
        name,
        help: h,
        func: cmdDone,
        args: [
          pos("ids", { nargs: "+", metavar: "ID" }),
          o(["-m", "--note"], { help: "resolution note (markdown; '-' = stdin)" }),
          o(["--check-all"], { action: "store_true", help: "tick every acceptance criterion" })
        ]
      })),
      { name: "check", help: "tick acceptance criteria (no N: list them)", func: cmdCheck, args: [
        pos("id"),
        pos("n", { nargs: "?", help: "1-based index, comma separated" }),
        o(["--all"], { action: "store_true" }),
        o(["--uncheck"], { action: "store_true" })
      ] },
      ...[["log", "one-line progress entry", ["comment"]], ["note", "longer markdown note", []]].map(([name, h, aliases]) => ({
        name,
        aliases,
        help: h,
        func: cmdLog,
        args: [pos("id"), pos("message", { help: "text; '-' = stdin, '@file' = file" })]
      })),
      { name: "handoff", help: "hand a task to another agent/session", func: cmdHandoff, args: [
        pos("id"),
        o(["--to"], { help: "agent name (default: any agent)" }),
        o(["--summary"], { required: true, help: "what was done / current state" }),
        o(["--next"], { action: "append", help: "next step (repeatable)" }),
        o(["--blocker"], { action: "append", help: "blocker or open question (repeatable)" }),
        o(["--files"], { action: "append", help: "files/refs touched (comma separated)" }),
        o(["--context"], { help: "extra markdown; '-' = stdin, '@file'" }),
        o(["-s", "--status"], { help: "status after handoff (default: in-progress → todo)" })
      ] },
      { name: "next", help: "what should I work on next", func: cmdNext, args: [
        o(["-p", "--project"]),
        o(["-n"], { type: "int", default: 5 }),
        o(["--claim"], { action: "store_true", help: "start the top pick" }),
        o(["--force"], { action: "store_true" })
      ] },
      { name: "brief", aliases: ["inbox"], help: "session-start overview for an agent", func: cmdBrief, args: [
        o(["-p", "--project"]),
        o(["-n"], { type: "int", default: 5 })
      ] },
      { name: "search", aliases: ["find"], help: "full-text search", func: cmdSearch, args: [
        pos("query"),
        o(["-p", "--project"]),
        o(["-s", "--status"], { action: "append" }),
        o(["--all"], { action: "store_true", default: true })
      ] },
      { name: "stats", help: "statistics", func: cmdStats, args: [o(["-p", "--project"])] },
      { name: "agents", help: "agents and their load", func: cmdAgents, args: [] },
      { name: "doctor", help: "validate the vault", func: cmdDoctor, args: [o(["--fix"], { action: "store_true" })] },
      { name: "archive", help: "move long-closed tasks to Archive/", func: cmdArchive, args: [o(["--days"], { type: "int", default: 30 })] },
      { name: "path", help: "print a task's file path (or the root)", func: cmdPath, args: [pos("id", { nargs: "?" })] },
      { name: "rebuild", aliases: ["sync"], help: "rewrite the bases and dashboards (only needed if one was deleted, or after an upgrade)", func: cmdRebuild, args: [] }
    ];
    var destOf = (a) => a.dest || (a.flags.find((f) => f.startsWith("--")) || a.flags[0]).replace(/^-+/, "").replace(/-/g, "_");
    var isPos = (a) => !a.flags;
    function parseInt10(s) {
      const t = strip(s);
      if (!/^[-+]?\d+(_\d+)*$/.test(t)) return null;
      return parseInt(t.replace(/_/g, ""), 10);
    }
    function makeOption(a) {
      const flags = [...a.flags].sort((x, y) => x.length - y.length || cmpStr(x, y));
      const meta = (a.metavar || destOf(a).replace(/_$/, "")).toLowerCase();
      const opt = new Option2(flags.join(", ") + (a.action === "store_true" ? "" : ` <${meta}>`), a.help || "");
      if (a.choices) opt.choices(a.choices);
      if (a.type === "int") {
        opt.argParser((v) => {
          const n = parseInt10(v);
          if (n === null) throw new InvalidArgumentError2("not an integer.");
          return n;
        });
      }
      if (a.action === "append") opt.argParser((v, prev) => (prev || []).concat([v]));
      if (a.default !== void 0) opt.default(a.default);
      if (a.required) opt.makeOptionMandatory();
      return opt;
    }
    function buildProgram(ctx, state) {
      const program2 = new Command2("obsidian-tasks");
      program2.description(DOC).exitOverride().configureOutput({ writeOut: (s) => ctx.out(s), writeErr: (s) => ctx.err(s) }).showHelpAfterError("(add --help for usage)").enablePositionalOptions();
      const add = (parent, spec, top, parentSpec) => {
        const c = parent.command(spec.name).description(spec.help || "");
        if (spec.aliases && spec.aliases.length) c.aliases(spec.aliases);
        const options = /* @__PURE__ */ new Map();
        for (const a of [...COMMON, ...spec.args]) {
          if (isPos(a)) {
            const m = a.metavar || a.dest;
            c.argument(a.nargs === "?" ? `[${m}]` : a.nargs === "+" ? `<${m}...>` : `<${m}>`, a.help || "");
          } else {
            const opt = makeOption(a);
            options.set(a, opt);
            c.addOption(opt);
          }
        }
        if (spec.sub) {
          for (const sc of spec.sub.cmds) add(c, sc, top, spec);
          return;
        }
        c.action(() => {
          const ns = { cmd: spec.name, func: top.func };
          if (parentSpec) ns[parentSpec.sub.dest] = spec.name;
          const vals = c.opts();
          for (const [a, opt] of options) {
            const v = vals[opt.attributeName()];
            ns[destOf(a)] = v === void 0 ? a.action === "store_true" ? false : null : v;
          }
          spec.args.filter(isPos).forEach((a, i) => {
            const v = c.processedArgs[i];
            ns[a.dest] = v === void 0 ? null : v;
          });
          state.ns = ns;
        });
      };
      for (const spec of COMMANDS) add(program2, spec, spec, null);
      return program2;
    }
    function expandLongPrefixes(program2, argv) {
      const out = [];
      let cmd = program2;
      let takesValue = false;
      for (let i = 0; i < argv.length; i++) {
        const t = argv[i];
        if (t === "--") {
          out.push(...argv.slice(i));
          break;
        }
        if (takesValue) {
          out.push(t);
          takesValue = false;
          continue;
        }
        if (t.startsWith("--") && t.length > 2) {
          const eq = t.indexOf("=");
          const name = eq < 0 ? t : t.slice(0, eq);
          const opts = [...cmd.options, ...cmd === program2 ? [] : program2.options];
          let opt = opts.find((o2) => o2.long === name);
          if (!opt) {
            const hits = opts.filter((o2) => o2.long && o2.long.startsWith(name));
            if (hits.length === 1) opt = hits[0];
          }
          out.push(opt ? opt.long + (eq < 0 ? "" : t.slice(eq)) : t);
          takesValue = !!opt && eq < 0 && (opt.required || opt.optional);
          continue;
        }
        if (t.startsWith("-") && t.length > 1) {
          const opt = cmd.options.find((o2) => o2.short === t);
          takesValue = !!opt && (opt.required || opt.optional);
          out.push(t);
          continue;
        }
        const sub = cmd.commands.find((c) => c.name() === t || c.aliases().includes(t));
        if (sub) cmd = sub;
        out.push(t);
      }
      return out;
    }
    function parseArgs(argv, ctx) {
      const state = { ns: null };
      const program2 = buildProgram(ctx, state);
      program2.parse(expandLongPrefixes(program2, argv), { from: "user" });
      if (!state.ns) throw new CommanderError2(2, "otask.noCommand", "no command");
      return state.ns;
    }
    function makeCtx(opts) {
      const ctx = {
        env: opts.env || process.env,
        out: opts.out || ((s) => process.stdout.write(s)),
        err: opts.err || ((s) => process.stderr.write(s)),
        cwd: opts.cwd || process.cwd(),
        stdin: opts.stdin,
        locks: /* @__PURE__ */ new Set()
      };
      ctx.print = (s = "") => ctx.out(s + "\n");
      ctx.eprint = (s = "") => ctx.err(s + "\n");
      return ctx;
    }
    async function run(argv, opts = {}) {
      const ctx = makeCtx(opts);
      let a;
      try {
        a = parseArgs([...argv].map(String), ctx);
      } catch (e) {
        if (e instanceof CommanderError2) return e.exitCode === 0 ? 0 : 2;
        ctx.err(`obsidian-tasks: internal error: ${e && e.stack || e}
`);
        return 1;
      }
      try {
        const cfg = loadConfig(ctx);
        a.agent = a.agent || (truthy(cfg.agent) ? cfg.agent : null) || "claude";
        if ([cmdInit, cmdVaults, cmdEnv].includes(a.func)) {
          await a.func(null, a, cfg, ctx);
          return 0;
        }
        const st = new Store(cfg, ctx);
        st.requireInit();
        await st.withLock(() => {
          const synced = syncExternal(st, truthy(cfg.user) ? cfg.user : "user");
          if (synced && !a.json) ctx.eprint(`(synced ${synced} status change(s): edited in Obsidian or normalised)`);
          const changed = a.func(st, a, cfg, ctx);
          if (changed || synced) rebuild(st);
        });
        return 0;
      } catch (e) {
        if (e instanceof OtaskError) {
          ctx.err(`obsidian-tasks: ${e.message}
`);
          return 1;
        }
        if (e && e.code === "EPIPE") return 0;
        ctx.err(`obsidian-tasks: internal error: ${e && e.stack || e}
`);
        return 1;
      }
    }
    module2.exports = { run, VERSION };
  }
});

// src/main.js
var { Plugin, Modal, Notice, Setting, PluginSettingTab, TFile } = require("obsidian");
var path2 = require("path");
var engine = require_otask();
var DEFAULTS = {
  config: "",
  // OTASK_CONFIG, when the install uses a non-default config
  user: "",
  // your name in otask (created_by of tasks you add); empty = config's user
  root: "Tasks",
  openAfterCreate: true,
  lastProject: ""
};
var TYPES = ["task", "feature", "bug", "chore", "research", "docs", "epic"];
var PRIORITIES = [["P0", "🔥 P0 critical"], ["P1", "⏫ P1 high"], ["P2", "🔼 P2 medium"], ["P3", "🔽 P3 low"]];
var STATUSES = ["todo", "in-progress", "review", "blocked"];
var OtaskPlugin = class extends Plugin {
  async onload() {
    this.settings = Object.assign({}, DEFAULTS, await this.loadData());
    this.addRibbonIcon("list-plus", "obsidian-tasks: new task", () => this.openNewTask());
    this.addCommand({ id: "new-task", name: "New task", callback: () => this.openNewTask() });
    this.addCommand({
      id: "sync",
      name: "Record edits made in Obsidian (obsidian-tasks sync)",
      callback: async () => {
        try {
          await this.run(["sync"]);
          new Notice("obsidian-tasks: synced");
        } catch (e) {
          new Notice("obsidian-tasks: " + e.message, 1e4);
        }
      }
    });
    this.addSettingTab(new OtaskSettingTab(this.app, this));
  }
  /** Path of the CLI shipped next to this plugin (what the `obsidian-tasks` command runs). */
  cliPath() {
    return path2.join(this.app.vault.adapter.getBasePath(), this.manifest.dir, "otask.js");
  }
  /** Run an obsidian-tasks command in-process; resolves with its stdout, rejects with its error message. */
  async run(args) {
    const s = this.settings;
    const env = Object.assign({}, process.env);
    if (s.config) env.OTASK_CONFIG = s.config;
    let out = "", err = "";
    const code = await engine.run(args, {
      env,
      cwd: this.app.vault.adapter.getBasePath(),
      out: (x) => {
        out += x;
      },
      err: (x) => {
        err += x;
      }
    });
    if (code !== 0) throw new Error((err || out || `exit ${code}`).trim().replace(/^obsidian-tasks: /, ""));
    return out;
  }
  async runJson(args) {
    return JSON.parse(await this.run([...args, "--json"]));
  }
  /** Project of the note you are looking at (a project page or one of its tasks), if any. */
  activeProject() {
    const f = this.app.workspace.getActiveFile();
    const m = f && f.path.match(new RegExp("^" + this.settings.root.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "/Projects/([A-Z][A-Z0-9]{1,9})/"));
    return m ? m[1] : "";
  }
  async openNewTask() {
    let projects, labels;
    try {
      [projects, labels] = await Promise.all([this.runJson(["project", "list"]), this.runJson(["label", "list"])]);
    } catch (e) {
      new Notice("obsidian-tasks: " + e.message, 1e4);
      return;
    }
    projects = projects.filter((p) => !["done", "archived"].includes(p.status));
    if (!projects.length) {
      new Notice('obsidian-tasks: no active project yet. Create one with: obsidian-tasks project add KEY "Name"', 1e4);
      return;
    }
    const keys = projects.map((p) => p.key);
    const pick = [this.activeProject(), this.settings.lastProject].find((k) => keys.includes(k)) || keys[0];
    new NewTaskModal(this, projects, labels, pick).open();
  }
  async create(v) {
    const args = ["add", v.title, "-p", v.project, "--for", v.kind, "-t", v.type, "-P", v.priority, "-s", v.status];
    if (this.settings.user) args.push("--as", this.settings.user);
    if (v.assignee) args.push("-a", v.assignee);
    if (v.labels.length) args.push("-l", v.labels.join(","));
    if (v.due) args.push("--due", v.due);
    if (v.parent) args.push("--parent", v.parent);
    if (v.desc) args.push("-d", v.desc);
    const t = await this.runJson(args);
    this.settings.lastProject = v.project;
    await this.saveData(this.settings);
    new Notice(`obsidian-tasks: created ${t.id} · ${t.title}`);
    if (this.settings.openAfterCreate && t.path) {
      const vaultPath = this.app.vault.adapter.getBasePath ? this.app.vault.adapter.getBasePath() : "";
      const rel = t.path.replace(/\\/g, "/").replace(vaultPath.replace(/\\/g, "/") + "/", "");
      for (let i = 0; i < 20; i++) {
        const f = this.app.vault.getAbstractFileByPath(rel);
        if (f instanceof TFile) {
          await this.app.workspace.getLeaf("tab").openFile(f);
          break;
        }
        await new Promise((r) => setTimeout(r, 150));
      }
    }
    return t;
  }
};
var NewTaskModal = class extends Modal {
  constructor(plugin, projects, labels, project) {
    super(plugin.app);
    this.plugin = plugin;
    this.projects = projects;
    this.labels = labels;
    this.v = {
      title: "",
      project,
      kind: "human",
      type: "task",
      priority: "P2",
      status: "todo",
      assignee: "",
      labels: [],
      due: "",
      parent: "",
      desc: ""
    };
  }
  onOpen() {
    const { contentEl, v } = this;
    this.modalEl.addClass("otask-modal");
    this.titleEl.setText("New task");
    new Setting(contentEl).setName("Title").addText((t) => {
      t.setPlaceholder("What needs to be done?").onChange((x) => v.title = x);
      t.inputEl.addClass("otask-title");
      setTimeout(() => t.inputEl.focus(), 0);
    });
    new Setting(contentEl).setName("Project").addDropdown((d) => {
      this.projects.forEach((p) => d.addOption(p.key, `${p.key} · ${p.name || ""}`));
      d.setValue(v.project).onChange((x) => {
        v.project = x;
        v.parent = "";
        this.loadEpics();
      });
    });
    new Setting(contentEl).setName("For").setDesc("👤 your own task, or 🤖 work for AI agents (tag #agent)").addDropdown((d) => d.addOption("human", "👤 Me").addOption("agent", "🤖 Agents").setValue(v.kind).onChange((x) => v.kind = x));
    new Setting(contentEl).setName("Type · Priority · Status").addDropdown((d) => {
      TYPES.forEach((t) => d.addOption(t, t));
      d.setValue(v.type).onChange((x) => v.type = x);
    }).addDropdown((d) => {
      PRIORITIES.forEach(([k, l]) => d.addOption(k, l));
      d.setValue(v.priority).onChange((x) => v.priority = x);
    }).addDropdown((d) => {
      STATUSES.forEach((s) => d.addOption(s, s));
      d.setValue(v.status).onChange((x) => v.status = x);
    });
    new Setting(contentEl).setName("Assignee").setDesc("optional: a person or an agent (e.g. claude); 'me' = you").addText((t) => t.onChange((x) => v.assignee = x.trim()));
    new Setting(contentEl).setName("Due").addText((t) => {
      t.inputEl.type = "date";
      t.onChange((x) => v.due = x);
    });
    this.epicSetting = new Setting(contentEl).setName("Epic").setDesc("optional parent epic");
    this.epicDropdown = null;
    this.epicSetting.addDropdown((d) => {
      this.epicDropdown = d;
      d.onChange((x) => v.parent = x);
    });
    this.loadEpics();
    if (this.labels.length) {
      const ls = new Setting(contentEl).setName("Labels");
      const box = ls.controlEl.createDiv({ cls: "otask-labels" });
      this.labels.filter((l) => l.description !== "(unregistered)").forEach((l) => {
        const chip = box.createEl("button", { text: l.label, cls: "otask-chip", attr: { title: l.description || "" } });
        chip.onclick = (e) => {
          e.preventDefault();
          const i = v.labels.indexOf(l.label);
          if (i >= 0) v.labels.splice(i, 1);
          else v.labels.push(l.label);
          chip.toggleClass("is-on", i < 0);
        };
      });
    }
    const desc = new Setting(contentEl).setName("Description").setClass("otask-desc");
    desc.addTextArea((t) => {
      t.setPlaceholder("Markdown, optional").onChange((x) => v.desc = x);
      t.inputEl.rows = 5;
    });
    const go = new Setting(contentEl);
    go.addButton((b) => b.setButtonText("Cancel").onClick(() => this.close()));
    go.addButton((b) => {
      this.submitBtn = b;
      b.setButtonText("Create").setCta().onClick(() => this.submit());
    });
    this.scope.register(["Mod"], "Enter", (e) => {
      e.preventDefault();
      this.submit();
    });
    contentEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.classList.contains("otask-title")) {
        e.preventDefault();
        this.submit();
      }
    });
  }
  async loadEpics() {
    const d = this.epicDropdown;
    if (!d) return;
    d.selectEl.empty();
    d.addOption("", "—");
    try {
      const epics = await this.plugin.runJson(["ls", "-p", this.v.project, "-t", "epic"]);
      epics.forEach((e) => d.addOption(e.id, `${e.id} · ${e.title}`));
    } catch (e) {
    }
    d.setValue(this.v.parent || "");
  }
  async submit() {
    if (this.busy) return;
    if (!this.v.title.trim()) {
      new Notice("obsidian-tasks: the title is required");
      return;
    }
    this.busy = true;
    this.submitBtn.setDisabled(true).setButtonText("Creating…");
    try {
      await this.plugin.create(Object.assign({}, this.v, { title: this.v.title.trim() }));
      this.close();
    } catch (e) {
      new Notice("obsidian-tasks: " + e.message, 1e4);
      this.submitBtn.setDisabled(false).setButtonText("Create");
      this.busy = false;
    }
  }
  onClose() {
    this.contentEl.empty();
  }
};
var OtaskSettingTab = class extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    const s = this.plugin.settings;
    const save = () => this.plugin.saveData(s);
    containerEl.empty();
    containerEl.createEl("p", { text: "Filled in by setup (obsidian-tasks init). Agents use the same engine: the `obsidian-tasks` command runs " + this.plugin.cliPath() });
    new Setting(containerEl).setName("Config file").setDesc("OTASK_CONFIG; empty = the default config (~/.config/otask/config.yaml)").addText((t) => t.setValue(s.config).onChange((x) => {
      s.config = x.trim();
      save();
    }));
    new Setting(containerEl).setName("Your name").setDesc("recorded as the creator of tasks you add here; empty = `user` in the config").addText((t) => t.setValue(s.user).onChange((x) => {
      s.user = x.trim();
      save();
    }));
    new Setting(containerEl).setName("Open the task after creating it").addToggle((t) => t.setValue(s.openAfterCreate).onChange((x) => {
      s.openAfterCreate = x;
      save();
    }));
    new Setting(containerEl).setName("Check").setDesc("run `obsidian-tasks env`").addButton((b) => b.setButtonText("Run").onClick(async () => {
      try {
        const out = await this.plugin.run(["env"]);
        new Notice(out.trim(), 15e3);
      } catch (e) {
        new Notice("obsidian-tasks: " + e.message, 15e3);
      }
    }));
  }
};
module.exports = OtaskPlugin;
