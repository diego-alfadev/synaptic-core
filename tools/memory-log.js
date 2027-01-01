#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const {capture} = require('./lib/memory-log');
const {engram} = require('./lib/engram');

const usage = 'Usage: node tools/memory-log.js <brain> append|boundary|replay [--engram <absolute-binary> <private-directory>]\n' +
  'stdin JSON: append {date,text}; boundary {date,goal,discoveries,accomplished,nextSteps,files}. Date: YYYY-MM-DD. Replay requires --engram and no input.';

function input() {
  const block = Buffer.alloc(8193);
  let length = 0;
  while (length < block.length) {
    const n = fs.readSync(0,block,length,block.length-length,null);
    if (!n) break;
    length += n;
  }
  if (length === block.length) throw Error('INPUT_TOO_LARGE');
  try { return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(block.subarray(0,length))); }
  catch (_) { throw Error('INVALID_JSON'); }
}

function main([root,op,...args]) {
  if (root === '--help') return console.log(usage);
  if (!root || !['append','boundary','replay'].includes(op) ||
      (args.length && (args.length !== 3 || args[0] !== '--engram')) ||
      (op === 'replay' && !args.length)) throw Error(usage);
  const provider = args.length ? engram(args[1],args[2]) : undefined;
  const result = capture(root,op,op === 'replay' ? null : input(),provider);
  console.log(JSON.stringify(result));
  if (result.action) process.exitCode = 2;
}

try { main(process.argv.slice(2)); }
catch (e) {
  console.error(e.message === usage || /^[A-Z_]+$/.test(e.message) ? e.message : 'CAPTURE_FAILED');
  process.exitCode = 1;
}
