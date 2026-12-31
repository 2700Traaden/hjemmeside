#!/bin/bash
# Skifter hele siden til det nye udtryk. Køres én gang fra roden. Pusher ikke selv.
set -e
grep -q nyt-udtryk.css index.html && { echo "Allerede skiftet"; exit 0; }
cp -r proeve/assets/. assets/
python3 scripts/nyt-udtryk.py live
[ "$1" = med-deal ] || python3 - <<'P'
import re
s=open('index.html').read(); s,n=re.subn(r'\n  <!-- Månedens deal:.*?</section>','',s,flags=re.S); assert n==1; open('index.html','w').write(s)
P
cat scripts/webmaster-nyt-udtryk.md >> CLAUDE.md
git rm -r -q proeve scripts/webmaster-nyt-udtryk.md
