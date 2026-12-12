# ربط Agent Reach بمشروع AI EMPIRE

[Agent Reach](https://github.com/Panniantong/Agent-Reach) (الإصدار 1.6.2، رخصة MIT) أداة سطر أوامر تعطي الوكلاء
وصولاً **للقراءة فقط** إلى الويب ويوتيوب وريديت وX وغيت هب وغيرها، ومخرجاتها JSON.

## التثبيت (مجاني بالكامل)

```bash
ai-empire/integrations/agent_reach/install.sh          # تثبيت/تحديث بالطريقة الرسمية
ai-empire/integrations/agent_reach/install.sh --check  # + فحص حيّ للمنصات
```

ينزّل السكربت Agent Reach من المستودع الرسمي (`git clone`) ويثبّته، ويتأكد من yt-dlp وFFmpeg، ويضيف أداة Bilibili.
⚠️ حزمة `agent-reach` على PyPI **ليست** هذا المشروع. السكربت نفسه محفوظ كـ Setup script في بيئة Claude السحابية
فيعمل تلقائياً في كل جلسة جديدة.

## الموظفون والصلاحيات (`roles.json`)

| الدور | الاستخدام | القنوات |
|---|---|---|
| `researcher` موظف البحث | جمع المصادر وقراءتها | web, github, youtube (+ترجمات), reddit, v2ex, linkedin, oembed |
| `trend_analyst` محلل الترندات | رصد الصاعد | web, youtube, reddit, twitter/facebook (بحث عام), bilibili, v2ex hot, github, xueqiu, oembed |
| `content_creator` صانع المحتوى | أفكار ومراجع | web, youtube (+ترجمات), reddit, twitter/facebook (بحث عام), oembed |

**بلا تسجيل دخول ولا Cookies:** X وFacebook وInstagram وLinkedIn تُستدعى دائماً بالمسار العام
(`--backend public-web`، أي بحث Exa المجاني مقيّداً بنطاق المنصة). أُزيلت Instagram وأوامر X التي لا تعمل إلا بتسجيل دخول.
`oembed youtube|tiktok <رابط>`: معلومات الفيديو من واجهة oEmbed الرسمية المجانية.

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

## نتيجة الفحص الفعلي (2026-12-12، بيئة Claude Code السحابية بعد السماح بالمواقع)

| المنصة | الحالة | ملاحظة |
|---|---|---|
| بحث الويب (Exa) وقراءة الصفحات (Jina) | ✅ | الخطة المجانية لـ Exa قد ترجع RATE_LIMITED مؤقتاً |
| V2EX، Bilibili (الرائج والبحث)، بحث GitHub | ✅ | — |
| Facebook بحث، LinkedIn وظائف | ✅ | عبر المسار العام |
| X بحث | ⚠️ | المسار العام قد لا يجد نتائج |
| YouTube معلومات وبحث وترجمات (yt-dlp) | ❌ | يوتيوب يحظر خوادم السحابة ("Sign in to confirm you're not a bot") |
| YouTube معلومات أساسية (oEmbed) | ✅ | العنوان والقناة والصورة المصغّرة |
| TikTok (oEmbed) | ⚠️ | يُرجع مشغّل التضمين فقط بلا عنوان أو ناشر |
| Instagram | ❌ | لا مسار عام في Agent Reach؛ يحتاج تسجيل دخول |
| قراءة مستودعات GitHub | ❌ | صلاحية GitHub في الجلسة مقيدة بمستودع واحد |

## الاختبارات

```bash
python3 -m pytest -q ai-empire/integrations/agent_reach/tests
```
