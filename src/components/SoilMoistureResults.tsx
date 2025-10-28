import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Droplets, Cloud, Lightbulb, CheckCircle2 } from "lucide-react";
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

interface SoilMoistureResultsProps {
  results: SoilMoistureResult;
}

const SoilMoistureResults = ({ results }: SoilMoistureResultsProps) => {
  const { t } = useTranslation();

  return (
    <Card className="shadow-elegant">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Droplets className="w-6 h-6 text-primary" />
          <CardTitle>{t('soilMoistureResults.title')}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-2">{t('soilMoistureResults.moistureLevel')}</p>
            <div className="flex items-center gap-2">
              <Badge 
                variant={
                  results.moisture_level.toLowerCase() === 'wet' ? 'default' : 
                  results.moisture_level.toLowerCase() === 'moist' ? 'secondary' : 
                  'destructive'
                }
                className="text-lg px-4 py-1"
              >
                {results.moisture_level}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {Math.round(results.confidence * 100)}% {t('soilMoistureResults.confidence')}
              </span>
            </div>
          </div>
          <Droplets className="w-12 h-12 text-primary" />
        </div>

        <Separator />

        {results.nutrients && (
          <>
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Droplets className="w-4 h-4" />
                {t('soilMoistureResults.nutrients.title')}
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-accent/20 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">{t('soilMoistureResults.nutrients.nitrogen')}</p>
                  <p className="font-semibold">{results.nutrients.nitrogen}</p>
                </div>
                <div className="p-3 bg-accent/20 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">{t('soilMoistureResults.nutrients.phosphorus')}</p>
                  <p className="font-semibold">{results.nutrients.phosphorus}</p>
                </div>
                <div className="p-3 bg-accent/20 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">{t('soilMoistureResults.nutrients.potassium')}</p>
                  <p className="font-semibold">{results.nutrients.potassium}</p>
                </div>
                <div className="p-3 bg-accent/20 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">{t('soilMoistureResults.nutrients.ph')}</p>
                  <p className="font-semibold">{results.nutrients.ph_level}</p>
                </div>
              </div>
            </div>
            <Separator />
          </>
        )}

        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Droplets className="w-4 h-4" />
              {t('soilMoistureResults.description')}
            </h4>
            <p className="text-muted-foreground">{results.description}</p>
          </div>

          <div>
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Droplets className="w-4 h-4" />
              {t('soilMoistureResults.irrigationRecommendation')}
            </h4>
            <p className="text-muted-foreground">{results.irrigation_recommendation}</p>
          </div>

          <div>
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Cloud className="w-4 h-4" />
              {t('soilMoistureResults.weatherContext')}
            </h4>
            <p className="text-muted-foreground">{results.weather_context}</p>
          </div>
        </div>

        <Separator />

        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4" />
            {t('soilMoistureResults.tips')}
          </h4>
          <ul className="space-y-2">
            {results.tips.map((tip, index) => (
              <li key={index} className="flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default SoilMoistureResults;
