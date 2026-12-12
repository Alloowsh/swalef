#!/usr/bin/env bash
# تثبيت Agent Reach من المستودع الرسمي على GitHub، مع yt-dlp وFFmpeg وأداة Bilibili.
# مجاني بالكامل: لا مفاتيح API ولا Cookies ولا تسجيل دخول.
# تحذير: حزمة "agent-reach" على PyPI ليست هذا المشروع — لا تُثبَّت من PyPI أبداً.
# الاستخدام: ./install.sh            تثبيت/تحديث
#            ./install.sh --check    تثبيت ثم فحص حيّ للمنصات
set -uo pipefail

SRC="${AGENT_REACH_SRC:-/opt/agent-reach}"
REPO="https://github.com/Panniantong/agent-reach"

rm -rf "$SRC"
if GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 "$REPO" "$SRC"; then
  pip install -q "$SRC" 2>&1 | grep -v "root' user" || true
else
  echo "تعذّر تنزيل Agent Reach من GitHub" >&2
fi

command -v ffmpeg >/dev/null || apt-get install -y -q ffmpeg >/dev/null || echo "تعذّر تثبيت FFmpeg" >&2

# Bilibili: أداة مجانية بلا تسجيل دخول. قنوات X/Instagram/Facebook/LinkedIn لا تُضاف
# لأنها تعتمد على تسجيل الدخول؛ نقرؤها عبر المسار العام فقط (انظر client.py).
agent-reach add bilibili >/dev/null 2>&1 || echo "تعذّر إضافة Bilibili" >&2

agent-reach version 2>/dev/null | grep -o '"version": "[^"]*"' || echo "agent-reach غير مثبت" >&2
yt-dlp --version
ffmpeg -version | head -1

if [[ "${1:-}" == "--check" ]]; then
  agent-reach check --text || true
fi
exit 0
