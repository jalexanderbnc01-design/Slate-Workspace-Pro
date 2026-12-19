#!/bin/bash
cd /mnt/e/slate/slate/apps
for d in slate-workspace slate-notes slate-regimen smart-sheets human-core lexstratum slate-os calendar persona-messaging vpn-client-dashboard arduplan slate-asset-project-library universal-preview persona signal task-manager; do
  f=""
  for c in index.html reader.html arduplan.html; do
    if [ -f "$d/$c" ]; then f="$d/$c"; break; fi
  done
  if [ -n "$f" ]; then
    t=$(grep -o '<title>[^<]*' "$f" | head -1 | sed 's/<title>//')
    echo "$d => $f :: $t"
  else
    echo "$d => MISSING"
  fi
done
