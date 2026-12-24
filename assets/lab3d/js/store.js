/* Copyright (c) 2026 Prof. Dr. Imad Mohammed Farhan Aldulaimi (GitHub: imadmfas). All rights reserved.
 * حقوق الملكية الفكرية محفوظة © 2026 — المؤلف والمطوّر: أ.د. عماد محمد فرحان الدليمي */
// تخزين محلي آمن (قد يكون التخزين معطّلًا في بعض المتصفحات)
export const store = {
  get(k) { try { const v = localStorage.getItem('imadlab:' + k); return v == null ? null : JSON.parse(v); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('imadlab:' + k, JSON.stringify(v)); } catch { /* ignore */ } },
};
