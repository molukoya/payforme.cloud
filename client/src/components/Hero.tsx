import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import { Link } from "wouter";
import slideImage1 from "@assets/stock_images/vibrant_colorful_pay_430bd60e.jpg";
import slideImage2 from "@assets/stock_images/teenager_shopping_on_de94f211.jpg";
import slideImage3 from "@assets/stock_images/vibrant_colorful_pay_714e7fad.jpg";

const slides = [
  {
    image: slideImage1,
    title: "Someone pays for you",
    subtitle: "Third-party checkout",
  },
  {
    image: slideImage2,
    title: "Request payment instantly",
    subtitle: "Secure payment links",
  },
  {
    image: slideImage3,
    title: "Get paid directly",
    subtitle: "No middleman bank account",
  },
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;
    
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying]);

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
    setIsAutoPlaying(false);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setIsAutoPlaying(false);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setIsAutoPlaying(false);
  };

  return (
    <section className="relative w-full overflow-hidden bg-background">
      <div className="relative h-[85vh] min-h-[600px]">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentSlide ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            <div className="absolute inset-0">
              <img
                src={slide.image}
                alt={slide.title}
                className="h-full w-full object-cover brightness-90"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
              <div className="absolute inset-0 bg-gradient-to-r from-purple-900/40 via-transparent to-pink-900/40" />
            </div>

            <div className="container relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-center px-6 lg:px-12">
              <div className="max-w-4xl space-y-6">
                <h1 
                  className="pb-[0.12em] text-6xl font-black leading-[1.05] tracking-tight text-white drop-shadow-2xl sm:text-7xl md:text-8xl lg:text-9xl"
                  data-testid="hero-title"
                >
                  {slide.title}
                </h1>
                <p className="line-clamp-2 text-3xl font-bold text-white/95 drop-shadow-lg sm:text-4xl lg:text-5xl">
                  {slide.subtitle}
                </p>
                
                <div className="flex flex-wrap gap-4 pt-4">
                  <Link href="/demo-store">
                    <Button 
                      size="lg" 
                      className="rounded-full bg-gradient-to-r from-primary to-secondary px-10 text-lg font-bold shadow-2xl transition-transform hover:scale-105" 
                      data-testid="button-try-demo"
                    >
                      Try Live Demo <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                  <Link href="/docs">
                    <Button 
                      size="lg" 
                      variant="outline"
                      className="rounded-full border-2 border-white/80 bg-white/10 px-10 text-lg font-bold text-white backdrop-blur-sm hover:bg-white/20" 
                      data-testid="button-api-docs"
                    >
                      View API Docs <Play className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}

        <div className="container absolute bottom-10 left-0 right-0 z-20 mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 lg:px-12">
          <div className="flex items-center gap-3">
            <button
              onClick={prevSlide}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition-all hover:bg-white/30"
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
                    index === currentSlide
                      ? "w-12 bg-white"
                      : "w-2 bg-white/40 hover:bg-white/60"
                  }`}
                  data-testid={`button-slide-${index}`}
                />
              ))}
            </div>

            <button
              onClick={nextSlide}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition-all hover:bg-white/30"
              data-testid="button-next-slide"
            >
              <ChevronRight className="h-6 w-6 text-white" />
            </button>
          </div>

          <div className="hidden text-sm font-semibold text-white/80 md:block">
            {String(currentSlide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </div>
        </div>
      </div>
    </section>
  );
}
