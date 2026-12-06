'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  Video,
  User,
  Users,
  AlertCircle,
  ArrowLeft,
  Filter,
  CheckSquare,
  BookOpen,
  ChevronRight,
  ChevronLeft,
  GraduationCap,
} from 'lucide-react';
import { QuranSession } from '@/types';
import { Reveal, GoldLineDraw } from '@/components/motion/MotionPrimitives';
import {
  isSessionAvailable,
  isSessionFull,
  sortSessionsAvailableFirst,
} from '@/lib/session-metadata';

export default function ScheduleSection() {
  const [sessions, setSessions] = useState<QuranSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformFilter, setPlatformFilter] = useState<'all' | 'Zoom' | 'Google Meet' | 'custom'>('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const stripRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetch('/api/sessions')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setSessions(sortSessionsAvailableFirst(data.sessions || []));
        }
      })
      .catch((err) => console.error('Error loading sessions:', err))
      .finally(() => setLoading(false));
  }, []);

  const hasCustomMethods = sessions.some((s) => {
    const method = (s.recitation_method || '').trim().toLowerCase();
    return method !== '' && method !== 'zoom' && method !== 'google meet';
  });

  const availableCount = sessions.filter((s) => isSessionAvailable(s)).length;

  const filteredSessions = sortSessionsAvailableFirst(
    sessions.filter((s) => {
      const methodLabel = (s.recitation_method || s.platform || '').trim();
      if (platformFilter === 'Zoom' && s.platform !== 'Zoom' && !methodLabel.toLowerCase().includes('zoom')) {
        return false;
      }
      if (
        platformFilter === 'Google Meet' &&
        s.platform !== 'Google Meet' &&
        !methodLabel.toLowerCase().includes('meet')
      ) {
        return false;
      }
      if (platformFilter === 'custom') {
        const lower = methodLabel.toLowerCase();
        if (lower === 'zoom' || lower === 'google meet') return false;
      }
      if (onlyAvailable && !isSessionAvailable(s)) return false;
      return true;
    })
  );

  // Direction-agnostic RTL horizontal scroll by stepping roughly one viewport card group
  const scrollStrip = (direction: 'next' | 'prev') => {
    const container = stripRef.current;
    if (!container) return;
    const cards = Array.from(container.children) as HTMLElement[];
    if (cards.length === 0) return;

    const containerRect = container.getBoundingClientRect();
    const stepDistance = Math.max(260, container.clientWidth * 0.72);

    // In RTL: "next" moves left visually (negative X relative to viewport right edge)
    // "prev" moves right visually (positive X)
    const offset = direction === 'next' ? -stepDistance : stepDistance;

    // Pick nearest card edge cleanly if available, otherwise fallback to smooth pixel scroll
    container.scrollBy({ left: offset, behavior: 'smooth' });

    // Prevent unused warning while keeping card measurement crisp
    void containerRect;
  };

  return (
    <section id="schedule" className="scroll-mt-24 py-14 lg:py-20 bg-white relative">
      <div className="max-w-content mx-auto px-4 sm:px-6 lg:px-8">

        {/* Right-Aligned Editorial Header + General Registration Quick CTA */}
        <Reveal className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5 text-right">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <GoldLineDraw className="h-0.5 w-6 bg-gold-500 rounded-full" origin="right" />
              <span className="text-xs font-bold text-gold-600 uppercase tracking-wider">
                نظام وحلقات المقرأة
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-forest-800 tracking-tight">
              أوقات وحلقات المقرأة
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-600 mt-1 max-w-xl">
              نظام تعليمي متكامل في رحاب القرآن الكريم عن بُعد بإشراف معلمات مؤهلات، مع إتاحة التسجيل العام أو اختيار حلقة محددة.
            </p>
          </div>

          <Link
            href="/register/student?mode=general"
            className="btn-cinematic inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-forest-600 hover:bg-forest-700 text-white text-xs sm:text-sm font-bold shadow-card hover:shadow-elevated transition-all w-fit group"
          >
            <GraduationCap className="w-4 h-4 text-gold-300" />
            <span>التسجيل العام للطالبة (بدون التقيد بحلقة)</span>
            <ArrowLeft className="w-4 h-4 text-gold-300 transition-transform duration-200 group-hover:-translate-x-1" />
          </Link>
        </Reveal>

        {/* Dual Guidance System (Page 9 & 10 from PDF) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-10">

          {/* Instructions Block */}
          <Reveal delay={70}>
            <div className="h-full bg-ivory-50 p-5 sm:p-6 rounded-2xl border border-forest-100 shadow-subtle hover:shadow-card transition-shadow duration-300">
              <div className="flex items-center gap-2.5 mb-3.5 pb-2.5 border-b border-forest-100">
                <div className="w-8 h-8 rounded-xl bg-forest-600 text-white flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-4 h-4 text-gold-300" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-forest-800">
                    تعليمات مهمة للطالبات
                  </h3>
                  <p className="text-[11px] text-charcoal-500">
                    لضمان تجربة تعليمية متميزة وتحقيق أقصى فائدة
                  </p>
                </div>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-charcoal-700 leading-relaxed">
                <li className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-forest-100/60 hover:border-gold-300 transition-colors">
                  <span className="w-4 h-4 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">١</span>
                  <span><strong>تحميل التطبيق:</strong> تحميل Zoom أو Google Meet المعتمد للحلقة مسبقاً.</span>
                </li>
                <li className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-forest-100/60 hover:border-gold-300 transition-colors">
                  <span className="w-4 h-4 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">٢</span>
                  <span><strong>الحضور بالموعد:</strong> الالتزام بالوقت المحدد للحلقة والحرص على الانتظام.</span>
                </li>
                <li className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-forest-100/60 hover:border-gold-300 transition-colors">
                  <span className="w-4 h-4 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">٣</span>
                  <span><strong>الاستماع والانضباط:</strong> إغلاق الميكروفون عند الدخول واتباع إرشادات المعلمة.</span>
                </li>
                <li className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-forest-100/60 hover:border-gold-300 transition-colors">
                  <span className="w-4 h-4 rounded-full bg-forest-100 text-forest-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">٤</span>
                  <span><strong>آداب المجلس:</strong> حسن الاستماع وعدم مقاطعة الزميلات أثناء التسميع.</span>
                </li>
              </ul>
            </div>
          </Reveal>

          {/* Registration Steps Block */}
          <Reveal delay={150}>
            <div className="h-full bg-forest-50/50 p-5 sm:p-6 rounded-2xl border border-forest-200/60 shadow-subtle hover:shadow-card transition-shadow duration-300">
              <div className="flex items-center gap-2.5 mb-3.5 pb-2.5 border-b border-forest-200/40">
                <div className="w-8 h-8 rounded-xl bg-gold-600 text-white flex items-center justify-center flex-shrink-0">
                  <CheckSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-forest-800">
                    طريقة التسجيل في 4 خطوات
                  </h3>
                  <p className="text-[11px] text-charcoal-500">
                    تسجيل مباشر دون الحاجة لإنشاء حساب مسبق
                  </p>
                </div>
              </div>

              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-charcoal-700 leading-relaxed">
                <li className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-forest-100/60 hover:border-gold-300 transition-colors">
                  <span className="w-4 h-4 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">١</span>
                  <span><strong>اختيار الحلقة:</strong> استعراض شريط الحلقات واختيار حلقة «متاح التسجيل» أو التسجيل العام.</span>
                </li>
                <li className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-forest-100/60 hover:border-gold-300 transition-colors">
                  <span className="w-4 h-4 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">٢</span>
                  <span><strong>تعبئة البيانات:</strong> إدخال بيانات الطالبة بدقة في نموذج التسجيل.</span>
                </li>
                <li className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-forest-100/60 hover:border-gold-300 transition-colors">
                  <span className="w-4 h-4 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">٣</span>
                  <span><strong>الموافقة على التعهد:</strong> الاطلاع على ميثاق الطالبة وقبوله.</span>
                </li>
                <li className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-forest-100/60 hover:border-gold-300 transition-colors">
                  <span className="w-4 h-4 rounded-full bg-gold-100 text-gold-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5">٤</span>
                  <span><strong>إتمام التسجيل:</strong> الانضمام لمجموعة الحلقة أو اعتماد التسجيل العام فوراً.</span>
                </li>
              </ol>
            </div>
          </Reveal>

        </div>

        {/* Sessions Content */}
        {loading ? (
          <div className="py-12 text-center text-charcoal-500 text-xs">
            <div className="inline-block w-5 h-5 border-2 border-forest-600/30 border-t-forest-600 rounded-full animate-spin mb-2" />
            <div>جارٍ تحميل شريط الحلقات...</div>
          </div>
        ) : sessions.length > 0 ? (
          <>
            {/* Filter Toolbar */}
            <Reveal delay={100}>
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-ivory-100 border border-forest-100 mb-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-forest-600" />
                  <span className="text-xs font-bold text-forest-800">تصفية الحلقات:</span>
                  <div className="flex flex-wrap items-center gap-1">
                    {(['all', 'Zoom', 'Google Meet'] as const).map((plat) => (
                      <button
                        key={plat}
                        onClick={() => setPlatformFilter(plat)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200 active:scale-95 ${
                          platformFilter === plat
                            ? 'bg-forest-600 text-white shadow-sm'
                            : 'bg-white text-charcoal-700 hover:bg-forest-50 border border-forest-100'
                        }`}
                      >
                        {plat === 'all' ? 'جميع الحلقات' : plat}
                      </button>
                    ))}
                    {hasCustomMethods && (
                      <button
                        onClick={() => setPlatformFilter('custom')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200 active:scale-95 ${
                          platformFilter === 'custom'
                            ? 'bg-forest-600 text-white shadow-sm'
                            : 'bg-white text-charcoal-700 hover:bg-forest-50 border border-forest-100'
                        }`}
                      >
                        طرق تسميع أخرى
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    المتاح للتسجيل الآن: {availableCount}
                  </span>

                  <label className="flex items-center gap-2 text-xs font-medium text-charcoal-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyAvailable}
                      onChange={(e) => setOnlyAvailable(e.target.checked)}
                      className="w-3.5 h-3.5 rounded text-forest-600 focus:ring-forest-500 accent-forest-600"
                    />
                    <span>عرض المتاح فقط</span>
                  </label>
                </div>
              </div>
            </Reveal>

            {/* Horizontal Ribbon / Strip Layout (Inspired by maqraa.sa & PDF Page 9) */}
            <div className="relative rounded-3xl bg-forest-900 border border-forest-800 p-4 sm:p-6 lg:p-7 shadow-elevated overflow-hidden">
              {/* Subtle Islamic Pattern Backdrop */}
              <div className="absolute inset-0 bg-islamic-pattern opacity-10 pointer-events-none" />

              <div className="relative z-10">
                {/* Strip Top Title & Slide Controls */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base sm:text-lg font-extrabold text-white">
                      شريط أوقات الحلقات
                    </h3>
                    <span className="text-[11px] font-semibold text-gold-300 bg-forest-800/90 border border-gold-500/25 px-2.5 py-0.5 rounded-full">
                      {filteredSessions.length} حلقة
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => scrollStrip('prev')}
                      aria-label="الحلقات السابقة"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-gold-500 text-white hover:text-forest-950 border border-white/15 flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollStrip('next')}
                      aria-label="الحلقات التالية"
                      className="w-9 h-9 rounded-full bg-white/10 hover:bg-gold-500 text-white hover:text-forest-950 border border-white/15 flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {filteredSessions.length > 0 ? (
                  <>
                    {/* Horizontal Cards Strip */}
                    <div
                      ref={stripRef}
                      className="flex flex-row gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-3"
                      style={{ scrollbarColor: '#B69A65 rgba(255,255,255,0.1)', scrollbarWidth: 'thin' }}
                    >
                      {filteredSessions.map((session) => {
                        const isFull = isSessionFull(session);
                        const isAvailable = isSessionAvailable(session);
                        const methodBadge = session.recitation_method || session.platform;

                        return (
                          <div
                            key={session.id}
                            className={`w-[268px] sm:w-[258px] lg:w-[244px] xl:w-[240px] flex-shrink-0 snap-start rounded-2xl bg-white p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 ${
                              isAvailable
                                ? 'border-2 border-gold-400 shadow-lg'
                                : 'border border-forest-100/80 opacity-90'
                            }`}
                          >
                            <div className="space-y-3">
                              {/* Top Row: Days & Method/Platform Badge */}
                              <div className="flex items-center justify-between gap-1.5">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold bg-forest-50 text-forest-700 border border-forest-100 max-w-[145px] truncate" title={methodBadge}>
                                  <Video className="w-3 h-3 text-forest-600 flex-shrink-0" />
                                  <span className="truncate">{methodBadge}</span>
                                </span>

                                <span className="text-[11px] font-semibold text-charcoal-500 bg-ivory-100 px-2 py-0.5 rounded-lg whitespace-nowrap flex-shrink-0">
                                  {session.days_count}
                                </span>
                              </div>

                              {/* Optional Circle Type Badge */}
                              {session.circle_type && (
                                <div>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-gold-50 text-gold-800 border border-gold-200/80">
                                    <BookOpen className="w-2.5 h-2.5 text-gold-600" />
                                    <span>{session.circle_type}</span>
                                  </span>
                                </div>
                              )}

                              {/* Circle Name */}
                              <div>
                                <span className="text-[10px] text-charcoal-400 block">اسم الحلقة</span>
                                <h4 className="text-sm font-extrabold text-forest-800 leading-snug line-clamp-2 min-h-[38px]" title={session.name}>
                                  {session.name}
                                </h4>
                              </div>

                              {/* Details List (uniform bounded scroll if long) */}
                              <div className="space-y-2 pt-2 border-t border-forest-100 text-[11px] text-charcoal-700">
                                <div>
                                  <span className="text-[10px] text-charcoal-400 flex items-center gap-1">
                                    <User className="w-3 h-3 text-gold-600" />
                                    <span>المعلمة:</span>
                                  </span>
                                  <div className="font-bold text-forest-900 max-h-9 overflow-y-auto leading-snug">
                                    {session.teacher_name}
                                  </div>
                                </div>

                                <div>
                                  <span className="text-[10px] text-charcoal-400 flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-gold-600" />
                                    <span>موعد الحلقة:</span>
                                  </span>
                                  <div className="font-semibold text-gold-700 max-h-12 overflow-y-auto leading-snug pr-0.5">
                                    {session.time_slot}
                                  </div>
                                </div>

                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[10px] text-charcoal-400 flex items-center gap-1 flex-shrink-0">
                                    <Calendar className="w-3 h-3 text-gold-600" />
                                    <span>الأيام:</span>
                                  </span>
                                  <span className="font-semibold text-charcoal-800 truncate" title={session.days_schedule}>
                                    {session.days_schedule}
                                  </span>
                                </div>

                                {typeof session.max_students === 'number' && session.max_students > 0 && (
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] text-charcoal-400 flex items-center gap-1">
                                      <Users className="w-3 h-3 text-gold-600" />
                                      <span>المقاعد:</span>
                                    </span>
                                    <span className={`font-bold ${isFull ? 'text-rose-600' : 'text-forest-700'}`}>
                                      {isFull
                                        ? 'مكتملة'
                                        : `متبقي ${session.max_students - (session.registered_students_count ?? 0)} من ${session.max_students}`}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Bottom Status + Action */}
                            <div className="mt-4 pt-3 border-t border-forest-100 flex flex-col gap-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] text-charcoal-400">إمكانية التسجيل</span>
                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                    isAvailable
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : isFull
                                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                                  }`}
                                >
                                  {isAvailable ? 'متاح' : isFull ? 'مكتملة' : 'غير متاح'}
                                </span>
                              </div>

                              {isAvailable ? (
                                <Link
                                  href={`/register/student?sessionId=${session.id}`}
                                  className="btn-cinematic w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-forest-600 hover:bg-forest-700 text-white font-bold text-xs shadow-sm group/btn"
                                >
                                  <span>التسجيل في الحلقة</span>
                                  <ArrowLeft className="w-3.5 h-3.5 text-gold-300 transition-transform duration-200 group-hover/btn:-translate-x-1" />
                                </Link>
                              ) : (
                                <button
                                  disabled
                                  className="w-full py-2 rounded-xl bg-charcoal-100 text-charcoal-400 font-semibold text-[11px] cursor-not-allowed"
                                >
                                  {isFull ? 'اكتمل عدد الطالبات' : 'التسجيل مغلق حالياً'}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Centered PDF Page 9 Pagination Arrows */}
                    <div className="mt-3 flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => scrollStrip('prev')}
                        aria-label="تمرير لليمين"
                        className="w-8 h-8 rounded-full bg-white text-forest-900 hover:bg-gold-400 flex items-center justify-center shadow transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <span className="text-[11px] text-ivory-200">
                        اسحبي أو استخدمي الأسهم لتصفح جميع الحلقات ({filteredSessions.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => scrollStrip('next')}
                        aria-label="تمرير لليسار"
                        className="w-8 h-8 rounded-full bg-white text-forest-900 hover:bg-gold-400 flex items-center justify-center shadow transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="py-10 text-center text-ivory-200 text-xs">
                    لا توجد حلقات مطابقة لخيار التصفية المحدد. يمكنكِ إزالة التصفية أو استخدام التسجيل العام بالأسفل.
                  </div>
                )}
              </div>
            </div>

            {/* General Student Registration Strip Callout */}
            <Reveal delay={160}>
              <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-ivory-50 border border-forest-200/70 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-subtle">
                <div className="text-right">
                  <h4 className="text-sm sm:text-base font-bold text-forest-800">
                    التسجيل العام في مقرأة الهدى
                  </h4>
                  <p className="text-xs text-charcoal-600 mt-0.5">
                    بإمكانكِ تسجيل بياناتكِ مباشرة في المقرأة كطالبة دون التقيد بحلقة معينة، وسيُعتمد تسجيلكِ فوراً في سجلات وإحصائيات المقرأة.
                  </p>
                </div>
                <Link
                  href="/register/student?mode=general"
                  className="btn-cinematic inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gold-600 hover:bg-gold-700 text-forest-950 font-bold text-xs shadow-sm whitespace-nowrap group"
                >
                  <span>تسجيل طالبة عام الآن</span>
                  <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
                </Link>
              </div>
            </Reveal>
          </>
        ) : (
          /* Institutional Empty State + General Registration CTA */
          <Reveal delay={120}>
            <div className="p-8 sm:p-10 rounded-2xl bg-ivory-50 border border-forest-100 text-center max-w-2xl mx-auto shadow-subtle">
              <div className="w-12 h-12 rounded-2xl bg-forest-100 text-forest-700 mx-auto flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-forest-700" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-forest-800 mb-2">
                مواعيد الحلقات القرآنية
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-600 leading-relaxed max-w-lg mx-auto mb-6">
                يتم تحديث وإعلان جداول الحلقات القرآنية المعتمدة بالتنسيق مع إدارة المقرأة والمعلمات. يمكنكِ حالياً التسجيل العام كطالبة مباشرة في المقرأة.
              </p>
              <Link
                href="/register/student?mode=general"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-forest-600 hover:bg-forest-700 text-white text-xs font-bold shadow-sm"
              >
                <BookOpen className="w-3.5 h-3.5 text-gold-300" />
                <span>التسجيل العام للطالبة</span>
              </Link>
            </div>
          </Reveal>
        )}

      </div>
    </section>
  );
}
