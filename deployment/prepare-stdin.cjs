// Node-only startup safeguard. Keep CommonJS so importing this file does not
// initialize the node:process ESM facade before stdin has been checked.
function prepareStdin(target = process) {
  try {
    void target.stdin;
    return false;
  } catch (error) {
    // Some managed hosts provide an unusable fd 0. Do not mask other errors.
    if (!error || error.code !== 'EEXIST') throw error;
    const { Readable } = require('node:stream');
    Object.defineProperty(target, 'stdin', {
      configurable: true,
      enumerable: true,
      value: Readable.from([]),
    });
    return true;
  }
}

module.exports = { prepareStdin };