// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

const fs = require('fs');
const path = require('path');

const indexJs = path.resolve(__dirname, '..', '..', 'dist', 'index.js');
const marker = 'Object.defineProperty(exports, "__esModule", { value: true });';
const source = fs.readFileSync(indexJs, 'utf8');
if (!source.includes(marker)) throw new Error('dist/index.js has no __esModule line');
fs.writeFileSync(
  indexJs,
  source.replace(
    marker,
    `exports = module.exports = function (...args) { return new exports.default(...args); }; ${marker}`,
  ),
);
