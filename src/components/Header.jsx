import { useState } from 'react';
import { Phone, MapPin, Menu, X, ChevronDown } from 'lucide-react';
import { CITIES } from '../data/siteData';

const NAV_LINKS = [
  { href: '#directions', label: 'Направления' },
  { href: '#equipment', label: 'Технологии' },
  { href: '#cases', label: 'Кейсы' },
  { href: '#reviews', label: 'Отзывы' },
  { href: '#quote', label: 'Расчёт' },
];

/**
 * Adapted brand logo from Арбайтен Клининг's official КП mark
 * (pitched roof chevron + bold АРБАЙТЕН + tracked КЛИНИНГ), restyled to site palette.
 */
export function BrandLogo({ dark = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none">
      {/* Iconic pitched roof chevron badge from original logo */}
      <span
        aria-hidden="true"
        className={`w-9 h-9 rounded-[10px] inline-flex items-center justify-center shrink-0 ${
          dark ? 'bg-[#FFE01B]' : 'bg-[#162334]'
        }`}
      >
        <svg viewBox="0 0 32 32" fill="none" className="w-6 h-6">
          <path
            d="M4.5 18.5L16 9L27.5 18.5V23.5L16 14L4.5 23.5V18.5Z"
            fill={dark ? '#162334' : '#FFE01B'}
          />
        </svg>
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-black uppercase text-[15px] sm:text-[16px] tracking-[-0.02em] ${
            dark ? 'text-white' : 'text-[#162334]'
          }`}
        >
          АРБАЙТЕН
        </span>
        <span
          className={`mt-1 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.28em] ${
            dark ? 'text-[#FFE01B]' : 'text-[#526071]'
          }`}
        >
          КЛИНИНГ
        </span>
      </span>
    </span>
  );
}

export default function Header({ cityId, onCityChange, onOpenModal }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const currentCity = CITIES.find((c) => c.id === cityId) || CITIES[0];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E4E8F0]/80">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-2 xl:gap-4">
        {/* Left: Adapted official brand logo + compact city selector */}
        <div className="flex items-center gap-2.5 xl:gap-4 shrink-0">
          <a
            href="#top"
            className="inline-flex items-center focus-visible:rounded-lg"
            aria-label="Арбайтен Клининг — на главную"
          >
            <BrandLogo />
          </a>

          <div className="relative hidden sm:flex items-center shrink-0">
            <MapPin
              className="w-3.5 h-3.5 text-[#526071] absolute left-2.5 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="header-city-select" className="visually-hidden">
              Выбор города
            </label>
            <select
              id="header-city-select"
              value={cityId}
              onChange={(e) => onCityChange(e.target.value)}
              className="arbeiten-select pl-7 pr-6 h-9 max-w-[132px] rounded-full bg-[#F4F6F9] hover:bg-[#EBF0F6] border border-[#E4E8F0] text-[13px] font-semibold text-[#162334] cursor-pointer transition-colors"
            >
              {CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-[#526071] absolute right-2 pointer-events-none"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Center: Clean light navigation capsule */}
        <nav
          aria-label="Основная навигация"
          className="hidden lg:flex items-center bg-[#F6F8FA] border border-[#E4E8F0] rounded-full px-1.5 py-1 shrink-0"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-2.5 xl:px-4 py-2 rounded-full text-[13px] xl:text-[14px] font-medium text-[#162334] hover:bg-white hover:shadow-xs transition-all whitespace-nowrap"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right: Square navy phone button + Yellow CTA + Mobile menu toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={currentCity.primaryPhoneHref}
            aria-label={`Позвонить: ${currentCity.primaryPhone}`}
            title={currentCity.primaryPhone}
            className="btn-press inline-flex items-center justify-center w-11 h-11 rounded-[12px] bg-[#162334] text-white hover:bg-[#22354D] shrink-0"
          >
            <Phone className="w-[18px] h-[18px]" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onOpenModal}
            className="btn-press hidden sm:inline-flex items-center justify-center h-11 px-3.5 xl:px-5 rounded-[12px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[13px] xl:text-[14px] font-bold tracking-[-0.01em] whitespace-nowrap cursor-pointer"
          >
            Рассчитать объект
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileMenuOpen ? 'Закрыть меню' : 'Открыть меню'}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] text-[#162334] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-panel"
          className="lg:hidden bg-white border-b border-[#E4E8F0] px-4 pt-3 pb-5 shadow-lg"
        >
          <div className="mb-4">
            <label
              htmlFor="mobile-city-select"
              className="block text-[12px] font-semibold text-[#526071] mb-1.5"
            >
              Город обслуживания
            </label>
            <div className="relative">
              <select
                id="mobile-city-select"
                value={cityId}
                onChange={(e) => onCityChange(e.target.value)}
                className="arbeiten-select w-full h-11 pl-3.5 pr-9 rounded-[12px] bg-[#F4F6F9] border border-[#E4E8F0] text-[15px] font-semibold text-[#162334]"
              >
                {CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-[#526071] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          <nav aria-label="Мобильное меню" className="flex flex-col gap-1 mb-4">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="min-h-[44px] flex items-center px-3 rounded-[10px] text-[16px] font-semibold text-[#162334] hover:bg-[#F4F6F9]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="pt-3 border-t border-[#E4E8F0] flex flex-col gap-2.5">
            <a
              href={currentCity.primaryPhoneHref}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#F4F6F9] text-[#162334] text-[15px] font-bold"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              {currentCity.primaryPhone}
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenModal();
              }}
              className="btn-press min-h-[48px] w-full rounded-[12px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[15px] font-bold cursor-pointer"
            >
              Рассчитать объект
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
