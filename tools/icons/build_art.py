#!/usr/bin/env python3
"""مولّد أيقونات الخدمات المجسمة في «المعيد».

كل أيقونة رسم أصلي على شبكة 64×64، من مادة واحدة مشتركة:
ظل تماس بيضاوي، وجسم بتدرج لوني من الفاتح إلى العميق، وجانب بارز بالدرجة العميقة،
وورق أبيض مائل إلى الزرقة، ولمسة ذهبية، ولمعة علوية.

المخرجات:
  assets/js/art.js            وحدة ES فيها رسوم الأيقونات وتعريفات التدرجات
  assets/icons/svg/<name>.svg  نسخة مستقلة من كل أيقونة (للسجل والاستعمال الخارجي)
  assets/icons/REGISTRY.md     سجل الأصول
الاستعمال: python3 tools/icons/build_art.py
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# الدرجات: (فاتح، أوسط، عميق)
TONES = {
    'blue':    ('#9CC2FF', '#3D7BEA', '#1D44A3'),
    'violet':  ('#CDBBFF', '#8B5CF6', '#5326C4'),
    'emerald': ('#86E8C3', '#17A673', '#0A6747'),
    'cyan':    ('#93EAF3', '#1FA9BA', '#0C6573'),
    'gold':    ('#FFE2A0', '#E0A93E', '#94610F'),
    'coral':   ('#FFB7A8', '#E5664F', '#9E3220'),
    'indigo':  ('#B9C1FF', '#5B6BD8', '#2B3592'),
}

DEFS = ''.join(
    f'<linearGradient id="ab-{t}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="{l}"/><stop offset=".55" stop-color="{m}"/><stop offset="1" stop-color="{d}"/></linearGradient>'
    for t, (l, m, d) in TONES.items()
) + (
    '<linearGradient id="a-pp" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DCE5F5"/></linearGradient>'
    '<linearGradient id="a-au" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#FFE7A8"/><stop offset=".5" stop-color="#E3AC40"/><stop offset="1" stop-color="#A86F12"/></linearGradient>'
    '<linearGradient id="a-gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient>'
    '<linearGradient id="a-mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D3E6"/><stop offset="1" stop-color="#7D8BA8"/></linearGradient>'
    '<radialGradient id="a-sh"><stop offset="0" stop-color="#0A1430" stop-opacity=".42"/><stop offset="1" stop-color="#0A1430" stop-opacity="0"/></radialGradient>'
)

SH = '<ellipse cx="32" cy="56.5" rx="{rx}" ry="3.6" fill="url(#a-sh)"/>'
GLOSS = 'stroke="#fff" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round" fill="none"'
LN = 'stroke-linecap="round" stroke-linejoin="round" fill="none"'

# كل رسم: (الدرجة، العنوان العربي، المعنى، الحركة، الرسم)
# الرموز: {B} تدرج الجسم، {D} العميق، {M} الأوسط، {L} الفاتح، {P} الورق، {A} الذهب، {G} الزجاج، {T} المعدن
ART = {
'curriculum': ('blue', 'منهجي', 'كتاب مفتوح بشريط ذهبي', 'صفحة تنقلب', '''
<path d="M8 21q12-4.5 24 1.5q12-6 24-1.5v28q-12-4-24 2q-12-6-24-2z" fill="{D}" transform="translate(0 3)"/>
<path d="M8 21q12-4.5 24 1.5q12-6 24-1.5v28q-12-4-24 2q-12-6-24-2z" fill="{B}"/>
<path d="M11.5 19.5q10-4 20 1.3v26.4q-10-5-20-1.4z" fill="{P}"/>
<path d="M32.5 20.8q10-5.3 20-1.3v25q-10-3.6-20 1.4z" fill="{P}"/>
<path class="a-page" d="M32.5 20.8q7-5 13.5-4.6v25.5q-7 .2-13.5 4.9z" fill="#EEF3FC" stroke="#C9D6EE" stroke-width=".8"/>
<path d="M15.5 26q6-2 12 .8M15.5 31.5q6-2 12 .8M15.5 37q4-1.4 8 0" stroke="{M}" stroke-opacity=".55" stroke-width="1.7" {LN}/>
<path d="M36.5 27q5-2.6 10-2.6M36.5 32.5q5-2.6 10-2.6" stroke="{M}" stroke-opacity=".45" stroke-width="1.7" {LN}/>
<path d="M32 22.3v28.5" stroke="{D}" stroke-width="1.3" stroke-opacity=".7"/>
<path d="M47.5 17.6h5v13l-2.5-2.3-2.5 2.3z" fill="{A}"/>
<path d="M10 22.5q9-3.5 19 0" {GLOSS}/>'''),

'tutor': ('violet', 'المعيد الذكي', 'رأس مساعد ذكي بشاشة مضيئة', 'تضيء العينان', '''
<path d="M32 13.5v-5" stroke="{D}" stroke-width="2.6" stroke-linecap="round"/>
<circle cx="32" cy="7.5" r="3.4" fill="{A}"/>
<rect x="7.5" y="25" width="6" height="13" rx="3" fill="{D}"/><rect x="50.5" y="25" width="6" height="13" rx="3" fill="{D}"/>
<rect x="11" y="14" width="42" height="34" rx="15" fill="{D}" transform="translate(0 3)"/>
<rect x="11" y="14" width="42" height="34" rx="15" fill="{B}"/>
<rect x="16.5" y="21" width="31" height="20" rx="9" fill="#17123F"/>
<rect x="16.5" y="21" width="31" height="20" rx="9" fill="none" stroke="{L}" stroke-opacity=".6" stroke-width="1.2"/>
<g class="a-eye"><rect x="23" y="26.5" width="4.4" height="6.6" rx="2.2" fill="#7DF0FF"/><rect x="36.6" y="26.5" width="4.4" height="6.6" rx="2.2" fill="#7DF0FF"/>
<path d="M27.8 35.6q4.2 3 8.4 0" stroke="#7DF0FF" stroke-width="2" {LN}/></g>
<path d="M17 19q7-3.6 18-3.4" {GLOSS}/>'''),

'exam': ('emerald', 'اختباراتي', 'لوح امتحان عليه علامة صح', 'ترسم علامة الصح', '''
<rect x="13" y="12" width="38" height="42" rx="7" fill="{D}" transform="translate(0 3)"/>
<rect x="13" y="12" width="38" height="42" rx="7" fill="{B}"/>
<rect x="17.5" y="18" width="29" height="32" rx="3.5" fill="{P}"/>
<rect x="23.5" y="7.5" width="17" height="8.5" rx="3.5" fill="{A}"/><circle cx="32" cy="10.6" r="1.7" fill="#8C5A0E"/>
<path class="a-check" pathLength="1" d="M22.5 29l4.6 4.6 9.4-10" stroke="{M}" stroke-width="3.6" {LN}/>
<path d="M39.5 26.5h3.5M39.5 31.5h3.5M22.5 40h19M22.5 45h12" stroke="#B5C4DC" stroke-width="2.2" stroke-linecap="round"/>
<path d="M16 15.5q7-2 16-1.6" {GLOSS}/>'''),

'progress': ('emerald', 'تقدمي', 'أعمدة صاعدة وسهم ذهبي', 'تنمو الأعمدة', '''
<rect x="9" y="46" width="46" height="7" rx="3.5" fill="{D}"/>
<rect x="9" y="44" width="46" height="5" rx="2.5" fill="{L}"/>
<g class="a-bar"><rect x="15.5" y="35.5" width="9" height="10" rx="2.4" fill="{D}"/><rect x="14" y="34" width="9" height="10.5" rx="2.4" fill="{B}"/></g>
<g class="a-bar"><rect x="28" y="27.5" width="9" height="18" rx="2.4" fill="{D}"/><rect x="26.5" y="26" width="9" height="18.5" rx="2.4" fill="{B}"/></g>
<g class="a-bar"><rect x="40.5" y="18.5" width="9" height="27" rx="2.4" fill="{D}"/><rect x="39" y="17" width="9" height="27.5" rx="2.4" fill="{B}"/></g>
<path d="M11 28.5l11-8.5 8 4 15-12.5" stroke="{A}" stroke-width="3.4" {LN}/>
<path d="M41 9.5l8.6-1-1 8.6z" fill="{A}"/>
<path d="M15.5 36.5v6M28 28.5v14M40.5 19.5v23" stroke="#fff" stroke-opacity=".45" stroke-width="1.4" stroke-linecap="round"/>'''),

'directory': ('indigo', 'دليل الجامعات', 'مبنى جامعي بأعمدة وشعار ذهبي', 'يرتفع المبنى', '''
<rect x="7" y="47" width="50" height="6" rx="2" fill="{D}"/>
<rect x="10" y="43" width="44" height="5" rx="1.5" fill="{M}"/>
<g fill="{P}"><rect x="14" y="26" width="6.5" height="17" rx="1.2"/><rect x="24" y="26" width="6.5" height="17" rx="1.2"/><rect x="33.5" y="26" width="6.5" height="17" rx="1.2"/><rect x="43.5" y="26" width="6.5" height="17" rx="1.2"/></g>
<g fill="#B8C6E2"><rect x="18.3" y="26" width="2.2" height="17"/><rect x="28.3" y="26" width="2.2" height="17"/><rect x="37.8" y="26" width="2.2" height="17"/><rect x="47.8" y="26" width="2.2" height="17"/></g>
<rect x="9.5" y="21.5" width="45" height="5.5" rx="1.2" fill="{M}"/>
<path d="M7 22.5L32 8l25 14.5z" fill="{D}" transform="translate(0 2)"/>
<path d="M7 22.5L32 8l25 14.5z" fill="{B}"/>
<circle cx="32" cy="16.5" r="3.4" fill="{A}"/>
<path d="M12 20.5L31 9.6" {GLOSS}/>'''),

'translator': ('cyan', 'الترجمان', 'فقاعتا حوار: حرف عربي وحرف لاتيني', 'تتقدم الفقاعة', '''
<path d="M46 37l5 8-11-8z" fill="{D}"/>
<rect x="23" y="11" width="34" height="26" rx="9" fill="{D}" transform="translate(0 2.5)"/>
<rect x="23" y="11" width="34" height="26" rx="9" fill="{B}"/>
<text x="40" y="31.5" text-anchor="middle" font-family="Amiri Brand,Amiri,serif" font-weight="700" font-size="19" fill="#fff">ع</text>
<g class="a-bub"><path d="M15 46l-4 8.5 11-8.5z" fill="#C9D6EE"/>
<rect x="7" y="25" width="32" height="23" rx="9" fill="#C3D1EA" transform="translate(0 2.5)"/>
<rect x="7" y="25" width="32" height="23" rx="9" fill="{P}"/>
<path d="M16.5 43l6.5-14 6.5 14M19 38h8" stroke="{D}" stroke-width="2.8" {LN}/></g>
<path d="M27 14.5q10-1.8 22-.5" {GLOSS}/>'''),

'research': ('cyan', 'مساحة البحث', 'مجهر بعدسة مضيئة', 'يميل المجهر نحو العينة', '''
<rect x="13" y="48" width="36" height="6" rx="3" fill="{D}"/>
<rect x="13" y="45.5" width="36" height="5" rx="2.5" fill="{M}"/>
<path d="M41 46q11-9 3-23" stroke="{D}" stroke-width="7" {LN}/>
<path d="M41 46q11-9 3-23" stroke="{B}" stroke-width="4.4" {LN}/>
<rect x="19" y="37" width="24" height="3.6" rx="1.8" fill="{A}"/>
<circle cx="29.5" cy="36.2" r="2.4" fill="#7DF0FF"/>
<g class="a-tilt"><g transform="rotate(-30 33 24)">
<rect x="27.5" y="9" width="11" height="24" rx="3.5" fill="{D}" transform="translate(1.6 0)"/>
<rect x="27.5" y="9" width="11" height="24" rx="3.5" fill="{B}"/>
<rect x="26" y="5.5" width="14" height="5.5" rx="2.2" fill="{D}"/>
<rect x="29.5" y="32" width="7" height="5" rx="1.4" fill="{T}"/>
<path d="M30 12v17" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-linecap="round"/></g></g>'''),

'postgrad': ('indigo', 'الدراسات العليا', 'قبعة تخرج بشرابة ذهبية', 'تتأرجح الشرابة', '''
<path d="M18 31v11q14 9 28 0V31L32 38z" fill="{D}"/>
<path d="M18 31v4q14 8 28 0v-4L32 38z" fill="#1E2670" opacity=".5"/>
<path d="M5 26l27-12.5L59 26 32 38.5z" fill="{D}" transform="translate(0 3)"/>
<path d="M5 26l27-12.5L59 26 32 38.5z" fill="{B}"/>
<circle cx="32" cy="26" r="2.4" fill="{A}"/>
<g class="a-swing"><path d="M32 26l18 3.5v11" stroke="{A}" stroke-width="2" {LN}/>
<rect x="47.8" y="39.5" width="4.4" height="9" rx="1.8" fill="{A}"/></g>
<path d="M11 25.2L31 16" {GLOSS}/>'''),

'project': ('gold', 'مشروع التخرج', 'مصباح فكرة بقاعدة معدنية', 'يتوهج المصباح', '''
<g class="a-ray" stroke="{A}" stroke-width="2.6" stroke-linecap="round"><path d="M32 4.5v4M13 13l3 3M51 13l-3 3M8 30h4M52 30h4"/></g>
<path d="M32 11a17 17 0 0 0-9.5 31.2c1.6 1 2.5 2.6 2.5 4.3h14c0-1.7.9-3.3 2.5-4.3A17 17 0 0 0 32 11z" fill="{D}" transform="translate(0 2.5)"/>
<path d="M32 11a17 17 0 0 0-9.5 31.2c1.6 1 2.5 2.6 2.5 4.3h14c0-1.7.9-3.3 2.5-4.3A17 17 0 0 0 32 11z" fill="{B}"/>
<path d="M28 38v-5.5q0-3.5 4-3.5t4 3.5V38" stroke="#fff" stroke-width="2" {LN}/><path d="M28.5 29.5q3.5 3 7 0" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" {LN}/>
<rect x="24.5" y="46" width="15" height="4" rx="1.6" fill="{T}"/><rect x="25.5" y="50" width="13" height="3.6" rx="1.6" fill="#6E7C99"/>
<path d="M29 54h6" stroke="#4B5875" stroke-width="2.6" stroke-linecap="round"/>
<path d="M21 22a12 12 0 0 1 9-7" {GLOSS}/>'''),

'organizer': ('blue', 'منظِّمي', 'تقويم بحلقتين ويوم مميز', 'تتقدم ورقة اليوم', '''
<rect x="9" y="14" width="46" height="40" rx="8" fill="{D}" transform="translate(0 3)"/>
<rect x="9" y="14" width="46" height="40" rx="8" fill="{P}"/>
<path d="M9 22a8 8 0 0 1 8-8h30a8 8 0 0 1 8 8v4H9z" fill="{B}"/>
<rect x="19" y="8.5" width="5.5" height="11" rx="2.75" fill="{D}"/><rect x="39.5" y="8.5" width="5.5" height="11" rx="2.75" fill="{D}"/>
<g fill="#C5D2EA"><rect x="15" y="31" width="7" height="6" rx="1.8"/><rect x="25" y="31" width="7" height="6" rx="1.8"/><rect x="15" y="41" width="7" height="6" rx="1.8"/><rect x="25" y="41" width="7" height="6" rx="1.8"/><rect x="35" y="41" width="7" height="6" rx="1.8"/><rect x="45" y="31" width="5" height="6" rx="1.8"/></g>
<g class="a-day"><rect x="35" y="30" width="9" height="8" rx="2.2" fill="{A}"/><path d="M37.3 34.2l1.8 1.8 3-3.4" stroke="#fff" stroke-width="1.6" {LN}/></g>
<path d="M14 18.5q5-2.6 12-2.6" {GLOSS}/>'''),

'library': ('gold', 'المواد المشتركة', 'رزمة كتب مرصوفة', 'يرتفع الكتاب العلوي', '''
<rect x="9" y="43" width="46" height="10" rx="2.2" fill="#7A4E0B"/>
<rect x="9" y="41" width="46" height="10" rx="2.2" fill="{D}"/><rect x="13" y="43" width="40" height="6" rx="1" fill="{P}"/>
<rect x="12" y="31" width="40" height="10" rx="2.2" fill="{B}"/><rect x="16" y="33" width="34" height="6" rx="1" fill="{P}"/>
<g class="a-top"><g transform="rotate(-7 32 25)"><rect x="15" y="20" width="35" height="10" rx="2.2" fill="#3D7BEA"/><rect x="19" y="22" width="29" height="6" rx="1" fill="{P}"/>
<rect x="15" y="20" width="3.5" height="10" fill="#1D44A3"/></g></g>
<path d="M17 41v10M20 31v10" stroke="#fff" stroke-opacity=".6" stroke-width="1.6"/>
<path d="M14 31.8q9-.6 18 0" {GLOSS}/>'''),

'revision': ('emerald', 'مراجعة أخطائي', 'بطاقة يحيط بها سهما مراجعة', 'يدور السهمان', '''
<rect x="21" y="20" width="22" height="24" rx="5" fill="#BFCBE2" transform="translate(0 2.5)"/>
<rect x="21" y="20" width="22" height="24" rx="5" fill="{P}"/>
<path d="M26.5 31.5l3.6 3.6 7.4-8" stroke="{M}" stroke-width="3" {LN}/>
<g class="a-spin"><path d="M12 33A20 20 0 0 1 46 17" stroke="{D}" stroke-width="5.4" {LN}/>
<path d="M12 33A20 20 0 0 1 46 17" stroke="{B}" stroke-width="3.6" {LN}/>
<path d="M41 11.5l8.5 2.5-4 7.6z" fill="{M}"/>
<path d="M52 31A20 20 0 0 1 18 47" stroke="{D}" stroke-width="5.4" {LN}/>
<path d="M52 31A20 20 0 0 1 18 47" stroke="{B}" stroke-width="3.6" {LN}/>
<path d="M23 52.5l-8.5-2.5 4-7.6z" fill="{M}"/></g>'''),

'flashcards': ('violet', 'البطاقات', 'بطاقات مكدسة عليها سؤال', 'تنزلق البطاقة الأمامية', '''
<rect x="15" y="12" width="32" height="38" rx="6" fill="{L}" transform="rotate(-12 31 31)"/>
<rect x="17" y="13" width="32" height="38" rx="6" fill="{D}" transform="rotate(-4 33 32)"/>
<g class="a-card"><rect x="20" y="15" width="32" height="38" rx="6" fill="{M}" transform="translate(0 2.5) rotate(6 36 34)"/>
<rect x="20" y="15" width="32" height="38" rx="6" fill="{P}" transform="rotate(6 36 34)"/>
<g transform="rotate(6 36 34)"><path d="M40.5 29.5a4.6 4.6 0 1 0-5.6 4.4c1.2.4 1.6 1.3 1.6 2.6v1.6" stroke="{M}" stroke-width="3.2" {LN}/><circle cx="36.5" cy="43" r="2" fill="{M}"/>
<path d="M25.5 21h11" stroke="#C9D4EA" stroke-width="2.2" stroke-linecap="round"/></g></g>'''),

'national': ('coral', 'الامتحان الوطني للكفاءة', 'هدف تصيبه سهم في مركزه', 'يصيب السهم الهدف', '''
<circle cx="30" cy="33" r="21" fill="{D}" transform="translate(0 3)"/>
<circle cx="30" cy="33" r="21" fill="{B}"/>
<circle cx="30" cy="33" r="15" fill="{P}"/>
<circle cx="30" cy="33" r="9.5" fill="{B}"/>
<circle cx="30" cy="33" r="4.2" fill="{A}"/>
<g class="a-arrow"><path d="M30 33l22-20" stroke="#4B5875" stroke-width="2.6" stroke-linecap="round"/>
<path d="M49 9.5l7-1.5-1.5 7-4 1-2.5-2.5z" fill="{A}"/></g>
<path d="M14.5 24a17 17 0 0 1 10-8" {GLOSS}/>'''),

'competitive': ('gold', 'الامتحان التنافسي', 'منصة تتويج ونجمة', 'تلمع النجمة', '''
<rect x="23" y="27" width="18" height="27" rx="2.5" fill="{B}"/>
<rect x="8" y="36" width="15" height="18" rx="2.5" fill="#C3D0EA"/>
<rect x="41" y="40" width="15" height="14" rx="2.5" fill="#E8B08F"/>
<path d="M23 27h18v3H23zM8 36h15v3H8zM41 40h15v3H41z" fill="#fff" fill-opacity=".5"/>
<text x="32" y="45" text-anchor="middle" font-family="IBM Plex Sans Arabic,sans-serif" font-weight="700" font-size="12" fill="#fff">١</text>
<g class="a-star"><path d="M32 6l3.6 7.3 8 1.2-5.8 5.6 1.4 8-7.2-3.8-7.2 3.8 1.4-8-5.8-5.6 8-1.2z" fill="{A}"/></g>'''),

'cv': ('blue', 'السيرة الأكاديمية', 'وثيقة بصورة شخصية وختم', 'يرتفع الختم', '''
<path d="M13 8h26l12 12v34H13z" fill="#BFCBE2" transform="translate(0 3)"/>
<path d="M13 8h26l12 12v34H13z" fill="{P}"/>
<path d="M39 8v12h12z" fill="{L}"/>
<circle cx="25" cy="22" r="6.5" fill="{B}"/>
<circle cx="25" cy="20.3" r="2.4" fill="#fff"/><path d="M20.8 26.4a4.6 4.6 0 0 1 8.4 0" fill="#fff"/>
<path d="M19 35h25M19 40.5h25M19 46h14" stroke="#B5C4DC" stroke-width="2.4" stroke-linecap="round"/>
<g class="a-seal"><circle cx="45" cy="47" r="6.5" fill="{A}"/><path d="M42.3 47l1.8 1.8 3.4-3.8" stroke="#fff" stroke-width="1.6" {LN}/></g>'''),

'career': ('coral', 'المسار المهني', 'حقيبة عمل بقفل ذهبي', 'ترتفع الحقيبة', '''
<path d="M25 18v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4" stroke="{D}" stroke-width="3.6" {LN}/>
<rect x="8" y="18" width="48" height="34" rx="7" fill="{D}" transform="translate(0 3)"/>
<rect x="8" y="18" width="48" height="34" rx="7" fill="{B}"/>
<path d="M8 32q24 9 48 0" stroke="{D}" stroke-width="2" fill="none"/>
<rect x="28" y="30" width="8" height="8" rx="2" fill="{A}"/>
<path d="M13 22.5q8-2 18-2" {GLOSS}/>'''),

'skills': ('emerald', 'المهارات', 'طبقات مهارة متراكبة', 'تنفصل الطبقات', '''
<path d="M32 38l22 8-22 9-22-9z" fill="{D}"/>
<g class="a-l2"><path d="M32 28l22 8-22 9-22-9z" fill="{M}"/><path d="M10 36v2.4l22 9 22-9V36l-22 9z" fill="{D}"/></g>
<g class="a-l3"><path d="M32 13l22 9-22 9-22-9z" fill="{B}"/><path d="M10 22v3l22 9 22-9v-3l-22 9z" fill="{D}"/>
<path d="M17 22l15-6" {GLOSS}/></g>'''),

'jobs': ('indigo', 'الوظائف', 'عدسة بحث تكشف حقيبة عمل', 'تتحرك العدسة', '''
<path d="M40 40l12 12" stroke="{D}" stroke-width="8" stroke-linecap="round"/>
<path d="M40 40l12 12" stroke="{B}" stroke-width="5" stroke-linecap="round"/>
<circle cx="27" cy="27" r="18" fill="{D}" transform="translate(0 2.5)"/>
<circle cx="27" cy="27" r="18" fill="{B}"/>
<circle cx="27" cy="27" r="13" fill="{P}"/>
<rect x="19" y="24" width="16" height="11" rx="2.5" fill="#E5664F"/><path d="M24 24v-2a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 30 22v2" stroke="#9E3220" stroke-width="1.6" fill="none"/>
<path d="M15 21a13 13 0 0 1 8-7" {GLOSS}/>'''),

'community': ('coral', 'المنتدى', 'ثلاثة زملاء متحاورين', 'يقترب الزملاء', '''
<g fill="{L}"><circle cx="15" cy="25" r="6"/><path d="M5 45a10 10 0 0 1 20 0v3H5z"/><circle cx="49" cy="25" r="6"/><path d="M39 45a10 10 0 0 1 20 0v3H39z"/></g>
<circle cx="32" cy="21" r="8.5" fill="{D}" transform="translate(0 2)"/><circle cx="32" cy="21" r="8.5" fill="{B}"/>
<path d="M18 50a14 14 0 0 1 28 0v3H18z" fill="{D}" transform="translate(0 2)"/><path d="M18 50a14 14 0 0 1 28 0v3H18z" fill="{B}"/>
<g class="a-dots"><rect x="40" y="6" width="18" height="11" rx="5" fill="{A}"/><path d="M45 11.5h.1M49 11.5h.1M53 11.5h.1" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>
<path d="M27 16a6 6 0 0 1 5-2.5" {GLOSS}/>'''),

'achievements': ('gold', 'إنجازاتي', 'كأس تتويج بنجمة', 'لمعة تعبر الكأس', '''
<path d="M17 15H10v4a8 8 0 0 0 9 8M47 15h7v4a8 8 0 0 1-9 8" stroke="{D}" stroke-width="3.2" {LN}/>
<rect x="21" y="48" width="22" height="6" rx="2" fill="#7A4E0B"/>
<rect x="24" y="43" width="16" height="6" rx="1.6" fill="{D}"/>
<path d="M29 36h6v8h-6z" fill="{D}"/>
<path d="M16 10h32v12a16 16 0 0 1-32 0z" fill="{D}" transform="translate(0 2.5)"/>
<path d="M16 10h32v12a16 16 0 0 1-32 0z" fill="{B}"/>
<path d="M32 15l2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7z" fill="#fff"/>
<clipPath id="cl-ach"><path d="M16 10h32v12a16 16 0 0 1-32 0z"/></clipPath>
<g clip-path="url(#cl-ach)"><rect class="a-shine" x="4" y="4" width="7" height="40" fill="#fff" opacity=".5" transform="skewX(-20)"/></g>
<path d="M20 13.5v8" {GLOSS}/>'''),

'profile': ('blue', 'ملفي', 'بطاقة شخصية بصورة', 'تبرز البطاقة', '''
<rect x="9" y="12" width="46" height="40" rx="9" fill="{D}" transform="translate(0 3)"/>
<rect x="9" y="12" width="46" height="40" rx="9" fill="{B}"/>
<circle cx="32" cy="27" r="8" fill="{P}"/>
<path d="M18 52a14 14 0 0 1 28 0z" fill="{P}"/>
<path d="M14 16.5q8-2.4 18-2" {GLOSS}/>'''),

'guides': ('indigo', 'التعليمات الجامعية', 'وثيقة رسمية بختم وشريط', 'يرتفع الختم', '''
<rect x="17" y="9" width="32" height="42" rx="4" fill="#C3CEE5" transform="rotate(5 33 30)"/>
<rect x="13" y="10" width="32" height="42" rx="4" fill="#BFCBE2" transform="translate(0 2.5)"/>
<rect x="13" y="10" width="32" height="42" rx="4" fill="{P}"/>
<rect x="13" y="10" width="32" height="8" rx="4" fill="{B}"/><rect x="13" y="14" width="32" height="4" fill="{B}"/>
<path d="M18 25h22M18 30.5h22M18 36h14" stroke="#B5C4DC" stroke-width="2.2" stroke-linecap="round"/>
<g class="a-seal"><path d="M38 46l-3 10 5-3 5 3-3-10z" fill="#E5664F"/><circle cx="40" cy="44" r="7" fill="{A}"/>
<circle cx="40" cy="44" r="4" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="1.3"/></g>'''),

'calculator': ('emerald', 'الحاسبات', 'حاسبة بشاشة رقمية', 'يضيء زر النتيجة', '''
<rect x="13" y="7" width="38" height="47" rx="8" fill="{D}" transform="translate(0 3)"/>
<rect x="13" y="7" width="38" height="47" rx="8" fill="{B}"/>
<rect x="18" y="12.5" width="28" height="11" rx="3" fill="#0B3B2C"/>
<path d="M33 18h9" stroke="#7FF0C6" stroke-width="2.6" stroke-linecap="round"/>
<g fill="{P}"><rect x="18" y="28" width="7.5" height="6" rx="2"/><rect x="28.3" y="28" width="7.5" height="6" rx="2"/><rect x="18" y="37" width="7.5" height="6" rx="2"/><rect x="28.3" y="37" width="7.5" height="6" rx="2"/><rect x="18" y="46" width="7.5" height="4" rx="2"/><rect x="28.3" y="46" width="7.5" height="4" rx="2"/></g>
<rect class="a-key" x="38.5" y="28" width="7.5" height="22" rx="2.4" fill="{A}"/>
<path d="M18 10.5q7-1.6 16-1.2" {GLOSS}/>'''),

'upload': ('cyan', 'أرسل ملفاتك', 'وثيقة يحللها ماسح ضوئي', 'يمسح الخط الوثيقة', '''
<path d="M12 8h24l10 10v36H12z" fill="#BFCBE2" transform="translate(0 3)"/>
<path d="M12 8h24l10 10v36H12z" fill="{P}"/>
<path d="M36 8v10h10z" fill="{L}"/>
<path d="M17 24h20M17 30h22M17 36h16M17 42h20" stroke="#B5C4DC" stroke-width="2.2" stroke-linecap="round"/>
<rect class="a-scan" x="9" y="26" width="40" height="3" rx="1.5" fill="{M}" opacity=".85"/>
<circle cx="47" cy="45" r="10" fill="{D}" transform="translate(0 2)"/><circle cx="47" cy="45" r="10" fill="{B}"/>
<path d="M47 50v-10M42.5 44l4.5-4.5 4.5 4.5" stroke="#fff" stroke-width="2.6" {LN}/>'''),

'explore': ('cyan', 'استكشف اهتماماتك', 'بوصلة بإبرة ذهبية', 'تدور الإبرة', '''
<circle cx="32" cy="31" r="22" fill="{D}" transform="translate(0 3)"/>
<circle cx="32" cy="31" r="22" fill="{B}"/>
<circle cx="32" cy="31" r="16.5" fill="{P}"/>
<path d="M32 16.5v3M32 42.5v3M17.5 31h3M43.5 31h3" stroke="{M}" stroke-width="2" stroke-linecap="round"/>
<g class="a-needle"><path d="M32 31l-4.2-2.6L39 19.5z" fill="{A}"/><path d="M32 31l4.2 2.6L25 42.5z" fill="#93A2BE"/></g>
<circle cx="32" cy="31" r="2.4" fill="{D}"/>
<path d="M15 23a18 18 0 0 1 10-9" {GLOSS}/>'''),

'paths': ('emerald', 'التعلم المستمر', 'طريق متعرج إلى راية', 'ترتفع الراية', '''
<path d="M8 47q12-8 26-4t22-6v14H8z" fill="{L}" opacity=".55"/>
<path d="M14 52c14 0 22-4 22-11S22 34 22 27s8-10 20-10" stroke="#34415E" stroke-width="10" {LN}/>
<path d="M14 50c14 0 22-4 22-11S22 32 22 25s8-10 20-10" stroke="#6A7999" stroke-width="8.5" {LN}/>
<path d="M14 50c14 0 22-4 22-11S22 32 22 25s8-10 20-10" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 4" {LN}/>
<circle cx="13" cy="50" r="4.4" fill="{B}" stroke="#fff" stroke-width="1.6"/><circle cx="29" cy="32" r="3" fill="{B}" stroke="#fff" stroke-width="1.4"/>
<g class="a-flag"><path d="M44 15V3" stroke="#4B5875" stroke-width="2.2" stroke-linecap="round"/><path d="M44 3.5h11l-3 3.5 3 3.5H44z" fill="{A}"/></g>'''),

'quality': ('gold', 'الجودة والمزامنة', 'درع بأعمدة قياس وعلامة اعتماد', 'ترتفع أعمدة القياس', '''
<path d="M32 7l20 7v14c0 12-8.5 21.5-20 25.5C20.5 49.5 12 40 12 28V14z" fill="{D}" transform="translate(0 3)"/>
<path d="M32 7l20 7v14c0 12-8.5 21.5-20 25.5C20.5 49.5 12 40 12 28V14z" fill="{B}"/>
<g class="a-bar"><rect x="21.5" y="30" width="5.5" height="11" rx="1.6" fill="#fff"/></g><g class="a-bar"><rect x="29.3" y="24" width="5.5" height="17" rx="1.6" fill="#fff"/></g><g class="a-bar"><rect x="37" y="19" width="5.5" height="22" rx="1.6" fill="#fff"/></g>
<path d="M16 15.5l15-5.3" {GLOSS}/>'''),

'specialties': ('violet', 'فهرس التخصصات', 'شبكة تخصصات متفرعة من مركز', 'تتوهج العقد', '''
<g stroke="{D}" stroke-width="2.4" stroke-linecap="round"><path d="M32 32L14 16M32 32L50 16M32 32L13 47M32 32L51 47"/></g>
<g class="a-nodes"><circle cx="14" cy="16" r="6.5" fill="#3D7BEA"/><circle cx="50" cy="16" r="6.5" fill="#17A673"/><circle cx="13" cy="47" r="6.5" fill="#E5664F"/><circle cx="51" cy="47" r="6.5" fill="{A}"/></g>
<circle cx="32" cy="32" r="11" fill="{D}" transform="translate(0 2.5)"/><circle cx="32" cy="32" r="11" fill="{B}"/>
<circle cx="32" cy="32" r="4" fill="#fff"/>
<path d="M25 28a8 8 0 0 1 5-4.5" {GLOSS}/>'''),

'life': ('indigo', 'مرحلتي', 'درجات صاعدة تنتهي براية', 'ترتفع الراية', '''
<rect x="8" y="42" width="14" height="12" rx="2" fill="{D}"/><rect x="8" y="40" width="14" height="4" rx="1.5" fill="{L}"/>
<rect x="22" y="31" width="14" height="23" rx="2" fill="{M}"/><rect x="22" y="29" width="14" height="4" rx="1.5" fill="{L}"/>
<rect x="36" y="20" width="14" height="34" rx="2" fill="{B}"/><rect x="36" y="18" width="14" height="4" rx="1.5" fill="#fff" fill-opacity=".7"/>
<g class="a-flag"><path d="M43 18V5" stroke="#4B5875" stroke-width="2.2" stroke-linecap="round"/><path d="M43 5.5h11l-3 3.5 3 3.5H43z" fill="{A}"/></g>'''),

'interview': ('coral', 'التدريب على المقابلة', 'لاقط صوت على حامل', 'تنبض موجات الصوت', '''
<path d="M17 28a15 15 0 0 0 30 0" stroke="{D}" stroke-width="3.2" {LN}/>
<path d="M32 43v8M24 53h16" stroke="{D}" stroke-width="3.6" stroke-linecap="round"/>
<rect x="23" y="7" width="18" height="30" rx="9" fill="{D}" transform="translate(0 2.5)"/>
<rect x="23" y="7" width="18" height="30" rx="9" fill="{B}"/>
<path d="M27 16h10M27 21h10M27 26h10" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linecap="round"/>
<g class="a-wave" stroke="{A}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M10 17q-3 5 0 10M54 17q3 5 0 10"/></g>
<path d="M26.5 11.5v6" {GLOSS}/>'''),
}

ART.update({'code': ('violet', 'الحاسوب والبرمجة', 'حاسوب محمول على شاشته رمز برمجي', 'يومض المؤشر', '''
<path d="M4 47h56l-4 6H8z" fill="{D}"/><path d="M4 47h56v2H4z" fill="#C3CEE5"/>
<rect x="10" y="12" width="44" height="33" rx="5" fill="{D}" transform="translate(0 2)"/>
<rect x="10" y="12" width="44" height="33" rx="5" fill="{B}"/>
<rect x="14" y="16" width="36" height="25" rx="2.5" fill="#17123F"/>
<path d="M24 24l-5 4.5 5 4.5M40 24l5 4.5-5 4.5M35 22l-6 13" stroke="#7DF0FF" stroke-width="2.4" {LN}/>
<rect class="a-key" x="30" y="37" width="6" height="2" rx="1" fill="{A}"/>
<path d="M15 14.5h14" {GLOSS}/>'''),
'pen': ('gold', 'اللغة العربية والآداب', 'دواة وقلم بخط عربي', 'يكتب القلم', '''
<rect x="14" y="40" width="24" height="14" rx="4" fill="#2B3592"/><rect x="16" y="36" width="20" height="7" rx="2.5" fill="#5B6BD8"/>
<path d="M21 36q5-3 10 0" stroke="#fff" stroke-opacity=".5" stroke-width="1.4" fill="none"/>
<g class="a-tilt"><path d="M33 39L52 8l4 2.5-17.5 31.5z" fill="{D}" transform="translate(1 1)"/><path d="M33 39L52 8l4 2.5-17.5 31.5z" fill="{B}"/>
<path d="M33 39l5.5 3-4.5 4z" fill="#3A2A0A"/><path d="M50.5 11l4 2.4" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></g>
<path d="M40 52q6-4 10-1t10-2" stroke="{M}" stroke-width="2" {LN}/>'''),
'medical': ('coral', 'العلوم الطبية', 'قلب بنبض وسماعة طبية', 'ينبض الخط', '''
<path d="M32 53S9 40 9 24a11.5 11.5 0 0 1 23-4 11.5 11.5 0 0 1 23 4c0 16-23 29-23 29z" fill="{D}" transform="translate(0 2.5)"/>
<path d="M32 53S9 40 9 24a11.5 11.5 0 0 1 23-4 11.5 11.5 0 0 1 23 4c0 16-23 29-23 29z" fill="{B}"/>
<path class="a-wave" d="M13 30h10l3-6 5 12 4-9 2 3h14" stroke="#fff" stroke-width="2.6" {LN}/>
<path d="M14 20a9 9 0 0 1 9-7" {GLOSS}/>'''),
'bio': ('emerald', 'العلوم الحياتية', 'شريط وراثي مزدوج', 'يلتف الشريط', '''
<g class="a-spin"><path d="M22 6c0 13 20 13 20 26S22 45 22 58" stroke="{D}" stroke-width="6" {LN}/><path d="M42 6c0 13-20 13-20 26s20 13 20 26" stroke="{B}" stroke-width="6" {LN}/>
<path d="M22 6c0 13 20 13 20 26S22 45 22 58" stroke="{B}" stroke-width="4" {LN}/>
<g stroke="{A}" stroke-width="2.4" stroke-linecap="round"><path d="M25 13h14M27 20h10M27 44h10M25 51h14"/></g></g>'''),
'flask': ('cyan', 'الكيمياء والمختبرات', 'دورق فيه سائل وفقاعات', 'تصعد الفقاعات', '''
<path d="M25 7h14M27 7v15L12 48a5 5 0 0 0 4.4 7.5h31.2A5 5 0 0 0 52 48L37 22V7" fill="#E4ECF8" stroke="#BFCBE2" stroke-width="2" transform="translate(0 2)"/>
<path d="M27 7v15L12 48a5 5 0 0 0 4.4 7.5h31.2A5 5 0 0 0 52 48L37 22V7z" fill="{P}"/>
<path d="M18.5 38h27L52 48a5 5 0 0 1-4.4 7.5H16.4A5 5 0 0 1 12 48z" fill="{B}"/>
<rect x="24" y="4" width="16" height="5" rx="2.5" fill="{D}"/>
<g class="a-top" fill="#fff"><circle cx="27" cy="46" r="2.2"/><circle cx="35" cy="43" r="1.6"/><circle cx="38" cy="49" r="2.6"/></g>
<path d="M29.5 12v10" {GLOSS}/>'''),
'engineering': ('indigo', 'الهندسة', 'مسطرة زاوية وفرجار', 'ينفتح الفرجار', '''
<path d="M8 54V14l40 40z" fill="{D}" transform="translate(0 2)"/><path d="M8 54V14l40 40z" fill="{B}"/><path d="M15 47V31l16 16z" fill="#E7ECF7"/>
<path d="M11 22h4M11 30h3M11 38h4M11 46h3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>
<g class="a-tilt"><path d="M44 10l-9 30M44 10l9 30" stroke="#4B5875" stroke-width="3" stroke-linecap="round"/><circle cx="44" cy="9" r="4" fill="{A}"/></g>'''),
'circuit': ('blue', 'الكهرباء والإلكترونيات', 'رقاقة إلكترونية ببرق ذهبي', 'يضيء البرق', '''
<g stroke="{D}" stroke-width="2.6" stroke-linecap="round"><path d="M20 8v8M32 8v8M44 8v8M20 48v8M32 48v8M44 48v8M8 20h8M8 32h8M8 44h8M48 20h8M48 32h8M48 44h8"/></g>
<rect x="14" y="14" width="36" height="36" rx="7" fill="{D}" transform="translate(0 2.5)"/><rect x="14" y="14" width="36" height="36" rx="7" fill="{B}"/>
<path class="a-key" d="M35 19L24 34h7l-2 11 11-15h-7z" fill="{A}"/>
<path d="M18 18.5q6-1.6 14-1.2" {GLOSS}/>'''),
'earth': ('emerald', 'علوم الأرض والزراعة', 'كرة أرضية تنمو منها نبتة', 'تميل النبتة', '''
<circle cx="32" cy="36" r="19" fill="{D}" transform="translate(0 2.5)"/><circle cx="32" cy="36" r="19" fill="#3D7BEA"/>
<path d="M17 30q6-5 11 0t4 9-9 4-6-13zM36 22q8 1 11 8t-5 7-7-6 1-9zM36 47q5-3 9-1" fill="{B}"/>
<g class="a-tilt"><path d="M32 17V7" stroke="#0A6747" stroke-width="2.4" stroke-linecap="round"/><path d="M32 11q-9-2-11 4 9 2 11-4zM32 9q8-4 12 1-8 4-12-1z" fill="{M}"/></g>
<path d="M18 30a15 15 0 0 1 6-8" {GLOSS}/>'''),
'scale': ('indigo', 'القانون والعلوم الإسلامية', 'ميزان عدل بكفتين ذهبيتين', 'يتأرجح الميزان', '''
<rect x="20" y="50" width="24" height="5" rx="2" fill="{D}"/><path d="M32 14v36" stroke="{B}" stroke-width="4" stroke-linecap="round"/>
<g class="a-swing" style="transform-origin:32px 14px"><path d="M10 18h44" stroke="{D}" stroke-width="3.4" stroke-linecap="round"/>
<path d="M13 18l-6 15M13 18l6 15M51 18l-6 15M51 18l6 15" stroke="#7D8BA8" stroke-width="1.4"/>
<path d="M5 33h16a8 5 0 0 1-16 0zM43 33h16a8 5 0 0 1-16 0z" fill="{A}"/></g>
<circle cx="32" cy="12" r="4" fill="{A}"/>'''),
'ledger': ('emerald', 'الإدارة والاقتصاد', 'سجل مالي بمنحنى نمو وعملة', 'يرتفع المنحنى', '''
<rect x="10" y="10" width="38" height="44" rx="6" fill="{D}" transform="translate(0 3)"/><rect x="10" y="10" width="38" height="44" rx="6" fill="{P}"/>
<rect x="10" y="10" width="7" height="44" rx="3" fill="{B}"/>
<path d="M22 20h20M22 26h14" stroke="#B5C4DC" stroke-width="2.2" stroke-linecap="round"/>
<path class="a-bar" d="M22 45l6-7 5 4 9-11" stroke="{M}" stroke-width="3" {LN}/>
<circle cx="47" cy="45" r="9" fill="{A}"/><path d="M47 40v10M44.5 42.5h4a1.8 1.8 0 0 1 0 3.5h-3a1.8 1.8 0 0 0 0 3.5h4" stroke="#7A4E0B" stroke-width="1.6" {LN}/>'''),
'shield': ('blue', 'الأمن السيبراني', 'درع بقفل رقمي', 'ينغلق القفل', '''
<path d="M32 6l21 7.5v14c0 12.5-9 22-21 26.5C20 49.5 11 40 11 27.5v-14z" fill="{D}" transform="translate(0 3)"/>
<path d="M32 6l21 7.5v14c0 12.5-9 22-21 26.5C20 49.5 11 40 11 27.5v-14z" fill="{B}"/>
<rect x="23" y="27" width="18" height="14" rx="3" fill="{P}"/><path class="a-top" d="M26.5 27v-3.5a5.5 5.5 0 0 1 11 0V27" stroke="#fff" stroke-width="2.8" fill="none"/>
<circle cx="32" cy="33.5" r="2.2" fill="{D}"/><path d="M32 35v2.6" stroke="{D}" stroke-width="2" stroke-linecap="round"/>
<path d="M15 15l16-6" {GLOSS}/>'''),
})

def render(name):
    tone, title, meaning, motion, body = ART[name]
    l, m, d = TONES[tone]
    body = body.replace('{LN}', LN).replace('{GLOSS}', GLOSS)
    body = (body.replace('{B}', f'url(#ab-{tone})').replace('{D}', d).replace('{M}', m).replace('{L}', l)
                .replace('{P}', 'url(#a-pp)').replace('{A}', 'url(#a-au)').replace('{G}', 'url(#a-gl)').replace('{T}', 'url(#a-mt)'))
    body = body.replace('id="cl-ach"', 'id="cl-ach"')  # معرّف ثابت؛ الأيقونة نفسها قد تتكرر والقص متطابق
    body = re.sub(r'\s*\n\s*', '', body)
    rx = 21
    return SH.format(rx=rx) + body

def main():
    out = {k: render(k) for k in ART}
    meta = {k: {'tone': v[0], 'title': v[1]} for k, v in ART.items()}
    js = ('// مُولَّد آليًّا من tools/icons/build_art.py — لا تعدّله يدويًّا\n'
          f'export const ART_DEFS = {json.dumps(DEFS, ensure_ascii=False)};\n'
          f'export const ART = {json.dumps(out, ensure_ascii=False)};\n'
          f'export const ART_META = {json.dumps(meta, ensure_ascii=False)};\n')
    open(os.path.join(ROOT, 'assets/js/art.js'), 'w').write(js)
    svgdir = os.path.join(ROOT, 'assets/icons/svg'); os.makedirs(svgdir, exist_ok=True)
    for k, s in out.items():
        open(os.path.join(svgdir, f'{k}.svg'), 'w').write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="{ART[k][1]}"><defs>{DEFS}</defs>{s}</svg>\n')
    lines = ['# سجل أصول الأيقونات في «المعيد»', '',
             'رسوم أصلية أُنشئت لـ«المعيد» بالشيفرة، على شبكة 64×64، ومصدرها الوحيد `tools/icons/build_art.py`.',
             'لا صور خارجية ولا حزم أيقونات من طرف ثالث. أعد التوليد بالأمر: `python3 tools/icons/build_art.py`.', '',
             '## المادة المشتركة', '',
             '- ظل تماس بيضاوي أسفل كل أيقونة.',
             '- جسم بتدرج من الدرجة الفاتحة إلى العميقة، وجانب بارز بالدرجة العميقة يعطي العمق.',
             '- ورق أبيض مائل إلى الزرقة للوثائق والصفحات، ولمسة ذهبية واحدة في أغلب الأيقونات.',
             '- لمعة علوية رفيعة، وتفاصيل داخلية بالدرجة العميقة حتى لا تمحوها الإضاءة في الوضع الفاتح.', '',
             '## الدرجات', '']
    for t, (l, m, d) in TONES.items():
        lines.append(f'- {t}: فاتح {l}، أوسط {m}، عميق {d}')
    lines += ['', '## الأيقونات', '']
    for k, (tone, title, meaning, motion, _) in ART.items():
        lines.append(f'- `{k}` ({tone}): {title}. الرمز: {meaning}. الحركة عند التفاعل: {motion}. الملف: `assets/icons/svg/{k}.svg`')
    lines += ['', '## الأيقونات الوظيفية', '',
              'أيقونات التنقل والأيقونات الصغيرة خطية بسيطة في `assets/js/icons.js` (شبكة 24×24، خط 1.75)، وتُستعمل حيث يكون الحجم أقل من 32 بكسل.',
              'أيقونات الكليات والتخصصات العلمية (طب، أحياء، هندسة...) تُعرض رمزًا خطيًّا مضيئًا داخل البلاطة نفسها، فتبقى من العائلة ذاتها.']
    open(os.path.join(ROOT, 'assets/icons/REGISTRY.md'), 'w').write('\n'.join(lines) + '\n')
    print(len(out), 'icons;', len(js) // 1024, 'KB')

if __name__ == '__main__':
    main()
