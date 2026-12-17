#!/bin/sh
# sh ci.sh        all selected checks
# sh ci.sh fast   checks without image
# sh ci.sh image  image checks only

set -eu
cd "$(dirname "$0")"
checks=${1:-all}

if [ "$checks" != image ]; then
  npm ci --prefix v2
  node --test v2/test/pricing.test.js
  node --test v2/test/api.test.js
fi

if [ "$checks" != fast ]; then
  : # No image check selected
fi