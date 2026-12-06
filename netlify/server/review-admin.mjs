import { and, eq, desc } from 'drizzle-orm';
import { requireStoreAdmin } from './store-admin.mjs';

// Recheck server-controlled Identity roles on every moderation request.
// Customer account cookies and user_metadata never grant administration rights.
export function registerReviewAdmin(app, { db, reviews, productById, esc }) {
 const labels = { pending: 'قيد المراجعة', approved: 'معتمد', rejected: 'مرفوض' };
 const shell = body => `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>إدارة التقييمات</title><link rel="stylesheet" href="/fonts/tajawal.css"><link rel="stylesheet" href="/review-admin.css"></head><body><main><h1>إدارة التقييمات</h1>${body}</main></body></html>`;
 const adminOnly = requireStoreAdmin('/admin/reviews',shell);
 app.get('/admin/reviews', adminOnly, async (req, res) => {
  const status = Object.hasOwn(labels, req.query.status) ? req.query.status : 'pending';
  const page = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1));
  const rows = await db.select().from(reviews).where(eq(reviews.status, status)).orderBy(desc(reviews.createdAt), desc(reviews.id)).limit(51).offset((page - 1) * 50);
  const cards = rows.slice(0, 50).map(r => {
   const product = productById.get(r.productId);
   return `<article><h2>${product ? `<a href="/product.php?slug=${encodeURIComponent(product.slug)}">${esc(product.name)}</a>` : `منتج ${esc(r.productId)}`}</h2><p><strong>${esc(r.name)}</strong> · ${Number(r.rating)} / 5 · <time>${esc(new Date(r.createdAt).toLocaleString('ar-SA'))}</time></p><h3 dir="auto">${esc(r.summary)}</h3><p class="copy" dir="auto">${esc(r.comment)}</p><p>الحالة: ${labels[r.status]}</p>${r.moderatedAt ? `<p>آخر قرار: ${esc(new Date(r.moderatedAt).toLocaleString('ar-SA'))}</p>` : ''}<form method="post" action="/admin/reviews/${r.id}"><input type="hidden" name="statusFilter" value="${status}"><input type="hidden" name="expectedStatus" value="${r.status}"><button name="decision" value="approved" ${r.status === 'approved' ? 'disabled' : ''}>الموافقة والنشر</button><button name="decision" value="rejected" ${r.status === 'rejected' ? 'disabled' : ''}>رفض وإخفاء</button></form></article>`;
  }).join('');
  res.type('html').send(shell(`<p>تظهر التقييمات للزوار بعد الموافقة اليدوية فقط. يمكن رفض تقييم سبق اعتماده لإخفائه دون حذفه.</p><nav aria-label="تصفية التقييمات">${Object.entries(labels).map(([key, label]) => `<a href="?status=${key}" ${status === key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav>${req.query.updated === '1' ? '<p role="status">تم حفظ القرار.</p>' : ''}${cards || '<p>لا توجد تقييمات بهذه الحالة.</p>'}<nav>${page > 1 ? `<a href="?status=${status}&page=${page - 1}">السابق</a>` : ''}${rows.length > 50 ? `<a href="?status=${status}&page=${page + 1}">التالي</a>` : ''}</nav>`));
 });
 app.post('/admin/reviews/:id', adminOnly, async (req, res) => {
  // Require a matching Origin on moderation writes, including native form submissions.
  const origin = req.get('origin');
  if (!origin || ![req.get('host'), req.get('x-forwarded-host')].includes(new URL(origin).host)) return res.sendStatus(403);
  const { decision, expectedStatus } = req.body;
  if (!/^[0-9a-f-]{36}$/i.test(req.params.id) || !['approved', 'rejected'].includes(decision) || !Object.hasOwn(labels, expectedStatus)) return res.sendStatus(400);
  const changed = await db.update(reviews).set({ status: decision, moderatedBy: req.storeAdmin, moderatedAt: new Date() }).where(and(eq(reviews.id, req.params.id), eq(reviews.status, expectedStatus))).returning({ id: reviews.id });
  if (!changed.length) return res.status(409).type('html').send(shell('<p>تغيّرت حالة التقييم أو لم يعد متاحًا. حدّث اللوحة قبل اتخاذ القرار.</p><a href="/admin/reviews">العودة للتقييمات</a>'));
  const filter = Object.hasOwn(labels, req.body.statusFilter) ? req.body.statusFilter : 'pending';
  res.redirect(303, '/admin/reviews?status=' + filter + '&updated=1');
 });
}
