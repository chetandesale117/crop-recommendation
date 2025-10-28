import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Sprout, Droplets, TestTube, TrendingUp, CloudRain, Sun, AlertCircle, Lightbulb, Leaf } from "lucide-react";

interface CropResultsProps {
  results: any;
  isLoading: boolean;
}

const CropResults = ({ results, isLoading }: CropResultsProps) => {
  if (isLoading) {
    return (
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle>Analyzing Data...</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!results) {
    return (
      <Card className="shadow-elegant border-dashed">
        <CardHeader>
          <CardTitle>Recommendations</CardTitle>
          <CardDescription>
            Enter your data to get AI-powered crop recommendations
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center space-y-4 text-muted-foreground">
            <Sprout className="w-16 h-16 mx-auto opacity-20" />
            <p>Waiting for input data...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-elegant bg-gradient-to-br from-accent/5 to-background">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sprout className="w-6 h-6 text-primary" />
          <CardTitle>Crop Recommendations</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Primary Recommendations */}
        {(results.recommendedCrops || results.recommendations) && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Sprout className="w-5 h-5 text-primary" />
              Recommended Crops
            </h3>
            <div className="space-y-3">
              {(results.recommendedCrops || results.recommendations)?.map((crop: any, idx: number) => (
                <div key={idx} className="bg-muted/50 p-4 rounded-lg space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-lg">{crop.name}</span>
                    <Badge variant={crop.suitability === 'High' ? 'default' : 'secondary'}>
                      {crop.suitability}
                    </Badge>
                  </div>
                  {crop.reason && (
                    <p className="text-sm text-muted-foreground">{crop.reason}</p>
                  )}
                  {crop.plantingAdvice && (
                    <div className="flex items-start gap-2 mt-2 p-2 bg-blue-50 dark:bg-blue-950/20 rounded">
                      <Sun className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-blue-700 dark:text-blue-400">{crop.plantingAdvice}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Fertilizer Recommendations */}
        {results.fertilizers && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <TestTube className="w-5 h-5 text-secondary" />
              Fertilizer Suggestions
            </h3>
            {Array.isArray(results.fertilizers) ? (
              <div className="space-y-2">
                {results.fertilizers.map((fert: any, idx: number) => (
                  <div key={idx} className="bg-muted/50 p-4 rounded-lg">
                    <p className="font-semibold text-sm">{fert.type}</p>
                    <p className="text-sm text-muted-foreground mt-1">Quantity: {fert.quantity}</p>
                    <p className="text-sm text-muted-foreground">{fert.application}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm">{results.fertilizers}</p>
              </div>
            )}
          </div>
        )}

        {/* Weather Insights - New Enhanced Section */}
        {results.weatherInsights && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <CloudRain className="w-5 h-5 text-blue-500" />
              Weather Intelligence
            </h3>
            <div className="space-y-3">
              <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                <h4 className="font-semibold text-sm mb-2 flex items-center gap-2 text-blue-700 dark:text-blue-400">
                  <Sun className="w-4 h-4" />
                  Current Conditions
                </h4>
                <p className="text-sm text-muted-foreground">
                  {results.weatherInsights.currentConditions}
                </p>
              </div>
              
              <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg">
                <h4 className="font-semibold text-sm mb-2 flex items-center gap-2 text-green-700 dark:text-green-400">
                  <Leaf className="w-4 h-4" />
                  Planting Window
                </h4>
                <p className="text-sm text-muted-foreground">
                  {results.weatherInsights.plantingWindow}
                </p>
              </div>

              {results.weatherInsights.risks && (
                <div className="bg-red-50 dark:bg-red-950/20 p-4 rounded-lg">
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2 text-red-700 dark:text-red-400">
                    <AlertCircle className="w-4 h-4" />
                    Risks to Consider
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {results.weatherInsights.risks}
                  </p>
                </div>
              )}

              {results.weatherInsights.opportunities && (
                <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-lg">
                  <h4 className="font-semibold text-sm mb-2 flex items-center gap-2 text-amber-700 dark:text-amber-400">
                    <Lightbulb className="w-4 h-4" />
                    Opportunities
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {results.weatherInsights.opportunities}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Legacy Weather Insights (for backward compatibility) */}
        {results.weather && !results.weatherInsights && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Droplets className="w-5 h-5 text-blue-500" />
              Weather Insights
            </h3>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm">{results.weather}</p>
            </div>
          </div>
        )}

        {/* Growing Tips */}
        {(results.growingTips || results.tips) && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-chart-4" />
              Growing Tips
            </h3>
            <ul className="space-y-2 text-sm">
              {(results.growingTips || results.tips)?.map((tip: string, idx: number) => (
                <li key={idx} className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CropResults;
