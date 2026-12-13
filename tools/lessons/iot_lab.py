from common import Q, save
import html as H
def code(s): return "<pre class='code'>" + H.escape(s.strip("\n")) + "</pre>"
NOTE = "<p class='meta'>مفردات هذا المقرر في الوثيقة الرسمية تجارب مختبرية على لوحة Arduino ومنصة ThingSpeak، فجاء الشرح دليلًا عمليًّا لكل تجربة.</p>"

L = []
L.append(dict(title="التجربة 1: التحكم في ثنائي ضوئي بلوحة Arduino", html=NOTE + """
<p>لوحة Arduino Uno متحكم ATmega328P بأطراف رقمية (0–13) وتناظرية (A0–A5)، وتُبرمج ببيئة Arduino IDE بلغة قريبة من C++. لكل برنامج دالتان: <span class='m'>setup()</span> تنفذ مرة، و<span class='m'>loop()</span> تتكرر.</p>
""" + code("""
const int LED = 13;
void setup() { pinMode(LED, OUTPUT); }
void loop() {
  digitalWrite(LED, HIGH); delay(500);
  digitalWrite(LED, LOW);  delay(500);
}
""") + """
<p>يوصل الثنائي الضوئي مع مقاومة حد للتيار (220–330 Ω) لأن خرج الطرف 5 V وتيار الثنائي نحو 10–20 mA. وللتحكم في الشدة نستعمل <span class='m'>analogWrite(pin, 0..255)</span> على أطراف PWM المعلّمة بـ ~.</p>
""", questions=[
 Q("الدالة التي تحدد اتجاه الطرف في Arduino:", ["digitalWrite", "pinMode", "analogRead", "delay"], 1, "INPUT أو OUTPUT."),
 Q("لماذا نضع مقاومة مع الثنائي الضوئي؟", ["لزيادة الإضاءة", "لتحديد التيار وحماية الثنائي والطرف", "لتغيير اللون", "لا حاجة لها"], 1, "R = (5 − V_LED)/I."),
]))
L.append(dict(title="التجربة 2: ربط مقاومة متغيرة ومتحسس أشعة تحت حمراء", html="""
<p>المقاومة المتغيرة مجزئ جهد: طرفاها على 5 V والأرضي، ووسطها على مدخل تناظري. <span class='m'>analogRead</span> يعطي قيمة من 0 إلى 1023 (محول 10 بتات).</p>
""" + code("""
void setup() { Serial.begin(9600); pinMode(7, INPUT); pinMode(9, OUTPUT); }
void loop() {
  int pot = analogRead(A0);                 // 0..1023
  analogWrite(9, map(pot, 0, 1023, 0, 255)); // شدة الثنائي تتبع المقاومة
  int obstacle = digitalRead(7);            // وحدة IR: غالبًا LOW عند وجود عائق
  Serial.print(pot); Serial.print(" "); Serial.println(obstacle);
  delay(200);
}
""") + """
<p>وحدة الأشعة تحت الحمراء ترسل ضوءًا وتستقبل انعكاسه، وخرجها رقمي، ويُضبط مدى الكشف بمقاومة صغيرة على الوحدة. ونراقب القراءات في الشاشة التسلسلية.</p>
""", questions=[
 Q("القيمة القصوى لـ analogRead في Arduino Uno:", ["255", "1023", "4095", "5"], 1, "10 بتات."),
]))
L.append(dict(title="التجربة 3: التحكم في مشغِّلين", html="""
<p>المشغلات: المحرك المؤازر، ومحرك التيار المستمر، والمرحل، والطنان. والمحرك يسحب تيارًا أكبر من قدرة الطرف، فنستعمل دائرة قيادة (ترانزستور أو L298N) ومصدرًا منفصلًا مع أرضي مشترك.</p>
""" + code("""
#include <Servo.h>
Servo s;
void setup() { s.attach(9); pinMode(8, OUTPUT); }
void loop() {
  s.write(0);   digitalWrite(8, HIGH);  delay(1000);   // مؤازر 0° وتشغيل المرحل
  s.write(90);  digitalWrite(8, LOW);   delay(1000);
}
""") + """
<p>والمرحل يعزل دائرة التحكم عن دائرة القدرة، ويحتاج ثنائي حماية عكسيًّا على ملفه (موجود في أغلب الوحدات الجاهزة).</p>
""", questions=[
 Q("لا نوصل محرك تيار مستمر مباشرة بطرف Arduino لأن:", ["الطرف لا يعطي جهدًا", "تيار المحرك أكبر من قدرة الطرف", "المحرك يحتاج تيارًا متناوبًا", "اللغة لا تدعمه"], 1, "نحتاج دائرة قيادة."),
]))
L.append(dict(title="التجربة 4: إنشاء حساب ThingSpeak وقناة", html="""
<p>ThingSpeak منصة سحابية لجمع بيانات إنترنت الأشياء وعرضها وتحليلها. نُنشئ حسابًا، ثم <b>قناة</b> فيها حتى ثمانية <b>حقول</b> (Field1… Field8).</p>
<ul><li><b>مفتاح الكتابة (Write API Key):</b> لإرسال البيانات.</li><li><b>مفتاح القراءة:</b> لقراءتها في القنوات الخاصة.</li><li>الإرسال بطلب HTTP: <span class='m'>https://api.thingspeak.com/update?api_key=KEY&amp;field1=25</span>.</li></ul>
<p>في الحساب المجاني حد أدنى للفاصل بين التحديثات (نحو 15 ثانية)، فلا نرسل أسرع منه. ولا نشارك مفتاح الكتابة علنًا.</p>
""", questions=[
 Q("عدد الحقول في قناة ThingSpeak:", ["4", "8", "16", "غير محدود"], 1, "Field1–Field8."),
]))
L.append(dict(title="التجربة 5: التحكم في مشغِّل عبر السحابة", html="""
<p>نحتاج لوحة متصلة بالإنترنت، مثل ESP8266 أو ESP32 (تبرمج من Arduino IDE)، تقرأ قيمة من حقل في ThingSpeak دوريًّا وتنفذ الأمر.</p>
""" + code("""
#include <ESP8266WiFi.h>
#include <ThingSpeak.h>
WiFiClient client;
unsigned long ch = 123456; const char *readKey = "READ_KEY";
void setup() { pinMode(D1, OUTPUT); WiFi.begin("SSID", "PASS"); ThingSpeak.begin(client); }
void loop() {
  long cmd = ThingSpeak.readLongField(ch, 1, readKey);   // 1 تشغيل، 0 إيقاف
  digitalWrite(D1, cmd == 1 ? HIGH : LOW);
  delay(16000);
}
""") + """
<p>ويرسل المستخدم الأمر بكتابة 1 أو 0 في الحقل من المتصفح أو من تطبيق.</p>
""", questions=[
 Q("اللوحة التي تضيف اتصال Wi-Fi لمشاريع Arduino:", ["Uno", "ESP8266 أو ESP32", "Nano بلا وحدات", "L298N"], 1, "متحكمات بشبكة مدمجة."),
]))
L.append(dict(title="التجربة 6: إرسال بيانات متحسس DHT11 إلى السحابة", html="""
<p>DHT11 متحسس رقمي للحرارة (0–50 °C بدقة ±2) والرطوبة (20–90٪ بدقة ±5٪)، بخط بيانات واحد.</p>
""" + code("""
#include <DHT.h>
DHT dht(D4, DHT11);
void setup() { dht.begin(); WiFi.begin("SSID", "PASS"); ThingSpeak.begin(client); }
void loop() {
  float t = dht.readTemperature(), h = dht.readHumidity();
  if (!isnan(t) && !isnan(h)) {
    ThingSpeak.setField(1, t); ThingSpeak.setField(2, h);
    ThingSpeak.writeFields(ch, writeKey);
  }
  delay(20000);
}
""") + """
<p>تظهر القراءات رسومًا بيانية في القناة، ويمكن إضافة تنبيه حين تتجاوز الحرارة حدًّا. وDHT22 أدق وأوسع مدى.</p>
""", questions=[
 Q("المتحسس DHT11 يقيس:", ["الضغط والارتفاع", "الحرارة والرطوبة", "الضوء", "المسافة"], 1, "Temperature & Humidity."),
]))
L.append(dict(title="التجربة 7: نظام لمراقبة تلوث الهواء بإنترنت الأشياء", html="""
<p>متحسسات غاز من سلسلة MQ (مثل MQ-135 لجودة الهواء) خرجها تناظري، وتحتاج تسخينًا أوليًّا ومعايرة. نقرأها، ونرسلها إلى السحابة، ونشغّل مروحة أو إنذارًا إذا تجاوزت حدًّا.</p>
""" + code("""
int air = analogRead(A0);
if (air > THRESHOLD) { digitalWrite(FAN, HIGH); digitalWrite(BUZZER, HIGH); }
else { digitalWrite(FAN, LOW); digitalWrite(BUZZER, LOW); }
ThingSpeak.writeField(ch, 1, air, writeKey);
""") + """
<p>القراءة الخام نسبية، وتحويلها إلى تركيز بوحدة ppm يحتاج منحنى المعايرة من ورقة بيانات المتحسس وقياسًا مرجعيًّا.</p>
""", questions=[
 Q("قراءة MQ-135 الخام تعطي:", ["تركيزًا دقيقًا بوحدة ppm مباشرة", "قيمة نسبية تحتاج معايرة", "درجة الحرارة", "الرطوبة"], 1, "منحنى المعايرة."),
]))
L.append(dict(title="التجربة 8: ربط متحسس TDS لجودة المياه", html="""
<p>متحسس TDS يقيس الأملاح الذائبة الكلية في الماء (ppm) من موصليته الكهربائية. خرجه تناظري، والموصلية تتغير مع الحرارة فنعوضها بقياس الحرارة (مثل DS18B20).</p>
""" + code("""
float v = analogRead(A0) * 5.0 / 1023.0;
float comp = 1.0 + 0.02 * (temp - 25.0);       // تعويض الحرارة
float cv = v / comp;
float tds = (133.42*cv*cv*cv - 255.86*cv*cv + 857.39*cv) * 0.5;   // معادلة مكتبة المصنّع الشائعة
""") + """
<p class='meta'>المعادلة أعلاه من مثال الشركة المصنعة لوحدة TDS الشائعة؛ استعمل معادلة ورقة بيانات وحدتك ومعايرتها بمحلول معروف.</p>
""", questions=[
 Q("لماذا نعوض الحرارة في قياس TDS؟", ["لأن الماء يتبخر", "لأن الموصلية تتغير مع الحرارة", "لزيادة الدقة الرقمية", "لا علاقة"], 1, "نحو 2٪ لكل درجة."),
]))
L.append(dict(title="التجربة 9: التحكم في مشغِّل بالهاتف", html="""
<ul><li><b>بلوتوث:</b> وحدة HC-05 على المنفذ التسلسلي، وتطبيق هاتف يرسل حروفًا مثل '1' و'0'.</li><li><b>Wi-Fi:</b> لوحة ESP تعمل خادم ويب صغيرًا يفتح صفحته من الهاتف، أو عبر منصة سحابية.</li></ul>
""" + code("""
void setup() { Serial.begin(9600); pinMode(8, OUTPUT); }   // HC-05 على 0 و1
void loop() {
  if (Serial.available()) {
    char c = Serial.read();
    if (c == '1') digitalWrite(8, HIGH);
    if (c == '0') digitalWrite(8, LOW);
  }
}
""") + """
<p>عند الرفع إلى Uno نفصل وحدة البلوتوث عن الطرفين 0 و1 لأنهما يُستعملان للبرمجة، أو نستعمل SoftwareSerial على طرفين آخرين. وطرف الاستقبال في HC-05 يعمل بـ 3.3 V فنستعمل مجزئ جهد.</p>
""", questions=[
 Q("وحدة البلوتوث الشائعة مع Arduino:", ["HC-05", "DHT11", "L298N", "MQ-135"], 0, "وحدة تسلسلية."),
]))

quiz = [
 Q("الدالة التي تتكرر بلا توقف في برنامج Arduino:", ["setup", "loop", "main", "repeat"], 1, "loop."),
 Q("analogWrite تعمل على أطراف:", ["التناظرية A0–A5", "PWM المعلّمة بـ ~", "كل الأطراف", "0 و1 فقط"], 1, "تعديل عرض النبضة."),
 Q("map(512, 0, 1023, 0, 255) تقريبًا:", ["512", "127", "255", "0"], 1, "منتصف المدى."),
 Q("مفتاح ThingSpeak لإرسال البيانات:", ["Read API Key", "Write API Key", "Channel ID فقط", "كلمة المرور"], 1, "Write."),
 Q("لماذا نترك نحو 15 ثانية بين تحديثات ThingSpeak المجانية؟", ["لتوفير الكهرباء", "لأنه حد التحديث في الحساب المجاني", "لأن المتحسس بطيء", "لا سبب"], 1, "Rate limit."),
 Q("دائرة قيادة شائعة لمحركي تيار مستمر:", ["HC-05", "L298N", "DHT11", "LM35"], 1, "H-bridge."),
 Q("عند استعمال وحدة بلوتوث على الطرفين 0 و1 في Uno يجب:", ["تركها موصولة أثناء الرفع", "فصلها أثناء رفع البرنامج", "استعمال 12 V", "إطفاء المتحكم"], 1, "يشتركان مع المنفذ التسلسلي."),
 Q("المتحسس المناسب لقياس جودة المياه بالأملاح الذائبة:", ["MQ-135", "TDS", "IR", "DHT11"], 1, "Total Dissolved Solids."),
 Q("بروتوكول الطلب المستعمل لتحديث قناة ThingSpeak في المثال:", ["FTP", "HTTP", "SMTP", "SSH"], 1, "update?api_key=..."),
 Q("المرحل في دائرة التحكم يفيد في:", ["تكبير الإشارة الصوتية", "عزل دائرة التحكم عن دائرة القدرة وتشغيل أحمال كبيرة", "قياس الحرارة", "الاتصال اللاسلكي"], 1, "مفتاح كهرومغناطيسي."),
]

save("iot-lab", "أساسيات إنترنت الأشياء (التجارب العملية)", "📶",
 "دليل عملي لتجارب أساسيات إنترنت الأشياء: لوحة Arduino والثنائيات والمتحسسات والمشغلات، ومنصة ThingSpeak، والتحكم عبر السحابة، ومتحسسات DHT11 وMQ-135 وTDS، والتحكم بالهاتف عبر البلوتوث وWi-Fi.",
 L, quiz)
