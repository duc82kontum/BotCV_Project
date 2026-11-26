import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight, Briefcase, Target } from 'lucide-react';
import { AppContext } from '../context/AppContext';

const BannerCarousel = () => {
  const { t } = useContext(AppContext);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const navigate = useNavigate();

  const slides = [
    {
      id: 1,
      badge: t.banner.slide1Badge,
      title: t.banner.slide1Title,
      subtitle: t.banner.slide1Sub,
      ctaText: t.banner.slide1Cta,
      ctaLink: '/search?category=' + encodeURIComponent('Công nghệ thông tin'),
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1400&q=80',
      gradient: 'from-blue-950/90 via-blue-900/75 to-indigo-900/40',
      icon: Briefcase
    },
    {
      id: 2,
      badge: t.banner.slide2Badge,
      title: t.banner.slide2Title,
      subtitle: t.banner.slide2Sub,
      ctaText: t.banner.slide2Cta,
      ctaLink: '/cv-parsing',
      image: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1400&q=80',
      gradient: 'from-purple-950/90 via-indigo-900/75 to-blue-900/40',
      icon: Sparkles
    },
    {
      id: 3,
      badge: t.banner.slide3Badge,
      title: t.banner.slide3Title,
      subtitle: t.banner.slide3Sub,
      ctaText: t.banner.slide3Cta,
      ctaLink: '/search',
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80',
      gradient: 'from-emerald-950/90 via-teal-900/75 to-cyan-900/40',
      icon: Target
    }
  ];

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      className="container mx-auto px-4"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative h-[260px] sm:h-[320px] md:h-[360px] rounded-3xl overflow-hidden shadow-xl border border-gray-100 group">
        {/* Slides Track */}
        <div
          className="flex h-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {slides.map((slide) => {
            const IconComponent = slide.icon;
            return (
              <div key={slide.id} className="w-full h-full shrink-0 relative">
                {/* Background Image */}
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover object-center"
                />
                {/* Gradient Overlay */}
                <div className={`absolute inset-0 bg-linear-to-r ${slide.gradient}`} />

                {/* Content */}
                <div className="absolute inset-0 flex items-center px-6 sm:px-12 md:px-16">
                  <div className="max-w-xl text-white">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-bold mb-3 sm:mb-4">
                      <IconComponent size={13} />
                      <span>{slide.badge}</span>
                    </div>

                    <h2 className="text-xl sm:text-3xl md:text-4xl font-black leading-tight mb-2 sm:mb-3 tracking-tight">
                      {slide.title}
                    </h2>

                    <p className="text-xs sm:text-sm md:text-base text-gray-200 font-medium mb-5 sm:mb-6 line-clamp-2 leading-relaxed">
                      {slide.subtitle}
                    </p>

                    <button
                      onClick={() => navigate(slide.ctaLink)}
                      className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-white text-gray-900 hover:bg-blue-50 rounded-xl font-bold text-xs sm:text-sm transition-all shadow-lg active:scale-95 cursor-pointer"
                    >
                      <span>{slide.ctaText}</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Prev / Next Buttons */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Slide trước"
          className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/20 hover:bg-white/90 text-white hover:text-gray-900 backdrop-blur-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-md"
        >
          <ChevronLeft size={20} />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Slide tiếp theo"
          className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/20 hover:bg-white/90 text-white hover:text-gray-900 backdrop-blur-md flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer shadow-md"
        >
          <ChevronRight size={20} />
        </button>

        {/* Pagination Dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={`Chuyển đến slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${current === idx ? 'w-7 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default BannerCarousel;
