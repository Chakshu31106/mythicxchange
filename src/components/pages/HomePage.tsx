// HPI 1.6-V
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMember } from '@/integrations';
import { Button } from '@/components/ui/button';
import { Image } from '@/components/ui/image';
import { motion, useScroll, useTransform, useSpring, MotionValue } from 'framer-motion';
import { Sparkles, Shield, Users, MessageSquare, ArrowRight, Star, Crown, Gem } from 'lucide-react';

// --- Types & Interfaces ---
type AnimatedElementProps = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

type ParallaxProps = {
  children: React.ReactNode;
  offset?: number;
  className?: string;
};

// --- Helper Components ---

// Mandatory Reveal Component
const AnimatedElement: React.FC<AnimatedElementProps> = ({ children, className, delay = 0 }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        // Add a small delay via style if needed, or just let CSS handle it
        setTimeout(() => {
            element.classList.add('is-visible');
        }, delay);
        observer.unobserve(element);
      }
    }, { threshold: 0.15 });

    observer.observe(element);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div ref={ref} className={`reveal-on-scroll ${className || ''}`}>
      {children}
    </div>
  );
};

// Safe Parallax Wrapper using Framer Motion
const ParallaxSection: React.FC<ParallaxProps> = ({ children, offset = 50, className }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.8, 1, 1, 0.8]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={{ y, opacity }} className="w-full h-full">
        {children}
      </motion.div>
    </div>
  );
};

// --- Main Component ---

export default function HomePage() {
  const { isAuthenticated, actions } = useMember();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className="min-h-screen bg-background text-foreground overflow-clip selection:bg-primary/30 selection:text-primary-foreground">
      {/* Global Styles for Custom Animations */}
      <style>{`
        .reveal-on-scroll {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 1s cubic-bezier(0.2, 0.8, 0.2, 1), transform 1s cubic-bezier(0.2, 0.8, 0.2, 1);
          will-change: opacity, transform;
        }
        .reveal-on-scroll.is-visible {
          opacity: 1;
          transform: translateY(0);
        }
        .text-stroke-gold {
          -webkit-text-stroke: 1px rgba(184, 134, 11, 0.3);
          color: transparent;
        }
        .marble-texture {
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E");
        }
      `}</style>

      {/* Scroll Progress Indicator */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary origin-left z-50"
        style={{ scaleX }}
      />

      {/* --- HERO SECTION --- */}
      <section className="relative w-full h-[100vh] flex items-center justify-center overflow-hidden">
        {/* Parallax Background */}
        <div className="absolute inset-0 z-0">
          <ParallaxSection offset={100} className="w-full h-[120%] -mt-[10%]">
            <Image
              src="https://static.wixstatic.com/media/475f57_43ce059bc2184fbaa17d39547e8d0e09~mv2.png?id=hero-temple"
              alt="The Ancient Agora at Sunset"
              className="w-full h-full object-cover brightness-[0.65]"
            />
          </ParallaxSection>
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-background" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 container mx-auto px-4 text-center">
          <AnimatedElement>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-marble-white/30 bg-black/20 backdrop-blur-md mb-8">
              <Crown className="w-4 h-4 text-gold-accent" />
              <span className="text-sm font-medium text-marble-white tracking-widest uppercase">The Marketplace of Gods</span>
            </div>
          </AnimatedElement>

          <AnimatedElement delay={200}>
            <h1 className="font-heading text-6xl md:text-8xl lg:text-9xl text-marble-white mb-6 tracking-tight drop-shadow-2xl">
              Mythic<span className="text-primary italic">X</span>change
            </h1>
          </AnimatedElement>

          <AnimatedElement delay={400}>
            <p className="font-paragraph text-xl md:text-2xl text-marble-white/90 max-w-2xl mx-auto mb-10 leading-relaxed">
              Trade rare relics, enchanted tools, and ancient treasures in a realm built for heroes.
            </p>
          </AnimatedElement>

          <AnimatedElement delay={600}>
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <Link to="/browse">
                <Button size="lg" className="h-14 px-10 text-lg bg-primary hover:bg-primary/90 text-primary-foreground rounded-full transition-all duration-300 hover:scale-105 shadow-[0_0_30px_rgba(184,134,11,0.4)]">
                  Browse Treasures
                </Button>
              </Link>
              {!isAuthenticated && (
                <Button 
                  size="lg" 
                  variant="outline" 
                  onClick={actions.login}
                  className="h-14 px-10 text-lg border-marble-white/50 text-marble-white hover:bg-marble-white hover:text-background rounded-full backdrop-blur-sm transition-all duration-300"
                >
                  Join the Agora
                </Button>
              )}
            </div>
          </AnimatedElement>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-marble-white/50 flex flex-col items-center gap-2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <span className="text-xs uppercase tracking-widest">Scroll to Explore</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-marble-white/0 via-marble-white/50 to-marble-white/0" />
        </motion.div>
      </section>

      {/* --- MARQUEE SECTION --- */}
      <div className="w-full bg-foreground py-6 overflow-hidden border-y border-white/10">
        <div className="flex whitespace-nowrap animate-marquee">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="flex items-center gap-8 mx-8 opacity-50">
              <span className="text-marble-white font-heading text-xl tracking-widest">VERIFIED BY HERMES</span>
              <Star className="w-4 h-4 text-primary" />
              <span className="text-marble-white font-heading text-xl tracking-widest">SECURED BY HEPHAESTUS</span>
              <Star className="w-4 h-4 text-primary" />
            </div>
          ))}
        </div>
        <style>{`
          .animate-marquee {
            animation: marquee 30s linear infinite;
          }
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `}</style>
      </div>

      {/* --- CURATED COLLECTIONS (GRID) --- */}
      <section className="py-32 px-4 bg-background marble-texture relative">
        <div className="max-w-[120rem] mx-auto">
          <AnimatedElement className="mb-20 text-center">
            <h2 className="font-heading text-5xl md:text-7xl text-foreground mb-6">Curated Collections</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-6" />
            <p className="font-paragraph text-xl text-foreground/60 max-w-2xl mx-auto">
              Explore categories hand-picked by the Muses themselves.
            </p>
          </AnimatedElement>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 h-auto md:h-[800px]">
            {/* Large Item - Left */}
            <div className="md:col-span-7 h-[500px] md:h-full relative group overflow-hidden rounded-2xl">
              <Link to="/browse?category=relics" className="block w-full h-full">
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
                <Image
                  src="https://static.wixstatic.com/media/475f57_d9a876a0d3b34fdfab1ab5d9ad007882~mv2.png?id=collection-relics"
                  alt="Ancient Relics"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute bottom-0 left-0 p-10 z-20">
                  <span className="text-primary font-medium tracking-widest uppercase mb-2 block">Rare Finds</span>
                  <h3 className="font-heading text-4xl md:text-6xl text-marble-white group-hover:translate-x-2 transition-transform">Ancient Relics</h3>
                </div>
              </Link>
            </div>

            {/* Right Column - Stacked */}
            <div className="md:col-span-5 flex flex-col gap-8 h-full">
              <div className="flex-1 relative group overflow-hidden rounded-2xl min-h-[300px]">
                <Link to="/browse?category=weapons" className="block w-full h-full">
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
                  <Image
                    src="https://static.wixstatic.com/media/475f57_c9eb312739f34a40932a9679669eabe1~mv2.png?id=collection-weapons"
                    alt="Legendary Weapons"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute bottom-0 left-0 p-8 z-20">
                    <h3 className="font-heading text-3xl md:text-4xl text-marble-white group-hover:translate-x-2 transition-transform">Legendary Arms</h3>
                  </div>
                </Link>
              </div>
              <div className="flex-1 relative group overflow-hidden rounded-2xl min-h-[300px]">
                <Link to="/browse?category=artifacts" className="block w-full h-full">
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
                  <Image
                    src="https://static.wixstatic.com/media/475f57_5876abccaf3a4e9286ec7319112dc560~mv2.png?originWidth=384&originHeight=256"
                    alt="Divine Artifacts Background"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute bottom-0 left-0 p-8 z-20">
                    <h3 className="font-heading text-3xl md:text-4xl text-marble-white group-hover:translate-x-2 transition-transform">Divine Artifacts</h3>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- SPOTLIGHT SECTION (Sticky/Parallax) --- */}
      <section className="relative py-32 bg-foreground text-marble-white overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
           <div className="w-[800px] h-[800px] rounded-full bg-primary blur-[150px] absolute -top-40 -right-40" />
           <div className="w-[600px] h-[600px] rounded-full bg-sky-blue blur-[120px] absolute bottom-0 left-0" />
        </div>

        <div className="max-w-[100rem] mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="lg:w-1/2">
              <AnimatedElement>
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-[1px] w-12 bg-primary" />
                  <span className="text-primary uppercase tracking-widest font-medium">Featured Artisan</span>
                </div>
                <h2 className="font-heading text-5xl md:text-7xl mb-8 leading-tight">
                  Olympus Designs: <br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-accent to-primary">Crafted for Eternity</span>
                </h2>
                <p className="font-paragraph text-xl text-marble-white/70 mb-10 leading-relaxed">
                  Discover the exclusive collection from our premier artisan guild. Each piece is forged in the fires of creativity and imbued with timeless elegance. From shield engravings to temple blueprints, Olympus Designs sets the standard for divine craftsmanship.
                </p>
                <div className="flex gap-6">
                  <Link to="/browse?seller=olympus-designs">
                    <Button className="bg-marble-white text-foreground hover:bg-marble-white/90 rounded-full px-8 py-6 text-lg">
                      View Collection
                    </Button>
                  </Link>
                  <Button variant="outline" className="border-marble-white/30 text-marble-white hover:bg-marble-white/10 rounded-full px-8 py-6 text-lg">
                    Read Their Story
                  </Button>
                </div>
              </AnimatedElement>
            </div>

            <div className="lg:w-1/2 relative">
              <ParallaxSection offset={30}>
                <div className="relative rounded-t-full overflow-hidden border-4 border-primary/20 shadow-2xl aspect-[4/5]">
                  <Image
                    src="https://static.wixstatic.com/media/475f57_76028855f1ca49d6a719c9bbdd2b473b~mv2.png?id=spotlight-main"
                    alt="Olympus Designs Showcase"
                    className="w-full h-full object-cover"
                  />
                  {/* Floating Badge */}
                  <div className="absolute bottom-10 right-10 bg-background/90 backdrop-blur-md p-6 rounded-xl shadow-xl border border-primary/20 max-w-xs">
                    <div className="flex items-center gap-2 mb-2">
                      <Gem className="w-5 h-5 text-primary" />
                      <span className="font-heading text-foreground text-lg">Top Rated Seller</span>
                    </div>
                    <p className="text-sm text-foreground/70">"The quality is simply divine. A must-have for any serious collector."</p>
                  </div>
                </div>
              </ParallaxSection>
            </div>
          </div>
        </div>
      </section>

      {/* --- FEATURES (Horizontal Flow) --- */}
      <section className="py-32 px-4 bg-background marble-texture">
        <div className="max-w-[100rem] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Sticky Header */}
            <div className="lg:col-span-1">
              <div className="sticky top-32">
                <AnimatedElement>
                  <h2 className="font-heading text-5xl text-foreground mb-6">Why Trade on the Agora?</h2>
                  <p className="font-paragraph text-xl text-foreground/70 mb-8">
                    We combine ancient traditions with modern security to create the ultimate marketplace experience.
                  </p>
                  <ul className="space-y-4">
                    {['Verified Authenticity', 'Secure Escrow', 'Global Shipping'].map((item, i) => (
                      <li key={i} className="flex items-center gap-3 text-foreground/80">
                        <div className="w-2 h-2 bg-primary rounded-full" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </AnimatedElement>
              </div>
            </div>

            {/* Feature Cards */}
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
              <AnimatedElement delay={100}>
                <div className="bg-white p-10 rounded-2xl shadow-sm border border-primary/10 hover:border-primary/30 transition-colors h-full">
                  <Shield className="w-12 h-12 text-primary mb-6" />
                  <h3 className="font-heading text-2xl mb-4">Divine Protection</h3>
                  <p className="text-foreground/70">Every transaction is watched over by our automated guardians. Your gold and your goods are safe until the trade is complete.</p>
                </div>
              </AnimatedElement>

              <AnimatedElement delay={200}>
                <div className="bg-white p-10 rounded-2xl shadow-sm border border-primary/10 hover:border-primary/30 transition-colors h-full">
                  <Sparkles className="w-12 h-12 text-primary mb-6" />
                  <h3 className="font-heading text-2xl mb-4">Rare & Mythic</h3>
                  <p className="text-foreground/70">Our filters help you find exactly what you need, from common tools to legendary artifacts of immense power.</p>
                </div>
              </AnimatedElement>

              <AnimatedElement delay={300}>
                <div className="bg-white p-10 rounded-2xl shadow-sm border border-primary/10 hover:border-primary/30 transition-colors h-full">
                  <Users className="w-12 h-12 text-primary mb-6" />
                  <h3 className="font-heading text-2xl mb-4">Heroic Community</h3>
                  <p className="text-foreground/70">Join a thriving community of heroes. Share stories, negotiate prices, and build your reputation.</p>
                </div>
              </AnimatedElement>

              <AnimatedElement delay={400}>
                <div className="bg-white p-10 rounded-2xl shadow-sm border border-primary/10 hover:border-primary/30 transition-colors h-full">
                  <MessageSquare className="w-12 h-12 text-primary mb-6" />
                  <h3 className="font-heading text-2xl mb-4">Direct Messenger</h3>
                  <p className="text-foreground/70">Haggle like a true merchant. Our built-in messaging system lets you negotiate directly with sellers.</p>
                </div>
              </AnimatedElement>
            </div>
          </div>
        </div>
      </section>

      {/* --- CTA SECTION --- */}
      <section className="relative py-40 px-4 overflow-hidden flex items-center justify-center">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://static.wixstatic.com/media/475f57_cf5eb2416b2b47a08b59d4bb0ab7e9b8~mv2.png?id=cta-bg"
            alt="MythicXchange Emblem"
            className="w-full h-full object-cover opacity-20 scale-110 blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <AnimatedElement>
            <h2 className="font-heading text-6xl md:text-8xl text-foreground mb-8">
              Ascend to <span className="text-primary">Greatness</span>
            </h2>
            <p className="font-paragraph text-xl md:text-2xl text-foreground/70 mb-12 max-w-2xl mx-auto">
              Your legend begins with a single trade. Join thousands of demigods and heroes in the world's premier marketplace.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              {isAuthenticated ? (
                <Link to="/browse">
                  <Button size="lg" className="h-16 px-12 text-xl rounded-full bg-foreground text-background hover:bg-foreground/90 shadow-2xl">
                    Start Trading Now <ArrowRight className="ml-2 w-6 h-6" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  size="lg" 
                  onClick={actions.login}
                  className="h-16 px-12 text-xl rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-2xl shadow-primary/30"
                >
                  Create Your Account
                </Button>
              )}
            </div>
          </AnimatedElement>
        </div>
      </section>
    </div>
  );
}