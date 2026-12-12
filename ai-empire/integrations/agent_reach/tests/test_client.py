"""اختبارات بدون شبكة: تتحقق من الصلاحيات وتحويل المخرجات."""
import json
import sys
from pathlib import Path
from unittest import mock

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import client  # noqa: E402


def test_roles_file_valid_and_no_paid_channels():
    cfg = client.load_roles()
    assert {"researcher", "trend_analyst", "content_creator"} <= set(cfg["roles"])
    for role in cfg["roles"].values():
        assert "xiaoyuzhou" not in role["channels"]
        assert "transcribe" not in role["channels"].get("youtube", [])


def test_permissions():
    r = client.ReachEmployee("trend_analyst")
    assert r.allowed("reddit", "search")
    assert not r.allowed("youtube", "transcribe")
    assert not r.allowed("configure", "groq-key")
    assert not r.allowed("login", "twitter")
    with pytest.raises(client.ReachError):
        r.run("xiaoyuzhou", "transcribe", "x")


def test_unknown_role():
    with pytest.raises(client.ReachError):
        client.ReachEmployee("ceo")


def test_run_parses_output_and_strips_paid_keys(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test")
    payload = {"ok": True, "channel": "web", "action": "search", "backend": "exa",
               "items": [{"title": "t", "url": "u", "author": None, "published_at": None,
                          "text": "x", "raw": {"big": 1}}]}
    fake = mock.Mock(stdout="noise\n" + json.dumps(payload), stderr="", returncode=0)
    with mock.patch.object(client, "_binary", return_value="agent-reach"), \
         mock.patch.object(client.subprocess, "run", return_value=fake) as run:
        res = client.ReachEmployee("researcher").run("web", "search", "q", limit=3)
    args, kwargs = run.call_args
    assert args[0][:6] == ["agent-reach", "web", "search", "q", "--limit", "3"]
    assert "OPENAI_API_KEY" not in kwargs["env"]
    assert res.ok and res.summary() == [{"title": "t", "url": "u", "author": None,
                                         "published_at": None, "text": "x"}]


def test_login_platforms_forced_to_public_web():
    payload = {"ok": True, "items": []}
    fake = mock.Mock(stdout=json.dumps(payload), stderr="", returncode=0)
    with mock.patch.object(client, "_binary", return_value="agent-reach"), \
         mock.patch.object(client.subprocess, "run", return_value=fake) as run:
        client.ReachEmployee("trend_analyst").run("twitter", "search", "ai")
    assert "--backend" in run.call_args[0][0]
    assert run.call_args[0][0][run.call_args[0][0].index("--backend") + 1] == "public-web"


def test_no_login_only_actions_in_roles():
    cfg = client.load_roles()
    for role in cfg["roles"].values():
        assert "instagram" not in role["channels"]
        assert role["channels"].get("twitter", []) in ([], ["search"])


def test_oembed_rejects_unknown_platform():
    with pytest.raises(client.ReachError):
        client.oembed("instagram", "https://www.instagram.com/p/x")
