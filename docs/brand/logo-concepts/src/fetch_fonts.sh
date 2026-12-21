#!/usr/bin/env sh
# Fetches the three fonts the wordmarks are outlined from (all SIL Open Font License 1.1) with their licence files.
# They are not committed: glyphs.json already holds the outlines. Only needed to change the wordmark text.
# Run: sh docs/brand/logo-concepts/src/fetch_fonts.sh [dir]   (default: ~/scd-agent-os/tmp/kankan-logo-fonts)
set -e
D="${1:-$HOME/scd-agent-os/tmp/kankan-logo-fonts}"
mkdir -p "$D" && cd "$D"
get() { curl -fsSL -o "$2" "$1"; echo "$2"; }
get https://github.com/google/fonts/raw/main/ofl/gowunbatang/GowunBatang-Bold.ttf GowunBatang-Bold.ttf
get https://github.com/google/fonts/raw/main/ofl/gowunbatang/OFL.txt OFL-gowunbatang.txt
get https://github.com/google/fonts/raw/main/ofl/blackhansans/BlackHanSans-Regular.ttf BlackHanSans-Regular.ttf
get https://github.com/google/fonts/raw/main/ofl/blackhansans/OFL.txt OFL-blackhansans.txt
get https://github.com/orioncactus/pretendard/raw/main/packages/pretendard/dist/public/static/Pretendard-ExtraBold.otf Pretendard-ExtraBold.otf
get https://github.com/orioncactus/pretendard/raw/main/LICENSE LICENSE-pretendard.txt
