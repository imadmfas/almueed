from common import Q, save

L = []
L.append(dict(title="الأعداد المركبة: الصيغة القطبية والقوى والجذور", html="""
<p>العدد المركب <span class='m'>z = x + iy</span>، ومرافقه <span class='m'>z̄ = x − iy</span>، ومقياسه <span class='m'>|z| = √(x² + y²)</span>. وبالصيغة القطبية:</p>
<div class='eq'>z = r(cos θ + i sin θ) = r e<sup>iθ</sup> &nbsp;&nbsp; r = |z| &nbsp;&nbsp; θ = arg z</div>
<p>الضرب: نضرب المقاييس ونجمع الزوايا، والقسمة: نقسم المقاييس ونطرح الزوايا.</p>
<h4>مبرهنة دي موافر والجذور</h4>
<div class='eq'>zⁿ = rⁿ(cos nθ + i sin nθ) &nbsp;&nbsp; z<sup>1/n</sup> = r<sup>1/n</sup>[cos((θ + 2kπ)/n) + i sin((θ + 2kπ)/n)], k = 0, …, n − 1</div>
<div class='ex'>جذور الوحدة التكعيبية: <span class='m'>1</span>، <span class='m'>−½ + i√3/2</span>، <span class='m'>−½ − i√3/2</span>، وتقع على دائرة الوحدة بفارق 120°.</div>
""", questions=[
 Q("مقياس العدد 3 − 4i:", ["5", "7", "1", "25"], 0, "√(9 + 16)."),
 Q("عدد الجذور الرابعة المختلفة لأي عدد مركب غير صفري:", ["1", "2", "4", "8"], 2, "n جذرًا."),
]))
L.append(dict(title="الدوال المركبة والمشتقة والدوال التحليلية ومعادلات كوشي-ريمان", html="""
<p>الدالة المركبة <span class='m'>f(z) = u(x, y) + i v(x, y)</span>. وتكون <b>تحليلية</b> في منطقة إذا كانت قابلة للاشتقاق عند كل نقطة فيها.</p>
<h4>معادلتا كوشي-ريمان</h4>
<div class='eq'>u<sub>x</sub> = v<sub>y</sub> &nbsp;&nbsp;&nbsp; u<sub>y</sub> = −v<sub>x</sub></div>
<p>شرط لازم للاشتقاق، ومع استمرار المشتقات الجزئية يصبح كافيًا. وعندها <span class='m'>f′(z) = u<sub>x</sub> + i v<sub>x</sub></span>.</p>
<p>وجزءا الدالة التحليلية <b>توافقيان</b>: يحقق كل منهما معادلة لابلاس <span class='m'>∇²u = u<sub>xx</sub> + u<sub>yy</sub> = 0</span>.</p>
<div class='ex'><span class='m'>f(z) = z² = (x² − y²) + i(2xy)</span>: u<sub>x</sub> = 2x = v<sub>y</sub>، وu<sub>y</sub> = −2y = −v<sub>x</sub>، فهي تحليلية. أما <span class='m'>f(z) = z̄</span> فغير تحليلية في أي نقطة.</div>
""", questions=[
 Q("الدالة z̄ = x − iy:", ["تحليلية في كل مكان", "غير تحليلية في أي نقطة", "تحليلية عند الصفر فقط", "توافقية"], 1, "u<sub>x</sub> = 1 ≠ v<sub>y</sub> = −1."),
]))
L.append(dict(title="الدوال الأسية والمثلثية والزائدية المركبة وصيغة أويلر واللوغاريتم", html="""
<div class='eq'>e<sup>z</sup> = e<sup>x</sup>(cos y + i sin y) &nbsp;&nbsp; e<sup>iθ</sup> = cos θ + i sin θ (أويلر)</div>
<p>الأسية المركبة دورية بدور <span class='m'>2πi</span>، ولا تساوي صفرًا أبدًا.</p>
<div class='eq'>cos z = (e<sup>iz</sup> + e<sup>−iz</sup>)/2 &nbsp;&nbsp; sin z = (e<sup>iz</sup> − e<sup>−iz</sup>)/2i &nbsp;&nbsp; cosh z = (e<sup>z</sup> + e<sup>−z</sup>)/2</div>
<p>و<span class='m'>sin z</span> و<span class='m'>cos z</span> غير محدودتين في المستوى المركب، بخلاف الحقيقيتين.</p>
<h4>اللوغاريتم</h4><div class='eq'>ln z = ln|z| + i(θ + 2kπ) &nbsp;&nbsp; والقيمة الرئيسة Ln z = ln|z| + i Arg z, −π &lt; Arg z ≤ π</div>
<div class='ex'><span class='m'>Ln(−1) = iπ</span>، و<span class='m'>e<sup>iπ</sup> + 1 = 0</span>.</div>
""", questions=[
 Q("القيمة الرئيسة لـ Ln(i):", ["0", "iπ/2", "iπ", "1"], 1, "|i| = 1 وArg i = π/2."),
]))
L.append(dict(title="التكامل الخطي في المستوى المركب وصيغة كوشي التكاملية", html="""
<p>إذا كان المسار <span class='m'>z(t)</span> من <span class='m'>a</span> إلى <span class='m'>b</span>: <span class='m'>∫<sub>C</sub> f(z) dz = ∫ f(z(t)) z′(t) dt</span>.</p>
<h4>مبرهنة كوشي</h4><p>إذا كانت f تحليلية داخل منحنى مغلق بسيط C وعليه، فإن <span class='m'>∮<sub>C</sub> f(z) dz = 0</span>.</p>
<h4>صيغة كوشي التكاملية</h4>
<div class='eq'>∮<sub>C</sub> f(z)/(z − z₀) dz = 2πi f(z₀) &nbsp;&nbsp;&nbsp; ∮<sub>C</sub> f(z)/(z − z₀)<sup>n+1</sup> dz = 2πi f⁽ⁿ⁾(z₀)/n!</div>
<div class='ex'>على الدائرة <span class='m'>|z| = 2</span>: <span class='m'>∮ e<sup>z</sup>/(z − 1) dz = 2πi e</span>، لأن النقطة 1 داخل الدائرة.</div>
<p>ونتيجة مهمة: الدالة التحليلية لها مشتقات من كل الرتب.</p>
""", questions=[
 Q("∮ dz/z على الدائرة |z| = 1:", ["0", "2πi", "πi", "1"], 1, "f(z) = 1 وz₀ = 0."),
]))
L.append(dict(title="متسلسلات القوى والدوال المعرفة بها", html="""
<div class='eq'>Σ aₙ(z − z₀)ⁿ &nbsp;&nbsp; نصف قطر التقارب R = lim |aₙ/aₙ₊₁|</div>
<p>تتقارب المتسلسلة مطلقًا داخل الدائرة <span class='m'>|z − z₀| &lt; R</span> وتتباعد خارجها. ويمكن اشتقاقها وتكاملها حدًّا حدًّا داخل دائرة التقارب دون تغيير R.</p>
<div class='ex'><span class='m'>1/(1 − z) = Σ zⁿ</span> لـ <span class='m'>|z| &lt; 1</span>، و<span class='m'>e<sup>z</sup> = Σ zⁿ/n!</span> نصف قطر تقاربها لا نهائي.</div>
<p>وكل دالة تحليلية عند <span class='m'>z₀</span> تمثلها متسلسلة تايلور فيها، ونصف قطر تقاربها يساوي البعد إلى أقرب نقطة شاذة.</p>
""", questions=[
 Q("نصف قطر تقارب Σ zⁿ/2ⁿ:", ["1", "2", "1/2", "∞"], 1, "|aₙ/aₙ₊₁| = 2."),
]))
L.append(dict(title="متسلسلة فورييه بدور اختياري، والدوال الزوجية والفردية", html="""
<p>للدالة الدورية بدور <span class='m'>2L</span>:</p>
<div class='eq'>f(x) = a₀ + Σ [aₙ cos(nπx/L) + bₙ sin(nπx/L)]</div>
<div class='eq'>a₀ = (1/2L)∫<sub>−L</sub><sup>L</sup> f dx &nbsp; aₙ = (1/L)∫<sub>−L</sub><sup>L</sup> f cos(nπx/L) dx &nbsp; bₙ = (1/L)∫<sub>−L</sub><sup>L</sup> f sin(nπx/L) dx</div>
<p>الدالة الزوجية متسلسلتها جيوب تمام فقط، والفردية جيوب فقط. وعند نقطة انقطاع تتقارب المتسلسلة إلى متوسط النهايتين اليمنى واليسرى. وللدالة المعرفة على نصف فترة نوسعها توسعة زوجية أو فردية حسب الحاجة.</p>
<div class='ex'><span class='m'>f(x) = x</span> على <span class='m'>(−π, π)</span> فردية: <span class='m'>bₙ = 2(−1)<sup>n+1</sup>/n</span>، فـ <span class='m'>x = 2(sin x − sin 2x/2 + sin 3x/3 − …)</span>.</div>
""", questions=[
 Q("متسلسلة فورييه للدالة |x| على (−π, π) تحتوي:", ["جيوبًا فقط", "جيوب تمام وحدًّا ثابتًا", "لا شيء", "حدودًا تخيلية"], 1, "دالة زوجية."),
]))
L.append(dict(title="تحويل لابلاس وتحويلات المشتقات والتكاملات وعكسه", html="""
<div class='eq'>L{f(t)} = F(s) = ∫₀<sup>∞</sup> e<sup>−st</sup> f(t) dt</div>
<h4>جدول مختصر</h4><ul><li><span class='m'>L{1} = 1/s</span>، <span class='m'>L{tⁿ} = n!/sⁿ⁺¹</span>، <span class='m'>L{e<sup>at</sup>} = 1/(s − a)</span></li><li><span class='m'>L{sin ωt} = ω/(s² + ω²)</span>، <span class='m'>L{cos ωt} = s/(s² + ω²)</span></li><li>الإزاحة: <span class='m'>L{e<sup>at</sup>f(t)} = F(s − a)</span></li></ul>
<h4>المشتقات والتكاملات</h4>
<div class='eq'>L{f′} = sF − f(0) &nbsp;&nbsp; L{f″} = s²F − s f(0) − f′(0) &nbsp;&nbsp; L{∫₀ᵗ f dτ} = F(s)/s</div>
<h4>التحويل العكسي</h4><p>نفكك F(s) بالكسور الجزئية ثم نقرأ من الجدول.</p>
<div class='ex'><span class='m'>L⁻¹{1/(s(s + 2))} = L⁻¹{½(1/s − 1/(s + 2))} = ½(1 − e<sup>−2t</sup>)</span>.</div>
""", questions=[
 Q("L{e^(3t)}:", ["1/(s + 3)", "1/(s − 3)", "3/s", "s/(s − 3)"], 1, "1/(s − a)."),
 Q("L{f′(t)} يساوي:", ["sF(s)", "sF(s) − f(0)", "F(s)/s", "F′(s)"], 1, "خاصية المشتقة."),
]))
L.append(dict(title="المعادلات التفاضلية من الرتبة الأولى", html="""
<ul><li><b>القابلة للفصل:</b> <span class='m'>dy/dx = g(x)h(y)</span> ⇒ <span class='m'>∫ dy/h(y) = ∫ g(x) dx</span>.</li>
<li><b>التامة:</b> <span class='m'>M dx + N dy = 0</span> مع <span class='m'>M<sub>y</sub> = N<sub>x</sub></span>، فالحل <span class='m'>F(x, y) = c</span> حيث <span class='m'>F<sub>x</sub> = M</span> و<span class='m'>F<sub>y</sub> = N</span>. وإذا لم تكن تامة نبحث عن عامل تكامل.</li>
<li><b>الخطية:</b> <span class='m'>y′ + p(x)y = r(x)</span>، عامل التكامل <span class='m'>μ = e<sup>∫p dx</sup></span>، والحل <span class='m'>y = (1/μ)[∫ μ r dx + c]</span>.</li>
<li><b>برنولي:</b> <span class='m'>y′ + py = g yᵃ</span>، بالتعويض <span class='m'>u = y<sup>1−a</sup></span> تصبح خطية.</li></ul>
<div class='ex'><b>ديناميكا السكان:</b> <span class='m'>dy/dt = ky</span> حلها <span class='m'>y = y₀e<sup>kt</sup></span> (نمو أسي)، والنموذج اللوجستي <span class='m'>y′ = ay − by²</span> معادلة برنولي.</div>
""", questions=[
 Q("عامل التكامل للمعادلة y′ + 2y = x:", ["e^x", "e^(2x)", "2x", "e^(x²)"], 1, "e^(∫2 dx)."),
]))
L.append(dict(title="المعادلات الخطية من الرتبة الثانية المتجانسة ذات المعاملات الثابتة", html="""
<p>للمعادلة <span class='m'>ay″ + by′ + cy = 0</span> نعوض <span class='m'>y = e<sup>λx</sup></span> فنحصل على المعادلة المميزة <span class='m'>aλ² + bλ + c = 0</span>:</p>
<ul><li>جذران حقيقيان مختلفان: <span class='m'>y = c₁e<sup>λ₁x</sup> + c₂e<sup>λ₂x</sup></span>.</li><li>جذر مكرر: <span class='m'>y = (c₁ + c₂x)e<sup>λx</sup></span>.</li><li>جذران مركبان <span class='m'>α ± iβ</span>: <span class='m'>y = e<sup>αx</sup>(c₁ cos βx + c₂ sin βx)</span>.</li></ul>
<div class='ex'><span class='m'>y″ + 4y = 0</span>: <span class='m'>λ = ±2i</span>، فالحل <span class='m'>y = c₁ cos 2x + c₂ sin 2x</span> (اهتزاز توافقي).</div>
<p>والحلان مستقلان خطيًّا إذا كان الرونسكيان <span class='m'>W = y₁y₂′ − y₂y₁′ ≠ 0</span>.</p>
""", questions=[
 Q("جذرا المعادلة المميزة لـ y″ − 5y′ + 6y = 0:", ["2 و3", "−2 و−3", "1 و6", "±√6"], 0, "λ² − 5λ + 6 = 0."),
]))
L.append(dict(title="المعادلات غير المتجانسة وطريقة تغيير الوسائط، والمعادلات ذات الرتب العليا", html="""
<p>الحل العام = الحل المتجانس <span class='m'>y<sub>h</sub></span> + حل خاص <span class='m'>y<sub>p</sub></span>.</p>
<h4>المعاملات غير المحددة</h4><p>للطرف الأيمن من نوع كثيرة حدود أو أسية أو جيبية نخمّن <span class='m'>y<sub>p</sub></span> من النوع نفسه، ونضرب في x إذا تكرر حدٌّ من حدود الحل المتجانس.</p>
<h4>تغيير الوسائط (لأي طرف أيمن r(x) في المعادلة y″ + p y′ + q y = r)</h4>
<div class='eq'>y<sub>p</sub> = −y₁∫(y₂ r / W) dx + y₂∫(y₁ r / W) dx</div>
<h4>الرتب العليا</h4><p>المعادلة المميزة من الدرجة n، ولكل جذر مكرر m مرة الحدود <span class='m'>e<sup>λx</sup>, xe<sup>λx</sup>, …, x<sup>m−1</sup>e<sup>λx</sup></span>.</p>
<div class='ex'><span class='m'>y‴ − y′ = 0</span>: <span class='m'>λ(λ² − 1) = 0</span>، فالحل <span class='m'>y = c₁ + c₂eˣ + c₃e<sup>−x</sup></span>.</div>
""", questions=[
 Q("الطريقة التي تصلح لأي طرف أيمن r(x) إذا عُرف الحل المتجانس:", ["المعاملات غير المحددة", "تغيير الوسائط", "الفصل", "التامة"], 1, "Variation of parameters."),
]))
L.append(dict(title="حل المعادلات التفاضلية بالمتسلسلات وفورييه ولابلاس", html="""
<h4>بمتسلسلات القوى</h4><p>نفرض <span class='m'>y = Σ aₙxⁿ</span>، ونعوض في المعادلة، ونساوي معاملات القوى المتشابهة فنحصل على علاقة تكرارية للمعاملات.</p>
<div class='ex'><span class='m'>y′ = y</span>: <span class='m'>(n + 1)aₙ₊₁ = aₙ</span>، فـ <span class='m'>aₙ = a₀/n!</span> و<span class='m'>y = a₀eˣ</span>.</div>
<h4>بمتسلسلة فورييه</h4><p>إذا كان الطرف الأيمن دوريًّا نفكه إلى متسلسلة فورييه، ونجد استجابة النظام لكل حد جيبي على حدة ثم نجمعها (مثل نابض أو دائرة كهربائية بقوة دافعة دورية).</p>
<h4>بتحويل لابلاس</h4><ol><li>نحول المعادلة مع الشروط الابتدائية.</li><li>نحل المعادلة الجبرية في Y(s).</li><li>نأخذ التحويل العكسي.</li></ol>
<div class='ex'><span class='m'>y′ + y = 0, y(0) = 3</span>: <span class='m'>sY − 3 + Y = 0</span> ⇒ <span class='m'>Y = 3/(s + 1)</span> ⇒ <span class='m'>y = 3e<sup>−t</sup></span>.</div>
""", questions=[
 Q("ميزة لابلاس في حل مسائل القيم الابتدائية:", ["يهمل الشروط الابتدائية", "يدخل الشروط الابتدائية مباشرة في المعادلة الجبرية", "لا يحتاج تحويلًا عكسيًّا", "يصلح للمعادلات غير الخطية فقط"], 1, "عبر L{f′} = sF − f(0)."),
]))

quiz = [
 Q("(1 + i)²:", ["2", "2i", "0", "1 + 2i"], 1, "1 + 2i − 1."),
 Q("|e^(iθ)| يساوي:", ["θ", "1", "e", "0"], 1, "دائرة الوحدة."),
 Q("u = x² − y² توافقية لأن:", ["u_x = 0", "u_xx + u_yy = 0", "u موجبة", "u_x = u_y"], 1, "2 − 2 = 0."),
 Q("e^z = 0 لها من الحلول:", ["حل واحد", "عدد لا نهائي", "لا حل", "حلان"], 2, "الأسية لا تنعدم."),
 Q("∮ f(z) dz لدالة تحليلية داخل C وعليه:", ["2πi", "0", "f(0)", "لا يُحدد"], 1, "مبرهنة كوشي."),
 Q("نصف قطر تقارب متسلسلة تايلور لـ 1/(1 + z²) حول 0:", ["∞", "1", "2", "0"], 1, "أقرب شاذة ±i."),
 Q("L{sin 2t}:", ["2/(s² + 4)", "s/(s² + 4)", "1/(s² + 2)", "2/(s² − 4)"], 0, "ω/(s² + ω²)."),
 Q("L⁻¹{1/(s − 2)²}:", ["te^(2t)", "e^(2t)", "t²e^(2t)", "2te^t"], 0, "إزاحة L{t} = 1/s²."),
 Q("المعادلة (2xy) dx + (x²) dy = 0:", ["غير تامة", "تامة وحلها x²y = c", "خطية فقط", "برنولي"], 1, "M_y = 2x = N_x."),
 Q("حل y″ + 2y′ + y = 0:", ["c₁e^(−x) + c₂e^(−x)", "(c₁ + c₂x)e^(−x)", "c₁cos x + c₂sin x", "c₁e^x + c₂e^(−x)"], 1, "جذر مكرر −1."),
 Q("الحل العام للمعادلة غير المتجانسة:", ["y_h فقط", "y_p فقط", "y_h + y_p", "y_h · y_p"], 2, "تراكب الحلين."),
 Q("متسلسلة فورييه لدالة فردية على (−L, L) تحتوي:", ["جيوب تمام", "جيوبًا", "ثابتًا فقط", "الاثنين"], 1, "aₙ = 0."),
]

save("adv-eng-math", "الرياضيات الهندسية المتقدمة", "∮",
 "الرياضيات الهندسية المتقدمة للمرحلة الثانية: الأعداد والدوال المركبة وكوشي-ريمان، والتكامل المركب وصيغة كوشي، ومتسلسلات القوى وفورييه، وتحويل لابلاس، والمعادلات التفاضلية من الرتبة الأولى والثانية والعليا وحلها بالمتسلسلات وفورييه ولابلاس.",
 L, quiz)
