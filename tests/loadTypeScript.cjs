// Shared test loader for pure TypeScript and explicitly substituted backend adapters.
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');

function load(file,overrides={}){
  const source=fs.readFileSync(file,'utf8');
  const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const module={exports:{}};
  const localRequire=name=>Object.hasOwn(overrides,name)?overrides[name]:name.startsWith('.')?load(path.resolve(path.dirname(file),name+'.ts')):require(name);
  new Function('require','module','exports',compiled)(localRequire,module,module.exports);
  return module.exports;
}
module.exports={load};
