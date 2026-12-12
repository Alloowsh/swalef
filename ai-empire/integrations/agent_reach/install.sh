#!/usr/bin/env bash
# تثبيت Agent Reach بالطريقة الرسمية (docs/install.md في المستودع الرسمي).
# مجاني بالكامل: لا مفاتيح API ولا خدمات مدفوعة.
# تحذير: حزمة "agent-reach" على PyPI ليست هذا المشروع — لا تُثبَّت من PyPI أبداً.
set -euo pipefail

OFFICIAL_ZIP="https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip"
export PATH="$HOME/.local/bin:$PATH"

if ! command -v uv >/dev/null 2>&1; then
  echo "تثبيت uv (أداة تثبيت مجانية، لا تحتاج صلاحيات مدير)..."
  curl -LsSf https://astral.sh/uv/install.sh | sh
  export PATH="$HOME/.local/bin:$PATH"
fi

if agent-reach version 2>/dev/null | grep -q '"ok": true'; then
  echo "Agent Reach مثبّت مسبقاً — تحديث..."
  agent-reach update >/dev/null || true
else
  uv tool install --force "$OFFICIAL_ZIP"
fi

# يفعّل القنوات الافتراضية المجانية ويثبّت الـ skill للوكلاء.
agent-reach setup >/dev/null
agent-reach version

# فحص حيّ اختياري: ./install.sh --check
if [[ "${1:-}" == "--check" ]]; then
  agent-reach check --text || true
fi
