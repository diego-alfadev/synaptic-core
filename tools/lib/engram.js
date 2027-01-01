'use strict';
// A single foreground Engram CLI invocation per observation. Never inherit a host
// project, org, token, daemon URL, user home or a brain's .engram configuration.
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {inside, fault} = require('./core-lib');

function privateDirectory(dir) {
  const stat = fs.lstatSync(dir);
  return stat.isDirectory() && !stat.isSymbolicLink() &&
    (process.platform === 'win32' || (stat.uid === process.getuid() && !(stat.mode & 0o077)));
}

function engram(binary, directory) {
  return {
    name:'engram',
    save({root,project,id,lines}) {
      if (!path.isAbsolute(binary) || !path.isAbsolute(directory)) throw fault('PATH_NOT_ABSOLUTE');
      if (!fs.existsSync(directory)) throw fault('DIRECTORY_NOT_FOUND');
      if (!privateDirectory(directory)) throw fault('DIRECTORY_NOT_PRIVATE');
      const home = path.join(fs.realpathSync(directory),project);
      if (inside(root,home) || inside(home,root)) throw fault('DIRECTORY_INSIDE_BRAIN');
      if (!fs.existsSync(home)) fs.mkdirSync(home,{mode:0o700});
      if (!privateDirectory(home) || fs.readdirSync(home).some(name=>fs.lstatSync(path.join(home,name)).isSymbolicLink())) throw fault('DIRECTORY_NOT_PRIVATE');
      const env = {HOME:home,USERPROFILE:home,ENGRAM_DATA_DIR:home,ENGRAM_NO_UPDATE_CHECK:'1'};
      if (process.platform === 'win32') env.SystemRoot = process.env.SystemRoot;
      // Engram 3.7.2 save --topic upserts. An ambiguous exit is not an acknowledgement.
      const result = spawnSync(binary,[
        'save','Synaptic '+(lines.length === 1 ? 'entry' : 'boundary')+' '+id.slice(0,12),
        // A leading Markdown dash alone would be parsed as a CLI option.
        'Journal:\n'+lines.join('\n'),'--type','discovery','--project',project,'--scope','project','--topic','synaptic/'+id
      ],{cwd:home,env,timeout:5000,killSignal:'SIGKILL',maxBuffer:16384,encoding:'utf8',windowsHide:true});
      if (result.error) throw fault({ENOENT:'BINARY_NOT_FOUND',EACCES:'BINARY_NOT_EXECUTABLE',ETIMEDOUT:'PROVIDER_TIMEOUT'}[result.error.code] || 'PROVIDER_FAILED');
      if (result.status !== 0) throw fault('PROVIDER_FAILED');
      if (!/^Memory saved: #[1-9]\d*\b/.test(result.stdout)) throw fault('PROVIDER_NOT_CONFIRMED');
    }
  };
}
module.exports = {engram};
