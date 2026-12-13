from common import Q, save

def code(s):
    return "<pre class='code' dir='ltr'>" + s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") + "</pre>"

L = []
L.append(dict(title="منصات برمجة إنترنت الأشياء: Arduino وESP32 وRaspberry Pi", html="""
<ul><li><b>Arduino Uno:</b> متحكم AVR بسيط بلا شبكة مدمجة؛ للتعلم والتحكم المباشر.</li><li><b>ESP32:</b> متحكم ثنائي النواة مع Wi-Fi وبلوتوث مدمجين واستهلاك منخفض ووضع سبات عميق؛ الأكثر شيوعًا في عقد إنترنت الأشياء، ويبرمج ببيئة Arduino أو ESP-IDF أو MicroPython.</li><li><b>Raspberry Pi:</b> حاسوب لينكس كامل؛ للبوابات ومعالجة الصور وقواعد البيانات المحلية.</li></ul>
<p class='meta'>اعتمدنا ESP32 مع بيئة Arduino في الأمثلة لأنها الأوسع انتشارًا؛ ويطابق المحاضر ما يعتمده المختبر.</p>
""", questions=[
 Q("المنصة التي تجمع متحكمًا وWi-Fi مدمجة بكلفة منخفضة:", ["Arduino Uno", "ESP32", "متحكم 8085", "PLC"], 1, "SoC لاسلكي."),
]))
L.append(dict(title="بنية البرنامج والإدخال والإخراج الرقمي والتناظري", html="""
<p>برنامج Arduino دالتان: <code>setup()</code> مرة واحدة، و<code>loop()</code> بلا توقف.</p>
""" + code("""const int LED = 2, BTN = 4, POT = 34;
void setup() {
  pinMode(LED, OUTPUT);
  pinMode(BTN, INPUT_PULLUP);
  Serial.begin(115200);
}
void loop() {
  int raw = analogRead(POT);          // 0..4095 on ESP32 (12-bit)
  float v = raw * 3.3 / 4095.0;
  digitalWrite(LED, digitalRead(BTN) == LOW);
  Serial.println(v);
  delay(200);
}""") + """
<p>والـ PWM بـ <code>analogWrite</code> أو <code>ledcWrite</code> في ESP32. والأفضل تجنب <code>delay</code> الطويلة واستعمال <code>millis()</code> لتنفيذ مهام متعددة دون حجب.</p>
""", questions=[
 Q("دقة المحول التناظري في ESP32:", ["8 بتات", "10 بتات", "12 بتًا", "16 بتًا"], 2, "0..4095."),
]))
L.append(dict(title="المقاطعات والمؤقتات والتوقيت غير الحاجب", html="""
""" + code("""volatile bool pressed = false;
void IRAM_ATTR onPress() { pressed = true; }   // keep ISR short
unsigned long last = 0;
void setup() { attachInterrupt(digitalPinToInterrupt(4), onPress, FALLING); }
void loop() {
  if (pressed) { pressed = false; /* handle */ }
  if (millis() - last >= 1000) { last = millis(); /* read sensor every 1 s */ }
}""") + """
<p>دالة المقاطعة قصيرة، والمتغيرات المشتركة <code>volatile</code>. وارتداد الأزرار يعالج بتأخير برمجي أو مكثف.</p>
""", questions=[
 Q("لماذا تعرف المتغيرات المشتركة مع المقاطعة volatile؟", ["لتوفير الذاكرة", "لمنع المترجم من تخزينها مؤقتًا في سجل", "لزيادة السرعة", "لا سبب"], 1, "تتغير خارج التدفق."),
]))
L.append(dict(title="قراءة المتحسسات بالمكتبات: I²C وDHT", html="""
""" + code("""#include <Wire.h>
#include <DHT.h>
DHT dht(15, DHT22);
void setup() { Serial.begin(115200); dht.begin(); Wire.begin(21, 22); }
void loop() {
  float t = dht.readTemperature(), h = dht.readHumidity();
  if (isnan(t) || isnan(h)) { Serial.println("read error"); }
  else { Serial.printf("T=%.1f H=%.1f\\n", t, h); }
  delay(2000);                       // DHT22 needs >= 2 s
}""") + """
<p>تحقق دائمًا من صلاحية القراءة، واحترم أقل زمن بين القراءات، وطبق ترشيحًا بسيطًا (متوسط متحرك) للقيم المتذبذبة.</p>
""", questions=[
 Q("دالة isnan تستعمل هنا لـ:", ["التحويل", "كشف فشل القراءة", "الترشيح", "الطباعة"], 1, "NaN عند الخطأ."),
]))
L.append(dict(title="الاتصال بشبكة Wi-Fi وطلبات HTTP وJSON", html="""
""" + code("""#include <WiFi.h>
#include <HTTPClient.h>
void setup() {
  WiFi.begin(SSID, PASS);
  while (WiFi.status() != WL_CONNECTED) delay(500);
}
void send(float t) {
  HTTPClient http;
  http.begin("https://example.com/api/readings");
  http.addHeader("Content-Type", "application/json");
  String body = String("{\\"temp\\":") + t + "}";
  int code = http.POST(body);
  http.end();
}""") + """
<p>لا تكتب كلمات المرور والمفاتيح في الشفرة المنشورة؛ ضعها في ملف إعداد منفصل. وتحقق من إعادة الاتصال عند انقطاع الشبكة. ولبناء JSON أكبر تستعمل مكتبة ArduinoJson.</p>
""", questions=[
 Q("ترويسة Content-Type المناسبة لإرسال JSON:", ["text/html", "application/json", "image/png", "multipart"], 1, "نوع المحتوى."),
]))
L.append(dict(title="بروتوكول MQTT: النشر والاشتراك", html="""
<p>نموذج نشر واشتراك عبر وسيط (Broker): العقدة تنشر على موضوع مثل <code>farm/f1/temp</code>، والتطبيق يشترك فيه. خفيف ومناسب للشبكات الضعيفة، مع مستويات جودة الخدمة QoS 0 و1 و2، والرسائل المحتفظ بها Retained، ووصية الانقطاع LWT.</p>
""" + code("""#include <PubSubClient.h>
WiFiClient net; PubSubClient mqtt(net);
void onMsg(char* topic, byte* p, unsigned int n) { /* command e.g. relay on/off */ }
void setup() { mqtt.setServer("broker.local", 1883); mqtt.setCallback(onMsg); }
void loop() {
  if (!mqtt.connected()) { mqtt.connect("node-01"); mqtt.subscribe("farm/f1/cmd"); }
  mqtt.loop();
  mqtt.publish("farm/f1/temp", "24.5");
}""") + """
""", questions=[
 Q("في MQTT تمر الرسائل عبر:", ["اتصال مباشر بين الأجهزة", "الوسيط Broker", "البريد", "HTTP فقط"], 1, "Publish/Subscribe."),
]))
L.append(dict(title="برمجة البوابة بلغة Python على Raspberry Pi", html="""
""" + code("""import json, sqlite3
import paho.mqtt.client as mqtt

db = sqlite3.connect("readings.db")
db.execute("CREATE TABLE IF NOT EXISTS r(topic TEXT, value REAL, ts DATETIME DEFAULT CURRENT_TIMESTAMP)")

def on_message(client, userdata, msg):
    db.execute("INSERT INTO r(topic, value) VALUES(?, ?)", (msg.topic, float(msg.payload)))
    db.commit()

c = mqtt.Client()
c.on_message = on_message
c.connect("localhost", 1883)
c.subscribe("farm/#")
c.loop_forever()""") + """
<p>البوابة تجمع رسائل العقد وتخزنها محليًّا وتنفذ قواعد بسيطة (إنذار عند تجاوز حد) وترسل الملخصات إلى السحابة. والرمز # يطابق كل المواضيع الفرعية، و+ مستوى واحدًا.</p>
""", questions=[
 Q("الموضوع farm/# يطابق:", ["farm فقط", "كل المواضيع تحت farm", "مستوى واحدًا", "لا شيء"], 1, "Multi-level wildcard."),
]))
L.append(dict(title="لوحات المراقبة السحابية وتوفير الطاقة والتحديث عن بعد", html="""
<ul><li><b>لوحات المراقبة:</b> منصات مثل Node-RED وGrafana أو منصات سحابية تعرض البيانات وترسل الأوامر.</li><li><b>توفير الطاقة:</b> السبات العميق في ESP32 بين القراءات يخفض الاستهلاك إلى ميكروأمبيرات، والاستيقاظ بمؤقت أو بمدخل.</li><li><b>التحديث عبر الهواء OTA:</b> تحميل برنامج جديد للعقد دون وصلة سلكية، مع التحقق من التوقيع.</li><li><b>الأمان:</b> TLS للاتصال، ومصادقة لكل جهاز، وعدم ترك المنافذ مفتوحة.</li></ul>
""" + code("""esp_sleep_enable_timer_wakeup(600ULL * 1000000);  // 10 minutes
esp_deep_sleep_start();""") + """
""", questions=[
 Q("ما يحدث لبرنامج ESP32 بعد الاستيقاظ من السبات العميق؟", ["يكمل من السطر التالي", "يبدأ من setup من جديد", "يتوقف", "يمسح نفسه"], 1, "إعادة إقلاع."),
]))

quiz = [
 Q("الدالة التي تنفذ مرة واحدة عند بدء برنامج Arduino:", ["loop", "setup", "main", "init"], 1, "setup."),
 Q("INPUT_PULLUP يجعل قراءة الزر عند الضغط (موصول بالأرضي):", ["HIGH", "LOW", "متذبذبة", "تناظرية"], 1, "يسحب للأرض."),
 Q("بديل delay غير الحاجب:", ["millis", "while(true)", "Serial", "pinMode"], 0, "مقارنة الزمن."),
 Q("مستوى QoS الذي يضمن الوصول مرة واحدة بالضبط:", ["0", "1", "2", "3"], 2, "Exactly once."),
 Q("وصية الانقطاع LWT تخبر المشتركين بـ:", ["قراءة جديدة", "انقطاع العقدة فجأة", "تحديث البرنامج", "كلمة المرور"], 1, "Last Will."),
 Q("الحد الأدنى بين قراءات DHT22:", ["10 ms", "2 s", "1 min", "لا حد"], 1, "حسب صحيفة البيانات."),
 Q("OTA تعني:", ["قراءة تناظرية", "تحديث البرنامج عبر الشبكة", "مقاطعة", "سبات"], 1, "Over the air."),
 Q("حفظ كلمات مرور الشبكة في المستودع العام:", ["مقبول", "خطأ أمني", "ضروري", "يسرّع البرنامج"], 1, "ملف إعداد خاص."),
]

save("iot-programming", "برمجة إنترنت الأشياء", "📡",
 "برمجة إنترنت الأشياء: منصات Arduino وESP32 وRaspberry Pi، والإدخال والإخراج، والمقاطعات والتوقيت غير الحاجب، وقراءة المتحسسات، والاتصال بـ Wi-Fi وHTTP وJSON، وMQTT، وبرمجة البوابة بـ Python، ولوحات المراقبة وتوفير الطاقة والتحديث عن بعد.",
 L, quiz)
