import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Instagram,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Category, Drink, HERO_PRODUCTS } from '../data/drinks';
import { DrinkImage } from './DrinkImage';
import { Navbar } from './Navbar';

interface HomeViewProps {
  categories: Category[];
  drinks: Drink[];
  cartCount: number;
  onOpenBag: () => void;
  onNavigateTrack: () => void;
  onNavigateProducts: (categorySlug?: string) => void;
  onNavigateDashboard: () => void;
}

interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOutCubic(t: number): number {
  const s = clamp(t, 0, 1);
  return s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
}

function easeOutQuint(t: number): number {
  const s = clamp(t, 0, 1);
  return 1 - Math.pow(1 - s, 5);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export function HomeView({
  categories,
  drinks,
  cartCount,
  onOpenBag,
  onNavigateTrack,
  onNavigateProducts,
  onNavigateDashboard,
}: HomeViewProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoPaused, setVideoPaused] = useState(false);

  const heroTrackRef = useRef<HTMLDivElement>(null);
  const heroStickyRef = useRef<HTMLElement>(null);
  const mojitoHeroAnchorRef = useRef<HTMLDivElement>(null);
  const mojitoMenuSlotRef = useRef<HTMLDivElement>(null);
  const mojitoHaloRef = useRef<HTMLDivElement>(null);
  const menuSectionRef = useRef<HTMLElement>(null);
  const storyVideoRef = useRef<HTMLVideoElement>(null);

  // Direct DOM refs for 60/120fps GPU-composited scroll updates (zero React re-renders)
  const bgLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const wordRefs = useRef<Array<HTMLDivElement | null>>([]);
  const compRefs = useRef<Array<HTMLDivElement | null>>([]);
  const topElemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const bottomElemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const topImgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const bottomImgRefs = useRef<Array<HTMLImageElement | null>>([]);
  const infoRefs = useRef<Array<HTMLParagraphElement | null>>([]);
  const sharedCupLayerRef = useRef<HTMLDivElement>(null);
  const sharedCupImgRef = useRef<HTMLImageElement>(null);
  const lastSharedDimsRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });

  // Refs for smooth desktop wheel stepping & native 1:1 touch tracking
  const activeStepRef = useRef(0);
  const visualIndexRef = useRef(0);
  const tweenRafRef = useRef<number | null>(null);
  const isTweeningRef = useRef(false);
  const isTouchModeRef = useRef(false);
  const lastWheelTriggerRef = useRef(0);
  const lastWheelDirRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const cancelScrollTween = () => {
    if (tweenRafRef.current !== null) {
      window.cancelAnimationFrame(tweenRafRef.current);
      tweenRafRef.current = null;
    }
    isTweeningRef.current = false;
  };

  const tweenToHeroStep = (step: number) => {
    const track = heroTrackRef.current;
    const sticky = heroStickyRef.current;
    if (!track) return;

    const stickyHeight = sticky ? sticky.offsetHeight : window.innerHeight;
    const stickyDistance = Math.max(1, track.offsetHeight - stickyHeight);
    const trackPageTop = track.getBoundingClientRect().top + window.scrollY;
    const targetScrollY = trackPageTop + (step / 3) * stickyDistance;

    cancelScrollTween();

    if (reducedMotion) {
      window.scrollTo({ top: targetScrollY, behavior: 'auto' });
      activeStepRef.current = step;
      return;
    }

    const startScrollY = window.scrollY;
    const distance = targetScrollY - startScrollY;
    if (Math.abs(distance) < 2) {
      activeStepRef.current = step;
      return;
    }

    isTweeningRef.current = true;
    activeStepRef.current = step;
    const duration = 640;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = clamp(elapsed / duration, 0, 1);
      const eased = easeOutQuint(t);
      window.scrollTo({
        top: startScrollY + distance * eased,
        behavior: 'instant' as ScrollBehavior,
      });

      if (t < 1 && isTweeningRef.current) {
        tweenRafRef.current = window.requestAnimationFrame(tick);
      } else {
        isTweeningRef.current = false;
        tweenRafRef.current = null;
      }
    };

    tweenRafRef.current = window.requestAnimationFrame(tick);
  };

  useLayoutEffect(() => {
    let rafId = 0;
    let settleTimer = 0;

    // Cache static layout geometry; updated only on resize so scroll frames avoid thrashing
    let cachedTrackHeight = 0;
    let cachedStickyHeight = 0;
    let cachedStickyDistance = 1;
    let cachedVw = window.innerWidth;
    let cachedVh = window.innerHeight;
    let isTouching = false;
    let touchStartY = 0;
    let touchStartStep = 0;
    let touchStartScrolled = 0;

    const updateMetrics = () => {
      const track = heroTrackRef.current;
      const sticky = heroStickyRef.current;
      cachedVw = window.innerWidth;
      cachedVh = window.innerHeight;
      cachedTrackHeight = track ? track.offsetHeight : cachedVh * 3;
      cachedStickyHeight = sticky ? sticky.offsetHeight : cachedVh;
      cachedStickyDistance = Math.max(1, cachedTrackHeight - cachedStickyHeight);
      isTouchModeRef.current = window.matchMedia('(pointer: coarse)').matches;
    };

    const smoothSnapToStep = (step: number) => {
      const track = heroTrackRef.current;
      if (!track) return;
      const trackPageTop = track.getBoundingClientRect().top + window.scrollY;
      const targetScrollY = trackPageTop + (step / 3) * cachedStickyDistance;
      activeStepRef.current = step;
      window.requestAnimationFrame(() => {
        window.scrollTo({
          top: targetScrollY,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      });
    };

    const applyFrame = () => {
      rafId = 0;
      const track = heroTrackRef.current;
      if (!track) return;

      const trackRect = track.getBoundingClientRect();
      const scrolledIntoTrack = -trackRect.top;
      const rawProgress = clamp(scrolledIntoTrack / cachedStickyDistance, 0, 1);
      const targetIdx = rawProgress * 3;

      if (!isTweeningRef.current && !isTouching) {
        activeStepRef.current = Math.round(targetIdx);
      }

      // On touch devices, track native scroll 1:1 with zero artificial lag/fighting;
      // on desktop, apply subtle damping so even abrupt scrollbar jumps feel silky.
      const diff = targetIdx - visualIndexRef.current;
      if (reducedMotion || isTouchModeRef.current || Math.abs(diff) < 0.002) {
        visualIndexRef.current = targetIdx;
      } else {
        visualIndexRef.current += diff * 0.28;
        rafId = window.requestAnimationFrame(applyFrame);
      }

      const vIdx = visualIndexRef.current;
      const travelX = Math.max(cachedVw * 0.94, 440);
      const isMobile = cachedVw < 640;

      // 1. Cross-fade static pre-rendered gradient layers (opacity only -> GPU compositor)
      const lowerIdx = Math.min(HERO_PRODUCTS.length - 1, Math.floor(vIdx));
      const upperIdx = Math.min(HERO_PRODUCTS.length - 1, lowerIdx + 1);
      const mixT = vIdx - lowerIdx;

      for (let i = 0; i < HERO_PRODUCTS.length; i++) {
        const bgEl = bgLayerRefs.current[i];
        if (!bgEl) continue;
        let op = 0;
        if (i === lowerIdx) op = 1;
        else if (i === upperIdx) op = mixT;
        bgEl.style.opacity = String(op);
      }

      // 2. Mojito -> Menu handoff calculations (only computed when scrolling past slide 4)
      const overscroll = Math.max(0, scrolledIntoTrack - cachedStickyDistance);
      let landingProgress = 0;
      let fadeOutProgress = 0;
      let isHandoffActive = false;
      let isMojitoSettledInMenu = reducedMotion;
      let startRect: RectBox | null = null;
      let endRect: RectBox | null = null;

      const heroAnchor = mojitoHeroAnchorRef.current;
      const menuSlot = mojitoMenuSlotRef.current;

      if (!reducedMotion && heroAnchor && menuSlot && overscroll > 0) {
        const aRect = heroAnchor.getBoundingClientRect();
        const mRect = menuSlot.getBoundingClientRect();

        const mCenterY = mRect.top + mRect.height / 2;
        const glideStartY = cachedVh * 0.92;
        const glideEndY = cachedVh * 0.48;

        fadeOutProgress = clamp(overscroll / (cachedVh * 0.28), 0, 1);
        landingProgress = clamp(
          (glideStartY - mCenterY) / Math.max(120, glideStartY - glideEndY),
          0,
          1
        );

        isMojitoSettledInMenu = landingProgress >= 1;
        isHandoffActive = !isMojitoSettledInMenu;

        if (isHandoffActive) {
          startRect = {
            left: aRect.left,
            top: aRect.top + overscroll,
            width: aRect.width,
            height: aRect.height,
          };
          endRect = {
            left: mRect.left,
            top: mRect.top,
            width: mRect.width,
            height: mRect.height,
          };
        }
      }

      // 3. Apply GPU transforms & visibility to each hero product chapter
      for (let i = 0; i < HERO_PRODUCTS.length; i++) {
        const product = HERO_PRODUCTS[i];
        const offset = i - vIdx;
        const absOffset = Math.abs(offset);
        const isVisible = absOffset < 1.35;

        const slideEl = slideRefs.current[i];
        const wordEl = wordRefs.current[i];
        const compEl = compRefs.current[i];
        const topEl = topElemRefs.current[i];
        const bottomEl = bottomElemRefs.current[i];
        const topImg = topImgRefs.current[i];
        const bottomImg = bottomImgRefs.current[i];
        const infoEl = infoRefs.current[i];

        if (slideEl) {
          slideEl.style.visibility = isVisible ? 'visible' : 'hidden';
          slideEl.style.pointerEvents = absOffset < 0.4 ? 'auto' : 'none';
          slideEl.setAttribute('aria-hidden', absOffset > 0.5 ? 'true' : 'false');
        }

        // Pause offscreen floating keyframe animations to keep GPU light on mobile
        const animState = isVisible && !reducedMotion ? 'running' : 'paused';
        if (topImg) topImg.style.animationPlayState = animState;
        if (bottomImg) bottomImg.style.animationPlayState = animState;

        if (!isVisible) continue;

        const isMojito = i === HERO_PRODUCTS.length - 1;
        const elemHandoffOpacity = isMojito ? clamp(1 - fadeOutProgress * 1.4, 0, 1) : 1;
        const infoHandoffOpacity = isMojito ? clamp(1 - fadeOutProgress * 1.6, 0, 1) : 1;
        const wordHandoffOpacity = isMojito ? clamp(1 - fadeOutProgress * 1.2, 0, 1) : 1;

        const translatePx = offset * travelX;
        const wordTranslatePx = offset * travelX * 0.45;
        const productOpacity = clamp(1 - absOffset * 0.85, 0, 1);
        const wordOpacity = clamp(1 - absOffset * 1.25, 0, 1);
        const scale = clamp(1 - absOffset * 0.08, 0.88, 1);

        const isTwoWords = product.displayName.includes(' ');
        const wordY = isTwoWords && isMobile ? '-10%' : '-4%';

        if (wordEl) {
          wordEl.style.transform = `translate3d(${wordTranslatePx}px, ${wordY}, 0)`;
          wordEl.style.opacity = String(wordOpacity * wordHandoffOpacity);
        }

        if (compEl) {
          compEl.style.transform = `translate3d(${translatePx}px, 0, 0) scale(${scale})`;
          compEl.style.opacity = String(productOpacity);
        }

        if (topEl) {
          topEl.style.transform = `translate3d(${offset * 48}px, ${absOffset * -14}px, 0)`;
          topEl.style.opacity = String(elemHandoffOpacity);
        }

        if (bottomEl) {
          bottomEl.style.transform = `translate3d(${offset * -32}px, ${absOffset * 16}px, 0)`;
          bottomEl.style.opacity = String(elemHandoffOpacity);
        }

        if (infoEl && isMojito) {
          infoEl.style.opacity = String(infoHandoffOpacity);
        }

        if (isMojito && heroAnchor) {
          const hideCup = !reducedMotion && (isHandoffActive || isMojitoSettledInMenu);
          heroAnchor.style.opacity = hideCup ? '0' : '1';
        }
      }

      // 4. Update shared-element Mojito handoff layer via transform scale (0 layout churn)
      const sharedLayer = sharedCupLayerRef.current;
      const sharedImg = sharedCupImgRef.current;
      if (sharedLayer && sharedImg) {
        if (!reducedMotion && isHandoffActive && startRect && endRect) {
          const eased = easeInOutCubic(landingProgress);
          const x = lerp(startRect.left, endRect.left, eased);
          const y = lerp(startRect.top, endRect.top, eased);
          const scaleX =
            startRect.width > 0 ? lerp(1, endRect.width / startRect.width, eased) : 1;
          const scaleY =
            startRect.height > 0 ? lerp(1, endRect.height / startRect.height, eased) : 1;

          sharedLayer.style.display = 'block';
          if (
            lastSharedDimsRef.current.w !== startRect.width ||
            lastSharedDimsRef.current.h !== startRect.height
          ) {
            sharedImg.style.width = `${startRect.width}px`;
            sharedImg.style.height = `${startRect.height}px`;
            lastSharedDimsRef.current = { w: startRect.width, h: startRect.height };
          }
          sharedImg.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scaleX}, ${scaleY})`;
        } else {
          sharedLayer.style.display = 'none';
        }
      }

      // 5. Update Mojito menu slot & halo in Section 2
      if (menuSlot) {
        menuSlot.style.opacity = isMojitoSettledInMenu || reducedMotion ? '1' : '0';
      }
      const haloEl = mojitoHaloRef.current;
      if (haloEl) {
        const haloSmooth = reducedMotion ? 1 : smoothstep(0.2, 0.95, landingProgress);
        const haloScale = reducedMotion ? 1 : lerp(0.82, 1, haloSmooth);
        haloEl.style.opacity = String(haloSmooth);
        haloEl.style.transform = `scale(${haloScale})`;
      }
    };

    const scheduleSettleSnap = () => {
      if (settleTimer) window.clearTimeout(settleTimer);
      if (reducedMotion || isTouching || isTweeningRef.current) return;

      settleTimer = window.setTimeout(() => {
        if (isTouching || isTweeningRef.current) return;
        const track = heroTrackRef.current;
        if (!track) return;
        const scrolledIntoTrack = -track.getBoundingClientRect().top;
        if (scrolledIntoTrack <= 8 || scrolledIntoTrack >= cachedStickyDistance - 8) return;

        const targetIdx = clamp(scrolledIntoTrack / cachedStickyDistance, 0, 1) * 3;
        const nearestStep = Math.round(targetIdx);
        if (Math.abs(targetIdx - nearestStep) > 0.025) {
          smoothSnapToStep(nearestStep);
        }
      }, 140);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyFrame);
      }
      scheduleSettleSnap();
    };

    const handleResize = () => {
      updateMetrics();
      if (!rafId) rafId = window.requestAnimationFrame(applyFrame);
    };

    const handleWheel = (e: WheelEvent) => {
      if (reducedMotion || isTouchModeRef.current) return;
      const track = heroTrackRef.current;
      if (!track) return;

      const scrolledIntoTrack = -track.getBoundingClientRect().top;

      // Only handle chapter stepping inside the sticky hero region
      if (scrolledIntoTrack < -4 || scrolledIntoTrack > cachedStickyDistance + 6) {
        return;
      }

      if (Math.abs(e.deltaY) < 4) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const currentStep = activeStepRef.current;

      // Let normal scrolling proceed out of the hero (Blue Mojito -> Menu handoff) or at top
      if (currentStep === 3 && dir === 1) return;
      if (currentStep === 0 && dir === -1 && scrolledIntoTrack <= 2) return;

      e.preventDefault();

      const now = performance.now();
      const sameDir = dir === lastWheelDirRef.current;
      const cooldown = sameDir ? 720 : 240;
      if (now - lastWheelTriggerRef.current < cooldown) {
        return;
      }

      const nextStep = clamp(currentStep + dir, 0, 3);
      if (nextStep === currentStep) return;

      lastWheelTriggerRef.current = now;
      lastWheelDirRef.current = dir;
      tweenToHeroStep(nextStep);
    };

    const handleTouchStart = (e: TouchEvent) => {
      isTouchModeRef.current = true;
      isTouching = true;
      if (settleTimer) window.clearTimeout(settleTimer);
      cancelScrollTween();

      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
        const track = heroTrackRef.current;
        touchStartScrolled = track ? -track.getBoundingClientRect().top : 0;
        const progressIdx = clamp(touchStartScrolled / cachedStickyDistance, 0, 1) * 3;
        touchStartStep = Math.round(progressIdx);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      isTouching = false;
      if (reducedMotion || e.changedTouches.length !== 1) return;
      const track = heroTrackRef.current;
      if (!track) return;

      const scrolledNow = -track.getBoundingClientRect().top;

      // Only chapter-snap if touch began inside the sticky hero region and hasn't exited past Mojito
      if (touchStartScrolled < -12 || touchStartScrolled > cachedStickyDistance + 12) return;
      if (scrolledNow > cachedStickyDistance + 12) return;

      const deltaY = touchStartY - e.changedTouches[0].clientY;
      if (Math.abs(deltaY) < 12) {
        scheduleSettleSnap();
        return;
      }

      const dir = deltaY > 0 ? 1 : -1;
      // Let downward swipe on the final Mojito slide continue smoothly into the Menu section
      if (touchStartStep === 3 && dir === 1) return;
      if (touchStartStep === 0 && dir === -1 && scrolledNow <= 4) return;

      const nextStep = clamp(touchStartStep + dir, 0, 3);
      smoothSnapToStep(nextStep);
    };

    updateMetrics();
    applyFrame();

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (settleTimer) window.clearTimeout(settleTimer);
      cancelScrollTween();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [reducedMotion]);

  const scrollToMenu = () => {
    cancelScrollTween();
    menuSectionRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const scrollToSection = (id: string) => {
    cancelScrollTween();
    if (id === 'hero-stage') {
      tweenToHeroStep(0);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const toggleVideoPlay = () => {
    const vid = storyVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => undefined);
      setVideoPaused(false);
    } else {
      vid.pause();
      setVideoPaused(true);
    }
  };

  const toggleVideoMute = () => {
    const vid = storyVideoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setVideoMuted(vid.muted);
  };

  const ctaTrioDrinks = [
    drinks[0] ?? HERO_PRODUCTS[0],
    drinks.find((d) => d.id === 'dark-silence') ?? drinks[1] ?? HERO_PRODUCTS[2],
    drinks.find((d) => d.id === 'blue-mojito') ?? drinks[2] ?? HERO_PRODUCTS[3],
  ];
  const craftPairLeft =
    drinks.find((d) => d.id === 'cinema-latte') ?? drinks[4] ?? drinks[0];
  const craftPairRight =
    drinks.find((d) => d.id === 'black-forest') ?? drinks[5] ?? drinks[1] ?? drinks[0];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface overflow-x-clip">
      {/* Smart Scroll-Aware Fixed Navigation Bar */}
      <Navbar
        variant="hero"
        activeRoute="home"
        cartCount={cartCount}
        onNavigateHome={() => tweenToHeroStep(0)}
        onNavigateProducts={onNavigateProducts}
        onNavigateTrack={onNavigateTrack}
        onNavigateDashboard={onNavigateDashboard}
        onOpenBag={onOpenBag}
        onScrollToSection={scrollToSection}
      />

      {/* HERO SECTION: FOUR SCROLL-DRIVEN PRODUCT EXPERIENCES */}
      <div
        ref={heroTrackRef}
        id="hero-stage"
        className="relative w-full h-[280svh] sm:h-[340vh]"
      >
        <section
          ref={heroStickyRef}
          aria-label="Signature cold drinks showcase"
          style={{ contain: 'layout style paint' }}
          className="sticky top-0 h-[100svh] w-full text-[#FAF7F2] flex flex-col justify-between overflow-hidden pt-[72px] bg-[#1C3622]"
        >
          {/* 4 Static Pre-Rendered Backdrop Layers (Cross-faded via GPU Opacity Only) */}
          {HERO_PRODUCTS.map((product, i) => (
            <div
              key={`bg-${product.id}`}
              ref={(el) => {
                bgLayerRefs.current[i] = el;
              }}
              aria-hidden="true"
              style={{
                opacity: i === 0 ? 1 : 0,
                backgroundColor: product.bgBase,
                backgroundImage: [
                  `radial-gradient(58% 54% at 50% 48%, ${product.bgGlowSecondary} 0%, transparent 74%)`,
                  `radial-gradient(88% 76% at 80% 18%, ${product.bgGlowPrimary} 0%, transparent 66%)`,
                  `radial-gradient(86% 78% at 18% 84%, ${product.bgGlowPrimary} 0%, transparent 70%)`,
                ].join(', '),
                willChange: 'opacity',
              }}
              className="absolute inset-0 pointer-events-none"
            />
          ))}

          {/* Centerpiece Stage: Horizontal Scroll-Driven Product Compositions */}
          <div className="relative flex-1 w-full max-w-[1440px] mx-auto px-5 md:px-12 flex items-center justify-center pb-6 md:pb-10">
            {HERO_PRODUCTS.map((product, index) => {
              const isMojito = index === HERO_PRODUCTS.length - 1;
              const isTwoWords = product.displayName.includes(' ');
              const words = product.displayName.split(' ');

              return (
                <div
                  key={product.id}
                  ref={(el) => {
                    slideRefs.current[index] = el;
                  }}
                  aria-hidden={index !== 0}
                  style={{
                    visibility: index === 0 ? 'visible' : 'hidden',
                    pointerEvents: index === 0 ? 'auto' : 'none',
                  }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  {/* Large Product Name Typography Behind Drink */}
                  <div
                    ref={(el) => {
                      wordRefs.current[index] = el;
                    }}
                    style={{
                      willChange: 'transform, opacity',
                      backfaceVisibility: 'hidden',
                    }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden px-3 sm:px-6"
                  >
                    {index === 0 ? (
                      <h1 className="font-display font-normal text-center tracking-normal text-[#FAF7F2]/92 text-[21vw] sm:text-[18vw] lg:text-[190px] leading-[1.12] whitespace-nowrap py-4">
                        {product.displayName}
                      </h1>
                    ) : isTwoWords ? (
                      <span
                        aria-hidden="true"
                        className="font-display font-normal text-center tracking-normal text-[#FAF7F2]/92 text-[18.5vw] sm:text-[13vw] lg:text-[136px] leading-[1.06] flex flex-col items-center gap-[22vh] sm:gap-2 lg:gap-1 py-4"
                      >
                        {words.map((w) => (
                          <span key={w} className="block whitespace-nowrap">
                            {w}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="font-display font-normal text-center tracking-normal text-[#FAF7F2]/92 text-[21vw] sm:text-[18vw] lg:text-[190px] leading-[1.12] whitespace-nowrap py-4"
                      >
                        {product.displayName}
                      </span>
                    )}
                  </div>

                  {/* Product Composition: Bigger Cup + Floating Elems + Info Below */}
                  <div
                    ref={(el) => {
                      compRefs.current[index] = el;
                    }}
                    style={{
                      willChange: 'transform, opacity',
                      backfaceVisibility: 'hidden',
                    }}
                    className="relative z-10 flex flex-col items-center"
                  >
                    <div className="relative flex items-center justify-center">
                      {/* Soft Zero-Blur Ground Shadow Under Cup */}
                      <div
                        aria-hidden="true"
                        style={{
                          background:
                            'radial-gradient(ellipse at center, rgba(0,0,0,0.46) 0%, rgba(0,0,0,0) 72%)',
                        }}
                        className="absolute -bottom-3 w-3/4 h-10 pointer-events-none z-0"
                      />

                      {/* Top-Right Decorative Elem */}
                      <div
                        ref={(el) => {
                          topElemRefs.current[index] = el;
                        }}
                        style={{
                          willChange: 'transform, opacity',
                          backfaceVisibility: 'hidden',
                        }}
                        className={`absolute pointer-events-none select-none z-0 ${product.elemTopRight.className}`}
                      >
                        <img
                          ref={(el) => {
                            topImgRefs.current[index] = el;
                          }}
                          src={product.elemTopRight.src}
                          alt={product.elemTopRight.alt}
                          loading="eager"
                          decoding="async"
                          className="w-full h-auto object-contain animate-float-a"
                        />
                      </div>

                      {/* Bottom-Left Decorative Elem */}
                      <div
                        ref={(el) => {
                          bottomElemRefs.current[index] = el;
                        }}
                        style={{
                          willChange: 'transform, opacity',
                          backfaceVisibility: 'hidden',
                        }}
                        className={`absolute pointer-events-none select-none z-20 ${product.elemBottomLeft.className}`}
                      >
                        <img
                          ref={(el) => {
                            bottomImgRefs.current[index] = el;
                          }}
                          src={product.elemBottomLeft.src}
                          alt={product.elemBottomLeft.alt}
                          loading="eager"
                          decoding="async"
                          className="w-full h-auto object-contain animate-float-b"
                        />
                      </div>

                      {/* Main Product Image (Dominant Centerpiece) */}
                      <div
                        ref={isMojito ? mojitoHeroAnchorRef : undefined}
                        className="relative z-10 h-[54svh] min-h-[340px] max-h-[540px] sm:h-[64vh] sm:max-h-[640px] lg:h-[72vh] lg:max-h-[760px] aspect-[3/4] flex items-center justify-center"
                      >
                        <img
                          src={product.image}
                          alt={product.alt}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-contain select-none"
                        />
                      </div>
                    </div>

                    {/* Product Information Directly Below Main Product Image */}
                    <p
                      ref={(el) => {
                        infoRefs.current[index] = el;
                      }}
                      className="mt-2 sm:mt-3 px-4 text-center font-label text-[11px] sm:text-[12px] leading-[18px] tracking-[0.6px] uppercase text-[#FAF7F2]/95 tabular-nums max-w-xs sm:max-w-md"
                    >
                      {product.info}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* SHARED-ELEMENT HANDOFF LAYER FOR FINAL BLUE MOJITO */}
      <div
        ref={sharedCupLayerRef}
        aria-hidden="true"
        style={{ display: 'none' }}
        className="fixed inset-0 pointer-events-none z-30"
      >
        <img
          ref={sharedCupImgRef}
          src={HERO_PRODUCTS[3].image}
          alt=""
          style={{
            position: 'fixed',
            left: 0,
            top: 0,
            transformOrigin: 'top left',
            willChange: 'transform',
            backfaceVisibility: 'hidden',
          }}
          className="object-contain"
        />
      </div>

      {/* SECTION 2: THE 7 MENU CATEGORIES SHOWCASE */}
      <main>
        <section
          ref={menuSectionRef}
          id="menu"
          className="relative w-full bg-light-surface pt-16 md:pt-24 pb-16 md:pb-24"
        >
          <div className="max-w-[1280px] mx-auto px-5 md:px-12">
            <div className="flex flex-col items-center text-center mb-12 md:mb-16">
              <p className="font-label text-[12px] uppercase tracking-[0.22em] text-light-on-surface-variant mb-3">
                Explore By Chapter · Click Any Category
              </p>
              <h2 className="font-display text-[36px] leading-[48px] md:text-[62px] md:leading-[78px] tracking-normal font-normal text-light-on-surface text-balance">
                Our Menu Categories
              </h2>
            </div>

            {/* Top 4 Categories (with Blue Mojito Hero-to-Category Handoff Slot on "The Mojitos") */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 md:gap-8 mb-8 md:mb-10">
              {categories.slice(0, 4).map((cat) => {
                const isMojitoCategory = cat.slug === 'the-mojitos' || cat.id === 'the-mojitos';
                const catCount = drinks.filter((d) => d.categoryId === cat.id).length;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigateProducts(cat.slug)}
                    className="group rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-5 md:p-6 flex flex-col items-center text-center gap-4 hover:border-light-primary/60 hover:shadow-lg transition-all duration-300 cursor-pointer"
                  >
                    <div className="relative w-32 h-40 sm:w-44 sm:h-52 flex items-center justify-center">
                      <div
                        ref={isMojitoCategory ? mojitoHaloRef : undefined}
                        className={`w-28 h-28 sm:w-40 sm:h-40 rounded-full ${cat.haloClass} ${
                          isMojitoCategory
                            ? ''
                            : 'transition-transform duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105'
                        }`}
                      />
                      <div
                        ref={isMojitoCategory ? mojitoMenuSlotRef : undefined}
                        className="absolute inset-0 m-auto h-36 sm:h-48 aspect-[3/4] flex items-center justify-center"
                      >
                        <DrinkImage
                          src={cat.coverImage}
                          alt={cat.name}
                          fallbackLabel={cat.name}
                          className="w-full h-full object-contain transition-transform duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-2"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <h3 className="font-headline text-[18px] sm:text-[21px] leading-[26px] uppercase tracking-[0.06em] text-light-on-surface">
                        {cat.name}
                      </h3>
                      <p className="font-label text-[12px] text-light-on-surface-variant">
                        {cat.subtitle} · {catCount} items
                      </p>
                    </div>

                    <span className="inline-flex items-center gap-1.5 font-headline text-[11px] uppercase tracking-[0.16em] text-light-primary group-hover:gap-2.5 transition-all">
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Remaining Categories (The Signatures, Ice Coffee, The Classics, + any custom) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-8">
              {categories.slice(4).map((cat) => {
                const catCount = drinks.filter((d) => d.categoryId === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onNavigateProducts(cat.slug)}
                    className="group rounded-3xl bg-light-surface-container-low border border-light-outline-variant p-6 flex items-center gap-5 text-left hover:border-light-primary/60 hover:shadow-lg transition-all duration-300 cursor-pointer"
                  >
                    <div className="relative w-24 h-28 sm:w-28 sm:h-32 flex items-center justify-center shrink-0">
                      <div
                        className={`w-24 h-24 rounded-full ${cat.haloClass} transition-transform duration-[280ms] group-hover:scale-105`}
                      />
                      <DrinkImage
                        src={cat.coverImage}
                        alt={cat.name}
                        fallbackLabel={cat.name}
                        className="absolute inset-0 m-auto h-28 w-auto object-contain transition-transform duration-[280ms] group-hover:-translate-y-1.5"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <span className="font-label text-[11px] uppercase tracking-[0.16em] text-light-on-surface-variant">
                        {catCount} {catCount === 1 ? 'creation' : 'creations'}
                      </span>
                      <h3 className="font-headline text-[20px] leading-[26px] uppercase tracking-[0.06em] text-light-on-surface">
                        {cat.name}
                      </h3>
                      <p className="font-body text-[13px] text-light-on-surface-variant line-clamp-2">
                        {cat.subtitle}
                      </p>
                      <span className="inline-flex items-center gap-1.5 font-headline text-[11px] uppercase tracking-[0.16em] text-light-primary mt-1 group-hover:gap-2.5 transition-all">
                        <span>Open Category</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: BRAND EXPERIENCE / ABOUT US WITH VIDEO */}
        <section id="story" className="w-full bg-light-surface-container-low py-16 md:py-24">
          <div className="max-w-[1280px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <p className="font-label text-[12px] uppercase tracking-[0.2em] text-light-on-surface-variant">
                About Black Silence Co.
              </p>
              <h2 className="font-display text-[36px] leading-[48px] md:text-[60px] md:leading-[76px] tracking-normal font-normal text-light-on-surface text-balance">
                Quiet Craft, Bold Cold Pours.
              </h2>
              <p className="font-body text-[16px] md:text-[17px] leading-[26px] text-light-on-surface-variant max-w-prose text-pretty">
                Every signature cup is layered to order—double ristretto espresso over crystal ice,
                melted Belgian chocolat fondu x chocolat blanc, house-spun matcha, and salted cloud
                foam crafted daily across Casablanca and Marrakech.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2 font-label text-[12px] uppercase tracking-[0.14em] text-light-primary">
                <span>16oz grande</span>
                <span aria-hidden="true">·</span>
                <span>layered to order</span>
                <span aria-hidden="true">·</span>
                <span>casablanca & marrakech</span>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigateProducts('the-chocolatier')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-[12px] uppercase tracking-[0.16em] hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <span>Explore The Chocolatier</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Uploaded Barista Reel Video */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative w-full max-w-[320px] aspect-[9/16] rounded-[28px] overflow-hidden shadow-2xl border border-light-outline-variant bg-[#120A07]">
                <video
                  ref={storyVideoRef}
                  src="/assets/aistudio/Chocolat_time________chez___blacksilenceco__marrakechcafe__blacksilence__coffee_e3e05740.mp4"
                  autoPlay={!reducedMotion}
                  loop
                  muted={videoMuted}
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                />

                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-center justify-between gap-2 text-[#FAF7F2]">
                  <span className="font-label text-[11px] uppercase tracking-[0.14em]">
                    Chocolat Time · @blacksilenceco
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={toggleVideoPlay}
                      aria-label={videoPaused ? 'Play video' : 'Pause video'}
                      className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/25 flex items-center justify-center hover:bg-black/70 cursor-pointer"
                    >
                      {videoPaused ? (
                        <Play className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={toggleVideoMute}
                      aria-label={videoMuted ? 'Unmute video' : 'Mute video'}
                      className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-md border border-white/25 flex items-center justify-center hover:bg-black/70 cursor-pointer"
                    >
                      {videoMuted ? (
                        <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: COFFEE CULTURE VISUAL SECTION */}
        <section id="craft" className="w-full bg-light-surface py-16 md:py-24">
          <div className="max-w-[1280px] mx-auto px-5 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 flex items-center justify-center gap-4 order-2 lg:order-1">
              <DrinkImage
                src={craftPairLeft.image}
                alt={craftPairLeft.alt}
                fallbackLabel={craftPairLeft.shortName}
                className="h-56 sm:h-72 w-auto object-contain -rotate-3 drop-shadow-lg"
              />
              <DrinkImage
                src={craftPairRight.image}
                alt={craftPairRight.alt}
                fallbackLabel={craftPairRight.shortName}
                className="h-56 sm:h-72 w-auto object-contain rotate-3 drop-shadow-lg"
              />
            </div>
            <div className="lg:col-span-7 flex flex-col gap-4 order-1 lg:order-2">
              <h2 className="font-display text-[32px] leading-[44px] md:text-[48px] md:leading-[64px] tracking-normal font-normal text-light-on-surface text-balance">
                Espresso. Milk. Ice. Cloud Foam.
              </h2>
              <p className="font-body text-[16px] md:text-[17px] leading-[26px] text-light-on-surface-variant max-w-prose text-pretty">
                From ceremonial matcha and caramel crunch to dark espresso and blue mojito—cold
                signatures designed around distinct flavor chapters.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 5: INSTAGRAM SHOWCASE SECTION */}
        <section id="instagram" className="w-full bg-light-surface-container-low py-16 md:py-24 border-t border-light-outline-variant/60">
          <div className="max-w-[1280px] mx-auto px-5 md:px-12 flex flex-col gap-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <p className="font-label text-[12px] uppercase tracking-[0.22em] text-light-on-surface-variant mb-2 inline-flex items-center gap-2">
                  <Instagram className="w-4 h-4 text-light-primary" aria-hidden="true" />
                  <span>@blacksilenceco</span>
                </p>
                <h2 className="font-display text-[34px] leading-[46px] md:text-[54px] md:leading-[68px] font-normal text-light-on-surface">
                  Inside The Bar Feed
                </h2>
              </div>

              <a
                href="https://instagram.com/blacksilenceco"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-light-primary text-light-primary hover:bg-light-primary hover:text-light-on-primary font-headline text-[12px] uppercase tracking-[0.16em] transition-colors w-fit shrink-0"
              >
                <Instagram className="w-4 h-4" aria-hidden="true" />
                <span>Follow @blacksilenceco</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {[
                {
                  title: 'Ceremonial Matcha Foam',
                  tag: 'Our Matcha',
                  bg: 'bg-[#1C3622]',
                  img: HERO_PRODUCTS[0].image,
                  slug: 'our-matcha',
                },
                {
                  title: 'Caramel Crunch Whipped',
                  tag: 'The Frappes',
                  bg: 'bg-[#452310]',
                  img: HERO_PRODUCTS[1].image,
                  slug: 'the-frappes',
                },
                {
                  title: 'Dark Silence Cascade',
                  tag: 'The Signatures',
                  bg: 'bg-[#120A07]',
                  img: HERO_PRODUCTS[2].image,
                  slug: 'the-signatures',
                },
                {
                  title: 'Blue Mojito Fresh Mint',
                  tag: 'The Mojitos',
                  bg: 'bg-[#0A2638]',
                  img: HERO_PRODUCTS[3].image,
                  slug: 'the-mojitos',
                },
              ].map((post) => (
                <a
                  key={post.title}
                  href={`#/products?category=${post.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateProducts(post.slug);
                  }}
                  className={`group relative aspect-[4/5] rounded-3xl ${post.bg} overflow-hidden p-5 flex flex-col justify-between text-[#FAF7F2] shadow-md`}
                >
                  <div className="flex items-center justify-between text-[11px] font-label uppercase tracking-[0.16em] opacity-85">
                    <span>{post.tag}</span>
                    <Instagram className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="flex-1 flex items-center justify-center py-2">
                    <img
                      src={post.img}
                      alt={post.title}
                      className="h-44 sm:h-56 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-2xl"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/15">
                    <span className="font-headline text-[13px] uppercase tracking-[0.08em] truncate">
                      {post.title}
                    </span>
                    <ArrowRight
                      className="w-3.5 h-3.5 shrink-0 opacity-75 group-hover:translate-x-1 transition-transform"
                      aria-hidden="true"
                    />
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 6: GOLDEN ORDER CTA + 3 PRODUCTS OVERLAPPING THE FOOTER EDGE */}
        <section className="relative w-full bg-hero-golden text-on-hero-golden pt-16 md:pt-24 pb-6 md:pb-8 overflow-visible">
          <div className="max-w-[1280px] mx-auto px-5 md:px-12 flex flex-col items-center text-center gap-6">
            <h2 className="font-display text-[36px] leading-[48px] md:text-[62px] md:leading-[78px] tracking-normal font-normal text-balance max-w-2xl">
              Your Flavor. Your Moment.
            </h2>
            <button
              type="button"
              onClick={() => onNavigateProducts()}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] font-normal uppercase tracking-[0.16em] transition-transform duration-150 hover:scale-[1.03] whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
            >
              <span>Order your cup</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* 3 Signature Products Resting on the Seam Between CTA & Footer */}
            <div className="relative z-20 mt-4 md:mt-6 -mb-24 sm:-mb-28 md:-mb-32 flex items-end justify-center gap-2 sm:gap-8 md:gap-12 pointer-events-none select-none">
              <div className="w-28 sm:w-40 md:w-48 -rotate-6 translate-y-2">
                <DrinkImage
                  src={ctaTrioDrinks[0].image}
                  alt={ctaTrioDrinks[0].alt}
                  className="w-full h-auto object-contain drop-shadow-[0_22px_36px_rgba(0,0,0,0.35)]"
                />
              </div>
              <div className="w-32 sm:w-48 md:w-56 z-10 -translate-y-2">
                <DrinkImage
                  src={ctaTrioDrinks[1].image}
                  alt={ctaTrioDrinks[1].alt}
                  className="w-full h-auto object-contain drop-shadow-[0_26px_44px_rgba(0,0,0,0.45)]"
                />
              </div>
              <div className="w-28 sm:w-40 md:w-48 rotate-6 translate-y-2">
                <DrinkImage
                  src={ctaTrioDrinks[2].image}
                  alt={ctaTrioDrinks[2].alt}
                  className="w-full h-auto object-contain drop-shadow-[0_22px_36px_rgba(0,0,0,0.35)]"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* SECTION 7: FOOTER WITH OVERLAP CLEARANCE & LOGO-STYLE BRAND SIGNATURE */}
      <footer
        id="footer"
        className="relative z-10 w-full bg-dark-surface text-dark-on-surface pt-36 sm:pt-40 md:pt-48 pb-12"
      >
        <div className="max-w-[1280px] mx-auto px-5 md:px-12 grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-12">
          <div className="flex flex-col gap-3">
            <span className="font-headline text-[18px] leading-[24px] font-normal uppercase tracking-[0.18em]">
              Black Silence Co.
            </span>
            <p className="font-body text-[15px] text-dark-on-surface-variant">
              Signature cold drinks & espresso bar in Casablanca & Marrakech.
            </p>
            <a
              href="https://instagram.com/blacksilenceco"
              target="_blank"
              rel="noreferrer"
              className="font-label text-[12px] text-dark-primary hover:underline w-fit"
            >
              @blacksilenceco
            </a>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-[12px] uppercase tracking-wider text-dark-on-surface-variant">
              Explore
            </span>
            <button
              type="button"
              onClick={() => tweenToHeroStep(0)}
              className="font-body text-[15px] text-left hover:text-dark-primary transition-colors w-fit cursor-pointer"
            >
              Featured Showcase
            </button>
            <button
              type="button"
              onClick={scrollToMenu}
              className="font-body text-[15px] text-left hover:text-dark-primary transition-colors w-fit cursor-pointer"
            >
              Menu Categories
            </button>
            <button
              type="button"
              onClick={() => onNavigateProducts()}
              className="font-body text-[15px] text-left hover:text-dark-primary transition-colors w-fit cursor-pointer"
            >
              Order Drinks
            </button>
            <button
              type="button"
              onClick={onNavigateDashboard}
              className="font-body text-[15px] text-left hover:text-dark-primary transition-colors w-fit cursor-pointer"
            >
              Admin Dashboard
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-[12px] uppercase tracking-wider text-dark-on-surface-variant">
              Visit & Hours
            </span>
            <p className="font-body text-[15px] text-dark-on-surface-variant">
              42 Rue Jean Jaurès, Gauthier · Casablanca
            </p>
            <p className="font-body text-[15px] text-dark-on-surface-variant">
              Gueliz · Marrakech
            </p>
            <p className="font-body text-[15px] text-dark-on-surface-variant tabular-nums">
              Daily · 09:00 – 23:00
            </p>
          </div>

          <div className="flex flex-col items-start gap-3">
            <span className="font-label text-[12px] uppercase tracking-wider text-dark-on-surface-variant">
              Pickup & Delivery
            </span>
            <button
              type="button"
              onClick={() => onNavigateProducts()}
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-dark-primary text-dark-on-primary font-headline text-[12px] uppercase tracking-[0.16em] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start order
            </button>
            <button
              type="button"
              onClick={onNavigateTrack}
              className="font-label text-[12px] uppercase tracking-[0.14em] text-dark-on-surface-variant hover:text-dark-primary underline underline-offset-4 cursor-pointer"
            >
              Track existing order
            </button>
          </div>
        </div>

        {/* Bottom Brand Name in Logo Typography */}
        <div className="max-w-[1280px] mx-auto px-5 md:px-12 mt-14 pt-10 border-t border-dark-outline/25 flex flex-col items-center text-center gap-2">
          <div className="inline-flex flex-wrap items-baseline justify-center gap-3 sm:gap-5 select-none">
            <span className="font-display text-[48px] sm:text-[72px] md:text-[88px] leading-none font-normal text-[#FAF7F2]">
              Black
            </span>
            <span className="font-headline text-[24px] sm:text-[36px] md:text-[42px] leading-none font-normal uppercase tracking-[0.28em] text-[#EFE3A4]">
              SILENCE
            </span>
          </div>
          <p className="font-label text-[11px] uppercase tracking-[0.22em] text-dark-on-surface-variant/75 mt-2">
            © {new Date().getFullYear()} Black Silence Co. · All Rights Reserved
          </p>
        </div>
      </footer>
    </div>
  );
}
