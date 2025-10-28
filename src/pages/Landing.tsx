import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { Sprout, Camera, Droplets, Globe, TrendingUp, Shield } from "lucide-react";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "@/components/LanguageSwitcher";

const Landing = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const features = [
    {
      icon: <TrendingUp className="w-8 h-8 text-primary" />,
      title: t('tabs.cropRecommendations'),
      description: "Get AI-powered crop recommendations based on soil nutrients, weather, and location data"
    },
    {
      icon: <Camera className="w-8 h-8 text-primary" />,
      title: t('tabs.diseaseDetection'),
      description: "Upload plant images to detect diseases early and get treatment recommendations"
    },
    {
      icon: <Droplets className="w-8 h-8 text-primary" />,
      title: t('tabs.soilMoisture'),
      description: "Analyze soil moisture and nutrients (NPK + pH) using just your phone camera"
    },
    {
      icon: <Globe className="w-8 h-8 text-primary" />,
      title: "Multi-Language Support",
      description: "Available in English, Hindi, Marathi, Tamil, Telugu, and Gujarati"
    },
    {
      icon: <Shield className="w-8 h-8 text-primary" />,
      title: "Real-Time Weather",
      description: "Get location-based weather insights to improve your farming decisions"
    },
    {
      icon: <Sprout className="w-8 h-8 text-primary" />,
      title: "Smart Agriculture",
      description: "Make data-driven decisions to increase crop yield and farm productivity"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-accent/30 to-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sprout className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {t('app.title')}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <Button onClick={() => navigate("/auth")} variant="outline">
              Login
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-24 px-4">
        <div className="max-w-6xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent animate-gradient">
              {t('app.title')}
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
              {t('app.subtitle')}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={() => navigate("/auth")} 
              size="lg"
              className="text-lg px-8 py-6"
            >
              Get Started Free
            </Button>
            <Button 
              onClick={() => navigate("/auth")} 
              variant="outline"
              size="lg"
              className="text-lg px-8 py-6"
            >
              Learn More
            </Button>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute top-20 right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-background/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Powerful Features for Smart Farming</h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to make better farming decisions
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="shadow-elegant hover:shadow-xl transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg">
                      {feature.icon}
                    </div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground">
              Simple steps to transform your farming experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center text-2xl font-bold text-primary">
                1
              </div>
              <h3 className="text-2xl font-semibold">Sign Up</h3>
              <p className="text-muted-foreground">
                Create your free account in seconds and access all features
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center text-2xl font-bold text-primary">
                2
              </div>
              <h3 className="text-2xl font-semibold">Upload Data</h3>
              <p className="text-muted-foreground">
                Enter soil data, upload plant images, or capture soil photos
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center text-2xl font-bold text-primary">
                3
              </div>
              <h3 className="text-2xl font-semibold">Get Insights</h3>
              <p className="text-muted-foreground">
                Receive AI-powered recommendations in your preferred language
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-primary/10 via-secondary/10 to-primary/10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="text-4xl md:text-5xl font-bold">
            Ready to Transform Your Farm?
          </h2>
          <p className="text-xl text-muted-foreground">
            Join thousands of farmers using AI to increase their crop yield
          </p>
          <Button 
            onClick={() => navigate("/auth")} 
            size="lg"
            className="text-lg px-12 py-6"
          >
            Start Growing Smarter Today
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4 bg-background">
        <div className="max-w-7xl mx-auto text-center text-muted-foreground">
          <p>&copy; 2025 {t('app.title')}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
