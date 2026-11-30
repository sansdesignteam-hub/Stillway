#!/bin/zsh
# Lighthouse on a protected Vercel preview: one visit of the share link stores the access cookie in the
# Chrome profile (Lighthouse clears caches between runs, not cookies), then three runs per preset on the plain URL.
#   ./lh.sh <url> <share url or ""> <label> <outDir>
URL=$1; SHARE=$2; LABEL=$3; OUT=$4; mkdir -p $OUT
CF="--headless=new --user-data-dir=$OUT/.profile"
[ -n "$SHARE" ] && npx lighthouse "$SHARE" --chrome-flags="$CF" --only-categories=performance --output=json --output-path=$OUT/cookie.json --quiet
for i in 1 2 3; do
  npx lighthouse "$URL" --chrome-flags="$CF" --output=json --output-path=$OUT/$LABEL-mobile-$i.json --quiet
  npx lighthouse "$URL" --preset=desktop --chrome-flags="$CF" --output=json --output-path=$OUT/$LABEL-desktop-$i.json --quiet
done
