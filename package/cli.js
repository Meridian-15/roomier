#!/usr/bin/env node
if (+process.versions.node.split('.')[0] < 22) { console.error('Roomier needs Node.js 22 or newer, and this is ' + process.versions.node + '.\nNext: install it from https://nodejs.org'); process.exit(3) }
import('./main.mjs')
