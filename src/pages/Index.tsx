import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { LogOut, History as HistoryIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CropForm from "@/components/CropForm";
import CropResults from "@/components/CropResults";
import DiseaseDetection from "@/components/DiseaseDetection";
import DiseaseResults from "@/components/DiseaseResults";
import WeatherWidget from "@/components/WeatherWidget";
import SoilMoistureDetection from "@/components/SoilMoistureDetection";
import SoilMoistureResults from "@/components/SoilMoistureResults";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";

const Index = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  
  // Get current tab from URL hash or default to recommendations
  const currentTab = location.hash.slice(1) || "recommendations";
  
  const [cropResults, setCropResults] = useState(null);
  const [cropLoading, setCropLoading] = useState(false);
  
  const [diseaseResults, setDiseaseResults] = useState(null);
  const [diseaseLoading, setDiseaseLoading] = useState(false);

  const [soilMoistureResults, setSoilMoistureResults] = useState(null);
  const [soilMoistureLoading, setSoilMoistureLoading] = useState(false);

  const [weatherData, setWeatherData] = useState(null);

  useEffect(() => {
    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate("/");
      }
    });

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate("/");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleTabChange = (value: string) => {
    navigate(`/dashboard#${value}`);
  };

  if (!user) return null;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        <SidebarInset className="flex-1">
          <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
            <SidebarTrigger />
            <div className="flex-1" />
            <Button variant="outline" size="sm" onClick={() => navigate("/history")} className="gap-2">
              <HistoryIcon className="w-4 h-4" />
              <span className="hidden sm:inline">{t('auth.history')}</span>
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">{t('auth.logout')}</span>
            </Button>
          </header>

          <main className="flex-1 overflow-auto">
            {/* Hero Section */}
            <section className="relative overflow-hidden py-12 px-4 text-center border-b">
              <div className="max-w-4xl mx-auto space-y-4">
                <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {t('app.title')}
                </h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  {t('app.subtitle')}
                </p>
              </div>
              
              {/* Decorative Elements */}
              <div className="absolute top-10 right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl" />
              <div className="absolute bottom-10 left-10 w-40 h-40 bg-secondary/10 rounded-full blur-3xl" />
            </section>

            {/* Main Content */}
            <section className="max-w-6xl mx-auto px-4 py-8">
              <Tabs value={currentTab} onValueChange={handleTabChange} className="w-full">
          
          <TabsContent value="recommendations">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="space-y-8">
                <WeatherWidget onWeatherUpdate={setWeatherData} />
                <CropForm 
                  onResults={setCropResults} 
                  isLoading={cropLoading}
                  setIsLoading={setCropLoading}
                  weatherData={weatherData}
                  language={i18n.language}
                />
              </div>
              <div className="lg:col-span-2">
                <CropResults results={cropResults} isLoading={cropLoading} />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="disease">
            <div className="grid lg:grid-cols-2 gap-8">
              <DiseaseDetection 
                onResults={setDiseaseResults} 
                isLoading={diseaseLoading}
                setIsLoading={setDiseaseLoading}
                language={i18n.language}
              />
              <DiseaseResults results={diseaseResults} isLoading={diseaseLoading} />
            </div>
          </TabsContent>

          <TabsContent value="soil">
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="space-y-8">
                <WeatherWidget onWeatherUpdate={setWeatherData} />
                <SoilMoistureDetection 
                  onResults={setSoilMoistureResults}
                  isLoading={soilMoistureLoading}
                  setIsLoading={setSoilMoistureLoading}
                  weatherData={weatherData}
                  language={i18n.language}
                />
              </div>
              {soilMoistureResults && (
                <SoilMoistureResults results={soilMoistureResults} />
              )}
            </div>
          </TabsContent>
              </Tabs>
            </section>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Index;
