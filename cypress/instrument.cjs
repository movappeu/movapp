const { createInstrumenter } = require('istanbul-lib-instrument');

module.exports = function instrument(source, sourceMap) {
  const instrumenter = createInstrumenter({ produceSourceMap: true });
  const instrumentedSource = instrumenter.instrumentSync(source, this.resourcePath, sourceMap);
  this.callback(null, instrumentedSource, instrumenter.lastSourceMap());
};
