import {
  B2B_AREA_RANGES,
  B2B_OBJECT_TYPES,
  B2B_URGENCY,
  CITIES,
  CONTACTS,
  HOME_AREA_RANGES,
  HOME_CLEAN_TYPES,
  HOME_PLACE_TYPES,
} from '../data/siteData';

export function formatRub(amount) {
  return new Intl.NumberFormat('ru-RU').format(Math.round(amount / 100) * 100);
}

export function calculateEstimate(state) {
  const city = CITIES.find((c) => c.id === state.city) || CITIES[0];

  if (state.segment === 'b2b') {
    const obj = B2B_OBJECT_TYPES.find((o) => o.id === state.b2bObject) || B2B_OBJECT_TYPES[0];
    const area = B2B_AREA_RANGES.find((a) => a.id === state.b2bArea) || B2B_AREA_RANGES[0];
    const urgency = B2B_URGENCY.find((u) => u.id === state.b2bUrgency) || B2B_URGENCY[0];

    const cityFactor = city.id === 'moscow' ? 1.15 : 1.0;
    const min = Math.max(45000, area.avgArea * obj.rateMin * urgency.multiplier * cityFactor);
    const max = Math.max(min + 35000, area.avgArea * obj.rateMax * urgency.multiplier * cityFactor);

    return {
      segment: 'b2b',
      cityName: city.name,
      objectLabel: obj.label,
      areaLabel: area.label,
      detailLabel: urgency.label,
      crew: area.crew,
      minPrice: min,
      maxPrice: max,
      priceRangeText: `${formatRub(min)} – ${formatRub(max)} ₽`,
      shortCtaPrice: formatRub(min),
    };
  }

  const place = HOME_PLACE_TYPES.find((p) => p.id === state.homePlace) || HOME_PLACE_TYPES[0];
  const area = HOME_AREA_RANGES.find((a) => a.id === state.homeArea) || HOME_AREA_RANGES[0];
  const clean = HOME_CLEAN_TYPES.find((c) => c.id === state.homeClean) || HOME_CLEAN_TYPES[0];

  const cityFactor = city.id === 'moscow' ? 1.15 : 1.0;
  const min = Math.max(12500, area.baseArea * clean.rate * place.multiplier * cityFactor);
  const max = Math.round(min * 1.25);

  return {
    segment: 'home',
    cityName: city.name,
    objectLabel: place.label,
    areaLabel: area.label,
    detailLabel: clean.label,
    crew: area.crew,
    minPrice: min,
    maxPrice: max,
    priceRangeText: `от ${formatRub(min)} ₽`,
    shortCtaPrice: formatRub(min),
  };
}

export function buildMessengerText(estimate, extra = {}) {
  const lines = [
    'Здравствуйте! Нужен расчёт клининга (Арбайтен Клининг).',
    `Сегмент: ${estimate.segment === 'b2b' ? 'Для бизнеса (юрлицо)' : 'Для дома'}`,
    `Город: ${extra.cityName || estimate.cityName}`,
    `Объект: ${extra.objectType || estimate.objectLabel}`,
    `Площадь: ${extra.area || estimate.areaLabel}`,
    `Параметры: ${estimate.detailLabel}`,
    `Ориентир по калькулятору: ${estimate.priceRangeText}`,
  ];
  if (extra.phone) {
    lines.push(`Телефон: ${extra.phone}`);
  }
  return lines.join('\n');
}

export function getWhatsAppUrl(text) {
  return `https://wa.me/${CONTACTS.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function getTelegramUrl(text) {
  return `https://t.me/+${CONTACTS.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
