#!/bin/zsh
# sfall.sh <port> <tag>
for spec in "sleep 1 s03" "features 1 s08-green" "features 1.5 s08-blue" "features 2.5 s08-violet" "features 3 s08-red"; do
  set -- ${=spec}; 
  open -a Safari "http://localhost:$PORT/?s=$1&u=$2&t=$TAG$3"; sleep 13; screencapture -x "$DIR/sf/safari-$TAG-$3.png"
done
