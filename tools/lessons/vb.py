from common import Q, save

def code(s):
    return "<pre class='code' dir='ltr'>" + s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") + "</pre>"

L = []
L.append(dict(title="الأنظمة العددية والخوارزميات والمخططات الانسيابية", html="""
<p>التحويل من العشري إلى الثنائي بالقسمة المتكررة على 2 وأخذ الباقي من الأسفل إلى الأعلى، ومن الثنائي إلى العشري بجمع قوى 2.</p>
<div class='ex'>13 = 1101₂ لأن <span class='m'>8 + 4 + 0 + 1 = 13</span>.</div>
<p>الخوارزمية خطوات مرتبة لحل مسألة، والمخطط الانسيابي تمثيلها بالرموز: البداية والنهاية (شكل بيضوي)، والإدخال والإخراج (متوازي أضلاع)، والمعالجة (مستطيل)، والقرار (معين)، والأسهم لاتجاه التنفيذ.</p>
""", questions=[
 Q("رمز القرار في المخطط الانسيابي:", ["مستطيل", "معين", "بيضوي", "دائرة"], 1, "Decision."),
]))
L.append(dict(title="لغة Visual Basic: البيئة والنماذج والأدوات", html="""
<p>Visual Basic لغة موجهة بالأحداث: نصمم نموذجًا (Form) بأدوات (زر، ومربع نص، وعنوان)، ونكتب شفرة تنفذ عند حدث مثل النقر. والنافذة تضم صندوق الأدوات ونافذة الخصائص ومستكشف المشروع ومحرر الشفرة.</p>
""" + code("""Private Sub btnHello_Click(sender As Object, e As EventArgs) Handles btnHello.Click
    lblMsg.Text = "Hello, " & txtName.Text
End Sub""") + """
<p class='meta'>الأمثلة بصيغة VB.NET؛ وإن اعتمد المختبر Visual Basic 6 فالأفكار نفسها مع فروق صياغية بسيطة.</p>
""", questions=[
 Q("البرمجة الموجهة بالأحداث تعني:", ["تنفيذ الشفرة عند وقوع حدث كالنقر", "تنفيذ من البداية للنهاية دائمًا", "لا شفرة", "رسم فقط"], 0, "Event-driven."),
]))
L.append(dict(title="المتغيرات والعمليات والشروط", html="""
""" + code("""Dim a As Double = Val(txtA.Text)
Dim b As Double = Val(txtB.Text)
Dim avg As Double = (a + b) / 2
If avg >= 50 Then
    lblResult.Text = "Pass"
Else
    lblResult.Text = "Fail"
End If""") + """
<p>الأنواع: Integer وDouble وString وBoolean. ومعامل ربط النصوص <code>&amp;</code>. و<code>Select Case</code> بديل لسلسلة If الطويلة.</p>
""", questions=[
 Q("معامل ربط النصوص في VB:", ["+ فقط", "&", "*", "%"], 1, "Concatenation."),
]))
L.append(dict(title="الحلقات وأمثلة هندسية", html="""
""" + code("""Dim s As Double = 0
For i As Integer = 1 To 10
    s = s + i ^ 2
Next
lblSum.Text = s.ToString()

' area of a circle for several radii
For r As Double = 1 To 5 Step 0.5
    lstOut.Items.Add(r & " -> " & Math.PI * r ^ 2)
Next""") + """
<p>و<code>Do While ... Loop</code> عندما لا يعرف عدد التكرارات مسبقًا.</p>
""", questions=[
 Q("حلقة For مع Step 0.5 من 1 إلى 5 تنفذ:", ["9 مرات", "5 مرات", "10 مرات", "4 مرات"], 0, "1, 1.5, ..., 5."),
]))
quiz = [
 Q("العدد الثنائي 1010 بالعشري:", ["10", "12", "8", "5"], 0, "8 + 2."),
 Q("العشري 6 بالثنائي:", ["110", "101", "011", "111"], 0, "4 + 2."),
 Q("رمز الإدخال والإخراج في المخطط:", ["متوازي أضلاع", "معين", "مستطيل", "بيضوي"], 0, "I/O."),
 Q("نافذة تغيير لون الزر وحجمه:", ["الخصائص", "الشفرة", "المستكشف", "الإخراج"], 0, "Properties."),
 Q("Val(txt.Text) تستعمل لـ:", ["تحويل النص إلى رقم", "طباعة", "حذف", "تكرار"], 0, "Conversion."),
 Q("بديل سلسلة If الطويلة:", ["Select Case", "For", "Dim", "Sub"], 0, "Select Case."),
 Q("Do While مناسبة عندما:", ["لا يعرف عدد التكرارات مسبقًا", "العدد معروف دائمًا", "لا تكرار", "للرسم"], 0, "Indefinite loop."),
 Q("المتغير المناسب لقيمة كسرية:", ["Integer", "Double", "Boolean", "String"], 1, "Floating point."),
]
save("visual-basic-intro", "البرمجة 1: الأنظمة العددية والخوارزميات وVisual Basic", "🖥️",
 "مقدمة البرمجة: الأنظمة العددية، والخوارزميات والمخططات الانسيابية، ولغة Visual Basic وبيئتها والبرمجة بالأحداث، والمتغيرات والشروط، والحلقات وأمثلة هندسية.",
 L, quiz)
