#!/bin/sh
set -e
node_modules/.bin/esbuild main.js --bundle --minify --outfile=bundle.js
