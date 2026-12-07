import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Building2, Home, ChevronDown, ChevronRight } from 'lucide-react';
import {
  B2B_AREA_RANGES,
  B2B_OBJECT_TYPES,
  B2B_URGENCY,
  CITIES,
  HERO_CONTENT,
  HOME_AREA_RANGES,
  HOME_CLEAN_TYPES,
  HOME_PLACE_TYPES,
} from '../data/siteData';

export default function HeroSection({
  calcState,
  onCalcChange,
  estimate,
  onSubmitCalc,
}) {
  const stageRef = useRef(null);
  const cleanWordRef = useRef(null);
  const hazeOverlayRef = useRef(null);
  const gloveRef = useRef(null);
  const canvasRef = useRef(null);
  const isFirstRunRef = useRef(true);

  const segment = calcState.segment;
  const copy = HERO_CONTENT[segment];

  // Top-to-bottom sponge wipe animation + Canvas 2D soap foam trail + clip-path reveal
  useEffect(() => {
    const stage = stageRef.current;
    const cleanWord = cleanWordRef.current;
    const hazeOverlay = hazeOverlayRef.current;
    const glove = gloveRef.current;
    const canvas = canvasRef.current;
    if (!stage || !cleanWord || !hazeOverlay || !glove || !canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      gsap.set(cleanWord, { clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.set(hazeOverlay, { opacity: 0 });
      glove.style.transform = 'translate3d(0%, -50%, 0) rotate(0deg)';
      glove.style.opacity = '1';
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let bubbles = [];
    let streaks = [];
    let isAnimating = true;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      const rect = stage.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const spawnFoam = (cx, cy, widthScale) => {
      // Soft wet foam smear blob along the sponge contact edge
      streaks.push({
        x: cx + (Math.random() - 0.5) * 34 * widthScale,
        y: cy + (Math.random() - 0.5) * 14,
        rx: (28 + Math.random() * 34) * widthScale,
        ry: (10 + Math.random() * 14) * widthScale,
        alpha: 0.42 + Math.random() * 0.22,
        life: 0,
        maxLife: 0.62 + Math.random() * 0.24,
      });

      // Crisp micro-bubbles that glisten and pop as the foam clears
      const count = widthScale < 0.7 ? 3 : 6;
      for (let i = 0; i < count; i++) {
        bubbles.push({
          x: cx + (Math.random() - 0.5) * 110 * widthScale,
          y: cy + (Math.random() - 0.5) * 28,
          r: (1.8 + Math.random() * 5.2) * widthScale,
          vx: (Math.random() - 0.5) * 14,
          vy: -8 - Math.random() * 18,
          alpha: 0.55 + Math.random() * 0.35,
          life: 0,
          maxLife: 0.5 + Math.random() * 0.3,
        });
      }
    };

    let lastTime = performance.now();
    const renderLoop = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const rect = stage.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      // Draw evaporating soap foam wash streaks
      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          streaks.splice(i, 1);
          continue;
        }
        const progress = s.life / s.maxLife;
        const opacity = s.alpha * (1 - progress) * (1 - progress);
        const grad = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.rx);
        grad.addColorStop(0, `rgba(255, 255, 255, ${opacity.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(232, 240, 248, ${(opacity * 0.65).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.scale(1, s.ry / s.rx);
        ctx.beginPath();
        ctx.arc(0, 0, s.rx, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }

      // Draw crisp soap micro-bubbles
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.life += dt;
        if (b.life >= b.maxLife) {
          bubbles.splice(i, 1);
          continue;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const p = b.life / b.maxLife;
        const opacity = b.alpha * (1 - p);

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * (1 - p * 0.2), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${(opacity * 0.72).toFixed(3)})`;
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(182, 198, 218, ${(opacity * 0.75).toFixed(3)})`;
        ctx.stroke();

        // Tiny specular highlight dot inside bubble
        if (b.r > 3) {
          ctx.beginPath();
          ctx.arc(b.x - b.r * 0.28, b.y - b.r * 0.28, b.r * 0.22, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${opacity.toFixed(3)})`;
          ctx.fill();
        }
      }

      if (isAnimating || bubbles.length > 0 || streaks.length > 0) {
        rafId = requestAnimationFrame(renderLoop);
      }
    };
    rafId = requestAnimationFrame(renderLoop);

    const isInitial = isFirstRunRef.current;
    isFirstRunRef.current = false;

    const wipeDuration = isInitial ? 1.65 : 1.15;
    const progressObj = { p: 0 };

    const gsapCtx = gsap.context(() => {
      // Starting state: hazy construction dust film over right/center, glove positioned above top-right
      gsap.set(cleanWord, { clipPath: 'inset(0% 0% 100% 0%)' });
      gsap.set(hazeOverlay, { opacity: 0.92, clipPath: 'inset(0% 0% 0% 0%)' });
      glove.style.transform = 'translate3d(-12%, -185%, 0) rotate(-7deg)';
      glove.style.opacity = '1';

      const tl = gsap.timeline({
        delay: isInitial ? 0.18 : 0.04,
        onComplete: () => {
          isAnimating = false;
        },
      });

      // Downward top-to-bottom wipe stroke
      tl.to(
        progressObj,
        {
          p: 1,
          duration: wipeDuration,
          ease: 'power3.inOut',
          onUpdate: () => {
            const p = progressObj.p;
            const rect = stage.getBoundingClientRect();
            const widthScale = Math.min(1, Math.max(0.55, rect.width / 1200));

            // Synchronize top-to-bottom clean reveal with downward sponge position
            const revealBottom = Math.max(0, 100 - p * 108);
            cleanWord.style.clipPath = `inset(0% 0% ${revealBottom.toFixed(2)}% 0%)`;

            // Dust haze recedes downward ahead of the sponge
            const hazeTop = Math.min(100, p * 108);
            hazeOverlay.style.clipPath = `inset(${hazeTop.toFixed(2)}% 0% 0% 0%)`;
            hazeOverlay.style.opacity = String(Math.max(0, 0.92 * (1 - p * 0.95)));

            // Natural diagonal downward path into vertically-centered resting right-edge composition (-50% Y)
            const xPct = -12 + p * 12 + Math.sin(p * Math.PI) * -5;
            const yPct = -185 + p * 135;
            const rot = -7 * (1 - p) + Math.sin(p * Math.PI) * 2.5;
            glove.style.transform = `translate3d(${xPct.toFixed(2)}%, ${yPct.toFixed(2)}%, 0) rotate(${rot.toFixed(2)}deg)`;

            // Spawn soapy foam trail behind the sponge contact area (left side of glove image)
            if (p > 0.03 && p < 0.94) {
              const gRect = glove.getBoundingClientRect();
              const spongeX = gRect.left - rect.left + gRect.width * 0.24;
              const spongeY = gRect.top - rect.top + gRect.height * 0.48;
              spawnFoam(spongeX, spongeY, widthScale);
            }
          },
        },
        0
      );
    }, stageRef);

    return () => {
      isAnimating = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
      gsapCtx.revert();
    };
  }, [segment]);

  return (
    <section
      id="top"
      aria-label="Главный экран Арбайтен Клининг"
      className="relative bg-white overflow-x-clip border-b border-[#162334]/10"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 lg:pt-8 pb-10 sm:pb-12 lg:pb-11">
        {/* TOP-LEFT EDITORIAL HEADLINE + SEGMENT SWITCHER */}
        <div className="relative z-20 max-w-[780px]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5 mb-0.5">
            <h1 className="sr-only">
              {copy.line1} {copy.line2} {copy.line3}
            </h1>
            <span
              aria-hidden="true"
              className="text-[28px] sm:text-[44px] lg:text-[52px] font-extrabold tracking-[-0.035em] leading-[1.08] text-[#162334]"
            >
              {copy.line1}
            </span>

            {/* Audience Switcher right beside first headline line (as in reference) */}
            <div
              role="group"
              aria-label="Выбор сегмента услуг"
              className="inline-flex items-center p-1 rounded-[14px] bg-[#F4F6F9] border border-[#E4E8F0]"
            >
              <button
                type="button"
                aria-pressed={segment === 'b2b'}
                onClick={() => onCalcChange({ segment: 'b2b' })}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-[10px] inline-flex items-center gap-1.5 text-[13px] sm:text-[14px] font-bold transition-all cursor-pointer ${
                  segment === 'b2b'
                    ? 'bg-white text-[#162334] shadow-sm border border-[#E4E8F0]'
                    : 'text-[#526071] hover:text-[#162334] border border-transparent'
                }`}
              >
                <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                Для бизнеса
              </button>
              <button
                type="button"
                aria-pressed={segment === 'home'}
                onClick={() => onCalcChange({ segment: 'home' })}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-[10px] inline-flex items-center gap-1.5 text-[13px] sm:text-[14px] font-bold transition-all cursor-pointer ${
                  segment === 'home'
                    ? 'bg-white text-[#162334] shadow-sm border border-[#E4E8F0]'
                    : 'text-[#526071] hover:text-[#162334] border border-transparent'
                }`}
              >
                <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                Для дома
              </button>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="text-[28px] sm:text-[44px] lg:text-[52px] font-extrabold tracking-[-0.035em] leading-[1.08] text-[#162334]"
          >
            {copy.line2}
          </div>

          <div className="sm:pl-14 lg:pl-20 mt-0.5">
            <div
              aria-hidden="true"
              className="text-[28px] sm:text-[44px] lg:text-[52px] font-extrabold tracking-[-0.035em] leading-[1.08] text-[#162334]"
            >
              {copy.line3}
            </div>
            <p className="mt-3 max-w-[540px] text-[15px] sm:text-[15.5px] leading-[1.52] text-[#526071] font-medium">
              {copy.subtitle}
            </p>
          </div>
        </div>

        {/* CENTRAL VISUAL STAGE: Giant Brand Wordmark + Sponge Wipe + Canvas Soap Foam */}
        <div
          ref={stageRef}
          aria-hidden="true"
          className="relative my-5 sm:my-6 lg:my-4 h-[145px] sm:h-[210px] md:h-[245px] lg:h-[268px] flex items-center select-none overflow-x-clip overflow-y-visible"
        >
          {/* Base muted/dusty brand wordmark layer (before sponge wipes past) */}
          <div className="absolute inset-0 flex items-center justify-start pointer-events-none">
            <span className="font-display font-black uppercase tracking-[-0.045em] leading-none text-[#162334]/22 text-[clamp(2.65rem,11vw,9rem)] whitespace-nowrap">
              АРБАЙТЕН
            </span>
          </div>

          {/* Crisp freshly-wiped brand wordmark revealed top-to-bottom via clip-path */}
          <div
            ref={cleanWordRef}
            className="absolute inset-0 flex items-center justify-start pointer-events-none"
          >
            <span className="font-display font-black uppercase tracking-[-0.045em] leading-none text-[#162334] text-[clamp(2.65rem,11vw,9rem)] whitespace-nowrap">
              АРБАЙТЕН
            </span>
          </div>

          {/* Construction dust & soap veil that wipes downward */}
          <div
            ref={hazeOverlayRef}
            className="absolute inset-0 pointer-events-none rounded-[20px]"
            style={{
              background:
                'linear-gradient(125deg, rgba(244,246,249,0.22) 0%, rgba(236,241,247,0.72) 48%, rgba(226,233,242,0.82) 100%)',
            }}
          />

          {/* Canvas 2D live soap foam & micro-bubble wash trail */}
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
          />

          {/* Photorealistic yellow rubber glove + dark porous sponge + soap foam (transparent PNG) */}
          <img
            ref={gloveRef}
            src="images/hero-glove-sponge.png"
            alt=""
            width={859}
            height={344}
            decoding="async"
            fetchPriority="high"
            className="absolute right-[-6px] sm:right-[-10px] top-1/2 -translate-y-1/2 z-20 w-[56%] sm:w-[49%] md:w-[45%] lg:w-[42%] max-w-[520px] max-h-[96%] h-auto object-contain pointer-events-none will-change-transform drop-shadow-[0_14px_24px_rgba(22,35,52,0.14)]"
          />
        </div>

        {/* BOTTOM INLINE QUICK CALCULATOR (Reference floating white bar) */}
        <div className="relative z-20 max-w-[1060px] mx-auto">
          <p className="text-center text-[15px] sm:text-[17px] font-bold text-[#162334] mb-4">
            {copy.calcCaption}
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitCalc();
            }}
            aria-label="Быстрый расчёт стоимости клининга"
            className="bg-white border border-[#E4E8F0] rounded-[18px] p-2.5 sm:p-3 hero-calc-shadow"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1.15fr_1fr_1fr_auto] gap-2 lg:gap-0 items-stretch">
              {/* Field 1: City */}
              <div className="relative flex flex-col justify-center px-3.5 py-2.5 rounded-[12px] bg-[#F4F6F9] lg:bg-transparent lg:rounded-none lg:border-r lg:border-[#E4E8F0]">
                <label
                  htmlFor="hero-calc-city"
                  className="text-[12px] font-semibold text-[#526071] leading-tight mb-0.5"
                >
                  Город
                </label>
                <div className="relative flex items-center">
                  <select
                    id="hero-calc-city"
                    name="city"
                    value={calcState.city}
                    onChange={(e) => onCalcChange({ city: e.target.value })}
                    className="arbeiten-select w-full pr-6 py-0.5 bg-transparent text-[15px] font-bold text-[#162334] cursor-pointer"
                  >
                    {CITIES.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#526071] absolute right-0 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Field 2: Object Type / Place Type */}
              {segment === 'b2b' ? (
                <div className="relative flex flex-col justify-center px-3.5 py-2.5 rounded-[12px] bg-[#F4F6F9] lg:bg-transparent lg:rounded-none lg:border-r lg:border-[#E4E8F0]">
                  <label
                    htmlFor="hero-calc-b2b-obj"
                    className="text-[12px] font-semibold text-[#526071] leading-tight mb-0.5"
                  >
                    Тип объекта
                  </label>
                  <div className="relative flex items-center">
                    <select
                      id="hero-calc-b2b-obj"
                      name="b2bObject"
                      value={calcState.b2bObject}
                      onChange={(e) => onCalcChange({ b2bObject: e.target.value })}
                      className="arbeiten-select w-full pr-6 py-0.5 bg-transparent text-[15px] font-bold text-[#162334] cursor-pointer"
                    >
                      {B2B_OBJECT_TYPES.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#526071] absolute right-0 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              ) : (
                <div className="relative flex flex-col justify-center px-3.5 py-2.5 rounded-[12px] bg-[#F4F6F9] lg:bg-transparent lg:rounded-none lg:border-r lg:border-[#E4E8F0]">
                  <label
                    htmlFor="hero-calc-home-place"
                    className="text-[12px] font-semibold text-[#526071] leading-tight mb-0.5"
                  >
                    Помещение
                  </label>
                  <div className="relative flex items-center">
                    <select
                      id="hero-calc-home-place"
                      name="homePlace"
                      value={calcState.homePlace}
                      onChange={(e) => onCalcChange({ homePlace: e.target.value })}
                      className="arbeiten-select w-full pr-6 py-0.5 bg-transparent text-[15px] font-bold text-[#162334] cursor-pointer"
                    >
                      {HOME_PLACE_TYPES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#526071] absolute right-0 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              )}

              {/* Field 3: Area */}
              <div className="relative flex flex-col justify-center px-3.5 py-2.5 rounded-[12px] bg-[#F4F6F9] lg:bg-transparent lg:rounded-none lg:border-r lg:border-[#E4E8F0]">
                <label
                  htmlFor="hero-calc-area"
                  className="text-[12px] font-semibold text-[#526071] leading-tight mb-0.5"
                >
                  Площадь
                </label>
                <div className="relative flex items-center">
                  <select
                    id="hero-calc-area"
                    name="area"
                    value={segment === 'b2b' ? calcState.b2bArea : calcState.homeArea}
                    onChange={(e) =>
                      onCalcChange(
                        segment === 'b2b'
                          ? { b2bArea: e.target.value }
                          : { homeArea: e.target.value }
                      )
                    }
                    className="arbeiten-select w-full pr-6 py-0.5 bg-transparent text-[15px] font-bold text-[#162334] cursor-pointer"
                  >
                    {(segment === 'b2b' ? B2B_AREA_RANGES : HOME_AREA_RANGES).map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="w-4 h-4 text-[#526071] absolute right-0 pointer-events-none"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Field 4: Urgency (B2B) or Clean Type (Home) */}
              {segment === 'b2b' ? (
                <div className="relative flex flex-col justify-center px-3.5 py-2.5 rounded-[12px] bg-[#F4F6F9] lg:bg-transparent lg:rounded-none">
                  <label
                    htmlFor="hero-calc-urgency"
                    className="text-[12px] font-semibold text-[#526071] leading-tight mb-0.5"
                  >
                    Срок выхода
                  </label>
                  <div className="relative flex items-center">
                    <select
                      id="hero-calc-urgency"
                      name="b2bUrgency"
                      value={calcState.b2bUrgency}
                      onChange={(e) => onCalcChange({ b2bUrgency: e.target.value })}
                      className="arbeiten-select w-full pr-6 py-0.5 bg-transparent text-[15px] font-bold text-[#162334] cursor-pointer"
                    >
                      {B2B_URGENCY.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#526071] absolute right-0 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              ) : (
                <div className="relative flex flex-col justify-center px-3.5 py-2.5 rounded-[12px] bg-[#F4F6F9] lg:bg-transparent lg:rounded-none">
                  <label
                    htmlFor="hero-calc-clean"
                    className="text-[12px] font-semibold text-[#526071] leading-tight mb-0.5"
                  >
                    Вид уборки
                  </label>
                  <div className="relative flex items-center">
                    <select
                      id="hero-calc-clean"
                      name="homeClean"
                      value={calcState.homeClean}
                      onChange={(e) => onCalcChange({ homeClean: e.target.value })}
                      className="arbeiten-select w-full pr-6 py-0.5 bg-transparent text-[15px] font-bold text-[#162334] cursor-pointer"
                    >
                      {HOME_CLEAN_TYPES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="w-4 h-4 text-[#526071] absolute right-0 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              )}

              {/* Yellow CTA button with circular white arrow badge */}
              <div className="sm:col-span-2 lg:col-span-1 lg:pl-2 flex items-center">
                <button
                  type="submit"
                  className="btn-press w-full lg:w-auto min-h-[54px] pl-5 pr-2.5 py-2 rounded-[14px] bg-[#FFE01B] hover:bg-[#F2D200] text-[#162334] font-extrabold text-[15px] inline-flex items-center justify-between lg:justify-center gap-3.5 cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {segment === 'b2b'
                      ? 'Рассчитать смету'
                      : `Заказать от ${estimate.shortCtaPrice} ₽`}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-9 h-9 rounded-full bg-white text-[#162334] inline-flex items-center justify-center shrink-0 shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4 stroke-[2.6]" />
                  </span>
                </button>
              </div>
            </div>
          </form>

          {/* Compact factual estimate readout right under the calculator */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[13px] font-semibold text-[#526071]">
            <span>
              Ориентир: <strong className="text-[#162334]">{estimate.priceRangeText}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#CBD4E1]">
              ·
            </span>
            <span>
              Бригада: <strong className="text-[#162334]">{estimate.crew}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#CBD4E1]">
              ·
            </span>
            <span>Работаем 24/7, договор и ЭДО</span>
          </div>
        </div>
      </div>

      {/* Bottom dark-navy trapezoid anchor tab matching reference */}
      <div className="flex justify-center">
        <a
          href="#cases"
          className="hero-bottom-notch inline-flex flex-col items-center justify-center bg-[#162334] hover:bg-[#1E3148] text-white px-10 sm:px-14 pt-3 pb-2.5 text-[13px] font-semibold transition-colors"
        >
          <span>Выполненные объекты</span>
          <ChevronDown className="w-4 h-4 mt-0.5 text-[#FFE01B]" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
