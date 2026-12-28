// «المعيد» — منظومة الأيقونات: رسم أصلي على شبكة 24×24، خط 1.75، زوايا مدوّرة، وطبقة ثنائية اللون.
import { art, iconArt } from './brand.js?v=1798450995';
// كل أيقونة: طبقة تعبئة شفافة (.d) + خطوط (.s). اللون من متغير --ic في الحاوية.
const P = {
  back: '<path class="s" d="M9.500 5.500L16 12l-6.500 6.500"/>',
  copy: '<path class="d" d="M8 8h11v12H8z"/><path class="s" d="M9.500 8h8A1.500 1.500 0 0 1 19 9.500v9a1.500 1.500 0 0 1-1.500 1.500h-8A1.500 1.500 0 0 1 8 18.500v-9A1.500 1.500 0 0 1 9.500 8zM5 15.500V6a2 2 0 0 1 2-2h8"/>',
  list: '<path class="s" d="M9 6.500h11M9 12h11M9 17.500h11M4.500 6.500h.01M4.500 12h.01M4.500 17.500h.01"/>',
  network: '<path class="d" d="M12 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM19 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/><path class="s" d="M12 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM5 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM19 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM12 7.5V12M5 16v-1.5A2.5 2.5 0 0 1 7.5 12h9a2.5 2.5 0 0 1 2.5 2.5V16"/>',
  bookmark: '<path class="d" d="M6.5 3.5h11v17L12 16.5l-5.5 4z"/><path class="s" d="M6.5 3.5h11v17L12 16.5l-5.5 4z"/>',
  curriculum: '<path class="d" d="M3 5.5c3-1.2 6-1.2 9 .8v13c-3-2-6-2-9-.8z"/><path class="s" d="M12 6.3c3-2 6-2 9-.8v13c-3-1.2-6-1.2-9 .8M12 6.3c-3-2-6-2-9-.8v13c3-1.2 6-1.2 9 .8M12 6.3v13"/>',
  tutor: '<path class="d" d="M4 11a8 7 0 0 1 16 0v1a8 7 0 0 1-16 0z"/><path class="s" d="M4 11.5a8 7 0 0 1 16 0a8 7 0 0 1-12.6 5.7L4 19l1-3.4A6.6 6.6 0 0 1 4 11.5z"/><path class="s" d="M12 7.6l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z"/>',
  exam: '<path class="d" d="M6 4h12v17H6z"/><path class="s" d="M9 4h6v2.5H9zM9 4.5H6.5A1.5 1.5 0 0 0 5 6v13.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V6A1.5 1.5 0 0 0 17.5 4.5H15M8.5 13.5l2.2 2.2 4.8-5"/>',
  progress: '<path class="d" d="M4 20V14l4-3 4 3 7-7v13z"/><path class="s" d="M4 20h16M4 14l4-3 4 3 7-7M15 7h4v4"/>',
  directory: '<path class="d" d="M4 9h16v10H4z"/><path class="s" d="M3 9l9-5 9 5M4.5 9v10M19.5 9v10M3 19.5h18M8 12v4.5M12 12v4.5M16 12v4.5"/>',
  translator: '<path class="d" d="M3 5h10v9H3z"/><path class="s" d="M3.5 5h9a.5.5 0 0 1 .5.5v8a.5.5 0 0 1-.5.5H8l-3 2.5V14H3.5a.5.5 0 0 1-.5-.5v-8a.5.5 0 0 1 .5-.5zM6 11.5l2-5 2 5M6.8 9.8h2.4"/><path class="s" d="M15 9h5.5a.5.5 0 0 1 .5.5v8a.5.5 0 0 1-.5.5H19v2.5L16 18h-3.5a.5.5 0 0 1-.5-.5V16M17.8 11.5c.6 1.6.3 3.3-1.6 4.2"/>',
  organizer: '<path class="d" d="M4 9h16v11H4z"/><path class="s" d="M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5zM4 9.5h16M8.5 3v4M15.5 3v4M8 13h2M14 13h2M8 16.5h2"/>',
  library: '<path class="d" d="M5 4h4v16H5zM15.5 5.5l3.4-1 3 14.8-3.4 1z"/><path class="s" d="M5 4h4v16H5zM10 6h4v14h-4zM15.5 5.5l3.4-1 3 14.8-3.4 1zM5 8h4M10 9h4"/>',
  flashcards: '<path class="d" d="M7 7h12v12H7z"/><path class="s" d="M8.5 7h10A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 7 17.5v-9A1.5 1.5 0 0 1 8.5 7zM4 15.5V6a2 2 0 0 1 2-2h10M10.5 11.5h6M10.5 14.5h4"/>',
  revision: '<path class="d" d="M12 5a7 7 0 1 1-7 7"/><path class="s" d="M5 12a7 7 0 1 0 2.2-5.1M5 4.5V8h3.5M12 8.5V12l2.5 2"/>',
  project: '<path class="d" d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path class="s" d="M2.5 9.5L12 5l9.5 4.5L12 14zM6.5 11.5v4.2c1.5 1.5 3.4 2.3 5.5 2.3s4-.8 5.5-2.3v-4.2M21.5 9.5v5"/>',
  research: '<path class="d" d="M9 4l5 2.8-3.5 6-5-2.8z"/><path class="s" d="M9 4l5 2.8-3.5 6-5-2.8zM11.5 2.6l-.8 1.4M8.8 11.5l-1 1.7M14 10c2.8.5 4.5 2.7 4.5 5.5a5 5 0 0 1-1.4 3.5M4 21h16M7 18h8"/>',
  postgrad: '<path class="d" d="M5 4h11v16H5z"/><path class="s" d="M6.5 4H16a1.5 1.5 0 0 1 1.5 1.5V12M5 5.5A1.5 1.5 0 0 1 6.5 4M5 5.5V18.5A1.5 1.5 0 0 0 6.5 20H13M8 8h6M8 11h6M8 14h3"/><circle class="s" cx="17" cy="16.5" r="2.8"/><path class="s" d="M15.6 19v2.5l1.4-.8 1.4.8V19"/>',
  national: '<circle class="d" cx="12" cy="12" r="8.5"/><circle class="s" cx="12" cy="12" r="8.5"/><circle class="s" cx="12" cy="12" r="5"/><circle class="s" cx="12" cy="12" r="1.4"/><path class="s" d="M12 12l6.5-6.5M16 5.5h2.5V8"/>',
  competitive: '<path class="d" d="M8.5 13h7v8h-7z"/><path class="s" d="M3 21h18M8.5 21v-8h7v8M3.5 21v-5h5M15.5 17.5h5V21M12 3.5l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3z"/>',
  career: '<path class="d" d="M3.5 8h17v11h-17z"/><path class="s" d="M5 8h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 8zM9 8V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v2M3.5 13h17M11 12h2v2.5h-2z"/>',
  cv: '<path class="d" d="M5 3.5h10l4 4V20.5H5z"/><path class="s" d="M5 3.5h10l4 4v13H5zM15 3.5V7.5h4"/><circle class="s" cx="10" cy="10.5" r="2"/><path class="s" d="M7 15.5c.6-1.5 1.8-2.3 3-2.3s2.4.8 3 2.3M8 18.5h8"/>',
  skills: '<path class="d" d="M12 3l8.5 4.5L12 12 3.5 7.5z"/><path class="s" d="M12 3l8.5 4.5L12 12 3.5 7.5zM3.5 12L12 16.5l8.5-4.5M3.5 16.5L12 21l8.5-4.5"/>',
  jobs: '<circle class="d" cx="10.5" cy="10.5" r="6"/><circle class="s" cx="10.5" cy="10.5" r="6"/><path class="s" d="M15 15l5.5 5.5M8 10h5M8.5 10V8.8A1 1 0 0 1 9.5 8h2a1 1 0 0 1 1 1V10M7.5 10h6v3.5h-6z"/>',
  community: '<path class="d" d="M3 5h11v8H3z"/><path class="s" d="M4.5 4.5h8A1.5 1.5 0 0 1 14 6v5.5A1.5 1.5 0 0 1 12.5 13H8l-3 2.5V13h-.5A1.5 1.5 0 0 1 3 11.5V6a1.5 1.5 0 0 1 1.5-1.5zM16.5 9h3A1.5 1.5 0 0 1 21 10.5V16a1.5 1.5 0 0 1-1.5 1.5H19V20l-3-2.5h-3.5A1.5 1.5 0 0 1 11 16v-.5"/>',
  achievements: '<path class="d" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path class="s" d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4.5v1.5A3 3 0 0 0 7.5 10.5M17 6h2.5v1.5a3 3 0 0 1-3 3M12 14v3.5M8.5 21h7M9.5 17.5h5v3.5h-5z"/>',
  profile: '<circle class="d" cx="12" cy="8.5" r="4"/><circle class="s" cx="12" cy="8.5" r="4"/><path class="s" d="M4.5 20.5c1.2-3.6 4.2-5.5 7.5-5.5s6.3 1.9 7.5 5.5"/>',
  calculator: '<path class="d" d="M5.5 3h13v18h-13z"/><path class="s" d="M7 3h10a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 17 21H7a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 7 3zM8.5 6h7v3h-7zM8.5 12.5h1M11.5 12.5h1M14.5 12.5h1M8.5 15.5h1M11.5 15.5h1M14.5 15.5v3M8.5 18.5h4"/>',
  guides: '<path class="d" d="M6 3.5h12v17H6z"/><path class="s" d="M7.5 3.5h9A1.5 1.5 0 0 1 18 5v14a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1.5-1.5zM9 8h6M9 11h6M9 14h3"/><circle class="s" cx="15" cy="16" r="1.8"/>',
  explore: '<circle class="d" cx="12" cy="12" r="8.5"/><circle class="s" cx="12" cy="12" r="8.5"/><path class="s" d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  paths: '<path class="d" d="M5 6.5a2.5 2.5 0 1 1 0 .01M19 17.5a2.5 2.5 0 1 1 0 .01"/><circle class="s" cx="5.5" cy="6" r="2.2"/><circle class="s" cx="18.5" cy="18" r="2.2"/><path class="s" d="M7.7 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h7.3"/>',
  quality: '<path class="d" d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path class="s" d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6zM8.5 15v-2M12 15v-5M15.5 15v-3.5"/>',
  upload: '<path class="d" d="M4 15h16v5H4z"/><path class="s" d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15M12 15V4M7.5 8.5L12 4l4.5 4.5"/>',
  interview: '<rect class="d" x="9" y="3" width="6" height="11" rx="3"/><rect class="s" x="9" y="3" width="6" height="11" rx="3"/><path class="s" d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
  home: '<path class="d" d="M5 10.5L12 4.5l7 6V20H5z"/><path class="s" d="M3.5 11.5L12 4.5l8.5 7M5.5 10v10h13V10M10 20v-5h4v5"/>',
  menu: '<path class="s" d="M4 7h16M4 12h16M4 17h10"/>',
  speak: '<path class="d" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="s" d="M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  close: '<path class="s" d="M6 6l12 12M18 6L6 18"/>',
  shield: '<path class="d" d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path class="s" d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6zM9 12l2.2 2.2L15.5 10"/>',
  medical: '<path class="d" d="M12 20.5s-8-4.8-8-10.4A4.4 4.4 0 0 1 12 7.7a4.4 4.4 0 0 1 8 2.4c0 5.6-8 10.4-8 10.4z"/><path class="s" d="M12 20.5s-8-4.8-8-10.4A4.4 4.4 0 0 1 12 7.7a4.4 4.4 0 0 1 8 2.4c0 5.6-8 10.4-8 10.4zM12 10.5v5M9.5 13h5"/>',
  bio: '<path class="d" d="M8 3c0 6 8 6 8 12s-8 6-8 6"/><path class="s" d="M8 3c0 6 8 6 8 9s-8 3-8 9M16 3c0 6-8 6-8 9s8 3 8 9M9 6.5h6M9.5 17.5h5M10.5 9.5h3M10.5 14.5h3"/>',
  flask: '<path class="d" d="M6 19l4-7h4l4 7z"/><path class="s" d="M9.5 3.5h5M10.5 3.5v6L5 19a1.3 1.3 0 0 0 1.1 2h11.8A1.3 1.3 0 0 0 19 19l-5.5-9.5v-6M7.8 14.5h8.4"/>',
  circuit: '<path class="d" d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/><path class="s" d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  code: '<path class="d" d="M3.5 5h17v14h-17z"/><path class="s" d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5zM8.5 10l-2 2 2 2M15.5 10l2 2-2 2M13 9l-2 6"/>',
  engineering: '<path class="d" d="M12 4l7.5 15h-15z"/><path class="s" d="M12 3.5v2.5M12 6l-6.5 14M12 6l6.5 14M8 14.5h8"/><circle class="s" cx="12" cy="6" r="1.6"/>',
  earth: '<circle class="d" cx="12" cy="12" r="8.5"/><circle class="s" cx="12" cy="12" r="8.5"/><path class="s" d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5M12 3.5C9.6 5.9 8.5 8.8 8.5 12s1.1 6.1 3.5 8.5"/>',
  scale: '<path class="d" d="M3 13.5l3-6 3 6a3 3 0 0 1-6 0zM15 13.5l3-6 3 6a3 3 0 0 1-6 0z"/><path class="s" d="M12 3.5V20M7.5 20.5h9M5 6.5h14M3 13.5l3-6 3 6a3 3 0 0 1-6 0zM15 13.5l3-6 3 6a3 3 0 0 1-6 0z"/>',
  ledger: '<path class="d" d="M4 4h16v16H4z"/><path class="s" d="M5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4zM7.5 16l3-3.5 2.5 2 3.5-5"/>',
  pen: '<path class="d" d="M15 4.5l4.5 4.5L9 19.5H4.5V15z"/><path class="s" d="M15 4.5l4.5 4.5L9 19.5H4.5V15zM12.5 7l4.5 4.5"/>',
  search: '<circle class="s" cx="11" cy="11" r="6.5"/><path class="s" d="M16 16l4.5 4.5"/>',
  theme: '<path class="d" d="M12 3.5a8.5 8.5 0 1 0 8.4 9.8A6.5 6.5 0 0 1 12 3.5z"/><path class="s" d="M12 3.5a8.5 8.5 0 1 0 8.4 9.8A6.5 6.5 0 0 1 12 3.5z"/>',
  spark: '<path class="d" d="M12 3l2 5.5L19.5 10.5 14 12.5 12 18l-2-5.5L4.5 10.5 10 8.5z"/><path class="s" d="M12 3l2 5.5 5.5 2-5.5 2L12 18l-2-5.5-5.5-2 5.5-2zM18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
};
// الدرجات اللونية للخدمات (تُعرَّف قيمها في design.css)
const TONE = { curriculum: 'blue', tutor: 'violet', exam: 'emerald', progress: 'cyan', directory: 'navy', translator: 'cyan', organizer: 'blue', library: 'gold', flashcards: 'violet', revision: 'emerald', project: 'gold', research: 'cyan', postgrad: 'violet', national: 'coral', competitive: 'gold', career: 'coral', cv: 'coral', skills: 'emerald', jobs: 'coral', community: 'blue', achievements: 'gold', profile: 'navy', calculator: 'emerald', guides: 'navy', explore: 'cyan', paths: 'emerald', quality: 'gold', upload: 'blue', interview: 'coral', shield: 'violet', medical: 'coral', bio: 'emerald', flask: 'cyan', circuit: 'gold', code: 'violet', engineering: 'blue', earth: 'emerald', scale: 'navy', ledger: 'gold', pen: 'violet', spark: 'violet', home: 'gold' };
// خريطة الرموز التعبيرية القديمة إلى الأيقونات (تُطبَّق تلقائيًّا على .tile-icon بعد كل عرض)
const EMO = {
  '📚': 'curriculum', '📘': 'curriculum', '📖': 'curriculum', '📒': 'ledger', '🤖': 'tutor', '🎓': 'project', '📈': 'progress', '📝': 'exam', '📋': 'exam',
  '🔤': 'translator', '🧮': 'calculator', '🎯': 'national', '📜': 'guides', '🏛': 'directory', '💬': 'community', '🗓': 'organizer', '📅': 'organizer',
  '🔬': 'research', '💼': 'career', '🔎': 'explore', '🔍': 'explore', '🧭': 'explore', '🧩': 'paths', '📊': 'quality', '📤': 'upload', '🛡': 'shield',
  '🏆': 'achievements', '🎤': 'interview', '🏢': 'career', '🧪': 'flask', '⚗': 'flask', '🌡': 'flask', '☢': 'flask',
  '🩺': 'medical', '💊': 'medical', '💓': 'medical', '🦷': 'medical', '🧫': 'bio', '🧬': 'bio', '🦠': 'bio', '🪱': 'bio',
  '⚡': 'circuit', '🔋': 'circuit', '🔊': 'circuit', '📡': 'circuit', '📶': 'circuit', '💻': 'code', '🖥': 'code', '📲': 'code', '🐍': 'code', '🔣': 'code', '🗂': 'code', '🕸': 'code',
  '📐': 'engineering', '📏': 'engineering', '🏗': 'engineering', '🏭': 'engineering', '🪨': 'engineering',
  '🌾': 'earth', '🌿': 'earth', '🍃': 'earth', '🌊': 'earth', '🌫': 'earth', '🛰': 'earth', '🗺': 'earth', '⚖': 'scale', '🕊': 'scale',
  '💹': 'ledger', '✒': 'pen', '🖼': 'pen', '🔁': 'revision', '🔀': 'explore', '⏸': 'organizer', 'abc': 'translator',
};
let sprite = false;
function ensureSprite() {
  if (sprite) return; sprite = true;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  // الأنماط تُكتب في الشكل نفسه: أنماط الصفحة لا تعبر إلى ظل عنصر <use>
  // المتغيرات المخصصة تعبر بالوراثة، فتتحكم طبقات الأيقونة المجسمة في اللون والتعبئة
  const paint = v => v.replace(/class="s"/g, 'style="fill:none;stroke:var(--i-stroke,currentColor);stroke-width:var(--i-sw,1.75);stroke-linecap:round;stroke-linejoin:round"').replace(/class="d"/g, 'style="fill:var(--i-fill,currentColor);fill-opacity:var(--i-fo,.2);stroke:none"');
  s.innerHTML = '<defs><linearGradient id="ig-face" gradientUnits="userSpaceOnUse" x1="4" y1="2" x2="18" y2="23"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#F4F7FF"/><stop offset="1" stop-color="#D9E3FF"/></linearGradient></defs>' + Object.entries(P).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${paint(v)}</symbol>`).join('');
  document.body.prepend(s);
}
export const icon = (name, cls = 'ic') => {
  ensureSprite(); const h = `#i-${P[name] ? name : ({ specialties: 'directory', life: 'profile' })[name] || 'curriculum'}`;
  // ic3: أيقونة مجسمة من طبقتين، ظل بارز تحت وجه زجاجي مضيء
  if (/\bic3\b/.test(cls)) return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use class="l-sh" href="${h}" width="24" height="24"/><use class="l-face" href="${h}" width="24" height="24"/></svg>`;
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="${h}"/></svg>`;
};
export const tone = name => ({ navy: 'indigo' })[TONE[name]] || TONE[name] || 'blue';
// اسم الأيقونة من الرمز التعبيري القديم المحفوظ في بيانات المقررات
export const iconName = raw => { raw = String(raw || '').trim().replace(/\uFE0F/g, ''); return P[raw] ? raw : EMO[raw] || EMO[[...raw][0]] || 'curriculum'; };
export function upgradeIcons(root = document) {
  ensureSprite();
  // عناوين اللوحات: أيقونة صغيرة من العائلة نفسها قبل العنوان
  root.querySelectorAll('[data-hicon]:not([data-ic])').forEach(h => { h.dataset.ic = 1; h.insertAdjacentHTML('afterbegin', icon(h.dataset.hicon, 'ic hart')); });
  root.querySelectorAll('.tile-icon:not([data-ic]), .li-ic:not([data-ic])').forEach(el => {
    const raw = el.textContent.trim().replace(/️/g, '');
    const name = el.dataset.icon || EMO[raw] || EMO[[...raw][0]] || 'curriculum';
    el.dataset.ic = name; el.classList.add('itile', `t-${tone(name)}`); el.innerHTML = art(iconArt(name)); el.closest('.card')?.classList.add(`tc-${tone(name)}`);
  });
}
