#!/bin/bash
cd /mnt/e/slate-workspace-pro
for app in slate-workspace slate-notes slate-regimen smart-sheets human-core lexstratum slate-os slate-calendar persona-messaging vpn-client-dashboard universal-preview; do
  newest_src=$(find "apps/$app/src" "apps/$app" -maxdepth 1 -name "*.tsx" -o -name "*.ts" -o -name "*.css" -o -name "*.html" 2>/dev/null | xargs ls -t 2>/dev/null | head -1)
  frame_asset=$(find "apps/career-engine/public/frames/$app/assets" -type f 2>/dev/null | xargs ls -t 2>/dev/null | head -1)
  src_t=$(stat -c %y "$newest_src" 2>/dev/null | cut -d. -f1)
  fr_t=$(stat -c %y "$frame_asset" 2>/dev/null | cut -d. -f1)
  echo "$app | src: $src_t ($newest_src) | frame: $fr_t"
done
