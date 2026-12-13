from common import Q, save
import html as H
def code(s): return "<pre class='code'>" + H.escape(s.strip("\n")) + "</pre>"

L = []
L.append(dict(title="مقدمة في بايثون: المتغيرات وأنواع البيانات والعوامل", html="""
<p>بايثون لغة عالية المستوى تُنفذ بمفسر، وتتميز بوضوح صياغتها، وتعتمد <b>المسافة البادئة</b> لتحديد الكتل بدل الأقواس المعقوفة. ولا يُعلن نوع المتغير، فالنوع يتحدد من القيمة (كتابة ديناميكية).</p>
""" + code("""
name = "Ali"        # str
age = 19            # int
gpa = 88.5          # float
passed = True       # bool
print(type(gpa))    # <class 'float'>
x = int("25")       # تحويل نص إلى عدد صحيح
""") + """
<h4>العوامل</h4>
<ul><li>الحسابية: <span class='m'>+ − * /</span> (القسمة تعطي عددًا حقيقيًّا دائمًا: <span class='m'>7/2 = 3.5</span>)، و<span class='m'>//</span> القسمة الصحيحة (<span class='m'>7//2 = 3</span>)، و<span class='m'>%</span> الباقي، و<span class='m'>**</span> الأس (<span class='m'>2**10 = 1024</span>).</li>
<li>المقارنة: <span class='m'>== != &lt; &gt; &lt;= &gt;=</span>.</li><li>المنطقية: <span class='m'>and or not</span>.</li><li>العضوية: <span class='m'>in</span> و<span class='m'>not in</span>.</li></ul>
<p>الإدخال بالدالة <span class='m'>input()</span> يعيد نصًّا دائمًا، فنحوله: <span class='m'>n = int(input())</span>.</p>
""", questions=[
 Q("ناتج 17 // 5 في بايثون:", ["3.4", "3", "2", "4"], 1, "قسمة صحيحة."),
 Q("نوع القيمة التي تعيدها input():", ["int", "float", "str", "يعتمد على ما يكتبه المستخدم"], 2, "تعيد نصًّا دائمًا."),
]))
L.append(dict(title="التحكم في سير البرنامج: الجمل الشرطية", html="""
""" + code("""
mark = int(input("الدرجة: "))
if mark >= 90:
    print("امتياز")
elif mark >= 50:
    print("ناجح")
else:
    print("راسب")

status = "ناجح" if mark >= 50 else "راسب"   # التعبير الشرطي
""") + """
<p>القيم التي تعد خاطئة في الشروط: <span class='m'>0</span> و<span class='m'>""</span> والقائمة الفارغة و<span class='m'>None</span>؛ وكل ما سواها صحيح.</p>
""", questions=[
 Q("الكلمة المستعملة في بايثون مقابل else if:", ["elseif", "elif", "else if", "ifelse"], 1, "elif."),
]))
L.append(dict(title="الحلقات والتكرار", html="""
""" + code("""
for i in range(1, 6):        # 1، 2، 3، 4، 5
    print(i * i)

for ch in "Python":          # المرور على حروف النص
    print(ch)

n = 1234; s = 0
while n > 0:
    s += n % 10
    n //= 10
print(s)                     # 10
""") + """
<p><span class='m'>range(start, stop, step)</span> تتوقف قبل <span class='m'>stop</span>. و<span class='m'>break</span> يخرج من الحلقة، و<span class='m'>continue</span> ينتقل للدورة التالية. وللحلقة في بايثون جزء <span class='m'>else</span> يُنفذ إذا انتهت الحلقة دون <span class='m'>break</span>.</p>
""", questions=[
 Q("القيم التي تولدها range(2, 10, 3):", ["2، 5، 8", "2، 5، 8، 11", "3، 6، 9", "2، 3، 4"], 0, "تبدأ من 2 بخطوة 3 وتتوقف قبل 10."),
]))
L.append(dict(title="النصوص ومعالجتها", html="""
""" + code("""
s = "Almueed Platform"
print(s[0], s[-1])       # A m
print(s[0:7])            # Almueed  (التقطيع: من 0 حتى 6)
print(s[::-1])           # قلب النص
print(s.upper(), s.lower(), len(s))
print(s.split())         # ['Almueed', 'Platform']
print("-".join(["a", "b", "c"]))   # a-b-c
print(s.replace("Platform", "App"))
print(f"المعدل: {88.456:.2f}")      # f-string: المعدل: 88.46
""") + """
<p>النصوص <b>غير قابلة للتعديل</b> (immutable): لا يمكن تغيير حرف في موضعه، وكل دالة تعيد نصًّا جديدًا.</p>
""", questions=[
 Q("ناتج \"engineer\"[1:4]:", ["eng", "ngi", "ngin", "gin"], 1, "الفهارس 1 و2 و3."),
 Q("التعليمة s[0] = 'X' على نص s تؤدي إلى:", ["تغيير أول حرف", "خطأ لأن النص غير قابل للتعديل", "إضافة X في البداية", "لا شيء"], 1, "TypeError."),
]))
L.append(dict(title="القوائم ومعالجتها", html="""
""" + code("""
marks = [70, 85, 92]
marks.append(60)          # إضافة في النهاية
marks.insert(0, 100)      # إضافة في موضع
marks.remove(85)          # حذف أول قيمة مطابقة
last = marks.pop()        # حذف آخر عنصر وإعادته
marks.sort()              # ترتيب تصاعدي في المكان نفسه
print(sum(marks), max(marks), len(marks))

squares = [x * x for x in range(1, 6)]           # [1, 4, 9, 16, 25]
evens = [x for x in range(20) if x % 2 == 0]
""") + """
<p>القائمة مرتبة وقابلة للتعديل، وتقبل أنواعًا مختلطة. و<b>الصف (tuple)</b> مثلها لكنه غير قابل للتعديل: <span class='m'>p = (3, 4)</span>. وإسناد قائمة إلى متغير آخر لا ينسخها، فكلاهما يشير إلى القائمة نفسها؛ وللنسخ نستعمل <span class='m'>copy()</span> أو <span class='m'>[:]</span>.</p>
""", questions=[
 Q("ناتج [x*2 for x in [1, 2, 3]]:", ["[1, 2, 3, 1, 2, 3]", "[2, 4, 6]", "[1, 4, 9]", "6"], 1, "تضاعف كل عنصر."),
 Q("بعد a = [1, 2]; b = a; b.append(3) تصبح a:", ["[1, 2]", "[1, 2, 3]", "[3]", "خطأ"], 1, "a وb يشيران إلى القائمة نفسها."),
]))
L.append(dict(title="القواميس والمجموعات", html="""
""" + code("""
student = {"name": "Sara", "stage": 2, "gpa": 91.2}
print(student["name"])
student["dept"] = "CTE"                 # إضافة مفتاح
print(student.get("phone", "غير موجود"))
for k, v in student.items():
    print(k, v)

s1 = {1, 2, 3}; s2 = {3, 4}
print(s1 | s2, s1 & s2, s1 - s2)        # الاتحاد والتقاطع والفرق
unique = set([1, 1, 2, 2, 3])           # {1, 2, 3}
""") + """
<p>القاموس أزواج مفتاح وقيمة، والمفاتيح فريدة ومن نوع غير قابل للتعديل. والمجموعة غير مرتبة ولا تكرر عناصرها، وهي سريعة في فحص العضوية.</p>
""", questions=[
 Q("لإزالة التكرار من قائمة بسرعة نحولها إلى:", ["tuple", "dict", "set", "str"], 2, "المجموعة لا تكرر العناصر."),
]))
L.append(dict(title="الدوال ومعاملاتها", html="""
""" + code("""
def area(r, pi=3.14159):        # معامل بقيمة افتراضية
    return pi * r ** 2

print(area(2))
print(area(r=2, pi=3.14))       # معاملات مسماة

def total(*nums):               # عدد متغير من المعاملات
    return sum(nums)

def info(**data):               # معاملات مسماة متغيرة
    for k, v in data.items(): print(k, v)

square = lambda x: x * x        # دالة مختصرة
""") + """
<p>المتغيرات داخل الدالة <b>محلية</b>، وللوصول إلى متغير عام وتعديله نستعمل <span class='m'>global</span>. والدالة التي لا تكتب فيها <span class='m'>return</span> تعيد <span class='m'>None</span>.</p>
""", questions=[
 Q("ما الذي تعيده دالة لا تحتوي return؟", ["0", "None", "False", "خطأ"], 1, "None."),
 Q("قيمة total(1, 2, 3) حسب التعريف في المحاضرة:", ["(1, 2, 3)", "6", "3", "خطأ"], 1, "*nums تجمع المعاملات في صف ثم sum."),
]))
L.append(dict(title="الملفات والإدخال والإخراج، والتعامل مع المجلدات", html="""
""" + code("""
with open("marks.txt", "w", encoding="utf-8") as f:   # يغلق الملف تلقائيًّا
    f.write("Ali,85\\nSara,92\\n")

with open("marks.txt", encoding="utf-8") as f:
    for line in f:
        name, mark = line.strip().split(",")
        print(name, int(mark))

import os
print(os.listdir("."))           # محتوى المجلد الحالي
os.makedirs("reports", exist_ok=True)
print(os.path.exists("marks.txt"))
""") + """
<p>الأوضاع: <span class='m'>"r"</span> قراءة، <span class='m'>"w"</span> كتابة مع مسح المحتوى، <span class='m'>"a"</span> إضافة إلى النهاية، و<span class='m'>"b"</span> للملفات الثنائية. والأفضل دائمًا استعمال <span class='m'>with</span>.</p>
""", questions=[
 Q("فتح ملف بالوضع \"w\" وهو موجود يؤدي إلى:", ["الإضافة إلى نهايته", "مسح محتواه ثم الكتابة", "خطأ", "قراءته"], 1, "w يبدأ ملفًا فارغًا."),
]))
L.append(dict(title="معالجة الاستثناءات، والوحدات والحزم", html="""
""" + code("""
try:
    n = int(input("عدد: "))
    print(100 / n)
except ValueError:
    print("أدخل عددًا صحيحًا")
except ZeroDivisionError:
    print("لا يمكن القسمة على صفر")
else:
    print("تم بنجاح")
finally:
    print("انتهى")

import math
from random import randint
print(math.sqrt(16), randint(1, 6))
""") + """
<p>نرفع استثناءً بأنفسنا بـ <span class='m'>raise ValueError("...")</span>. والوحدة (module) ملف <span class='m'>.py</span> فيه دوال وأصناف، والحزمة (package) مجلد وحدات. وتثبيت الحزم الخارجية بالأداة <span class='m'>pip install numpy</span>.</p>
""", questions=[
 Q("الجزء الذي يُنفذ دائمًا سواء حدث استثناء أم لا:", ["except", "else", "finally", "try"], 2, "finally."),
]))
L.append(dict(title="البرمجة الكيانية: الأصناف والكائنات والوراثة وتعدد الأشكال", html="""
""" + code("""
class Device:
    count = 0                         # متغير صنف مشترك
    def __init__(self, name, power):  # الباني
        self.name = name              # متغيرات الكائن
        self.power = power
        Device.count += 1
    def info(self):
        return f"{self.name}: {self.power} W"

class Sensor(Device):                 # الوراثة
    def __init__(self, name, power, unit):
        super().__init__(name, power)
        self.unit = unit
    def info(self):                   # إعادة تعريف (تعدد الأشكال)
        return super().info() + f" [{self.unit}]"

for d in [Device("Router", 12), Sensor("DHT22", 1, "°C")]:
    print(d.info())
""") + """
<p><span class='m'>self</span> يشير إلى الكائن نفسه. والتغليف في بايثون اصطلاحي: الاسم الذي يبدأ بشرطة سفلية <span class='m'>_x</span> للاستعمال الداخلي، وبشرطتين <span class='m'>__x</span> يُغير اسمه داخليًّا لحمايته من الوصول المباشر.</p>
""", questions=[
 Q("الدالة التي تُستدعى تلقائيًّا عند إنشاء كائن:", ["__str__", "__init__", "__new__ فقط", "create"], 1, "الباني."),
 Q("super().__init__() تستعمل لـ:", ["حذف الصنف الأب", "استدعاء باني الصنف الأب", "إنشاء صنف جديد", "نسخ الكائن"], 1, "لإكمال تهيئة الجزء الموروث."),
]))

quiz = [
 Q("ناتج 2 ** 3 ** 2 في بايثون:", ["64", "512", "36", "12"], 1, "الأس يُقيَّم من اليمين: 3² = 9 ثم 2⁹."),
 Q("ناتج 10 / 4:", ["2", "2.5", "2.0", "3"], 1, "القسمة / حقيقية دائمًا."),
 Q("ناتج len([1, [2, 3], 4]):", ["4", "3", "2", "5"], 1, "القائمة الداخلية عنصر واحد."),
 Q("أي الأنواع الآتية غير قابل للتعديل؟", ["list", "dict", "tuple", "set"], 2, "الصف."),
 Q("ناتج \"ab\" * 3:", ["ab3", "ababab", "خطأ", "aabb"], 1, "تكرار النص."),
 Q("ناتج {1, 2, 3} & {2, 3, 4}:", ["{1, 4}", "{2, 3}", "{1, 2, 3, 4}", "{}"], 1, "التقاطع."),
 Q("d = {\"a\": 1}; ناتج d.get(\"b\", 0):", ["خطأ", "None", "0", "b"], 2, "القيمة الافتراضية."),
 Q("الاستثناء الناتج عن int(\"abc\"):", ["TypeError", "ValueError", "NameError", "IndexError"], 1, "قيمة غير صالحة للتحويل."),
 Q("ناتج list(range(5))[-2]:", ["2", "3", "4", "خطأ"], 1, "[0, 1, 2, 3, 4] والعنصر قبل الأخير 3."),
 Q("لفتح ملف للإضافة إلى نهايته نستعمل الوضع:", ["r", "w", "a", "x"], 2, "append."),
 Q("الكلمة المستعملة لتعريف دالة:", ["function", "def", "func", "lambda فقط"], 1, "def."),
 Q("في الصنف، المعامل الأول لكل دالة كائن يكون عادة:", ["this", "self", "cls", "obj"], 1, "اصطلاح بايثون."),
 Q("ناتج \"Python\"[::-1]:", ["Python", "nohtyP", "P", "خطأ"], 1, "قلب النص."),
 Q("الأمر لتثبيت حزمة خارجية:", ["import install", "pip install", "python get", "add package"], 1, "pip."),
]

save("python-programming", "البرمجة بلغة بايثون", "🐍",
 "البرمجة بلغة بايثون للمرحلة الثانية: المتغيرات والعوامل، والشروط والحلقات، والنصوص والقوائم والقواميس والمجموعات، والدوال، والملفات والمجلدات، والاستثناءات والوحدات، والبرمجة الكيانية.",
 L, quiz)
