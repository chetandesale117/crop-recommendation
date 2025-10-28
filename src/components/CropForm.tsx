import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Leaf } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

interface CropFormProps {
  onResults: (results: any) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  weatherData?: any;
  language?: string;
}

const CropForm = ({ onResults, isLoading, setIsLoading, weatherData, language = 'en' }: CropFormProps) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    temperature: "",
    humidity: "",
    ph: "",
    rainfall: "",
    state: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('crop-recommend', {
        body: {
          nitrogen: parseFloat(formData.nitrogen),
          phosphorus: parseFloat(formData.phosphorus),
          potassium: parseFloat(formData.potassium),
          ph: parseFloat(formData.ph),
          temperature: parseFloat(formData.temperature),
          humidity: parseFloat(formData.humidity),
          rainfall: parseFloat(formData.rainfall),
          state: formData.state,
          weatherData: weatherData || null,
          language: language
        }
      });

      if (error) throw error;

      onResults(data);
      toast({
        title: "Recommendation Generated",
        description: "Your crop recommendations are ready!",
      });
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: "Error",
        description: "Failed to generate recommendations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-elegant transition-all hover:shadow-xl">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Leaf className="w-6 h-6 text-primary" />
          <CardTitle>{t('cropForm.title')}</CardTitle>
        </div>
        <CardDescription>
          {t('cropForm.title')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="nitrogen">{t('cropForm.nitrogen')}</Label>
              <Input
                id="nitrogen"
                type="number"
                placeholder="0-140"
                value={formData.nitrogen}
                onChange={(e) => setFormData({ ...formData, nitrogen: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phosphorus">{t('cropForm.phosphorus')}</Label>
              <Input
                id="phosphorus"
                type="number"
                placeholder="0-145"
                value={formData.phosphorus}
                onChange={(e) => setFormData({ ...formData, phosphorus: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="potassium">{t('cropForm.potassium')}</Label>
              <Input
                id="potassium"
                type="number"
                placeholder="0-205"
                value={formData.potassium}
                onChange={(e) => setFormData({ ...formData, potassium: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ph">{t('cropForm.ph')}</Label>
              <Input
                id="ph"
                type="number"
                step="0.1"
                placeholder="3.5-9.9"
                value={formData.ph}
                onChange={(e) => setFormData({ ...formData, ph: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="temperature">{t('cropForm.temperature')}</Label>
              <Input
                id="temperature"
                type="number"
                step="0.1"
                placeholder="8-45"
                value={formData.temperature}
                onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="humidity">{t('cropForm.humidity')}</Label>
              <Input
                id="humidity"
                type="number"
                step="0.1"
                placeholder="10-100"
                value={formData.humidity}
                onChange={(e) => setFormData({ ...formData, humidity: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rainfall">{t('cropForm.rainfall')}</Label>
              <Input
                id="rainfall"
                type="number"
                step="0.1"
                placeholder="20-300"
                value={formData.rainfall}
                onChange={(e) => setFormData({ ...formData, rainfall: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="state">State/Region</Label>
              <Input
                id="state"
                type="text"
                placeholder="e.g., Punjab"
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                required
              />
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? t('cropForm.analyzing') : t('cropForm.getCropRecommendation')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CropForm;
