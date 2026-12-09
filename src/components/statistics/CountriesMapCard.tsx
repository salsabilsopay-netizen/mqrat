'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Globe, ArrowLeft } from 'lucide-react';
import { WORLD_MAP_COUNTRIES } from './world-map-paths';

interface CountryStat {
  country: string;
  count: number;
}

interface CountriesMapCardProps {
  countries: CountryStat[];
  loading: boolean;
  totalStudents: number;
  showFullReportLink?: boolean;
}

const COUNTRY_NAME_TO_ISO: Record<string, string> = {
  'السعودية': '682',
  'المملكة العربية السعودية': '682',
  'السعوديه': '682',
  'saudi arabia': '682',
  'ksa': '682',
  'مصر': '818',
  'جمهورية مصر العربية': '818',
  'egypt': '818',
  'الجزائر': '012',
  'algeria': '012',
  'المغرب': '504',
  'المملكة المغربية': '504',
  'morocco': '504',
  'السودان': '729',
  'sudan': '729',
  'اليمن': '887',
  'الجمهورية اليمنية': '887',
  'yemen': '887',
  'الكويت': '414',
  'kuwait': '414',
  'الإمارات': '784',
  'الامارات': '784',
  'الإمارات العربية المتحدة': '784',
  'uae': '784',
  'united arab emirates': '784',
  'قطر': '634',
  'qatar': '634',
  'البحرين': '048',
  'bahrain': '048',
  'عمان': '512',
  'سلطنة عمان': '512',
  'oman': '512',
  'الأردن': '400',
  'الاردن': '400',
  'jordan': '400',
  'فلسطين': '275',
  'palestine': '275',
  'سوريا': '760',
  'سورية': '760',
  'syria': '760',
  'لبنان': '422',
  'lebanon': '422',
  'العراق': '368',
  'iraq': '368',
  'تونس': '788',
  'tunisia': '788',
  'ليبيا': '434',
  'libya': '434',
  'موريتانيا': '478',
  'mauritania': '478',
  'الصومال': '706',
  'somalia': '706',
  'جيبوتي': '262',
  'djibouti': '262',
  'تركيا': '792',
  'turkey': '792',
  'turkiye': '792',
  'باكستان': '586',
  'pakistan': '586',
  'إندونيسيا': '360',
  'اندونيسيا': '360',
  'indonesia': '360',
  'ماليزيا': '458',
  'malaysia': '458',
  'الهند': '356',
  'india': '356',
  'بنغلاديش': '050',
  'bangladesh': '050',
  'الولايات المتحدة': '840',
  'الولايات المتحدة الأمريكية': '840',
  'أمريكا': '840',
  'امريكا': '840',
  'usa': '840',
  'united states': '840',
  'كندا': '124',
  'canada': '124',
  'بريطانيا': '826',
  'المملكة المتحدة': '826',
  'uk': '826',
  'united kingdom': '826',
  'فرنسا': '250',
  'france': '250',
  'ألمانيا': '276',
  'المانيا': '276',
  'germany': '276',
  'إسبانيا': '724',
  'اسبانيا': '724',
  'spain': '724',
  'إيطاليا': '380',
  'ايطاليا': '380',
  'italy': '380',
  'هولندا': '528',
  'netherlands': '528',
  'السويد': '752',
  'sweden': '752',
  'أستراليا': '036',
  'استراليا': '036',
  'australia': '036',
  'نيجيريا': '566',
  'nigeria': '566',
  'إثيوبيا': '231',
  'اثيوبيا': '231',
  'ethiopia': '231',
  'تشاد': '148',
  'chad': '148',
};

function resolveIsoCode(countryLabel: string): string | null {
  const clean = countryLabel.trim().toLowerCase();
  if (!clean) return null;
  if (COUNTRY_NAME_TO_ISO[clean]) return COUNTRY_NAME_TO_ISO[clean];
  for (const [key, code] of Object.entries(COUNTRY_NAME_TO_ISO)) {
    if (clean.includes(key) || key.includes(clean)) {
      return code;
    }
  }
  return null;
}

export default function CountriesMapCard({
  countries,
  loading,
  totalStudents,
  showFullReportLink = false,
}: CountriesMapCardProps) {
  const [hoveredCountry, setHoveredCountry] = useState<{ label: string; count: number } | null>(null);

  const { countsByIso, maxCount } = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    let highest = 0;

    for (const item of countries) {
      if (item.count > highest) highest = item.count;
      const iso = resolveIsoCode(item.country);
      if (iso) {
        const existing = map.get(iso);
        if (existing) {
          existing.count += item.count;
        } else {
          map.set(iso, { label: item.country, count: item.count });
        }
      }
    }

    return { countsByIso: map, maxCount: Math.max(1, highest) };
  }, [countries]);

  const formatNumber = (val: number | null | undefined) => {
    if (val === null || val === undefined || isNaN(val) || val === 0) return '0';
    return val.toLocaleString();
  };

  return (
    <div className="bg-white rounded-3xl border border-forest-100 p-5 sm:p-7 lg:p-8 shadow-card">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-forest-100 mb-6">
        <div>
          <h3 className="text-base sm:text-xl font-bold text-forest-800 flex items-center gap-2">
            <Globe className="w-5 h-5 text-gold-600" />
            <span>إحصائيات التسجيل حسب الدول</span>
          </h3>
          <p className="text-xs text-charcoal-500 mt-1">
            تُحدث القائمة والخريطة آلياً بناءً على الدولة المحددة في نماذج التسجيل
          </p>
        </div>

        {showFullReportLink && (
          <Link
            href="/statistics"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-600 hover:text-forest-700 group w-fit"
          >
            <span>عرض التقرير الإحصائي الكامل</span>
            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
          </Link>
        )}
      </div>

      {/* Side Country List (Right) + Interactive World Map (Left) matching PDF Page 8 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Right Side Breakdown List */}
        <div className="lg:col-span-4 bg-ivory-50/90 rounded-2xl border border-forest-100 p-4 sm:p-5 h-full flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-forest-900 pb-2.5 mb-3 border-b border-forest-200/60">
              <span>الدولة</span>
              <span>عدد الطالبات</span>
            </div>

            {loading ? (
              <div className="space-y-2.5 py-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-9 bg-forest-100/50 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : countries.length > 0 ? (
              <div className="space-y-2 max-h-[260px] overflow-y-auto pl-1">
                {countries.map((c, idx) => {
                  const pct = totalStudents > 0 ? Math.round((c.count / totalStudents) * 100) : 0;
                  return (
                    <div
                      key={idx}
                      onMouseEnter={() => setHoveredCountry({ label: c.country, count: c.count })}
                      onMouseLeave={() => setHoveredCountry(null)}
                      className="p-2.5 rounded-xl bg-white border border-forest-100/80 hover:border-gold-400 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-bold text-forest-800 truncate">
                          {c.country}
                        </span>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span className="text-xs font-extrabold text-white bg-forest-600 px-2 py-0.5 rounded-md font-sans">
                            {formatNumber(c.count)}
                          </span>
                          <span className="text-[10px] font-semibold text-gold-700 bg-gold-50 px-1.5 py-0.5 rounded">
                            {pct}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-forest-100/80 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-forest-600 h-full rounded-full transition-all duration-700"
                          style={{ width: `${Math.max(6, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 px-3 text-center text-xs text-charcoal-500 leading-relaxed">
                لا توجد تسجيلات معتمدة حالياً، وتظهر أسماء الدول وأعدادها هنا تلقائياً فور التسجيل.
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-forest-200/60 flex items-center justify-between text-[11px] text-charcoal-600">
            <span>عدد الدول النشطة:</span>
            <strong className="text-forest-800 font-sans">{formatNumber(countries.length)}</strong>
          </div>
        </div>

        {/* Left Side World Map Visual */}
        <div className="lg:col-span-8 rounded-2xl bg-[#FAF8F2] border border-forest-100 p-3 sm:p-4 relative">
          {hoveredCountry && (
            <div className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-xl bg-forest-900 text-white text-xs font-bold shadow-md flex items-center gap-2 pointer-events-none">
              <span>{hoveredCountry.label}:</span>
              <span className="text-gold-300">{formatNumber(hoveredCountry.count)} طالبة</span>
            </div>
          )}

          <div className="w-full overflow-hidden">
            <svg
              viewBox="0 0 1000 460"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="خريطة انتشار الطالبات حول العالم"
            >
              {WORLD_MAP_COUNTRIES.map((country) => {
                const match = countsByIso.get(country.id);
                let fill = '#D1CA9F'; // Soft olive-gold matching PDF Page 8
                let stroke = '#FAF8F2';
                let strokeWidth = 0.6;

                if (match) {
                  const ratio = match.count / maxCount;
                  fill = ratio >= 0.6 ? '#153D32' : ratio >= 0.25 ? '#245B4B' : '#3F7D67';
                  stroke = '#B69A65';
                  strokeWidth = 0.9;
                }

                return (
                  <path
                    key={country.id}
                    d={country.d}
                    fill={fill}
                    fillRule="evenodd"
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    className="transition-colors duration-200 hover:opacity-90 cursor-pointer"
                    onMouseEnter={() => {
                      if (match) {
                        setHoveredCountry(match);
                      } else if (country.name) {
                        setHoveredCountry({ label: country.name, count: 0 });
                      }
                    }}
                    onMouseLeave={() => setHoveredCountry(null)}
                  >
                    <title>
                      {match ? `${match.label}: ${match.count}` : country.name}
                    </title>
                  </path>
                );
              })}
            </svg>
          </div>

          {/* Map Legend */}
          <div className="mt-2 pt-2 border-t border-forest-100/70 flex flex-wrap items-center justify-between gap-3 text-[11px] text-charcoal-600">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#153D32] inline-block border border-[#B69A65]" />
                <span>دول مسجل بها طالبات</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D1CA9F] inline-block" />
                <span>بقية دول العالم</span>
              </span>
            </div>
            <span className="text-[10px] text-charcoal-400">
              مرري المؤشر على أي دولة لعرض التفاصيل
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
