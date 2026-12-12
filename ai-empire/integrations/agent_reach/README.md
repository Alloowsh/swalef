# ربط Agent Reach بمشروع AI EMPIRE

[Agent Reach](https://github.com/Panniantong/Agent-Reach) (الإصدار 1.6.2، رخصة MIT) أداة سطر أوامر تعطي الوكلاء
وصولاً **للقراءة فقط** إلى الويب ويوتيوب وريديت وX وغيت هب وغيرها، ومخرجاتها JSON.

## التثبيت (مجاني بالكامل)

```bash
ai-empire/integrations/agent_reach/install.sh          # تثبيت/تحديث بالطريقة الرسمية
ai-empire/integrations/agent_reach/install.sh --check  # + فحص حيّ للمنصات
```

يتبع السكربت `docs/install.md` الرسمي: `uv tool install` من ملف الإصدار على GitHub ثم `agent-reach setup`.
⚠️ حزمة `agent-reach` على PyPI **ليست** هذا المشروع.

## الموظفون والصلاحيات (`roles.json`)

| الدور | الاستخدام | القنوات |
|---|---|---|
| `researcher` موظف البحث | جمع المصادر وقراءتها | web, github, youtube (+ترجمات), reddit, v2ex, linkedin |
| `trend_analyst` محلل الترندات | رصد الصاعد | web, youtube, reddit, twitter, bilibili hot, v2ex hot, github, xueqiu |
| `content_creator` صانع المحتوى | أفكار ومراجع | web, youtube (+ترجمات), reddit, instagram, facebook, twitter |

ممنوع على كل الأدوار: أوامر الإدارة (login, configure, uninstall...)، قناة `xiaoyuzhou` و`youtube transcribe`
(تحتاجان مفتاح Groq/OpenAI مدفوع). الغلاف يحذف `OPENAI_API_KEY` و`GROQ_API_KEY` من البيئة قبل الاستدعاء.

## الاستخدام

```python
import sys; sys.path.insert(0, "ai-empire/integrations/agent_reach")
from client import ReachEmployee

res = ReachEmployee("trend_analyst").run("reddit", "search", "AI tools", limit=10)
if res.ok:
    for it in res.summary(): print(it["title"], it["url"])
else:
    print(res.error_code, res.error_message)
```

```bash
python3 ai-empire/integrations/agent_reach/client.py researcher youtube subtitle <رابط>
python3 ai-empire/integrations/agent_reach/client.py --status
```

وكلاء Claude Code في المستودع يجدون التعليمات في `.claude/skills/ai-empire-reach/SKILL.md`.

## نتيجة الفحص الفعلي (2026-12-12، بيئة Claude Code السحابية)

| المنصة | الحالة | السبب |
|---|---|---|
| GitHub بحث | ✅ يعمل | — |
| GitHub قراءة مستودع | ❌ | رمز GitHub في هذه الجلسة مقيد بمستودع واحد |
| YouTube | ❌ | `www.youtube.com` غير مسموح في شبكة البيئة |
| بحث/قراءة الويب | ❌ | `mcp.exa.ai` و`r.jina.ai` غير مسموحين (خدمتان مجانيتان) |
| Bilibili / V2EX | ❌ | `api.bilibili.com` و`www.v2ex.com` غير مسموحين |
| Reddit / X / Instagram / Facebook / LinkedIn | ⏸️ لم تُضف | تحتاج تنزيل إضافة OpenCLI والمتصفح من `cloakbrowser.dev` (محجوب)؛ X/Instagram/Facebook تحتاج تسجيل دخول المستخدم |

الإخفاقات سببها قيود شبكة البيئة السحابية، لا الأداة. على جهاز عادي أو بيئة تسمح بهذه النطاقات
تعمل القنوات الافتراضية بلا تسجيل ولا مفاتيح. لإضافة قناة اختيارية: `agent-reach add reddit`.

## الاختبارات

```bash
python3 -m pytest -q ai-empire/integrations/agent_reach/tests
```
