from common import Q, save

def code(s):
    return "<pre class='code' dir='ltr'>" + s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") + "</pre>"

L = []
L.append(dict(title="مدخل إلى الأنظمة المضمنة والدوائر القابلة للبرمجة", html="""
<p>النظام المضمن حاسوب مخصص لمهمة داخل جهاز أكبر. ويمكن تنفيذه بمتحكم دقيق (برمجيات متسلسلة)، أو بمعالج إشارة رقمية DSP، أو بدوائر منطقية قابلة للبرمجة <b>FPGA</b> (عتاد متوازٍ يعاد تشكيله)، أو بدائرة متكاملة مخصصة ASIC (أداء أعلى وكلفة تصميم كبيرة).</p>
<p>FPGA تنفذ عمليات كثيرة في الوقت نفسه بالعتاد، فتناسب معالجة الإشارات والصور والتحكم السريع وتسريع الذكاء الاصطناعي، وتسمح بتعديل التصميم بعد التصنيع.</p>
""", questions=[
 Q("ميزة FPGA الأساسية مقارنة بالمتحكم:", ["سهولة البرمجة بلغة C فقط", "التوازي في العتاد وإعادة التشكيل", "الاستهلاك الأقل دائمًا", "لا حاجة لساعة"], 1, "Parallel hardware."),
]))
L.append(dict(title="بنية FPGA: الكتل المنطقية وجداول البحث والتوصيلات", html="""
<p>المكونات: <b>الكتل المنطقية القابلة للتشكيل</b> وفيها جداول بحث LUT (تنفذ أي دالة بعدد مداخل محدد) وقلابات D، ومصفوفة <b>توصيلات قابلة للبرمجة</b>، وكتل <b>إدخال وإخراج</b>، وكتل مخصصة: ذاكرة BRAM، ووحدات DSP للضرب والجمع، ومولدات الساعة PLL.</p>
<p>ويحفظ التشكيل غالبًا في ذاكرة SRAM فيُحمَّل عند التشغيل من ذاكرة فلاش خارجية.</p>
""", questions=[
 Q("جدول البحث LUT ذو 4 مداخل يخزن:", ["4 بتات", "16 بتًا", "8 بتات", "256 بتًا"], 1, "2⁴ احتمالًا."),
]))
L.append(dict(title="لغة VHDL: الكيان والبنية والإشارات", html="""
<p>VHDL لغة وصف عتاد: نصف الدائرة، والأداة تولد منها الدائرة. التصميم <b>كيان</b> (المنافذ) و<b>بنية</b> (السلوك).</p>
""" + code("""library ieee;
use ieee.std_logic_1164.all;

entity half_adder is
  port ( a, b : in  std_logic;
         s, c : out std_logic );
end entity;

architecture rtl of half_adder is
begin
  s <= a xor b;     -- concurrent assignments
  c <= a and b;
end architecture;""") + """
<p>العبارات داخل البنية <b>متزامنة</b> (تعمل معًا) لا متسلسلة. والنوع <code>std_logic</code> يأخذ قيمًا منها '0' و'1' و'Z' و'X'.</p>
""", questions=[
 Q("الجزء الذي يعرف منافذ الدائرة في VHDL:", ["architecture", "entity", "process", "library"], 1, "الواجهة."),
]))
L.append(dict(title="الدوائر التوافقية في VHDL: المختار والمفكك وwhen-else", html="""
""" + code("""-- 4-to-1 multiplexer
y <= d0 when sel = "00" else
     d1 when sel = "01" else
     d2 when sel = "10" else
     d3;

-- 2-to-4 decoder with selected assignment
with a select
  q <= "0001" when "00",
       "0010" when "01",
       "0100" when "10",
       "1000" when others;""") + """
<p>كل الحالات يجب أن تغطى (others) وإلا استنتجت الأداة ماسكات Latches غير مقصودة.</p>
""", questions=[
 Q("نسيان حالة في دائرة توافقية قد يولد:", ["ساعة", "ماسكًا غير مقصود", "ذاكرة BRAM", "PLL"], 1, "Inferred latch."),
]))
L.append(dict(title="العمليات process والدوائر التتابعية: القلابات والعدادات", html="""
""" + code("""use ieee.numeric_std.all;

process(clk)
begin
  if rising_edge(clk) then
    if rst = '1' then
      cnt <= (others => '0');
    else
      cnt <= cnt + 1;          -- cnt : unsigned(7 downto 0)
    end if;
  end if;
end process;""") + """
<p>داخل <code>process</code> تنفذ العبارات تسلسليًّا في المحاكاة، وتتحدث الإشارات في نهاية العملية، بينما المتغيرات <code>variable</code> تتحدث فورًا. ويستعمل <code>numeric_std</code> للحساب بالأنواع signed وunsigned.</p>
""", questions=[
 Q("تحديث الإشارة داخل process يحدث:", ["فورًا", "في نهاية العملية", "لا يحدث", "عند المحاكاة فقط"], 1, "Signal vs variable."),
]))
L.append(dict(title="آلات الحالة المحدودة FSM", html="""
""" + code("""type state_t is (IDLE, RUN, DONE);
signal st : state_t := IDLE;

process(clk)
begin
  if rising_edge(clk) then
    case st is
      when IDLE => if start = '1' then st <= RUN; end if;
      when RUN  => if finished = '1' then st <= DONE; end if;
      when DONE => st <= IDLE;
    end case;
  end if;
end process;
busy <= '1' when st = RUN else '0';   -- Moore output""") + """
<p>آلة <b>مور</b>: الخرج يعتمد على الحالة فقط. آلة <b>ميلي</b>: على الحالة والمدخل، فتستجيب أسرع بدورة لكن قد تتأثر بتذبذب المداخل.</p>
""", questions=[
 Q("في آلة مور الخرج يعتمد على:", ["المدخل فقط", "الحالة فقط", "الحالة والمدخل", "الساعة فقط"], 1, "Moore."),
]))
L.append(dict(title="المحاكاة ومنضدة الاختبار وسير عمل التصميم", html="""
<p>سير العمل: الوصف بـ VHDL ← المحاكاة الوظيفية بمنضدة اختبار ← التركيب Synthesis إلى بوابات وLUT ← الوضع والتوصيل Place and Route ← تحليل التوقيت ← توليد ملف التشكيل Bitstream ← التحميل واختبار اللوحة.</p>
""" + code("""-- testbench clock and stimulus
clk <= not clk after 5 ns;          -- 100 MHz
stim: process
begin
  rst <= '1'; wait for 20 ns;
  rst <= '0'; wait for 200 ns;
  assert cnt = to_unsigned(20, 8) report "count error" severity error;
  wait;
end process;""") + """
<p>وتحليل التوقيت يتحقق أن أطول مسار منطقي أقصر من دور الساعة، وإلا تُخفض الساعة أو يُقسَّم المسار بخطوط أنابيب.</p>
""", questions=[
 Q("الخطوة التي تحول VHDL إلى بوابات وLUT:", ["المحاكاة", "التركيب Synthesis", "التحميل", "الاختبار"], 1, "Synthesis."),
]))
L.append(dict(title="تطبيقات FPGA في الأنظمة المضمنة وإنترنت الأشياء", html="""
<ul><li>توليد PWM متعدد القنوات بدقة عالية ومتحكمات المحركات.</li><li>واجهات سريعة: UART وSPI وI²C والإيثرنت مبنية بالعتاد.</li><li>معالجة الإشارات: مرشحات FIR بوحدات DSP، وتحويل فورييه السريع.</li><li>معالجة الصور والفيديو في الزمن الحقيقي.</li><li>الأنظمة على شريحة SoC FPGA تجمع معالجًا (مثل ARM) مع منطق قابل للبرمجة: البرمجيات للتحكم والشبكة، والعتاد للتسريع.</li></ul>
<div class='ex'>مقسم ساعة: لتوليد 1 Hz من 50 MHz نعد حتى <span class='m'>25,000,000 − 1</span> ثم نعكس الخرج.</div>
""", questions=[
 Q("لتوليد 1 Hz بعكس الخرج من ساعة 50 MHz نعد حتى:", ["50,000,000", "25,000,000 − 1", "1,000", "50"], 1, "نصف الدور."),
]))

quiz = [
 Q("ASIC مقارنة بـ FPGA:", ["قابلة لإعادة البرمجة", "أداء أعلى وكلفة تصميم أكبر وغير قابلة للتعديل", "أبطأ دائمًا", "لا تستعمل"], 1, "مخصصة."),
 Q("وحدات DSP في FPGA مخصصة لـ:", ["التخزين", "الضرب والجمع", "الساعة", "الإدخال"], 1, "MAC."),
 Q("في VHDL العبارات خارج process:", ["متسلسلة", "متزامنة", "تعليقات", "لا تنفذ"], 1, "Concurrent."),
 Q("القيمة 'Z' في std_logic تعني:", ["صفر", "معاوقة عالية", "غير معروف", "واحد"], 1, "High impedance."),
 Q("الدالة المستعملة لكشف الحافة الصاعدة:", ["rising_edge", "wait", "after", "others"], 0, "rising_edge(clk)."),
 Q("آلة ميلي خرجها يعتمد على:", ["الحالة فقط", "الحالة والمدخل", "الساعة", "لا شيء"], 1, "Mealy."),
 Q("إذا تجاوز المسار المنطقي دور الساعة:", ["لا مشكلة", "انتهاك توقيت: نخفض الساعة أو نقسم المسار", "يزيد السرعة", "تحذف الدائرة"], 1, "Timing violation."),
 Q("SoC FPGA تجمع:", ["معالجًا ومنطقًا قابلًا للبرمجة", "ذاكرتين", "متحسسين", "شاشتين"], 0, "Zynq وأمثالها."),
]

save("embedded-fpga", "الأنظمة المضمنة: FPGA وVHDL", "🔲",
 "الأنظمة المضمنة بالدوائر القابلة للبرمجة: بنية FPGA وجداول البحث، ولغة VHDL بالكيان والبنية، والدوائر التوافقية والتتابعية، وآلات الحالة، والمحاكاة ومنضدة الاختبار وسير التصميم، والتطبيقات في الأنظمة المضمنة وإنترنت الأشياء.",
 L, quiz)
