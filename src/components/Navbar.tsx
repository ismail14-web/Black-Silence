import { useEffect, useRef, useState } from 'react';
import {
  Coffee,
  LayoutDashboard,
  Menu,
  PackageSearch,
  ShoppingBag,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  variant?: 'hero' | 'light';
  activeRoute?: 'home' | 'products' | 'track' | 'dashboard';
  cartCount: number;
  onNavigateHome: () => void;
  onNavigateProducts: (categorySlug?: string) => void;
  onNavigateTrack: () => void;
  onNavigateDashboard: () => void;
  onOpenBag: () => void;
  onScrollToSection?: (id: string) => void;
}

export function Navbar({
  variant = 'hero',
  activeRoute = 'home',
  cartCount,
  onNavigateHome,
  onNavigateProducts,
  onNavigateTrack,
  onNavigateDashboard,
  onOpenBag,
  onScrollToSection,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [pastHero, setPastHero] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const currentY = window.scrollY;
      const lastY = lastScrollYRef.current;
      const delta = currentY - lastY;

      if (variant === 'hero') {
        const heroEl = document.getElementById('hero-stage');
        if (heroEl) {
          setPastHero(heroEl.getBoundingClientRect().bottom <= 74);
        } else {
          setPastHero(false);
        }
      } else {
        setPastHero(true);
      }

      if (currentY < 48) {
        setIsVisible(true);
      } else if (delta > 6 && currentY > 96 && !mobileMenuOpen) {
        setIsVisible(false);
      } else if (delta < -3) {
        setIsVisible(true);
      }

      lastScrollYRef.current = currentY;
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [mobileMenuOpen, variant]);

  const useDarkHeroStyle = variant === 'hero' && !pastHero;

  const handleSectionLink = (id: string) => {
    setMobileMenuOpen(false);
    if (activeRoute === 'home' && onScrollToSection) {
      onScrollToSection(id);
    } else {
      onNavigateHome();
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-[transform,background-color,color,border-color] duration-300 ease-out ${
        isVisible ? 'translate-y-0' : '-translate-y-full'
      } ${
        useDarkHeroStyle
          ? 'text-[#FAF7F2] bg-transparent'
          : 'bg-light-surface/92 backdrop-blur-md text-light-on-surface border-b border-light-outline-variant/80 shadow-sm'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-3.5 md:py-4 flex items-center justify-between gap-3">
        {/* Left: Editorial Brand Emblem */}
        <BrandMark onClick={onNavigateHome} />

        {/* Center: Architectural Frosted Capsule Navigation */}
        <nav
          aria-label="Primary"
          className={`hidden lg:flex items-center gap-1 rounded-full p-1.5 border transition-colors ${
            useDarkHeroStyle
              ? 'bg-[#120A07]/30 backdrop-blur-md border-[#FAF7F2]/18 shadow-[0_8px_32px_rgba(0,0,0,0.22)]'
              : 'bg-light-surface-container-low border-light-outline-variant/80'
          }`}
        >
          <button
            type="button"
            onClick={() => handleSectionLink('hero-stage')}
            className={`px-4 py-1.5 rounded-full font-headline text-[12px] uppercase tracking-[0.16em] transition-all whitespace-nowrap cursor-pointer ${
              activeRoute === 'home'
                ? useDarkHeroStyle
                  ? 'bg-[#FAF7F2]/16 text-[#FAF7F2]'
                  : 'text-light-on-surface hover:bg-light-surface-container'
                : useDarkHeroStyle
                ? 'text-[#FAF7F2]/80 hover:text-[#FAF7F2]'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Showcase
          </button>

          <button
            type="button"
            onClick={() => onNavigateProducts()}
            className={`px-4 py-1.5 rounded-full font-headline text-[12px] uppercase tracking-[0.16em] transition-all whitespace-nowrap cursor-pointer ${
              activeRoute === 'products'
                ? useDarkHeroStyle
                  ? 'bg-[#FAF7F2] text-[#2B160E]'
                  : 'bg-light-primary text-light-on-primary'
                : useDarkHeroStyle
                ? 'text-[#FAF7F2]/85 hover:bg-[#FAF7F2]/12 hover:text-[#FAF7F2]'
                : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
            }`}
          >
            Menu
          </button>

          <button
            type="button"
            onClick={() => handleSectionLink('story')}
            className={`px-4 py-1.5 rounded-full font-headline text-[12px] uppercase tracking-[0.16em] transition-all whitespace-nowrap cursor-pointer ${
              useDarkHeroStyle
                ? 'text-[#FAF7F2]/85 hover:bg-[#FAF7F2]/12 hover:text-[#FAF7F2]'
                : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
            }`}
          >
            About
          </button>

          <button
            type="button"
            onClick={() => handleSectionLink('instagram')}
            className={`px-4 py-1.5 rounded-full font-headline text-[12px] uppercase tracking-[0.16em] transition-all whitespace-nowrap cursor-pointer ${
              useDarkHeroStyle
                ? 'text-[#FAF7F2]/85 hover:bg-[#FAF7F2]/12 hover:text-[#FAF7F2]'
                : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
            }`}
          >
            @blacksilenceco
          </button>

          <button
            type="button"
            onClick={onNavigateDashboard}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-headline text-[12px] uppercase tracking-[0.16em] transition-all whitespace-nowrap cursor-pointer ${
              activeRoute === 'dashboard'
                ? useDarkHeroStyle
                  ? 'bg-[#FAF7F2] text-[#2B160E]'
                  : 'bg-light-primary text-light-on-primary'
                : useDarkHeroStyle
                ? 'text-[#FAF7F2]/85 hover:bg-[#FAF7F2]/12 hover:text-[#FAF7F2]'
                : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Dashboard</span>
          </button>
        </nav>

        {/* Right: Track Order Page Link, Bag & Coffee Order CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onNavigateTrack}
            aria-label="Track your order"
            className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border font-headline text-[12px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap cursor-pointer ${
              activeRoute === 'track'
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : useDarkHeroStyle
                ? 'bg-[#120A07]/25 backdrop-blur-md border-[#FAF7F2]/25 text-[#FAF7F2] hover:bg-[#FAF7F2]/15'
                : 'border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            <PackageSearch className="w-4 h-4" aria-hidden="true" />
            <span>Track</span>
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label="Open order bag"
            className={`relative inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors cursor-pointer ${
              useDarkHeroStyle
                ? 'bg-[#120A07]/25 backdrop-blur-md border-[#FAF7F2]/30 text-[#FAF7F2] hover:bg-[#FAF7F2]/15'
                : 'border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
            }`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span
              className={`absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full font-label text-[11px] flex items-center justify-center tabular-nums ${
                useDarkHeroStyle
                  ? 'bg-[#EFE3A4] text-[#2B160E]'
                  : 'bg-light-primary text-light-on-primary'
              }`}
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateProducts()}
            className={`hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-headline text-[12px] uppercase tracking-[0.15em] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap cursor-pointer ${
              useDarkHeroStyle
                ? 'bg-[#FAF7F2] text-[#2B160E] shadow-md'
                : 'bg-light-primary text-light-on-primary'
            }`}
          >
            <Coffee className="w-4 h-4" aria-hidden="true" />
            <span>Order</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className={`lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors cursor-pointer ${
              useDarkHeroStyle
                ? 'bg-[#120A07]/30 backdrop-blur-md border-[#FAF7F2]/30 text-[#FAF7F2]'
                : 'border-light-outline-variant text-light-on-surface'
            }`}
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-full inset-x-4 mt-2 z-50 rounded-3xl bg-light-surface text-light-on-surface border border-light-outline-variant p-5 shadow-2xl flex flex-col gap-2">
          <button
            type="button"
            onClick={() => handleSectionLink('hero-stage')}
            className="font-headline text-[14px] uppercase tracking-[0.14em] py-2.5 px-3 rounded-xl hover:bg-light-surface-container text-left cursor-pointer"
          >
            Showcase
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateProducts();
            }}
            className="font-headline text-[14px] uppercase tracking-[0.14em] py-2.5 px-3 rounded-xl hover:bg-light-surface-container text-left cursor-pointer"
          >
            Menu by Category
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('story')}
            className="font-headline text-[14px] uppercase tracking-[0.14em] py-2.5 px-3 rounded-xl hover:bg-light-surface-container text-left cursor-pointer"
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('instagram')}
            className="font-headline text-[14px] uppercase tracking-[0.14em] py-2.5 px-3 rounded-xl hover:bg-light-surface-container text-left cursor-pointer"
          >
            Instagram
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateTrack();
            }}
            className="font-headline text-[14px] uppercase tracking-[0.14em] py-2.5 px-3 rounded-xl hover:bg-light-surface-container text-left flex items-center gap-2 cursor-pointer"
          >
            <PackageSearch className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span>Track Your Order</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateDashboard();
            }}
            className="font-headline text-[14px] uppercase tracking-[0.14em] py-2.5 px-3 rounded-xl hover:bg-light-surface-container text-left flex items-center gap-2 cursor-pointer"
          >
            <LayoutDashboard className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span>Admin Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onNavigateProducts();
            }}
            className="mt-2 w-full py-3 rounded-full bg-light-primary text-light-on-primary font-headline text-[13px] uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Coffee className="w-4 h-4" aria-hidden="true" />
            <span>Order Now</span>
          </button>
        </div>
      )}
    </header>
  );
}
