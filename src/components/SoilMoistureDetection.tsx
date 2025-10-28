import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Upload, Droplets, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

interface SoilNutrients {
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  ph_level: string;
}

interface SoilMoistureResult {
  moisture_level: string;
  confidence: number;
  description: string;
  irrigation_recommendation: string;
  weather_context: string;
  tips: string[];
  nutrients: SoilNutrients;
}

interface SoilMoistureDetectionProps {
  onResults: (results: SoilMoistureResult | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  weatherData?: any;
  language?: string;
}

const SoilMoistureDetection = ({ onResults, isLoading, setIsLoading, weatherData, language = 'en' }: SoilMoistureDetectionProps) => {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const { t } = useTranslation();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      onResults(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) {
      toast.error("Please select an image first");
      return;
    }

    setIsLoading(true);
    onResults(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(selectedImage);
      
      reader.onload = async () => {
        const base64Image = reader.result as string;

        const { data, error } = await supabase.functions.invoke("detect-soil-moisture", {
          body: { 
            image: base64Image,
            weatherData: weatherData || null,
            language: language
          },
        });

        if (error) throw error;

        onResults(data);
        toast.success("Soil moisture analysis complete!");
      };

      reader.onerror = () => {
        throw new Error("Failed to read image file");
      };
    } catch (error: any) {
      console.error("Soil moisture detection error:", error);
      toast.error(error.message || "Failed to analyze soil moisture");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Droplets className="w-6 h-6 text-primary" />
          <CardTitle>{t('soilMoisture.title')}</CardTitle>
        </div>
        <CardDescription>
          {t('soilMoisture.subtitle')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Label htmlFor="soil-image" className="flex items-center gap-2 cursor-pointer">
            <Upload className="w-5 h-5" />
            {t('soilMoisture.uploadButton')}
          </Label>
          <Input
            id="soil-image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="cursor-pointer"
          />
          
          {previewUrl && (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
              <img 
                src={previewUrl} 
                alt="Selected soil" 
                className="w-full h-full object-contain"
              />
            </div>
          )}
        </div>

        <div className="bg-accent/20 p-4 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-primary mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-semibold">Tips for best results:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>Take close-up photos of bare soil</li>
              <li>Ensure good natural lighting</li>
              <li>Avoid shadows on the soil</li>
              <li>Include multiple soil samples if possible</li>
            </ul>
          </div>
        </div>

        <Button 
          onClick={handleAnalyze} 
          disabled={!selectedImage || isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? t('soilMoisture.analyzing') : t('soilMoisture.uploadButton')}
        </Button>
      </CardContent>
    </Card>
  );
};

export default SoilMoistureDetection;
