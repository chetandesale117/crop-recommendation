import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Upload, Camera, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";

interface DetectionResult {
  crop_type: string;
  disease_name: string;
  confidence: number;
  symptoms: string;
  treatment_organic: string;
  treatment_chemical: string;
  prevention_tips: string[];
}

interface DiseaseDetectionProps {
  onResults: (results: DetectionResult | null) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  language?: string;
}

const DiseaseDetection = ({ onResults, isLoading, setIsLoading, language = 'en' }: DiseaseDetectionProps) => {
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
      // Convert image to base64
      const reader = new FileReader();
      reader.readAsDataURL(selectedImage);
      
      reader.onload = async () => {
        const base64Image = reader.result as string;

        // Call edge function to detect disease
        const { data, error } = await supabase.functions.invoke("detect-disease", {
          body: { image: base64Image, language: language },
        });

        if (error) throw error;

        // Upload image to storage
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("User not authenticated");

        const fileName = `${user.id}/${Date.now()}-${selectedImage.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('disease-scans')
          .upload(fileName, selectedImage, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('disease-scans')
          .getPublicUrl(fileName);

        // Save scan to database
        const { error: dbError } = await supabase
          .from('disease_scans')
          .insert({
            user_id: user.id,
            crop_type: data.crop_type,
            disease_name: data.disease_name,
            confidence: data.confidence,
            symptoms: data.symptoms,
            treatment_organic: data.treatment_organic,
            treatment_chemical: data.treatment_chemical,
            prevention_tips: data.prevention_tips,
            image_url: publicUrl
          });

        if (dbError) throw dbError;

        onResults(data);
        toast.success("Disease detection complete and saved to history!");
      };

      reader.onerror = () => {
        throw new Error("Failed to read image file");
      };
    } catch (error: any) {
      console.error("Disease detection error:", error);
      toast.error(error.message || "Failed to detect disease");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Camera className="w-6 h-6 text-primary" />
          <CardTitle>{t('diseaseDetection.title')}</CardTitle>
        </div>
        <CardDescription>
          {t('diseaseDetection.subtitle')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <Label htmlFor="plant-image" className="flex items-center gap-2 cursor-pointer">
            <Upload className="w-5 h-5" />
            {t('diseaseDetection.uploadButton')}
          </Label>
          <Input
            id="plant-image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="cursor-pointer"
          />
          
          {previewUrl && (
            <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-muted">
              <img 
                src={previewUrl} 
                alt="Selected plant" 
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
              <li>Take photos in good lighting</li>
              <li>Focus on affected leaves or parts</li>
              <li>Include close-up details of symptoms</li>
              <li>Avoid blurry images</li>
            </ul>
          </div>
        </div>

        <Button 
          onClick={handleAnalyze} 
          disabled={!selectedImage || isLoading}
          className="w-full"
          size="lg"
        >
          {isLoading ? t('diseaseDetection.analyzing') : t('diseaseDetection.uploadButton')}
        </Button>
      </CardContent>
    </Card>
  );
};

export default DiseaseDetection;
