import { useRef, useState } from 'react';
import { MoveHorizontal, Wrench } from 'lucide-react';
import { EQUIPMENT_LIST, FOUR_REASONS } from '../data/siteData';

export default function BeforeAfterSection() {
  const [position, setPosition] = useState(50);
  const containerRef = useRef(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <section id="equipment" className="py-16 sm:py-20 lg:py-24 bg-white border-b border-[#E4E8F0]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-[700px] mb-10 sm:mb-12">
          <h2 className="text-[30px] sm:text-[40px] lg:text-[44px] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#162334]">
            Результат механизированной очистки и собственный парк техники
          </h2>
          <p className="mt-3 text-[16px] leading-[1.55] text-[#526071] font-medium">
            Удаляем бетонную пыль, цементную плёнку, затирку и следы техники без белесого налёта и повреждения покрытий.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 lg:gap-10 items-start">
          {/* Interactive Before / After Curtain */}
          <div className="w-full">
            <div
              ref={containerRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative aspect-[16/10] w-full rounded-[22px] overflow-hidden border border-[#E4E8F0] select-none touch-none cursor-ew-resize bg-[#F4F6F9]"
            >
              {/* RIGHT / BASE LAYER: AFTER CLEANING */}
              <img
                src="images/after-industrial.jpg"
                alt="Производственный цех после механизированной размывки пола"
                width={1408}
                height={768}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />

              {/* LEFT / CLIPPED LAYER: BEFORE CLEANING */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{ clipPath: `inset(0 ${(100 - position).toFixed(2)}% 0 0)` }}
              >
                <img
                  src="images/before-industrial.jpg"
                  alt="Производственный цех со строительной пылью и следами до уборки"
                  width={1408}
                  height={768}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Clean corner state labels */}
              <span className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-[10px] bg-[#162334]/85 text-white text-[13px] font-bold backdrop-blur-xs pointer-events-none">
                До уборки
              </span>
              <span className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-[10px] bg-[#FFE01B] text-[#162334] text-[13px] font-extrabold pointer-events-none">
                После уборки
              </span>

              {/* Vertical divider line + tactile handle */}
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 z-20 w-[3px] bg-white shadow-[0_0_12px_rgba(22,35,52,0.45)] pointer-events-none"
                style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FFE01B] border-[3px] border-white text-[#162334] shadow-lg flex items-center justify-center">
                  <MoveHorizontal className="w-5 h-5 stroke-[2.4]" />
                </div>
              </div>

              {/* Accessible keyboard slider synchronized with pointer drag */}
              <label htmlFor="before-after-range" className="visually-hidden">
                Сравнение поверхности до и после уборки
              </label>
              <input
                id="before-after-range"
                type="range"
                min={4}
                max={96}
                value={Math.round(position)}
                onChange={(e) => setPosition(Number(e.target.value))}
                aria-valuetext={`${Math.round(position)}% до уборки`}
                className="visually-hidden"
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="bg-[#F4F6F9] border border-[#E4E8F0] rounded-[14px] p-3 sm:p-3.5">
                <div className="text-[15px] sm:text-[20px] font-extrabold text-[#162334] whitespace-nowrap">с 2010 года</div>
                <div className="text-[12px] sm:text-[13px] text-[#526071] mt-0.5">16+ лет на промышленных объектах</div>
              </div>
              <div className="bg-[#F4F6F9] border border-[#E4E8F0] rounded-[14px] p-3 sm:p-3.5">
                <div className="text-[15px] sm:text-[20px] font-extrabold text-[#162334] whitespace-nowrap">0 судов</div>
                <div className="text-[12px] sm:text-[13px] text-[#526071] mt-0.5">по ущербу за 10+ лет работы</div>
              </div>
              <div className="bg-[#F4F6F9] border border-[#E4E8F0] rounded-[14px] p-3 sm:p-3.5">
                <div className="text-[15px] sm:text-[20px] font-extrabold text-[#162334] whitespace-nowrap">66 позиций</div>
                <div className="text-[12px] sm:text-[13px] text-[#526071] mt-0.5">инвентаря и концентратов</div>
              </div>
            </div>
          </div>

          {/* Equipment Arsenal Cards */}
          <div className="grid grid-cols-1 gap-4">
            {EQUIPMENT_LIST.map((item) => (
              <div
                key={item.title}
                className="bg-[#F4F6F9] border border-[#E4E8F0] rounded-[18px] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-[10px] bg-white border border-[#E4E8F0] flex items-center justify-center shrink-0">
                      <Wrench className="w-4 h-4 text-[#162334]" aria-hidden="true" />
                    </span>
                    <h3 className="text-[17px] font-extrabold text-[#162334] leading-snug">
                      {item.title}
                    </h3>
                  </div>
                </div>
                <div className="mt-2.5 text-[13px] font-bold text-[#162334]">
                  {item.spec}
                </div>
                <p className="mt-1.5 text-[14px] leading-[1.5] text-[#526071]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Key Differentiators from Official Commercial Proposal */}
        <div className="mt-14 pt-12 border-t border-[#E4E8F0]">
          <div className="max-w-[700px] mb-8">
            <h3 className="text-[24px] sm:text-[32px] font-extrabold tracking-[-0.025em] leading-[1.15] text-[#162334]">
              4 технологических стандарта, которые мы выполняем на каждом объекте
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {FOUR_REASONS.map((reason) => (
              <div
                key={reason.num}
                className="bg-[#F4F6F9] border border-[#E4E8F0] rounded-[20px] p-6 flex items-start gap-4"
              >
                <span className="w-10 h-10 rounded-[12px] bg-[#162334] text-[#FFE01B] font-display font-extrabold text-[17px] inline-flex items-center justify-center shrink-0">
                  {reason.num}
                </span>
                <div>
                  <h4 className="text-[17px] sm:text-[18px] font-extrabold text-[#162334] leading-snug">
                    {reason.title}
                  </h4>
                  <p className="mt-2 text-[14px] leading-[1.55] text-[#526071]">
                    {reason.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
