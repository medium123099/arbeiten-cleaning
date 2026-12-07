import { ArrowUpRight, Check, Clock, ShieldCheck, Users } from 'lucide-react';
import { SERVICE_TABS, SERVICES } from '../data/siteData';

export default function ServicesSection({ activeTab, onTabChange, onSelectService }) {
  const visibleServices = SERVICES.filter((s) => s.category === activeTab);

  return (
    <section id="directions" className="py-16 sm:py-20 lg:py-24 bg-[#F4F6F9] border-b border-[#E4E8F0]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header + segment filter */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-[560px]">
            <h2 className="text-[30px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#162334]">
              Направления работы и производительность
            </h2>
            <p className="mt-3 text-[16px] leading-[1.55] text-[#526071] font-medium">
              Закрываем промышленные площади, предсдаточные объёмы застройщиков и сложные частные объекты после ремонта.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Фильтр направлений клининга"
            className="inline-flex flex-wrap sm:flex-nowrap gap-1.5 p-1.5 rounded-[14px] bg-white border border-[#E4E8F0] self-start xl:self-auto shrink-0"
          >
            {SERVICE_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onTabChange(tab.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-[10px] text-[14px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#162334] text-white'
                      : 'text-[#526071] hover:text-[#162334] hover:bg-[#F4F6F9]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Service cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
          {visibleServices.map((service) => (
            <article
              key={service.id}
              className="card-lift bg-white border border-[#E4E8F0] rounded-[20px] p-6 sm:p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F4F6F9] text-[#162334] text-[13px] font-bold">
                    {service.performance}
                  </span>
                </div>

                <h3 className="text-[20px] sm:text-[22px] font-extrabold tracking-[-0.02em] leading-[1.25] text-[#162334]">
                  {service.title}
                </h3>

                <ul className="mt-4 space-y-2.5">
                  {service.tasks.map((task) => (
                    <li
                      key={task}
                      className="flex items-start gap-2.5 text-[15px] leading-[1.5] text-[#526071]"
                    >
                      <Check
                        className="w-4 h-4 text-[#162334] shrink-0 mt-1 stroke-[2.5]"
                        aria-hidden="true"
                      />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-5 border-t border-[#E4E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-[13px] leading-[1.45] text-[#526071] font-medium max-w-[340px]">
                  <span className="text-[#162334] font-bold">Техника: </span>
                  {service.equipment}
                </p>

                <button
                  type="button"
                  onClick={() => onSelectService(service.calcPreset)}
                  className="btn-press min-h-[44px] px-4 py-2 rounded-[12px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[14px] font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  Рассчитать
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Dedicated B2B / Developers Urgent Handover Block */}
        <div className="mt-8 lg:mt-10 bg-[#162334] text-white rounded-[24px] p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-8 items-center">
            <div>
              <h3 className="text-[24px] sm:text-[32px] font-extrabold tracking-[-0.025em] leading-[1.15]">
                Срочная сдача объектов для застройщиков и генподрядчиков
              </h3>
              <p className="mt-3.5 text-[15px] sm:text-[16px] leading-[1.6] text-[#CBD4E1] max-w-[600px]">
                Берём в работу жилые комплексы этажами и секциями перед выдачей ключей дольщикам.
                Удаляем строительные смеси, затирку и клей с окон, фасадов, МОПов и чистовой отделки
                с жёстким соблюдением графика ввода в эксплуатацию.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white/6 border border-white/10 rounded-[14px] p-4">
                  <Clock className="w-5 h-5 text-[#FFE01B] mb-2" aria-hidden="true" />
                  <div className="text-[18px] font-extrabold">За 24 часа</div>
                  <div className="text-[13px] text-[#CBD4E1] mt-0.5">выход усиленной бригады</div>
                </div>
                <div className="bg-white/6 border border-white/10 rounded-[14px] p-4">
                  <Users className="w-5 h-5 text-[#FFE01B] mb-2" aria-hidden="true" />
                  <div className="text-[18px] font-extrabold">10–40 человек</div>
                  <div className="text-[13px] text-[#CBD4E1] mt-0.5">работа в 2 смены 24/7</div>
                </div>
                <div className="bg-white/6 border border-white/10 rounded-[14px] p-4">
                  <ShieldCheck className="w-5 h-5 text-[#FFE01B] mb-2" aria-hidden="true" />
                  <div className="text-[18px] font-extrabold">Договор и ЭДО</div>
                  <div className="text-[13px] text-[#CBD4E1] mt-0.5">безнал и закрывающие акты</div>
                </div>
              </div>
            </div>

            <div className="bg-white/6 border border-white/12 rounded-[18px] p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="text-[18px] font-bold text-white">
                  Нужно сдать квартиры или коммерческие площади к приёмке?
                </div>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#CBD4E1]">
                  Пришлите ведомость площадей или видеообзор объекта — подготовим смету, состав бригады и график смен в день обращения.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSelectService({
                    segment: 'b2b',
                    objectType: 'developer',
                    area: '3000-10000',
                    urgency: 'urgent24',
                  })
                }
                className="btn-press min-h-[50px] w-full px-5 rounded-[14px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Запросить смету для застройщика
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
