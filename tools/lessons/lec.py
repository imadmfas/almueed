"""قالب المحاضرة الكاملة: مدخل، وشرح متدرج، ومثال محلول، ومصطلحات بالإنكليزية، وأخطاء شائعة، وخلاصة، ومصادر، وأسئلة معللة.
كل رابط في المصادر فُتح وتُحقق من وجوده قبل إدراجه."""
from common import Q
REF = {
 "aima": ("Russell & Norvig, Artificial Intelligence: A Modern Approach, 4th ed.", "https://aima.cs.berkeley.edu/"),
 "sk-tree": ("scikit-learn: Decision Trees", "https://scikit-learn.org/stable/modules/tree.html"),
 "sk-knn": ("scikit-learn: Nearest Neighbors", "https://scikit-learn.org/stable/modules/neighbors.html"),
 "sk-clu": ("scikit-learn: Clustering", "https://scikit-learn.org/stable/modules/clustering.html"),
 "sk-svm": ("scikit-learn: Support Vector Machines", "https://scikit-learn.org/stable/modules/svm.html"),
 "sk-nb": ("scikit-learn: Naive Bayes", "https://scikit-learn.org/stable/modules/naive_bayes.html"),
 "sk-lin": ("scikit-learn: Linear Models", "https://scikit-learn.org/stable/modules/linear_model.html"),
 "sk-met": ("scikit-learn: Metrics and scoring", "https://scikit-learn.org/stable/modules/model_evaluation.html"),
 "sk-cv": ("scikit-learn: Cross-validation", "https://scikit-learn.org/stable/modules/cross_validation.html"),
 "sk-pre": ("scikit-learn: Preprocessing data", "https://scikit-learn.org/stable/modules/preprocessing.html"),
 "unesco-ai": ("UNESCO, Recommendation on the Ethics of Artificial Intelligence", "https://www.unesco.org/en/artificial-intelligence/recommendation-ethics"),
 "nist-ai": ("NIST, AI Risk Management Framework", "https://www.nist.gov/itl/ai-risk-management-framework"),
 "63b": ("NIST SP 800-63B-4", "https://pages.nist.gov/800-63-4/sp800-63b.html"),
 "gloss": ("NIST CSRC Glossary", "https://csrc.nist.gov/glossary"),
 "61": ("NIST SP 800-61 Rev. 3, Incident Response", "https://csrc.nist.gov/pubs/sp/800/61/r3/final"),
 "41": ("NIST SP 800-41 Rev. 1, Firewalls and Firewall Policy", "https://csrc.nist.gov/pubs/sp/800/41/r1/final"),
 "197": ("NIST FIPS 197, Advanced Encryption Standard", "https://csrc.nist.gov/pubs/fips/197/final"),
 "83": ("NIST SP 800-83 Rev. 1, Malware Incident Prevention", "https://csrc.nist.gov/pubs/sp/800/83/r1/final"),
 "12": ("NIST SP 800-12 Rev. 1, An Introduction to Information Security", "https://csrc.nist.gov/pubs/sp/800/12/r1/final"),
 "40": ("NIST SP 800-40 Rev. 4, Patch Management", "https://csrc.nist.gov/pubs/sp/800/40/r4/final"),
 "sow": ("CISA, Secure Our World", "https://www.cisa.gov/secure-our-world"),
 "ransom": ("CISA, Stop Ransomware", "https://www.cisa.gov/stopransomware"),
 "phish": ("CISA, Avoiding Social Engineering and Phishing Attacks", "https://www.cisa.gov/news-events/news/avoiding-social-engineering-and-phishing-attacks"),
 "wifi": ("Wi-Fi Alliance, Security", "https://www.wi-fi.org/discover-wi-fi/security"),
 "nmap": ("Nmap Reference Guide", "https://nmap.org/book/man.html"),
 "wire": ("Wireshark User's Guide", "https://www.wireshark.org/docs/wsug_html_chunked/"),
 "owasp": ("OWASP Top 10", "https://owasp.org/www-project-top-ten/"),
 "iq-copy": ("قانون حماية حق المؤلف رقم 3 لسنة 1971 مع تعديلاته، وزارة العدل العراقية", "https://moj.gov.iq/upload/pdf/%D9%82%D8%A7%D9%86%D9%88%D9%86%20%D8%AD%D9%85%D8%A7%D9%8A%D8%A9%20%D8%AD%D9%82%20%D8%A7%D9%84%D9%85%D8%A4%D9%84%D9%81.pdf"),
 "wipo-iq": ("WIPO Lex: Order No. 83 on Amendment to the Copyright Law (Iraq)", "https://www.wipo.int/wipolex/en/legislation/details/6170"),
 "iq-cyb": ("مجلة قانونية عراقية: التهديد الإلكتروني والمواد 430–432 من قانون العقوبات", "https://bcchj.uobabylon.edu.iq/index.php/bcchj/article/download/1865/1867/1854"),
 "un-cyb": ("United Nations Convention against Cybercrime (UNODC)", "https://www.unodc.org/unodc/en/cybercrime/convention/home.html"),
 "tallinn": ("CCDCOE, The Tallinn Manual", "https://ccdcoe.org/research/tallinn-manual/"),
 "first": ("FIRST, Multi-Party Vulnerability Coordination and Disclosure", "https://www.first.org/global/sigs/vulnerability-coordination/multiparty/guidelines-v1.1"),
 "osi": ("Open Source Initiative, Licenses", "https://opensource.org/licenses"),
 "chem": ("OpenStax, Chemistry 2e", "https://openstax.org/details/books/chemistry-2e"),
 "chem-cor": ("OpenStax, Chemistry 2e: 17.6 Corrosion", "https://openstax.org/books/chemistry-2e/pages/17-6-corrosion"),
 "chem-yld": ("OpenStax, Chemistry 2e: 4.4 Reaction Yields", "https://openstax.org/books/chemistry-2e/pages/4-4-reaction-yields"),
 "green": ("US EPA, Basics of Green Chemistry", "https://www.epa.gov/greenchemistry/basics-green-chemistry"),
 "up1": ("OpenStax, University Physics Volume 1", "https://openstax.org/books/university-physics-volume-1/pages/4-introduction"),
 "up2-3": ("OpenStax, University Physics Volume 2: The First Law of Thermodynamics", "https://openstax.org/books/university-physics-volume-2/pages/3-introduction"),
 "up2-4": ("OpenStax, University Physics Volume 2: The Second Law of Thermodynamics", "https://openstax.org/books/university-physics-volume-2/pages/4-introduction"),
 "mit-dyn": ("MIT OpenCourseWare 2.003SC, Engineering Dynamics", "https://ocw.mit.edu/courses/2-003sc-engineering-dynamics-fall-2011/"),
 "numpy": ("NumPy: the absolute basics for beginners", "https://numpy.org/doc/stable/user/absolute_beginners.html"),
 "pandas": ("10 minutes to pandas", "https://pandas.pydata.org/docs/user_guide/10min.html"),
 "mpl": ("Matplotlib: Quick start guide", "https://matplotlib.org/stable/users/explain/quick_start.html"),
 "keras": ("Getting started with Keras", "https://keras.io/getting_started/"),
 "py": ("The Python Tutorial", "https://docs.python.org/3/tutorial/index.html"),
 "sep-inf": ("Stanford Encyclopedia of Philosophy: Informal Logic", "https://plato.stanford.edu/entries/logic-informal/"),
 "sep-fal": ("Stanford Encyclopedia of Philosophy: Fallacies", "https://plato.stanford.edu/entries/fallacies/"),
 "stat": ("OpenStax, Introductory Statistics 2e", "https://openstax.org/books/introductory-statistics-2e/pages/1-introduction"),
}


def lec(title, intro, body, ex, terms, errors, summary, refs, *qs):
    """terms: «English=العربية؛ …». errors: قائمة. refs: مفاتيح REF أو نص حر لكتاب معروف."""
    T = "، ".join(f"<bdi class='ltr'>{a.strip()}</bdi>: {b.strip()}" for a, b in (t.split("=", 1) for t in terms.split(";")))
    R = "؛ ".join(f"<a href='{REF[r][1]}' target='_blank' rel='noopener'><bdi class='ltr'>{REF[r][0]}</bdi></a>" if r in REF else f"<bdi class='ltr'>{r}</bdi>" for r in refs)
    h = (f"<p><b>مدخل:</b> {intro}</p>{body}<div class='ex'>{ex}</div>"
         f"<h4>المصطلحات</h4><p>{T}.</p><h4>أخطاء شائعة</h4><ul>{''.join(f'<li>{e}</li>' for e in errors)}</ul>"
         f"<h4>الخلاصة</h4><p>{summary}</p><p class='refs'><b>المصادر:</b> {R}.</p>")
    return dict(title=title, html=h, questions=[Q(*q) for q in qs])
