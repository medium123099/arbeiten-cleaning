import { CheckCircle2, ExternalLink, FileCheck2, MapPin, Star } from 'lucide-react';
import { B2B_STANDARDS, CASE_STUDIES, REVIEWS, TRUSTED_CLIENTS, WORK_STEPS } from '../data/siteData';

export default function CasesAndProcessSection() {
  return (
    <>
      {/* SCREEN 4: COMPLETED PROJECTS IN 4 CITIES + REAL CLIENTS + B2B CONTRACT STANDARDS */}
      <section id="cases" className="py-16 sm:py-20 lg:py-24 bg-[#F4F6F9] border-b border-[#E4E8F0]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div className="max-w-[680px]">
              <h2 className="text-[30px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#162334]">
                Выполненные объекты и крупные заказчики
              </h2>
              <p className="mt-3 text-[16px] leading-[1.55] text-[#526071] font-medium">
                Казань, Москва, Екатеринбург и Краснодар — реальные объёмы, смета с НДС и состав бригад.
              </p>
            </div>
          </div>

          {/* Static B2B Client Roster (from official КП, zero marquee) */}
          <div className="mb-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {TRUSTED_CLIENTS.map((client) => (
              <div
                key={client.name}
                className="bg-white border border-[#E4E8F0] rounded-[16px] px-4 py-3.5 flex flex-col justify-center"
              >
                <div className="text-[15px] font-extrabold text-[#162334] leading-snug">
                  {client.name}
                </div>
                <div className="text-[12px] font-medium text-[#526071] mt-0.5 leading-snug">
                  {client.detail}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {CASE_STUDIES.map((item) => (
              <article
                key={item.id}
                className="card-lift bg-white border border-[#E4E8F0] rounded-[22px] overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#E4E8F0] relative">
                  <img
                    src={item.image}
                    alt={`${item.title} — ${item.city}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.025]"
                  />
                  <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[#162334] text-[13px] font-bold shadow-xs">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    {item.city}
                  </span>
                  <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-[#162334]/90 text-white text-[12px] font-bold">
                    {item.segment}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-[19px] sm:text-[21px] font-extrabold tracking-[-0.02em] leading-[1.25] text-[#162334]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-[14px] sm:text-[15px] leading-[1.55] text-[#526071]">
                      {item.result}
                    </p>
                  </div>

                  <dl className="mt-5 pt-4 border-t border-[#E4E8F0] grid grid-cols-3 gap-3">
                    <div>
                      <dt className="text-[12px] font-semibold text-[#526071]">Площадь</dt>
                      <dd className="text-[15px] font-extrabold text-[#162334] mt-0.5">{item.area}</dd>
                    </div>
                    <div>
                      <dt className="text-[12px] font-semibold text-[#526071]">Срок / Смета</dt>
                      <dd className="text-[15px] font-extrabold text-[#162334] mt-0.5">{item.duration}</dd>
                    </div>
                    <div>
                      <dt className="text-[12px] font-semibold text-[#526071]">Бригада</dt>
                      <dd className="text-[14px] font-extrabold text-[#162334] mt-0.5 leading-snug">{item.crew}</dd>
                    </div>
                  </dl>
                </div>
              </article>
            ))}
          </div>

          {/* B2B Legal & Accounting Standards Bar */}
          <div className="mt-8 bg-white border border-[#E4E8F0] rounded-[20px] p-6 sm:p-7">
            <div className="flex flex-col lg:flex-row lg:items-center gap-6">
              <div className="flex items-center gap-3 shrink-0">
                <div className="w-11 h-11 rounded-[12px] bg-[#FFE01B] text-[#162334] flex items-center justify-center shrink-0">
                  <FileCheck2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[18px] font-extrabold text-[#162334]">
                    Стандарты работы с юрлицами
                  </h3>
                  <p className="text-[13px] font-medium text-[#526071]">
                    Полный пакет закрывающих документов
                  </p>
                </div>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 flex-1">
                {B2B_STANDARDS.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 text-[14px] font-semibold text-[#162334]"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[#162334] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SCREEN 5: WORK PROCESS (1–4) + REPUTATION 4.8★ */}
      <section id="reviews" className="py-16 sm:py-20 lg:py-24 bg-white border-b border-[#E4E8F0]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* 4 Clear Steps (1, 2, 3, 4 — no leading zeros) */}
          <div className="max-w-[660px] mb-10">
            <h2 className="text-[30px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#162334]">
              Порядок работы от заявки до акта
            </h2>
            <p className="mt-3 text-[16px] leading-[1.55] text-[#526071] font-medium">
              Фиксируем цену и сроки до старта, привозим всё оборудование сами и сдаём объект по чек-листу.
            </p>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORK_STEPS.map((step) => (
              <li
                key={step.num}
                className="bg-[#F4F6F9] border border-[#E4E8F0] rounded-[20px] p-6 flex flex-col"
              >
                <span className="w-10 h-10 rounded-[12px] bg-[#FFE01B] text-[#162334] font-display font-extrabold text-[17px] inline-flex items-center justify-center mb-4">
                  {step.num}
                </span>
                <h3 className="text-[18px] font-extrabold text-[#162334] leading-snug">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.55] text-[#526071]">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>

          {/* Live Yandex Maps Reviews Widget + Verified Highlights */}
          <div className="mt-16 pt-14 border-t border-[#E4E8F0]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-9">
              <div>
                <h3 className="text-[26px] sm:text-[34px] font-extrabold tracking-[-0.025em] leading-[1.15] text-[#162334]">
                  Живые отзывы с Яндекс Карт (4.8 ★)
                </h3>
                <p className="mt-2 text-[15px] sm:text-[16px] text-[#526071] font-medium">
                  Подтверждённая карточка компании «Арбайтен Клининг» в Яндекс Картах и высокий рейтинг в 2ГИС.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href="https://yandex.ru/maps/org/arbayten_klining/1324700755/reviews/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press flex items-center gap-3 px-4 py-3 rounded-[16px] bg-[#162334] hover:bg-[#22354D] text-white"
                >
                  <div className="flex items-center gap-1 text-[#FFE01B]">
                    <Star className="w-5 h-5 fill-[#FFE01B]" aria-hidden="true" />
                    <span className="text-[22px] font-extrabold leading-none">4.8</span>
                  </div>
                  <div className="text-[13px] leading-tight">
                    <div className="font-bold inline-flex items-center gap-1">
                      Яндекс Карты
                      <ExternalLink className="w-3.5 h-3.5 text-[#FFE01B]" aria-hidden="true" />
                    </div>
                    <div className="text-[#CBD4E1]">открыть все отзывы</div>
                  </div>
                </a>

                <div className="flex items-center gap-3 px-4 py-3 rounded-[16px] bg-[#F4F6F9] border border-[#E4E8F0] text-[#162334]">
                  <Star className="w-5 h-5 text-[#162334] fill-[#FFE01B]" aria-hidden="true" />
                  <div className="text-[13px] leading-tight">
                    <div className="font-bold">Высокий рейтинг в 2ГИС</div>
                    <div className="text-[#526071]">Казань · филиалы 24/7</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 items-start">
              {/* Official Embedded Live Yandex Maps Reviews Widget (org 1324700755) */}
              <div className="bg-white border border-[#E4E8F0] rounded-[22px] overflow-hidden shadow-xs">
                <div className="relative w-full h-[560px]">
                  <iframe
                    title="Отзывы об Арбайтен Клининг на Яндекс Картах"
                    src="https://yandex.ru/maps-reviews-widget/1324700755?comments"
                    loading="lazy"
                    className="w-full h-full border-0"
                  />
                </div>
                <div className="px-4 py-2.5 bg-[#F4F6F9] border-t border-[#E4E8F0] flex items-center justify-between text-[12px] text-[#526071]">
                  <span>Виджет обновляется напрямую из Яндекс Карт</span>
                  <a
                    href="https://yandex.ru/maps/org/arbayten_klining/1324700755/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#162334] hover:underline inline-flex items-center gap-1"
                  >
                    Арбайтен Клининг на карте
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Concise B2B & Private Client Highlights alongside the live widget */}
              <div className="grid grid-cols-1 gap-4">
                {REVIEWS.slice(0, 3).map((review) => (
                  <article
                    key={review.author}
                    className="bg-[#F4F6F9] border border-[#E4E8F0] rounded-[20px] p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div
                          className="flex items-center gap-0.5 text-[#162334]"
                          aria-label={`Оценка ${review.rating} из 5`}
                        >
                          {Array.from({ length: review.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-4 h-4 fill-[#FFE01B] text-[#162334]"
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <span className="text-[12px] font-bold text-[#526071] bg-white px-2.5 py-0.5 rounded-full border border-[#E4E8F0]">
                          {review.source}
                        </span>
                      </div>

                      <p className="text-[14px] sm:text-[15px] leading-[1.55] text-[#162334]">
                        «{review.text}»
                      </p>
                    </div>

                    <div className="mt-3.5 pt-3 border-t border-[#E4E8F0]">
                      <div className="text-[14px] font-extrabold text-[#162334]">
                        {review.author}
                      </div>
                      <div className="text-[12px] text-[#526071] font-medium">
                        {review.role}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
