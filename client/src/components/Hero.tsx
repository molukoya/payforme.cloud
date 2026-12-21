import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import slideImage1 from "@assets/stock_images/hero_slide_1.jpg";
import slideImage2 from "@assets/stock_images/hero_slide_2.jpg";
import slideImage3 from "@assets/stock_images/hero_slide_3.jpg";

const slides = [
  {
    image: slideImage1,
    title: "Checkout that lets someone else pay",
    subtitle: "Third-party checkout for online stores",
  },
  {
    image: slideImage2,
    title: "Request payment instantly",
    subtitle: "A secure link by email or text",
  },
  {
    image: slideImage3,
    title: "Get paid directly",
    subtitle: "Card payments by Stripe",
  },
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };
  const nextSlide = () => goToSlide((currentSlide + 1) % slides.length);
  const prevSlide = () => goToSlide((currentSlide - 1 + slides.length) % slides.length);

  return (
    // The brand gradient sits behind the photos, so the white text is readable even before a photo loads.
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-primary-dark via-primary to-brand-pink pt-20">
      <div className="relative h-[560px] sm:h-[78vh] sm:min-h-[600px]">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={index !== currentSlide}
          >
            <div className="absolute inset-0">
              <img
                src={slide.image}
                alt=""
                className="h-full w-full object-cover brightness-90"
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                decoding="async"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-foreground/40 via-foreground/20 to-foreground/60" />
              <div className="absolute inset-0 bg-gradient-to-r from-primary-dark/50 via-transparent to-brand-pink/40" />
            </div>

            <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-5 pb-16 sm:px-8 lg:px-12">
              <div className="max-w-4xl space-y-4 sm:space-y-6">
                <h1
                  className="pb-[0.12em] text-[2.6rem] font-black leading-[1.05] tracking-tight text-white drop-shadow-2xl sm:text-7xl lg:text-8xl"
                  data-testid={index === currentSlide ? "hero-title" : undefined}
                >
                  {slide.title}
                </h1>
                <p className="text-xl font-bold text-white/95 drop-shadow-lg sm:text-3xl lg:text-4xl">{slide.subtitle}</p>

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:gap-4 sm:pt-4">
                  <Link href="/demo-store">
                    <Button
                      size="lg"
                      className="h-12 w-full rounded-full bg-gradient-to-r from-primary to-brand-pink px-8 text-base font-bold shadow-2xl transition-transform hover:scale-105 sm:h-14 sm:w-auto sm:px-10 sm:text-lg"
                      data-testid="button-try-demo-hero"
                    >
                      Try the live demo <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <a href="#merchants">
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-12 w-full rounded-full border-2 border-white/80 bg-white/10 px-8 text-base font-bold text-white backdrop-blur-sm hover:bg-white/20 sm:h-14 sm:w-auto sm:px-10 sm:text-lg"
                      data-testid="button-add-to-store"
                    >
                      Add it to your store
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="absolute bottom-6 left-0 right-0 z-20 mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:bottom-10 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <button
              onClick={prevSlide}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition-all hover:bg-white/30 sm:h-12 sm:w-12"
              aria-label="Previous slide"
              data-testid="button-prev-slide"
            >
              <ChevronLeft className="h-6 w-6 text-white" />
            </button>
            <div className="flex gap-2">
              {slides.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentSlide ? "w-12 bg-white" : "w-2 bg-white/40 hover:bg-white/60"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                  data-testid={`button-slide-${index}`}
                />
              ))}
            </div>
            <button
              onClick={nextSlide}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition-all hover:bg-white/30 sm:h-12 sm:w-12"
              aria-label="Next slide"
              data-testid="button-next-slide"
            >
              <ChevronRight className="h-6 w-6 text-white" />
            </button>
          </div>
          <div className="hidden text-sm font-semibold text-white/80 md:block">
            {String(currentSlide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </div>
        </div>
      </div>
    </section>
  );
}
