# إعداد بريد الدخول المجاني (Resend مع Supabase)

السبب: خدمة البريد المدمجة في Supabase ترسل إلى أعضاء فريق المشروع وحدهم، فلا يصل رابط الدخول إلى الطلبة.
الحد المجاني في Resend عند المراجعة (كانون الأول 2026): 3000 رسالة في الشهر و100 في اليوم. راجع صفحة الأسعار قبل البدء.

1. أنشئ حسابًا في resend.com ببريدك.
2. من Domains اختر Add Domain واكتب `mail.murshiduk.com`.
3. تظهر سجلات DNS. افتح Cloudflare، ثم النطاق murshiduk.com، ثم DNS، وأضف كل سجل كما هو، واجعل حالته DNS only.
4. ارجع إلى Resend واضغط Verify، وانتظر حتى تصير الحالة Verified.
5. من API Keys أنشئ مفتاحًا بصلاحية Sending access. انسخه مباشرة إلى الخطوة التالية، ولا ترسله في محادثة ولا تحفظه في المستودع.
6. في Supabase افتح مشروع almueed، ثم Authentication، ثم Email، ثم SMTP Settings، وفعّل Custom SMTP:
   Sender email: `no-reply@mail.murshiduk.com`، وSender name: المعيد، وHost: `smtp.resend.com`، وPort: `465`، وUsername: `resend`، وPassword: المفتاح.
7. من Authentication ثم Rate Limits اجعل حد الرسائل في الساعة 90، لأن القيمة بعد التفعيل 30.
8. من Authentication ثم URL Configuration تأكد أن Site URL هو `https://almueed.murshiduk.com` وأنه ضمن Redirect URLs.
9. جرّب الدخول من المنتدى ببريد شخص من خارج الفريق.
