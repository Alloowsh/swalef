"""ربط Agent Reach بموظفي AI EMPIRE.

غلاف بسيط حول أداة سطر الأوامر `agent-reach` (المثبتة من المستودع الرسمي
https://github.com/Panniantong/Agent-Reach). يطبّق صلاحيات كل دور من roles.json،
قراءة فقط، ولا يستخدم أي مفتاح API مدفوع.

مثال:
    from client import ReachEmployee
    analyst = ReachEmployee("trend_analyst")
    res = analyst.run("reddit", "search", "AI agents", limit=5)
    if res.ok:
        for item in res.items: print(item["title"], item["url"])

أو من الطرفية:
    python3 client.py trend_analyst youtube search "ذكاء اصطناعي" --limit 5
    python3 client.py --status
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

ROLES_FILE = Path(__file__).with_name("roles.json")
DEFAULT_TIMEOUT = 120
# أوامر الإدارة التي يُمنع الموظفون من تشغيلها (تسجيل دخول، مفاتيح، حذف...).
_ADMIN_COMMANDS = {"login", "logout", "configure", "uninstall", "remove", "add", "update", "setup", "browser", "skill"}


class ReachError(RuntimeError):
    pass


@dataclass
class ReachResult:
    ok: bool
    channel: str
    action: str
    items: list[dict[str, Any]] = field(default_factory=list)
    backend: str | None = None
    error_code: str | None = None
    error_message: str | None = None
    raw: dict[str, Any] = field(default_factory=dict)

    def summary(self) -> list[dict[str, Any]]:
        """نسخة مختصرة بدون الحقل raw — مناسبة لتمريرها لنموذج لغوي."""
        keys = ("title", "url", "author", "published_at", "text")
        return [{k: it.get(k) for k in keys} for it in self.items]


def _binary() -> str:
    found = shutil.which("agent-reach") or shutil.which(
        "agent-reach", path=str(Path.home() / ".local" / "bin")
    )
    if not found:
        raise ReachError("agent-reach غير مثبت. شغّل: ai-empire/integrations/agent_reach/install.sh")
    return found


def _call(args: list[str], timeout: int = DEFAULT_TIMEOUT) -> dict[str, Any]:
    env = dict(os.environ)
    # لا نمرر أي مفاتيح مدفوعة للأداة حتى لو كانت موجودة في البيئة.
    for k in ("GROQ_API_KEY", "OPENAI_API_KEY"):
        env.pop(k, None)
    proc = subprocess.run(
        [_binary(), *args], capture_output=True, text=True, timeout=timeout + 15, env=env
    )
    out = proc.stdout.strip().splitlines()
    for line in reversed(out):
        line = line.strip()
        if line.startswith("{"):
            return json.loads(line)
    raise ReachError(f"مخرجات غير متوقعة من agent-reach: {proc.stdout[-300:]} {proc.stderr[-300:]}")


def load_roles(path: Path = ROLES_FILE) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


class ReachEmployee:
    """موظف في AI EMPIRE له صلاحيات محددة على قنوات Agent Reach."""

    def __init__(self, role: str, roles_cfg: dict[str, Any] | None = None):
        cfg = roles_cfg or load_roles()
        if role not in cfg["roles"]:
            raise ReachError(f"دور غير معروف: {role}. المتاح: {', '.join(cfg['roles'])}")
        self.role = role
        self.profile = cfg["roles"][role]
        self._blocked_channels = set(cfg.get("blocked_channels", []))
        self._blocked_actions = {tuple(x) for x in cfg.get("blocked_actions", [])}
        self._public_only = set(cfg.get("public_only_channels", []))

    def allowed(self, channel: str, action: str) -> bool:
        if channel in _ADMIN_COMMANDS or channel in self._blocked_channels:
            return False
        if (channel, action) in self._blocked_actions:
            return False
        return action in self.profile["channels"].get(channel, [])

    def run(self, channel: str, action: str, *args: str, limit: int | None = None,
            timeout: int = DEFAULT_TIMEOUT, public_only: bool = False) -> ReachResult:
        if not self.allowed(channel, action):
            raise ReachError(f"الدور '{self.role}' غير مخوّل بـ {channel} {action}")
        if channel == "oembed":
            return oembed(action, args[0] if args else "", timeout=timeout)
        # المنصات التي تعتمد على تسجيل الدخول تُقرأ عبر المسار العام فقط: لا Cookies ولا جلسات.
        public_only = public_only or channel in self._public_only
        cmd = [channel, action, *args]
        if limit is not None:
            cmd += ["--limit", str(limit)]
        if public_only:
            cmd += ["--backend", "public-web"]
        cmd += ["--timeout", str(timeout)]
        return _to_result(channel, action, _call(cmd, timeout))

    def read(self, url: str, timeout: int = DEFAULT_TIMEOUT) -> ReachResult:
        """قراءة رابط؛ يختار Agent Reach القناة من الرابط. مسموح لكل الأدوار التي لها web/read."""
        if not self.allowed("web", "read"):
            raise ReachError(f"الدور '{self.role}' غير مخوّل بقراءة الروابط")
        return _to_result("auto", "read", _call(["read", url, "--timeout", str(timeout)], timeout))


def _to_result(channel: str, action: str, data: dict[str, Any]) -> ReachResult:
    err = data.get("error") or {}
    return ReachResult(
        ok=bool(data.get("ok")),
        channel=data.get("channel", channel),
        action=data.get("action", action),
        items=data.get("items") or [],
        backend=data.get("backend"),
        error_code=err.get("code"),
        error_message=err.get("message"),
        raw=data,
    )


_OEMBED = {
    "youtube": "https://www.youtube.com/oembed?format=json&url=",
    "tiktok": "https://www.tiktok.com/oembed?url=",
}


def oembed(platform: str, url: str, timeout: int = 30) -> ReachResult:
    """معلومات فيديو (العنوان، القناة، الصورة المصغّرة) من واجهة oEmbed الرسمية المجانية."""
    if platform not in _OEMBED or not url.startswith("https://"):
        raise ReachError(f"oembed يدعم {', '.join(_OEMBED)} مع رابط https")
    req = urllib.request.Request(_OEMBED[platform] + urllib.parse.quote(url, safe=""),
                                 headers={"User-Agent": "ai-empire-reach/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = json.loads(r.read().decode("utf-8"))
    except Exception as e:  # noqa: BLE001
        return ReachResult(False, "oembed", platform, error_code="UPSTREAM_BROKEN", error_message=str(e))
    if not data.get("title"):
        return ReachResult(False, "oembed", platform, error_code="NO_PUBLIC_DATA",
                           error_message="المنصة لم تُرجع عنواناً أو ناشراً لهذا الرابط عبر oEmbed", raw=data)
    item = {"title": data.get("title"), "url": url, "author": data.get("author_name"),
            "published_at": None, "text": data.get("title"),
            "thumbnail": data.get("thumbnail_url"), "author_url": data.get("author_url")}
    return ReachResult(True, "oembed", platform, items=[item], backend="oembed", raw=data)


def status() -> dict[str, Any]:
    """حالة القنوات بدون اتصال بالشبكة (agent-reach doctor)."""
    return _call(["doctor"])


def _main(argv: list[str]) -> int:
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    if argv[0] == "--status":
        print(json.dumps(status(), ensure_ascii=False, indent=2))
        return 0
    role, channel, action, *rest = argv
    limit = None
    if "--limit" in rest:
        i = rest.index("--limit")
        limit = int(rest[i + 1])
        rest = rest[:i] + rest[i + 2:]
    res = ReachEmployee(role).run(channel, action, *rest, limit=limit)
    out = {"ok": res.ok, "channel": res.channel, "action": res.action, "backend": res.backend,
           "items": res.summary(), "error": {"code": res.error_code, "message": res.error_message}}
    print(json.dumps(out, ensure_ascii=False, indent=2))
    return 0 if res.ok else 1


if __name__ == "__main__":
    sys.exit(_main(sys.argv[1:]))
