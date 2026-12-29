#!/bin/sh
# نسخ احتياطي لبيانات /data في /backups، وبيتشغل من خدمة backup في compose.yaml
#   daily            نسخة كل يوم، وبيمسح الأقدم من BACKUP_DAYS
#   now              نسخة دلوقتي
#   restore <file>   يرجّع نسخة (وقّف app الأول)
set -eu
umask 077
DATA=/data
OUT=/backups

# بيتأكد إن قاعدة البيانات سليمة، عشان نسخة بايظة متاخدش مكان نسخة كويسة
valid() { node -e 'const d=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")); if(!Array.isArray(d.items)) process.exit(1)' "$1"; }

backup() { # $1: اسم الملف
  [ -f "$DATA/db.json" ] || { echo "no data yet, nothing to back up"; return 0; }
  # db.json الأول: أي صورة مكتوبة فيه اتحفظت قبله، فالنسخة مش هيبقى ناقصها صور
  cp "$DATA/db.json" "$OUT/.db.json" && valid "$OUT/.db.json" || { rm -f "$OUT/.db.json"; echo "BACKUP FAILED: db.json is not valid"; return 1; }
  mkdir -p "$DATA/uploads" && chown node:node "$DATA/uploads"
  tar -czf "$OUT/.partial" --transform 's/^\.db\.json$/db.json/' --owner=node --group=node \
    -C "$OUT" .db.json -C "$DATA" --warning=no-file-changed uploads || [ $? -eq 1 ] || { rm -f "$OUT/.db.json" "$OUT/.partial"; echo "BACKUP FAILED: tar"; return 1; }
  mv "$OUT/.partial" "$OUT/$1" && rm -f "$OUT/.db.json"
  # أقل بساعتين عشان نسخة اليوم تمسح نسخة نفس اليوم من الأسبوع اللي فات، والمحذوف ميفضلش أكتر من المدة
  old="+$((${BACKUP_DAYS:-7} * 1440 - 120))"
  find "$OUT" -name 'stylisti-*.tar.gz' -mmin "$old" -delete
  find "$DATA" -maxdepth 1 -name db.before-restore.json -mmin "$old" -delete
  echo "backup saved: $1"
}

case "${1:-}" in
  daily)
    while :; do
      name="stylisti-$(date +%F).tar.gz"
      [ -f "$OUT/$name" ] || backup "$name" || true
      sleep 3600
    done ;;
  now) backup "stylisti-$(date +%F-%H%M%S).tar.gz" ;;
  restore)
    file="$OUT/$(basename "${2:?file name}")"
    tmp=$(mktemp -d)
    tar -xzf "$file" -C "$tmp"
    valid "$tmp/db.json" || { echo "this backup is not valid, nothing changed"; exit 1; }
    [ ! -f "$DATA/db.json" ] || cp "$DATA/db.json" "$DATA/db.before-restore.json"
    mkdir -p "$DATA/uploads"
    cp -a "$tmp/uploads/." "$DATA/uploads/"
    chown -R node:node "$DATA/uploads" "$tmp/db.json"
    cp -a "$tmp/db.json" "$DATA/db.json.restore" && mv "$DATA/db.json.restore" "$DATA/db.json"
    rm -rf "$tmp"
    echo "restored: $(basename "$file")" ;;
  *) echo "usage: backup.sh daily | now | restore <file>"; exit 2 ;;
esac
