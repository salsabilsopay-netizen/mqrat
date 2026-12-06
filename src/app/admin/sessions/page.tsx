'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Plus,
  Edit,
  Trash2,
  RefreshCw,
  X,
  Video,
  Clock,
  User,
  Users,
  MessageCircle,
  CheckCircle,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { QuranSession, PlatformType, SessionStatus } from '@/types';
import { resolveDbPlatform } from '@/lib/session-metadata';

const CIRCLE_TYPE_SUGGESTIONS = ['حفظ', 'تلاوة', 'تجويد', 'تفسير', 'مراجعة وتثبيت'];
const RECITATION_METHOD_SUGGESTIONS = [
  'Zoom',
  'Google Meet',
  'تسجيلات صوتية + تسميع حر',
  'تسجيلات صوتية',
  'تسميع حر',
  'تسميع مباشر',
];

export default function AdminSessionsPage() {
  const [sessions, setSessions] = useState<QuranSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<QuranSession | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [platform, setPlatform] = useState<PlatformType>('Zoom');
  const [circleType, setCircleType] = useState('');
  const [recitationMethod, setRecitationMethod] = useState('Zoom');
  const [daysCount, setDaysCount] = useState('4 أيام');
  const [timeSlot, setTimeSlot] = useState('');
  const [daysSchedule, setDaysSchedule] = useState('الجمعة - السبت');
  const [status, setStatus] = useState<SessionStatus>('متاح');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [maxStudents, setMaxStudents] = useState<string>('');

  const fetchSessions = () => {
    setLoading(true);
    fetch('/api/sessions')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setSessions(data.sessions);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const openCreateModal = () => {
    setEditingSession(null);
    setName('مقرأة الهدى - حلقة ');
    setTeacherName('');
    setPlatform('Zoom');
    setCircleType('حفظ');
    setRecitationMethod('Zoom');
    setDaysCount('4 أيام');
    setTimeSlot('05:00 - 06:00 مساءً');
    setDaysSchedule('الأحد إلى الأربعاء');
    setStatus('متاح');
    setWhatsappUrl('');
    setMaxStudents('15');
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (s: QuranSession) => {
    setEditingSession(s);
    setName(s.name);
    setTeacherName(s.teacher_name);
    setPlatform(s.platform);
    setCircleType(s.circle_type || '');
    setRecitationMethod(s.recitation_method || s.platform || 'Zoom');
    setDaysCount(s.days_count);
    setTimeSlot(s.time_slot);
    setDaysSchedule(s.days_schedule);
    setStatus(s.status);
    setWhatsappUrl(s.whatsapp_url || '');
    setMaxStudents(s.max_students ? String(s.max_students) : '');
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const parsedMaxStudents = maxStudents.trim() !== '' ? parseInt(maxStudents.trim(), 10) : null;
      const cleanMethod = recitationMethod.trim() || platform;
      const payload = {
        name,
        teacher_name: teacherName,
        platform: resolveDbPlatform(cleanMethod, platform),
        circle_type: circleType.trim(),
        recitation_method: cleanMethod,
        days_count: daysCount.trim() || '4 أيام',
        time_slot: timeSlot,
        days_schedule: daysSchedule,
        status,
        whatsapp_url: whatsappUrl,
        max_students: Number.isFinite(parsedMaxStudents) ? parsedMaxStudents : null,
      };

      let res;
      if (editingSession) {
        res = await fetch('/api/sessions', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingSession.id, ...payload }),
        });
      } else {
        res = await fetch('/api/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'فشل حفظ الحلقة');
      }

      setModalOpen(false);
      fetchSessions();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ في الحفظ');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string, sessionName: string) => {
    if (!confirm(`هل أنت متأكد من حذف الحلقة (${sessionName})؟`)) return;

    try {
      const res = await fetch(`/api/sessions?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        fetchSessions();
      } else {
        alert(data.error || 'فشل حذف الحلقة');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-forest-200/80">
        <div>
          <h1 className="text-2xl font-bold text-forest-800">
            إدارة حلقات المقرأة
          </h1>
          <p className="text-xs text-charcoal-500 mt-1">
            إضافة الحلقات، تعيين المعلمات، تحديد المنصات والمواعيد، وضبط روابط مجموعات الواتساب
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchSessions}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-forest-100 text-xs font-semibold text-charcoal-700 hover:bg-forest-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تحديث</span>
          </button>

          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-forest-600 hover:bg-forest-700 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 text-gold-300" />
            <span>إضافة حلقة جديدة</span>
          </button>
        </div>
      </div>

      {/* Sessions Grid */}
      {loading ? (
        <div className="py-20 text-center text-charcoal-500 text-sm">
          <RefreshCw className="w-6 h-6 animate-spin text-forest-600 mx-auto mb-2" />
          <span>جارٍ تحميل الحلقات...</span>
        </div>
      ) : sessions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-forest-100 p-6 shadow-subtle hover:shadow-card transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-forest-50 text-forest-700 border border-forest-100">
                      <Video className="w-3 h-3 text-forest-600" />
                      <span>{s.recitation_method || s.platform}</span>
                    </span>
                    {s.circle_type && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-gold-50 text-gold-800 border border-gold-200">
                        <BookOpen className="w-3 h-3 text-gold-600" />
                        <span>{s.circle_type}</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {s.max_students && (s.registered_students_count ?? 0) >= s.max_students && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        مكتملة
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        s.status === 'متاح'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {s.status === 'متاح' ? 'متاح التسجيل' : 'غير متاح'}
                    </span>
                  </div>
                </div>

                <h3 className="font-bold text-forest-800 text-base mb-1">{s.name}</h3>
                
                <div className="flex items-center gap-1.5 text-xs text-charcoal-600 mb-4">
                  <User className="w-3.5 h-3.5 text-gold-600" />
                  <span>المعلمة: <strong>{s.teacher_name}</strong></span>
                </div>

                <div className="space-y-2.5 text-xs text-charcoal-600 border-t border-forest-50 pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-charcoal-400">الموعد:</span>
                    <span className="font-semibold">{s.time_slot}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-charcoal-400">الأيام:</span>
                    <span className="font-semibold">{s.days_schedule} ({s.days_count})</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-charcoal-400">رابط الواتساب:</span>
                    <span className="font-mono text-[11px] text-forest-700 truncate max-w-[150px]">
                      {s.whatsapp_url ? 'مُعد ✓' : 'غير محدد'}
                    </span>
                  </div>
                  <div className="pt-1.5 border-t border-forest-50/60">
                    <div className="flex items-center justify-between mb-1">
                      <span className="flex items-center gap-1 text-charcoal-400">
                        <Users className="w-3.5 h-3.5 text-forest-600" />
                        <span>الطالبات المسجلات:</span>
                      </span>
                      <span className="font-bold text-forest-800">
                        {s.registered_students_count ?? 0}
                        {s.max_students ? (
                          <span className="text-charcoal-500 font-normal"> / {s.max_students} طالبة</span>
                        ) : (
                          <span className="text-charcoal-400 font-normal text-[11px]"> (سعة مفتوحة)</span>
                        )}
                      </span>
                    </div>
                    {s.max_students && (
                      <div className="w-full bg-forest-50 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            (s.registered_students_count ?? 0) >= s.max_students
                              ? 'bg-rose-500'
                              : (s.registered_students_count ?? 0) / s.max_students >= 0.8
                              ? 'bg-amber-500'
                              : 'bg-emerald-600'
                          }`}
                          style={{
                            width: `${Math.min(100, Math.round(((s.registered_students_count ?? 0) / s.max_students) * 100))}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-forest-100 flex items-center justify-between">
                <button
                  onClick={() => openEditModal(s)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ivory-100 hover:bg-forest-50 text-forest-800 text-xs font-semibold"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>تعديل</span>
                </button>

                <button
                  onClick={() => handleDelete(s.id, s.name)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center text-charcoal-500 text-xs bg-white rounded-2xl border border-dashed border-forest-200">
          لا توجد حلقات مسجلة حالياً. اضغط على «إضافة حلقة جديدة» لإنشاء أول حلقة.
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={() => setModalOpen(false)} />

          <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-elevated border border-forest-100 p-6 sm:p-8 z-10 text-right overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between pb-4 border-b border-forest-100 mb-6">
              <h3 className="text-lg font-bold text-forest-800">
                {editingSession ? 'تعديل بيانات الحلقة' : 'إضافة حلقة قرآنية جديدة'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded-lg text-charcoal-400 hover:bg-forest-50">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-charcoal-700 mb-1">اسم الحلقة</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: مقرأة الهدى - حلقة الفجر"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40"
                />
              </div>

              <div>
                <label className="block font-bold text-charcoal-700 mb-1">اسم المعلمة</label>
                <input
                  type="text"
                  required
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="مثال: أ. خديجة"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40"
                />
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block font-bold text-charcoal-700 mb-1">
                    نوع الحلقة (حفظ، تلاوة، تجويد، تفسير، أو كتابة أي نوع)
                  </label>
                  <input
                    type="text"
                    value={circleType}
                    onChange={(e) => setCircleType(e.target.value)}
                    placeholder="اكتبي نوع الحلقة هنا أو اختاري من الخيارات أدناه..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {CIRCLE_TYPE_SUGGESTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setCircleType(opt)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors border ${
                          circleType === opt
                            ? 'bg-forest-600 text-white border-forest-600'
                            : 'bg-ivory-50 text-charcoal-700 border-forest-100 hover:bg-forest-50'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-charcoal-700 mb-1">
                    طريقة التسميع / الوسيلة (يمكنكِ كتابة أي طريقة جديدة مباشرة)
                  </label>
                  <input
                    type="text"
                    required
                    value={recitationMethod}
                    onChange={(e) => setRecitationMethod(e.target.value)}
                    placeholder="مثال: تسجيلات صوتية + تسميع حر، أو Zoom، أو Google Meet..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {RECITATION_METHOD_SUGGESTIONS.map((method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setRecitationMethod(method)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors border ${
                          recitationMethod === method
                            ? 'bg-forest-600 text-white border-forest-600'
                            : 'bg-ivory-50 text-charcoal-700 border-forest-100 hover:bg-forest-50'
                        }`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-charcoal-700 mb-1">عدد أيام الحلقة</label>
                    <input
                      type="text"
                      required
                      value={daysCount}
                      onChange={(e) => setDaysCount(e.target.value)}
                      placeholder="مثال: 4 أيام"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-charcoal-700 mb-1">حالة التسجيل</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as SessionStatus)}
                      className="w-full px-3 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40 font-medium"
                    >
                      <option value="متاح">متاح التسجيل</option>
                      <option value="غير متاح">غير متاح</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-charcoal-700 mb-1">موعد الحلقة</label>
                  <input
                    type="text"
                    required
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    placeholder="مثال: 06:00 - 07:00 صباحاً"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40"
                  />
                </div>

                <div>
                  <label className="block font-bold text-charcoal-700 mb-1">أيام الحلقة</label>
                  <input
                    type="text"
                    required
                    value={daysSchedule}
                    onChange={(e) => setDaysSchedule(e.target.value)}
                    placeholder="مثال: الجمعة - السبت"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-charcoal-700">
                    الحد الأقصى لعدد الطالبات (الطاقة الاستيعابية)
                  </label>
                  <span className="text-[10px] text-charcoal-400">اختياري</span>
                </div>
                <input
                  type="number"
                  min="1"
                  max="500"
                  value={maxStudents}
                  onChange={(e) => setMaxStudents(e.target.value)}
                  placeholder="مثال: 15 (أو اتركيه فارغاً إذا كان عدد الطالبات غير محدود)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40"
                />
                <span className="text-[10px] text-charcoal-500 mt-1 block">
                  عند تسجيل هذا العدد من الطالبات، ستصبح الحلقة مكتملة تلقائياً ولن تسمح بتسجيل طالبات إضافيات.
                </span>
              </div>

              <div>
                <label className="block font-bold text-charcoal-700 mb-1">
                  رابط مجموعة الواتساب الخاصة بالحلقة (اختياري)
                </label>
                <input
                  type="url"
                  dir="ltr"
                  value={whatsappUrl}
                  onChange={(e) => setWhatsappUrl(e.target.value)}
                  placeholder="https://chat.whatsapp.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-charcoal-300 focus:border-forest-600 focus:ring-1 focus:ring-forest-600 text-xs outline-none bg-ivory-50/40 text-left"
                />
                <span className="text-[10px] text-charcoal-400 mt-1 block">
                  سيظهر هذا الرابط للطالبة تلقائياً في شاشة التأكيد فور نجاح تسجيلها.
                </span>
              </div>

              <div className="pt-4 border-t border-forest-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-charcoal-600 hover:bg-forest-50 font-semibold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-semibold shadow disabled:opacity-50"
                >
                  {submitting ? 'جارٍ الحفظ...' : 'حفظ البيانات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
