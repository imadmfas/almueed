"""دفعة 25 كانون الأول 2026 (د): اللغة الإنكليزية، المحاضرات التي تطلبها المفردات الرسمية (الأسماء، الأسئلة، الأزمنة، الشرط، الكتابة، المصطلحات الإدارية)."""
from common import Q
from extend import extend
N = []
def L(title, html, *qs): N.append(dict(title=title, html=html, questions=[Q(*q) for q in qs]))
def E(*s): return "<div class='ex'>" + "".join(f"<p class='ltr'>{x}</p>" for x in s) + "</div>"

L("الأسماء: الجمع والمعدود وغير المعدود وألفاظ الكمية", """
<p>الاسم في الإنكليزية إما <span class='keyterm'>معدود</span> يقبل المفرد والجمع، وإما <span class='keyterm'>غير معدود</span> لا يُجمع ولا تسبقه <b>a/an</b>. وعلى هذا التقسيم يتوقف اختيار الفعل ولفظ الكمية.</p>
<h4>قواعد الجمع</h4><ul><li>القاعدة العامة إضافة <b>s</b>: book, books.</li><li>بعد <b>s, x, ch, sh</b> نضيف <b>es</b>: box, boxes.</li><li>حرف صحيح قبل <b>y</b> يقلبها <b>ies</b>: study, studies. وحرف العلة يبقيها: day, days.</li><li>جموع شاذة تُحفظ: man, men / child, children / foot, feet / analysis, analyses / phenomenon, phenomena.</li></ul>
<h4>أسماء غير معدودة يخطئ فيها الطالب العربي</h4><p>information, advice, research, equipment, furniture, homework, knowledge. هذه لا تأخذ <b>s</b>، وفعلها مفرد. ونعدّها بعبارة: <b>a piece of information</b>.</p>
""" + E("✗ I need some informations.", "✓ I need some information.", "✓ The equipment is expensive.") + """
<h4>ألفاظ الكمية</h4><ul><li>مع المعدود: <b>many, a few, few, several</b>.</li><li>مع غير المعدود: <b>much, a little, little</b>.</li><li>مع الاثنين: <b>some, any, a lot of, enough</b>.</li><li><b>some</b> في الإثبات والعرض، و<b>any</b> في النفي والسؤال.</li></ul>
<p>والفرق مهم بين <b>a few</b> (عدد قليل يكفي) و<b>few</b> (قليل لا يكفي)، ومثله <b>a little</b> و<b>little</b>.</p>""" + E("I have a few friends here. (عندي بعض الأصدقاء)", "I have few friends here. (أشكو قلتهم)", "How many students? / How much water?"),
 ("Choose the correct sentence:", ["He gave me an advice.", "He gave me some advice.", "He gave me many advices.", "He gave me a few advice."], 1, "advice غير معدود، فلا يقبل an ولا s ولا few."),
 ("The plural of 'analysis' is:", ["analysises", "analysis", "analyses", "analysies"], 2, "الأسماء اليونانية المنتهية بـ is تُجمع بـ es."),
 ("How ___ equipment do we need?", ["many", "much", "few", "several"], 1, "equipment غير معدود."),
 ("There isn't ___ milk in the fridge.", ["some", "any", "many", "a few"], 1, "any في النفي."))

L("الأدوات والضمائر والملكية وأسماء الإشارة", """
<h4>أدوات النكرة والتعريف</h4><ul><li><b>a / an</b> مع المفرد المعدود حين يُذكر أول مرة. والاختيار بحسب <b>الصوت</b>: <b>an hour</b> لأن الهاء لا تُنطق، و<b>a university</b> لأن أولها صوت ياء.</li><li><b>the</b> حين يعرف السامع المقصود، أو يكون واحدًا لا ثاني له: the sun, the first lecture.</li><li>لا أداة مع الجمع وغير المعدود في الكلام العام: <b>Water is essential.</b> وهنا يخطئ العربي فيقول The water قياسًا على «الماء».</li></ul>""" + E("I bought a book. The book is about law.", "Students need sleep. (الطلبة عمومًا)", "The students in my class need sleep. (طلبة محددون)") + """
<h4>الضمائر</h4><ul><li><b>فاعل</b> قبل الفعل: I, you, he, she, it, we, they.</li><li><b>مفعول</b> بعد الفعل أو حرف الجر: me, you, him, her, it, us, them.</li><li><b>صفة ملكية</b> يتبعها اسم: my, your, his, her, its, our, their.</li><li><b>ضمير ملكية</b> يقف وحده: mine, yours, his, hers, ours, theirs.</li></ul>""" + E("This is her laptop. It is hers.", "He told us about them.", "between you and me") + """
<h4>ملكية الاسم</h4><ul><li>المفرد: <b>the student's book</b>.</li><li>الجمع المنتهي بـ s: <b>the students' books</b>.</li><li>الجمع الشاذ: <b>the children's hospital</b>.</li><li>للأشياء غالبًا <b>of</b>: the roof of the building.</li></ul>
<p>و<b>its</b> ملكية، و<b>it's</b> اختصار <b>it is</b>، والخلط بينهما من أكثر الأخطاء شيوعًا.</p>
<h4>الإشارة</h4><p><b>this / these</b> للقريب، و<b>that / those</b> للبعيد. والمفرد مع المفرد والجمع مع الجمع: this chair, these chairs.</p>""",
 ("She is studying at ___ university in Basra.", ["an", "a", "—", "the an"], 1, "أول الكلمة صوت ياء، وهو صوت صحيح."),
 ("The company changed ___ policy.", ["it's", "its", "it", "their's"], 1, "its ملكية، وit's تعني it is."),
 ("'the students' books' means:", ["كتب طالب واحد", "كتب عدد من الطلبة", "الطلبة كتب", "كتاب الطالب"], 1, "الفاصلة العليا بعد s تدل على مالكين متعددين."),
 ("Please give ___ the report.", ["they", "their", "them", "theirs"], 2, "ضمير مفعول بعد الفعل."))

L("بناء السؤال والنفي", """
<p>السؤال والنفي في الإنكليزية يحتاجان إلى <span class='keyterm'>فعل مساعد</span>. فإن وُجد في الجملة قدّمناه للسؤال وأضفنا <b>not</b> بعده للنفي، وإن لم يوجد جئنا بـ <b>do / does / did</b>.</p>
<h4>مع be والأفعال المساعدة</h4>""" + E("She is a nurse. → Is she a nurse? → She is not a nurse.", "They can swim. → Can they swim? → They cannot swim.") + """
<h4>مع الفعل العادي</h4>""" + E("You work here. → Do you work here? → You do not work here.", "He works here. → Does he work here? → He does not work here.", "They left. → Did they leave? → They did not leave.") + """
<p>لاحظ أن الفعل بعد <b>does</b> و<b>did</b> يرجع إلى أصله، لأن المساعد حمل علامة الزمن. فلا يقال Does he works ولا Did they left.</p>
<h4>كلمات السؤال</h4><ul><li><b>What</b> ماذا، <b>Which</b> أي (من عدد محدد)، <b>Who</b> من، <b>Whose</b> لمن.</li><li><b>When</b> متى، <b>Where</b> أين، <b>Why</b> لماذا، <b>How</b> كيف.</li><li><b>How many</b> كم للمعدود، <b>How much</b> لغير المعدود والسعر، <b>How long</b> للمدة، <b>How often</b> للتكرار.</li></ul>
<p>والترتيب ثابت: <b>كلمة السؤال + المساعد + الفاعل + الفعل</b>.</p>""" + E("Where do you live?", "Why did the experiment fail?", "How often does the committee meet?") + """
<h4>سؤال الفاعل</h4><p>إذا كانت كلمة السؤال هي الفاعل نفسه فلا نستعمل do:</p>""" + E("Who wrote this report? (من كتب؟ who هي الفاعل)", "Who did you meet? (من قابلت؟ who مفعول)") + """
<h4>الجواب القصير</h4><p>نعيد المساعد: Do you agree? <b>Yes, I do. / No, I don't.</b></p>""",
 ("___ he study engineering?", ["Do", "Does", "Is", "Are"], 1, "المفرد الغائب في المضارع البسيط."),
 ("Choose the correct question:", ["Where you live?", "Where do you live?", "Where does you live?", "Where are you live?"], 1, "كلمة السؤال ثم المساعد ثم الفاعل ثم الفعل."),
 ("They did not ___ the meeting.", ["attended", "attends", "attend", "attending"], 2, "بعد did يرجع الفعل إلى أصله."),
 ("Who ___ the window?", ["did break", "broke", "does broke", "did broke"], 1, "who هي الفاعل، فلا حاجة إلى مساعد."))

L("الأفعال الناقصة وصيغ الطلب والعرض", """
<p><span class='keyterm'>الفعل الناقص</span> يسبق فعلًا آخر في صيغته الأصلية، ولا تلحقه <b>s</b>، ولا يحتاج do في السؤال والنفي. وهو يعبر عن موقف المتكلم: قدرة، أو إذن، أو وجوب، أو نصيحة، أو احتمال.</p>
<ul><li><b>can</b>: القدرة والإذن غير الرسمي. وماضيه <b>could</b>، وتُستعمل أيضًا للطلب المهذب.</li><li><b>may / might</b>: الاحتمال، و<b>might</b> أضعف. و<b>May I…?</b> استئذان رسمي.</li><li><b>must</b>: وجوب يراه المتكلم، أو استنتاج قوي. و<b>have to</b>: وجوب تفرضه جهة أو نظام.</li><li><b>should</b>: النصيحة.</li><li><b>would like</b>: رغبة مهذبة تختلف عن <b>like</b> التي تعني الميل العام.</li></ul>""" + E("She can speak three languages.", "You should see a doctor.", "He is not answering; he must be in a lecture.", "I like tea. (أحب الشاي عمومًا)", "I would like some tea. (أريد شايًا الآن)") + """
<h4>فرق يغيّر المعنى</h4><p><b>must not</b> تعني المنع، و<b>do not have to</b> تعني عدم اللزوم.</p>""" + E("You must not smoke here. (ممنوع)", "You do not have to come early. (لا يلزمك، ولك أن تأتي)") + """
<h4>الطلب والعرض</h4><p>من الأقل رسمية إلى الأكثر: <b>Can you…?</b> ثم <b>Could you…?</b> ثم <b>Would you mind + ing?</b> وانتبه إلى أن جواب الأخيرة بالموافقة هو <b>No, not at all</b>، لأن السؤال: هل تمانع؟</p>""" + E("Could you send me the slides, please?", "Would you mind opening the window?", "Shall I carry that for you? (عرض)") + """
<p>وفي الكتابة العلمية تخفف الأفعال الناقصة الجزم: <b>These results may suggest…</b> أدق من <b>These results prove…</b></p>""",
 ("You ___ wear a helmet. It is the site rule.", ["have to", "might", "would", "could"], 0, "وجوب تفرضه قاعدة الموقع."),
 ("'You don't have to attend' means:", ["الحضور ممنوع", "الحضور غير لازم", "يجب الحضور", "يُنصح بالغياب"], 1, "نفي اللزوم، والمنع له must not."),
 ("She can ___ very fast.", ["runs", "running", "run", "to run"], 2, "بعد الفعل الناقص صيغة أصلية بلا to."),
 ("The most careful statement in a research paper:", ["This proves the theory.", "This may support the theory.", "This must be true.", "Everyone knows this."], 1, "may تترك مجالًا لتفسير آخر."))

L("الصفات والظروف والمقارنة وحروف الجر ووصف المكان", """
<h4>الصفة والظرف</h4><p>الصفة تسبق الاسم أو تأتي بعد be ولا تُجمع: <b>two important results</b>. والظرف يصف الفعل أو الصفة، ويُصاغ غالبًا بإضافة <b>ly</b>: careful, carefully. وشواذه المهمة: good, <b>well</b> / fast, <b>fast</b> / hard, <b>hard</b>. أما <b>hardly</b> فمعناها «بالكاد».</p>""" + E("He works hard. (يعمل بجد)", "He hardly works. (بالكاد يعمل)") + """
<h4>المقارنة والتفضيل</h4><ul><li>القصيرة: <b>er / est</b>: small, smaller, the smallest.</li><li>المنتهية بـ y: easy, easier, the easiest.</li><li>الطويلة: <b>more / most</b>: more accurate, the most accurate.</li><li>الشاذة: good, better, best / bad, worse, worst / far, further, furthest.</li><li>المساواة: <b>as … as</b>، ونفيها <b>not as … as</b>.</li></ul>""" + E("Steel is stronger than aluminium.", "This is the most reliable method.", "Method A is not as fast as method B.") + """
<h4>حروف الجر</h4><ul><li>الزمن: <b>at</b> للساعة، و<b>on</b> لليوم والتاريخ، و<b>in</b> للشهر والسنة والجزء من اليوم. ويُستثنى <b>at night</b>.</li><li>المكان: <b>at</b> نقطة، و<b>on</b> سطح، و<b>in</b> داخل حيز.</li><li>المدة: <b>for</b> للمدة، و<b>since</b> لبدايتها.</li><li>العلاقة: <b>between</b> بين اثنين، و<b>among</b> بين جماعة، و<b>next to, opposite, behind, above, below</b>.</li></ul>""" + E("The lecture starts at 9:00 on Monday in Hall 3.", "The laboratory is opposite the library, next to the main gate.") + """
<h4>there is / there are</h4><p>لذكر وجود شيء أول مرة. والفعل يتبع الاسم الذي بعده: <b>There is a table and two chairs</b> / <b>There are two chairs</b>. ولا تقابلها «هناك» المكانية في كل موضع.</p>
<h4>وصف الطريق</h4>""" + E("Go straight, turn left at the traffic lights, and it is the second building on your right."),
 ("This test is ___ than the last one.", ["difficult", "more difficult", "most difficult", "difficulter"], 1, "صفة طويلة في مقارنة بين اثنين."),
 ("He can ___ hear you. (بالكاد)", ["hard", "hardly", "harder", "well"], 1, "hardly بالكاد، وhard بجد."),
 ("The conference is ___ 12 March.", ["in", "at", "on", "since"], 2, "on مع اليوم والتاريخ."),
 ("There ___ three errors in this table.", ["is", "are", "was", "be"], 1, "الفعل يتبع errors وهي جمع."))

L("المضارع البسيط والمستمر", """
<h4>المضارع البسيط</h4><p>للعادة والحقيقة والجدول الثابت. والصيغة الفعل نفسه، مع <b>s</b> للمفرد الغائب.</p>""" + E("Water freezes at 0°C.", "She works in a hospital.", "The train leaves at six.") + """
<p>إملاء <b>s</b>: watch, watches / study, studies / go, goes / have, has. وظروف التكرار (always, usually, often, sometimes, rarely, never) تقع قبل الفعل العادي وبعد be: <b>He often arrives late. He is often late.</b></p>
<h4>المضارع المستمر</h4><p><b>am / is / are + ing</b>، لما يحدث الآن أو في هذه المدة، ولموعد متفق عليه في المستقبل القريب.</p>""" + E("I am writing my report now.", "Prices are rising this year.", "We are meeting the supervisor tomorrow.") + """
<p>إملاء <b>ing</b>: write, writing / run, running / study, studying / lie, lying.</p>
<h4>كيف تختار</h4><ul><li>عادة أو حقيقة: البسيط، ودليله every day, usually.</li><li>مؤقت أو جارٍ: المستمر، ودليله now, at the moment, this week.</li></ul>""" + E("She lives in Baghdad. (إقامتها الدائمة)", "She is living with her aunt this month. (إقامة مؤقتة)") + """
<h4>أفعال لا تأتي مستمرة عادة</h4><p>أفعال الحالة: know, believe, understand, need, want, belong, contain. فلا يقال I am knowing. وبعضها له معنيان: <b>I think it is right</b> (رأي) و<b>I am thinking about it</b> (أفكر الآن).</p>""",
 ("The nurse ___ the patient's temperature every four hours.", ["takes", "is taking", "take", "taking"], 0, "عادة متكررة، والفاعل مفرد."),
 ("Be quiet! The baby ___.", ["sleeps", "is sleeping", "sleep", "slept"], 1, "حدث جارٍ الآن."),
 ("Choose the correct sentence:", ["I am understanding the question.", "I understand the question.", "I understands the question.", "I am understand the question."], 1, "understand فعل حالة."),
 ("He ___ late for class. (نادرًا)", ["is rarely", "rarely is", "rare is", "are rarely"], 0, "ظرف التكرار بعد be."))

L("الماضي البسيط والمستمر والتام", """
<h4>الماضي البسيط</h4><p>لحدث انتهى في وقت معلوم. المنتظم بإضافة <b>ed</b>: work, worked / stop, stopped / study, studied. والشاذ يُحفظ بصيغه الثلاث.</p>
<ul><li>be, was/were, been</li><li>go, went, gone</li><li>write, wrote, written</li><li>take, took, taken</li><li>give, gave, given</li><li>find, found, found</li><li>make, made, made</li><li>show, showed, shown</li><li>begin, began, begun</li><li>read, read, read (الكتابة واحدة، ونطق الماضي كـ red)</li></ul>""" + E("They finished the survey last month.", "He was born in 2004.") + """
<h4>الماضي المستمر</h4><p><b>was / were + ing</b>، لحدث كان جاريًا في لحظة من الماضي، وغالبًا قطعه حدث أقصر. والمستمر مع <b>while</b>، والبسيط مع <b>when</b>.</p>""" + E("I was studying when the power went out.", "While we were measuring the samples, the alarm rang.") + """
<h4>الماضي التام</h4><p><b>had + التصريف الثالث</b>، لحدث سبق حدثًا آخر في الماضي.</p>""" + E("When we arrived, the lecture had started. (بدأت قبل وصولنا)", "When we arrived, the lecture started. (بدأت بعد وصولنا)") + """
<h4>رسم الزمن</h4><p>اسأل: أي الحدثين أسبق؟ الأسبق ماضٍ تام. وأيهما أطول وكان جاريًا؟ الأطول ماضٍ مستمر. وإذا تتابعت الأحداث بترتيبها فالبسيط يكفي لكل منها.</p>
<h4>عبارات الزمن</h4><p>yesterday, last week, in 2020, two days ago تدل على الماضي البسيط، ولا تأتي مع المضارع التام.</p>""",
 ("While she ___ dinner, the phone rang.", ["cooked", "was cooking", "had cooked", "cooks"], 1, "حدث طويل قطعه حدث قصير."),
 ("The patient ___ before the doctor arrived.", ["had died", "was dying", "dies", "has died"], 0, "الحدث الأسبق في الماضي بصيغة التام."),
 ("The past participle of 'write' is:", ["wrote", "writed", "written", "writing"], 2, "write, wrote, written."),
 ("We ___ the results two days ago.", ["have received", "received", "receive", "had receive"], 1, "ago تحدد وقتًا منتهيًا."))

L("المضارع التام والتام المستمر", """
<h4>الصيغة</h4><p><b>have / has + التصريف الثالث</b>. ولا مقابل ثابت له في العربية، ولذلك يصعب على الطالب. فكرته أن الماضي <b>موصول بالحاضر</b>.</p>
<h4>استعمالاته</h4><ul><li>نتيجة قائمة الآن: <b>I have lost my key.</b> (لا أستطيع الدخول)</li><li>تجربة في العمر دون ذكر وقتها: <b>Have you ever used a microscope?</b></li><li>حالة بدأت في الماضي وما زالت: <b>She has worked here since 2020.</b></li><li>حدث قريب: <b>They have just left.</b></li></ul>
<h4>since و for</h4><p><b>since</b> مع نقطة البداية (since Monday)، و<b>for</b> مع المدة (for three days).</p>
<h4>already, yet, ever, never</h4><p><b>already</b> في الإثبات، و<b>yet</b> في آخر النفي والسؤال: <b>I haven't finished yet.</b></p>
<h4>التام أم الماضي البسيط؟</h4><p>إذا ذُكر وقت منتهٍ أو كان مفهومًا فالماضي البسيط:</p>""" + E("✓ I have read this book.", "✓ I read this book last year.", "✗ I have read this book last year.") + """
<h4>التام المستمر</h4><p><b>have / has been + ing</b>. يركز على استمرار الفعل ومدته، والتام البسيط يركز على النتيجة أو العدد.</p>""" + E("I have been writing since morning. (الفعل ومدته)", "I have written ten pages. (ما أُنجز)") + """
<p>وفي البحث العلمي يُستعمل المضارع التام لعرض الدراسات السابقة: <b>Several studies have examined this effect.</b> ويُستعمل الماضي البسيط لدراسة بعينها: <b>Ali (2021) examined…</b></p>""",
 ("He ___ in Mosul since 2018.", ["lives", "lived", "has lived", "is living"], 2, "حالة بدأت في الماضي وما زالت، ومعها since."),
 ("I have known him ___ ten years.", ["since", "for", "from", "ago"], 1, "for مع المدة."),
 ("Choose the correct sentence:", ["She has finished yesterday.", "She finished yesterday.", "She has finish yesterday.", "She finish yesterday."], 1, "yesterday وقت منتهٍ."),
 ("They ___ for two hours, and they are still waiting.", ["have been waiting", "waited", "had waited", "wait"], 0, "استمرار ومدة حتى الآن."))

L("المستقبل والجمل الشرطية", """
<h4>صيغ المستقبل</h4><ul><li><b>will</b>: قرار في لحظة الكلام، أو توقع، أو وعد. <b>I will help you.</b></li><li><b>be going to</b>: نية سابقة، أو توقع له دليل ظاهر. <b>Look at the clouds; it is going to rain.</b></li><li><b>المضارع المستمر</b>: موعد متفق عليه. <b>I am meeting the dean on Sunday.</b></li><li><b>المستقبل المستمر</b> will be + ing: حدث سيكون جاريًا في وقت محدد. <b>This time tomorrow we will be flying.</b></li></ul>
<h4>الجمل الشرطية</h4><p>في كل جملة شرطية جزآن: <b>if</b> وفعل الشرط، ثم النتيجة. واختيار الزمن يخبر عن مدى الاحتمال.</p>
<ul><li><b>الصفرية</b>، حقيقة دائمة: if + مضارع بسيط، مضارع بسيط.</li><li><b>الأولى</b>، احتمال حقيقي: if + مضارع بسيط، will + فعل.</li><li><b>الثانية</b>، افتراض في الحاضر بعيد أو غير واقع: if + ماضٍ بسيط، would + فعل.</li><li><b>الثالثة</b>، افتراض في الماضي لا يتغير: if + had + تصريف ثالث، would have + تصريف ثالث.</li></ul>""" + E("0: If you heat ice, it melts.", "1: If it rains, we will cancel the visit.", "2: If I had more time, I would learn German.", "3: If they had checked the data, they would have found the error.") + """
<h4>أخطاء شائعة</h4><ul><li>لا تأتي <b>will</b> بعد <b>if</b>: لا يقال If it will rain.</li><li>في الشرطية الثانية تُستعمل <b>were</b> مع كل الضمائر في الكتابة الرسمية: <b>If I were you, I would accept.</b></li><li><b>unless</b> تعني if not: <b>You will fail unless you study.</b></li></ul>
<p>والقاعدة نفسها في جمل الزمن بعد when, after, before, until, as soon as: <b>I will call you when I arrive</b>، ولا يقال when I will arrive.</p>""",
 ("If you ___ hard, you will pass.", ["study", "will study", "studied", "had studied"], 0, "الشرطية الأولى: مضارع بسيط بعد if."),
 ("If I ___ the answer, I would tell you.", ["know", "knew", "have known", "will know"], 1, "افتراض في الحاضر، فالشرطية الثانية."),
 ("If he had left earlier, he ___ the bus.", ["will catch", "would catch", "would have caught", "caught"], 2, "الشرطية الثالثة عن ماضٍ لم يقع."),
 ("I will email you as soon as I ___ the file.", ["will get", "get", "got", "would get"], 1, "مضارع بسيط بعد أدوات الزمن."))

L("المبني للمجهول وأنماط الأفعال والأفعال المركبة", """
<h4>المبني للمجهول</h4><p><b>be + التصريف الثالث</b>، والزمن يظهر في be. يُستعمل حين يكون الفعل أهم من فاعله أو يكون الفاعل مجهولًا، ولذلك يكثر في وصف الطرائق العلمية.</p>""" + E("They clean the lab daily. → The lab is cleaned daily.", "We heated the solution. → The solution was heated.", "They have published the results. → The results have been published.", "They will build a bridge. → A bridge will be built.", "You must wear gloves. → Gloves must be worn.") + """
<p>خطوات التحويل: المفعول يصير فاعلًا، ثم be بزمن الفعل الأصلي، ثم التصريف الثالث، ثم <b>by</b> مع الفاعل إن كان ذكره مفيدًا. والفعل اللازم لا يُبنى للمجهول: لا يقال was happened.</p>
<h4>أنماط الأفعال</h4><ul><li>يتبعها <b>to + فعل</b>: want, decide, plan, hope, agree, need, learn.</li><li>يتبعها <b>ing</b>: enjoy, avoid, finish, suggest, consider, keep، وكل حرف جر: <b>interested in learning</b>.</li><li>يتبعها الاثنان بمعنيين: <b>stop, remember, try</b>.</li><li><b>make / let</b> + مفعول + فعل بلا to: The manager let us leave.</li></ul>""" + E("He stopped smoking. (ترك التدخين)", "He stopped to smoke. (توقف ليدخن)", "I look forward to hearing from you.") + """
<h4>الأفعال المركبة</h4><p>فعل مع أداة يتغير بها المعنى، ولا يُفهم من جزأيه: <b>carry out</b> يُجري، <b>find out</b> يكتشف، <b>give up</b> يترك، <b>look after</b> يعتني بـ، <b>turn down</b> يرفض، <b>put off</b> يؤجل، <b>set up</b> يؤسس. وفي الكتابة الرسمية يُفضَّل الفعل المفرد: conduct بدل carry out.</p>""",
 ("The samples ___ at 4°C last night.", ["stored", "were stored", "are store", "was stored"], 1, "ماضٍ مبني للمجهول، والفاعل جمع."),
 ("She avoided ___ the question.", ["to answer", "answer", "answering", "answered"], 2, "avoid يتبعها ing."),
 ("'They put off the exam' means they:", ["ألغوا الامتحان", "أجّلوا الامتحان", "أجروا الامتحان", "صعّبوا الامتحان"], 1, "put off يؤجل."),
 ("Choose the correct passive: 'Someone has stolen my bag.'", ["My bag has stolen.", "My bag has been stolen.", "My bag was being stole.", "My bag is stolen by has."], 1, "المضارع التام: has been + تصريف ثالث."))

L("الكتابة: الفقرة والمقالة والترقيم والرسالة الرسمية", """
<h4>الفقرة</h4><p>فكرة واحدة، ولها ثلاثة أجزاء: <b>جملة موضوع</b> تعلن الفكرة، و<b>جمل داعمة</b> تشرح أو تمثّل أو تبرهن، و<b>جملة ختام</b>. وإذا وجدت جملة لا تخدم الفكرة فاحذفها أو انقلها.</p>""" + E("Regular sleep improves students' performance. First, memory is strengthened during sleep. Second, tired students lose focus quickly. Therefore, students should protect their sleep, especially before exams.") + """
<h4>المقالة</h4><ul><li><b>المقدمة</b> تنتقل من العام إلى الخاص وتنتهي بأطروحة <span class='m'>thesis statement</span>.</li><li><b>المتن</b> فقرة لكل حجة.</li><li><b>الخاتمة</b> تجيب عن سؤال المقدمة ولا تضيف حجة جديدة.</li></ul>
<h4>أدوات الربط بحسب وظيفتها</h4><ul><li>إضافة: moreover, in addition.</li><li>تضاد: however, although, whereas.</li><li>نتيجة: therefore, as a result.</li><li>مثال: for example, such as.</li><li>ترتيب: first, then, finally.</li></ul>
<p>و<b>although</b> تربط جملتين في جملة واحدة ولا تجتمع مع but. و<b>however</b> تبدأ جملة جديدة بعدها فاصلة.</p>
<h4>الترقيم</h4><ul><li>النقطة تنهي الجملة. وربط جملتين تامتين بفاصلة وحدها خطأ يسمى comma splice.</li><li>الفاصلة قبل and و but حين تربطان جملتين تامتين، وبين عناصر القائمة.</li><li>الفاصلة المنقوطة بين جملتين متصلتي المعنى.</li><li>الحرف الكبير في أول الجملة، والأعلام، والأيام والشهور، واللغات والجنسيات: English, Iraqi.</li></ul>
<h4>الرسالة الرسمية</h4>""" + E("Subject: Request for an extension – Report 2", "Dear Dr. Hassan,", "I am a second-year student in the Networks Department. I am writing to request a two-day extension for Report 2 because I was ill this week. I have attached the medical note.", "Thank you for your consideration.", "Yours sincerely,", "Ali Kareem") + """
<p>العنوان محدد، والطلب في السطر الأول أو الثاني، وسببه بعده. و<b>Yours sincerely</b> مع الاسم المعروف، و<b>Yours faithfully</b> مع Dear Sir or Madam.</p>""",
 ("The sentence that states the main idea of a paragraph is the:", ["supporting sentence", "topic sentence", "example", "transition"], 1, "جملة الموضوع."),
 ("Which sentence is punctuated correctly?", ["It was late, we went home.", "It was late. We went home.", "it was late we went home", "It was late we, went home."], 1, "الفاصلة وحدها لا تربط جملتين تامتين."),
 ("___ the sample was small, the results were clear.", ["However", "Although", "Therefore", "But"], 1, "تربط جملتين متضادتين في جملة واحدة."),
 ("The best email subject line:", ["Hello", "Important!!!", "Request for lab access – Group B", "(no subject)"], 2, "محدد ويخبر بالمطلوب."))

L("القراءة الأكاديمية وبناء المفردات", """
<h4>ثلاث قراءات للنص الواحد</h4><ol><li><b>المسح السريع</b> skimming: العنوان، والعناوين الفرعية، وأول جملة من كل فقرة. الغاية: عمّ يتحدث النص؟</li><li><b>البحث المحدد</b> scanning: تمر العين على النص لالتقاط رقم أو اسم أو تاريخ.</li><li><b>القراءة المتأنية</b>: للفقرة التي تجيب عن سؤالك.</li></ol>
<p>في الامتحان اقرأ الأسئلة قبل النص، فتعرف ما تبحث عنه.</p>
<h4>تخمين معنى الكلمة</h4><ul><li><b>من السياق:</b> بعد or أو which means أو بين قوسين غالبًا تفسير. وبعد however أو unlike معنى مضاد.</li><li><b>من أجزائها:</b> البادئة تغير المعنى، واللاحقة تحدد نوع الكلمة.</li></ul>""" + E("The material is brittle; it breaks easily when dropped. (brittle: هش، والتفسير بعد الفاصلة)") + """
<h4>بوادئ ولواحق كثيرة الورود</h4><ul><li>النفي: <b>un-, in-, im-, dis-, non-</b> (unstable, incorrect, impossible).</li><li><b>re-</b> إعادة، <b>pre-</b> قبل، <b>sub-</b> تحت، <b>inter-</b> بين، <b>micro-</b> دقيق.</li><li>أسماء: <b>-tion, -ment, -ness, -ity</b>. صفات: <b>-ful, -less, -able, -ous, -al</b>. أفعال: <b>-ize, -ify</b>. ظروف: <b>-ly</b>.</li></ul>
<p>من جذر واحد نبني عائلة: <b>analyse, analysis, analyst, analytical, analytically</b>. وحفظ العائلة أنفع من حفظ خمس كلمات متفرقة.</p>
<h4>المترادف والمتضاد</h4><p>قلّما يتطابق مترادفان: <b>big problem</b> و<b>large number</b>، ولا يقال large problem عادة. لذلك احفظ الكلمة مع ما يصاحبها: <b>make a decision, do research, take a measurement, conduct an experiment</b>.</p>
<h4>قراءة البحث العلمي</h4><p>ابدأ بالملخص، ثم الخاتمة، ثم الأشكال وعناوينها، ثم المقدمة، واترك الطرائق إلى أن تحتاجها. واسأل: ما السؤال؟ وماذا فعلوا؟ وماذا وجدوا؟ وما الحدود التي ذكروها؟</p>
<h4>كيف تثبت المفردات</h4><p>عشر كلمات في اليوم مع جملة لكل منها، ومراجعة بعد يوم ثم ثلاثة أيام ثم أسبوع. والتذكر من الذاكرة قبل النظر أثبت من إعادة القراءة.</p>""",
 ("Reading quickly to find a date in a text is called:", ["skimming", "scanning", "summarising", "guessing"], 1, "بحث عن معلومة محددة."),
 ("The prefix in 'preheat' means:", ["بعد", "ضد", "قبل", "إعادة"], 2, "preheat: يسخّن مسبقًا."),
 ("The noun form of 'develop' is:", ["developing", "developer only", "development", "developed"], 2, "اللاحقة -ment تكوّن الاسم."),
 ("Choose the natural collocation:", ["do a decision", "make a decision", "take decisioning", "create decision"], 1, "make a decision."))

L("مصطلحات الإدارة والمحاسبة", """
<p>هذه المحاضرة لأقسام الإدارة والاقتصاد والمحاسبة: المصطلح ومعناه، ثم جمل تستعمله كما يرد في الكتب.</p>
<h4>الإدارة</h4><ul><li><b>Planning</b> التخطيط: تحديد الأهداف وطريقة بلوغها.</li><li><b>Organizing</b> التنظيم: توزيع المهام والصلاحيات والموارد.</li><li><b>Leading</b> القيادة: توجيه العاملين وتحفيزهم.</li><li><b>Controlling</b> الرقابة: مقارنة الأداء بالخطة وتصحيح الانحراف.</li><li><b>Stakeholder</b> صاحب مصلحة، و<b>shareholder</b> حامل أسهم. كل حامل أسهم صاحب مصلحة، والعكس لا يلزم.</li><li><b>Efficiency</b> الكفاءة: أقل موارد لناتج معين. و<b>effectiveness</b> الفاعلية: بلوغ الهدف.</li></ul>
<h4>المحاسبة</h4><ul><li><b>Asset</b> أصل: ما تملكه المنشأة وله منفعة مستقبلية.</li><li><b>Liability</b> التزام: ما عليها لغيرها.</li><li><b>Equity</b> حقوق الملكية: ما يبقى لأصحابها.</li><li><b>Revenue</b> إيراد، و<b>expense</b> مصروف، و<b>profit</b> ربح، و<b>loss</b> خسارة.</li><li><b>Debit</b> مدين، و<b>credit</b> دائن.</li><li><b>Journal entry</b> قيد اليومية، و<b>ledger</b> دفتر الأستاذ، و<b>trial balance</b> ميزان المراجعة.</li><li><b>Balance sheet</b> الميزانية العمومية: وضع المنشأة في تاريخ محدد. و<b>income statement</b> كشف الدخل: أداؤها خلال مدة.</li></ul>
<div class='eq'>Assets = Liabilities + Equity</div>
<h4>مبادئ محاسبية</h4><ul><li><b>Going concern</b> الاستمرارية: تُعد القوائم على أن المنشأة مستمرة.</li><li><b>Accrual basis</b> أساس الاستحقاق: يُسجَّل الإيراد حين يُكتسب والمصروف حين يُتحمل، بصرف النظر عن وقت القبض والدفع.</li><li><b>Consistency</b> الثبات: تُتبع الطريقة نفسها من مدة إلى أخرى.</li><li><b>Prudence</b> الحيطة: لا تُبالَغ الأصول والأرباح.</li></ul>""" + E("The company recorded revenue of 40 million dinars this quarter.", "Total assets equal total liabilities plus equity.", "Gross profit = Net sales − Cost of goods sold.") + """
<div class='ex'><b>تطبيق:</b> منشأة أصولها 90 مليون دينار والتزاماتها 35 مليونًا. حقوق الملكية: <span class='m'>90 − 35 = 55</span> مليونًا. ونكتبها: The owners' equity is 55 million dinars.</div>""",
 ("If assets are 120 and liabilities are 50, equity is:", ["170", "70", "50", "60"], 1, "120 − 50 = 70."),
 ("The statement that shows performance over a period is the:", ["balance sheet", "income statement", "ledger", "trial balance"], 1, "الميزانية العمومية لتاريخ محدد، وكشف الدخل لمدة."),
 ("'Liability' means:", ["أصل", "التزام", "إيراد", "رأس مال"], 1, "ما على المنشأة لغيرها."),
 ("Comparing performance with the plan and correcting deviations is:", ["planning", "organizing", "leading", "controlling"], 3, "وظيفة الرقابة."))
extend("english", N, summary="قواعد الإنكليزية من الاسم والسؤال إلى الأزمنة والشرط والمبني للمجهول، ثم القراءة والكتابة الأكاديمية ومصطلحات الإدارة والمحاسبة.")
