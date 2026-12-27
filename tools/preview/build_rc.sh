#!/usr/bin/env bash
# يبني نسخة معاينة للمرشح للإطلاق في المجلد rc/ (من فرع المرشح)، دون المساس بملفات الإنتاج.
# الاستعمال (من جذر المستودع على الفرع main): bash tools/preview/build_rc.sh <اسم-فرع-المرشح>
set -euo pipefail
BR="${1:-rc/mobile-premium}"
rm -rf rc && mkdir -p rc
git archive "$BR" index.html manifest.webmanifest assets/css assets/js assets/fonts assets/img assets/art | tar -x -C rc
cd rc
# البيانات تُقرأ من مجلد الإنتاج، والمعاينة لا تُفهرس ولا تسجّل عامل خدمة
python3 - <<'PY'
import re
s=open('index.html').read()
s=s.replace('<head>','<head>\n<meta name="robots" content="noindex,nofollow">\n<script>window.ALMUEED_ROOT="../"</script>',1)
s=re.sub(r'<script>if\("serviceWorker" in navigator\)[^<]*</script>','',s)
s=s.replace('<body>','<body>\n<div style="background:#5B2FC9;color:#fff;text-align:center;padding:6px 10px;font:600 13px/1.6 sans-serif">نسخة تجريبية للمراجعة قبل الإطلاق — البيانات والتقدم نفسها</div>',1)
s=s.replace('<link rel="manifest" href="manifest.webmanifest">','')
open('index.html','w').write(s)
PY
echo "rc/ built from $BR"
