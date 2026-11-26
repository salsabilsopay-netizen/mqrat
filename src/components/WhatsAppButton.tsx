'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X } from 'lucide-react';

export const WHATSAPP_PHONE_NUMBER = '966545426105';
export const WHATSAPP_FORMATTED_NUMBER = '+966 54 542 6105';
export const WHATSAPP_DIRECT_URL = `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
  'السلام عليكم ورحمة الله وبركاته، أود الاستفسار بخصوص مقرأة الهدى الإلكترونية'
)}`;

export function WhatsAppIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

/**
 * Floating WhatsApp Widget
 * Appears fixed at the bottom-left of every page for instant mobile & desktop communication.
 */
export default function WhatsAppFloatingButton() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Hide floating WhatsApp button on all admin dashboard routes
  const isAdminRoute = pathname === '/admin' || pathname?.startsWith('/admin/');
  if (isAdminRoute) {
    return null;
  }

  return (
    <div
      className="fixed bottom-6 left-6 z-50 flex flex-col items-start gap-3 select-none"
      dir="rtl"
    >
      {/* Interactive Tooltip / Mini Chat Card */}
      {isOpen && (
        <div className="bg-white rounded-2xl shadow-2xl border border-emerald-100 p-4 w-72 sm:w-80 text-right animate-modal-panel mb-1 relative">
          <button
            onClick={() => setIsOpen(false)}
            aria-label="إغلاق نافذة المحادثة"
            className="absolute top-3 left-3 text-charcoal-400 hover:text-charcoal-600 transition-colors p-1 rounded-full hover:bg-ivory-100"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-md flex-shrink-0">
              <WhatsAppIcon className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-forest-900 font-sans">
                مقرأة الهدى الإلكترونية
              </h4>
              <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
                متصل الآن | خدمة المستفيدين
              </p>
            </div>
          </div>

          <div className="p-3 bg-ivory-50 rounded-xl border border-forest-50 text-xs text-charcoal-700 leading-relaxed mb-3">
            أهلاً بكم في مقرأة الهدى. يسعدنا الرد على استفساراتكم حول الحلقات والتسجيل عبر واتساب مباشرة.
          </div>

          <a
            href={WHATSAPP_DIRECT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs transition-all shadow-md hover:shadow-lg group"
          >
            <WhatsAppIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
            <span>بدء المحادثة على واتساب</span>
            <span className="text-[11px] font-mono opacity-90" dir="ltr">
              ({WHATSAPP_FORMATTED_NUMBER})
            </span>
          </a>
        </div>
      )}

      {/* Main Floating Trigger Button */}
      <div className="flex items-center gap-2.5">
        <a
          href={WHATSAPP_DIRECT_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="تواصل معنا عبر واتساب"
          className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 group"
        >
          {/* Subtle Ambient Pulse Ripple */}
          <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-30 animate-ping pointer-events-none" />

          {/* WhatsApp Icon */}
          <WhatsAppIcon className="w-7 h-7 sm:w-8 sm:h-8 group-hover:rotate-6 transition-transform" />
        </a>

        {/* Desktop Helper Pill (Clickable directly to WhatsApp) */}
        <a
          href={WHATSAPP_DIRECT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/95 hover:bg-white text-forest-900 border border-emerald-200/80 shadow-lg text-xs font-bold transition-all hover:scale-102 backdrop-blur-sm group"
        >
          <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
          <span>تواصل عبر الواتساب</span>
          <span className="text-emerald-700 font-mono text-[11px]" dir="ltr">
            {WHATSAPP_FORMATTED_NUMBER}
          </span>
        </a>
      </div>
    </div>
  );
}
