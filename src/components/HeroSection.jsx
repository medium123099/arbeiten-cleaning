import { useEffect, useRef, useState } from 'react';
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

/**
 * Paints a very light, organic misty soap/dust sheen strictly along the right-hand
 * vertical wipe corridor (never a grey box, never covering the company name).
 * The sponge smoothly erases it top-to-bottom via Canvas `destination-out`.
 */
function paintRightCorridorMist(ctx, width, height) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();

  const corridorX = width * 0.78;
  const corridorRx = Math.max(90, width * 0.16);
  const corridorRy = height * 0.56;

  const grad = ctx.createRadialGradient(
    corridorX,
    height * 0.48,
    corridorRx * 0.1,
    corridorX,
    height * 0.48,
    Math.max(corridorRx, corridorRy)
  );
  grad.addColorStop(0, 'rgba(226, 234, 244, 0.44)');
  grad.addColorStop(0.55, 'rgba(236, 242, 248, 0.22)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.beginPath();
  ctx.ellipse(corridorX, height * 0.48, corridorRx, corridorRy, 0.08, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.restore();
}

export default function HeroSection({
  calcState,
  onCalcChange,
  estimate,
  onSubmitCalc,
}) {
  const stageRef = useRef(null);
  const gloveRef = useRef(null);
  const dustCanvasRef = useRef(null);
  const foamCanvasRef = useRef(null);
  const isFirstRunRef = useRef(true);
  const [replayNonce, setReplayNonce] = useState(0);

  const segment = calcState.segment;
  const copy = HERO_CONTENT[segment];

  // Calm, silky top-to-bottom sponge wipe with glossy foam & bubbles beside АРБАЙТЕН
  useEffect(() => {
    const stage = stageRef.current;
    const glove = gloveRef.current;
    const dustCanvas = dustCanvasRef.current;
    const foamCanvas = foamCanvasRef.current;
    if (!stage || !glove || !dustCanvas || !foamCanvas) return;

    const dustCtx = dustCanvas.getContext('2d');
    const foamCtx = foamCanvas.getContext('2d');
    if (!dustCtx || !foamCtx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const setupCanvases = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));
      for (const c of [dustCanvas, foamCanvas]) {
        c.width = Math.floor(w * dpr);
        c.height = Math.floor(h * dpr);
      }
      dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      foamCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    const { w: stageW, h: stageH } = setupCanvases();

    if (prefersReduced) {
      dustCtx.clearRect(0, 0, stageW, stageH);
      foamCtx.clearRect(0, 0, stageW, stageH);
      glove.style.transform = 'translate3d(0px, -50%, 0px) rotate(0deg)';
      glove.style.opacity = '1';
      return;
    }

    paintRightCorridorMist(dustCtx, stageW, stageH);

    let rafId = 0;
    let isAnimating = true;
    const bubbles = [];
    const lather = [];

    const eraseMistAtSponge = (sx, sy, spongeW, spongeH, angleRad) => {
      dustCtx.save();
      dustCtx.globalCompositeOperation = 'destination-out';
      dustCtx.translate(sx, sy);
      dustCtx.rotate(angleRad);

      const radius = Math.max(spongeW, spongeH) * 0.85;
      const grad = dustCtx.createRadialGradient(0, 0, radius * 0.25, 0, 0, radius);
      grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
      grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.85)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      dustCtx.beginPath();
      dustCtx.arc(0, 0, radius, 0, Math.PI * 2);
      dustCtx.fillStyle = grad;
      dustCtx.fill();
      dustCtx.restore();
    };

    const spawnSoapTrail = (sx, sy, widthScale) => {
      // Soft wet soapy foam trail following the sponge downward
      lather.push({
        x: sx + (Math.random() - 0.5) * 26 * widthScale,
        y: sy - 8 + (Math.random() - 0.5) * 16 * widthScale,
        rx: (26 + Math.random() * 24) * widthScale,
        ry: (14 + Math.random() * 14) * widthScale,
        rot: -0.22 + (Math.random() - 0.5) * 0.25,
        alpha: 0.36 + Math.random() * 0.16,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.35,
      });

      // Sparkling translucent soap bubbles
      const count = widthScale < 0.65 ? 2 : 4;
      for (let i = 0; i < count; i++) {
        bubbles.push({
          x: sx + (Math.random() - 0.5) * 84 * widthScale,
          y: sy - 6 + (Math.random() - 0.5) * 44 * widthScale,
          r: (1.8 + Math.random() * 5.4) * widthScale,
          vx: (Math.random() - 0.5) * 12,
          vy: -8 - Math.random() * 14,
          alpha: 0.62 + Math.random() * 0.32,
          life: 0,
          maxLife: 0.85 + Math.random() * 0.45,
        });
      }
    };

    let lastTime = performance.now();
    const renderFoam = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const rect = stage.getBoundingClientRect();
      foamCtx.clearRect(0, 0, rect.width, rect.height);

      for (let i = lather.length - 1; i >= 0; i--) {
        const s = lather[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          lather.splice(i, 1);
          continue;
        }
        const p = s.life / s.maxLife;
        const opacity = s.alpha * (1 - p) * (1 - p);
        const grad = foamCtx.createRadialGradient(0, 0, 1, 0, 0, s.rx);
        grad.addColorStop(0, `rgba(255, 255, 255, ${opacity.toFixed(3)})`);
        grad.addColorStop(0.58, `rgba(220, 232, 246, ${(opacity * 0.68).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        foamCtx.save();
        foamCtx.translate(s.x, s.y);
        foamCtx.rotate(s.rot);
        foamCtx.scale(1, s.ry / s.rx);
        foamCtx.beginPath();
        foamCtx.arc(0, 0, s.rx, 0, Math.PI * 2);
        foamCtx.fillStyle = grad;
        foamCtx.fill();
        foamCtx.restore();
      }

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

        foamCtx.beginPath();
        foamCtx.arc(b.x, b.y, b.r * (1 - p * 0.14), 0, Math.PI * 2);
        foamCtx.fillStyle = `rgba(255, 255, 255, ${(opacity * 0.82).toFixed(3)})`;
        foamCtx.fill();
        foamCtx.lineWidth = 1.1;
        foamCtx.strokeStyle = `rgba(148, 174, 204, ${(opacity * 0.78).toFixed(3)})`;
        foamCtx.stroke();

        if (b.r > 2.6) {
          foamCtx.beginPath();
          foamCtx.arc(b.x - b.r * 0.28, b.y - b.r * 0.28, b.r * 0.25, 0, Math.PI * 2);
          foamCtx.fillStyle = `rgba(255, 255, 255, ${opacity.toFixed(3)})`;
          foamCtx.fill();
        }
      }

      if (isAnimating || bubbles.length > 0 || lather.length > 0) {
        rafId = requestAnimationFrame(renderFoam);
      }
    };
    rafId = requestAnimationFrame(renderFoam);

    const isInitial = isFirstRunRef.current;
    isFirstRunRef.current = false;

    const wipeDuration = isInitial ? 2.15 : 1.55;
    const progressObj = { p: 0 };
    const startY = -Math.max(130, stageH * 0.72);
    const startX = Math.min(26, stageW * 0.025);

    const gsapCtx = gsap.context(() => {
      glove.style.opacity = '0';
      glove.style.transform = `translate3d(${startX}px, calc(-50% + ${startY}px), 0px) rotate(-5deg)`;

      const tl = gsap.timeline({
        delay: isInitial ? 0.2 : 0.05,
        onComplete: () => {
          gsap.to(dustCanvas, {
            opacity: 0,
            duration: 0.5,
            ease: 'power2.out',
            onComplete: () => {
              dustCtx.clearRect(0, 0, stageW, stageH);
              dustCanvas.style.opacity = '1';
              isAnimating = false;
            },
          });
        },
      });

      // Gentle fade-in as the glove enters from top-right
      tl.to(
        glove,
        {
          opacity: 1,
          duration: 0.35,
          ease: 'power2.out',
        },
        0
      );

      // Single calm, unhurried top-to-bottom wipe stroke beside АРБАЙТЕН
      tl.to(
        progressObj,
        {
          p: 1,
          duration: wipeDuration,
          ease: 'power2.inOut',
          onUpdate: () => {
            const p = progressObj.p;
            const sRect = stage.getBoundingClientRect();
            const widthScale = Math.min(1, Math.max(0.55, sRect.width / 1200));

            // Smooth downward sweep with subtle organic arc (never crossing onto АРБАЙТЕН)
            const curY = startY * (1 - p);
            const curX = startX * (1 - p) - Math.sin(p * Math.PI) * 14 * widthScale;
            const curRot = -5 * (1 - p) + Math.sin(p * Math.PI) * 1.8;

            glove.style.transform = `translate3d(${curX.toFixed(1)}px, calc(-50% + ${curY.toFixed(1)}px), 0px) rotate(${curRot.toFixed(2)}deg)`;

            if (p > 0.04 && p < 0.96) {
              const gRect = glove.getBoundingClientRect();
              if (gRect.width > 10) {
                const spongeX = gRect.left - sRect.left + gRect.width * 0.23;
                const spongeY = gRect.top - sRect.top + gRect.height * 0.48;
                eraseMistAtSponge(
                  spongeX,
                  spongeY,
                  gRect.width * 0.4,
                  gRect.height * 0.72,
                  (curRot * Math.PI) / 180
                );
                spawnSoapTrail(spongeX, spongeY, widthScale);
              }
            }
          },
        },
        0
      );
    }, stageRef);

    return () => {
      isAnimating = false;
      cancelAnimationFrame(rafId);
      gsapCtx.revert();
    };
  }, [segment, replayNonce]);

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

            {/* Audience Switcher right beside first headline line */}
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
            <p className="mt-3 max-w-[560px] text-[15px] sm:text-[15.5px] leading-[1.52] text-[#526071] font-medium">
              {copy.subtitle}
            </p>
          </div>
        </div>

        {/* CENTRAL VISUAL STAGE: Full Uncovered АРБАЙТЕН on Left + Calm Top-to-Bottom Sponge Wipe & Bubbles on Right */}
        <div
          ref={stageRef}
          onClick={() => setReplayNonce((n) => n + 1)}
          aria-hidden="true"
          className="relative my-5 sm:my-6 lg:my-4 h-[136px] sm:h-[196px] md:h-[225px] lg:h-[250px] flex items-center select-none overflow-x-clip overflow-y-visible cursor-pointer"
        >
          {/* 100% uncovered brand wordmark cleanly occupying the left zone */}
          <div className="relative z-10 w-[63%] sm:w-[64%] lg:w-[65%] pr-3 flex items-center pointer-events-none">
            <span className="font-display font-black uppercase tracking-[-0.04em] leading-none text-[#162334] text-[clamp(1.75rem,6.9vw,6.45rem)] whitespace-nowrap">
              АРБАЙТЕН
            </span>
          </div>

          {/* Canvas 1: Light right-side mist erased gently top-to-bottom by the sponge */}
          <canvas
            ref={dustCanvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
          />

          {/* Canvas 2: Glossy soap foam trail & sparkling micro-bubbles */}
          <canvas
            ref={foamCanvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none z-15"
          />

          {/* Photorealistic transparent PNG yellow rubber glove + dark porous sponge strictly in right zone */}
          <img
            ref={gloveRef}
            src="images/hero-glove-sponge.png"
            alt=""
            width={859}
            height={344}
            decoding="async"
            fetchPriority="high"
            className="absolute right-[-6px] sm:right-[-10px] top-1/2 z-20 w-[35%] sm:w-[34%] lg:w-[33%] max-w-[415px] max-h-[92%] h-auto object-contain pointer-events-none will-change-transform drop-shadow-[0_14px_24px_rgba(22,35,52,0.14)]"
          />
        </div>

        {/* BOTTOM INLINE QUICK CALCULATOR */}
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

          {/* Compact factual estimate + real КП trust proof */}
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
            <span>Опыт с 2010 года · 0 судов по ущербу · НДС и ЭДО</span>
          </div>
        </div>
      </div>

      {/* Bottom dark-navy trapezoid anchor tab */}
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
