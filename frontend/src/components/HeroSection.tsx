import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import heroRobot from "@/assets/hero-robot.jpg";

const HeroSection = () => {
  const { isAuthenticated } = useAuth();

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-16 overflow-hidden"
    >
      {/* Robot Image as Full Background */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${heroRobot})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center right',
          backgroundRepeat: 'no-repeat',
        }}
      >
        {/* Dark overlay for text readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/50"></div>
      </div>

      {/* Animated grid pattern - pointer-events-none so it doesn't block clicks */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0, 255, 255, 0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 255, 255, 0.03) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        ></div>
      </div>

      {/* Floating orbs for depth - pointer-events-none so they don't block clicks */}
      {/* <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse pointer-events-none"></div> */}
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse pointer-events-none" style={{ animationDelay: '1s' }}></div>

      <div className="container mx-auto px-6 lg:px-8 relative z-20">
        <div className="max-w-2xl">
          {/* Left Content */}
          <div className="space-y-10 text-center lg:text-left">
            <div className="space-y-4">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight tracking-tight">
                Protect the <span className="gradient-text">Truth</span>
              </h1>
              <h2 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight tracking-tight">
                Detect the <span className="gradient-text">Fake</span>
              </h2>
            </div>

            <p className="text-xl text-muted-foreground max-w-xl leading-relaxed">
              AI-powered deepfake detection that analyzes audio and video in real time.
              Ensure authenticity, fight misinformation, and stay one step ahead of deception.
            </p>

            <div className="flex flex-col sm:flex-row gap-5 justify-center lg:justify-start pt-4 relative z-30">
              <Link to="/detect">
                <Button
                  size="lg"
                  className="cyber-button text-accent-foreground font-semibold px-10 py-7 text-lg shadow-lg shadow-accent/25 cursor-pointer"
                >
                  Start Detection
                </Button>
              </Link>
              {!isAuthenticated && (
                <Link to="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-accent/50 text-accent hover:bg-accent hover:text-accent-foreground px-10 py-7 text-lg transition-all duration-300 cursor-pointer"
                  >
                    Login
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient fade - pointer-events-none */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10 pointer-events-none"></div>
    </section>
  );
};

export default HeroSection;