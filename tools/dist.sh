#!/bin/zsh
# Packs the deploy folder dist/ from site/: the pages, media and the parts of the design kit the
# pages load. Leaves out the gate's history (.taste-skill), the kit's demo pages, notes and
# Node scripts. Run after `node tools/build.mjs`.
set -e
cd "${0:A:h}/.."
rm -rf dist
rsync -a \
  --exclude '.taste-skill/' --exclude '.DS_Store' \
  --exclude 'assets/**/*.html' --exclude 'assets/*.html' \
  --exclude 'assets/**/*.md' --exclude 'assets/*.md' \
  --exclude 'assets/**/*.mjs' --exclude 'assets/*.mjs' \
  --exclude 'assets/**/_demo/' \
  site/ dist/
echo "dist/ $(du -sh dist | cut -f1), $(find dist -type f | wc -l | tr -d ' ') files"
