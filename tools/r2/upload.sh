#!/usr/bin/env bash
# selfstudy 음성 파일을 R2에 올리고 Worker를 배포합니다. GitHub Actions에서 실행합니다.
# 필요한 값: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID, FOUR_DIR(4 저장소 폴더)
# 아무 파일도 삭제하지 않습니다(rclone copy).
set -euo pipefail
: "${CLOUDFLARE_API_TOKEN:?GitHub secret이 없습니다}" "${CLOUDFLARE_ACCOUNT_ID:?GitHub secret이 없습니다}" "${FOUR_DIR:?}"
cd "$(dirname "$0")/../.."
BUCKET=selfstudy-audio
API=https://api.cloudflare.com/client/v4

# R2의 S3 키는 API 토큰에서 만듭니다: 키 ID = 토큰 id, 비밀 키 = 토큰 값의 SHA-256
verify() { curl -sS -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" "$API/$1/tokens/verify" | jq -r '.result.id // empty'; }
TOKEN_ID=$(verify "accounts/$CLOUDFLARE_ACCOUNT_ID"); [ -n "$TOKEN_ID" ] || TOKEN_ID=$(verify user)
[ -n "$TOKEN_ID" ] || { echo "API 토큰을 확인할 수 없습니다"; exit 1; }
SECRET=$(printf %s "$CLOUDFLARE_API_TOKEN" | sha256sum | cut -d' ' -f1)
echo "::add-mask::$SECRET"
export RCLONE_CONFIG_R2_TYPE=s3 RCLONE_CONFIG_R2_PROVIDER=Cloudflare RCLONE_CONFIG_R2_ACCESS_KEY_ID="$TOKEN_ID" \
  RCLONE_CONFIG_R2_SECRET_ACCESS_KEY="$SECRET" RCLONE_CONFIG_R2_ENDPOINT="https://$CLOUDFLARE_ACCOUNT_ID.r2.cloudflarestorage.com" \
  RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true

npx --yes wrangler@4 r2 bucket create "$BUCKET" || echo "버킷이 이미 있으면 그대로 진행합니다"

put() { # put <폴더> <저장소 안 경로>
  echo "== $1 -> $2"
  rclone copy "$1" "r2:$BUCKET/$2" --transfers 32 --checkers 32 --fast-list --stats 60s --stats-one-line -v --log-level NOTICE
  rclone check "$1" "r2:$BUCKET/$2" --one-way --checkers 32 --fast-list
}
for g in 1 2 3; do put "grade$g/media/audio" "grade$g/media/audio"; done
put media/pronunciation media/pronunciation
put class/audio class/audio
put "$FOUR_DIR/audio" 4/audio
# 원본 듣기 파일 보관용(공개 안 함)
for d in 1 2 3; do put "$d" "backup/$d"; done

(cd tools/r2 && npx --yes wrangler@4 deploy) | tee /tmp/deploy.log
URL=$(grep -oE 'https://[a-z0-9.-]+\.workers\.dev' /tmp/deploy.log | head -1)
[ -n "$URL" ] || { echo "Worker 주소를 찾지 못했습니다"; exit 1; }

# 재생 확인: 폴더마다 파일 3개를 받아 크기를 비교하고 부분 요청(206)을 확인합니다.
sleep 30
fail=0
for pair in grade1/media/audio:grade1/media/audio grade2/media/audio:grade2/media/audio grade3/media/audio:grade3/media/audio \
            media/pronunciation:media/pronunciation class/audio:class/audio "$FOUR_DIR/audio:4/audio"; do
  dir=${pair%%:*}; key=${pair#*:}
  while IFS= read -r f; do
    rel=${f#"$dir"/}
    u="$URL/$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))' "$key/$rel")"
    got=$(curl -sS -o /dev/null -w '%{http_code} %{size_download}' "$u")
    part=$(curl -sS -o /dev/null -w '%{http_code}' -H 'Range: bytes=0-99' "$u")
    want="200 $(stat -c %s "$f")"
    if [ "$got" = "$want" ] && [ "$part" = 206 ]; then echo "OK $key/$rel"; else echo "FAIL $key/$rel got=$got range=$part"; fail=1; fi
  done < <(find "$dir" -name '*.mp3' | shuf -n 3)
done
{ echo "url: $URL/"; echo "verify: $([ $fail = 0 ] && echo OK || echo FAIL)"; echo "time: $(date -u +%FT%TZ)"; } > tools/r2/result.txt
cat tools/r2/result.txt
exit $fail
