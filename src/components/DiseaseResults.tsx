import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Leaf, Droplets, Shield, TrendingUp } from "lucide-react";

interface DetectionResult {
  crop_type: string;
  disease_name: string;
  confidence: number;
  symptoms: string;
  treatment_organic: string;
  treatment_chemical: string;
  prevention_tips: string[];
}

interface DiseaseResultsProps {
  results: DetectionResult | null;
  isLoading: boolean;
}

const DiseaseResults = ({ results, isLoading }: DiseaseResultsProps) => {
  if (isLoading) {
    return (
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle>Analyzing...</CardTitle>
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
          <CardTitle>Detection Results</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center space-y-4 text-muted-foreground">
            <Leaf className="w-16 h-16 mx-auto opacity-20" />
            <p>Upload a plant image to get started</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-elegant bg-gradient-to-br from-accent/5 to-background">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-destructive" />
            Disease Detection Results
          </CardTitle>
          <Badge variant={results.confidence > 0.8 ? "default" : "secondary"}>
            {(results.confidence * 100).toFixed(0)}% Confidence
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Crop and Disease */}
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center gap-2">
            <Leaf className="w-5 h-5 text-primary" />
            Identification
          </h3>
          <div className="bg-muted/50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Crop Type:</span>
              <span className="font-semibold">{results.crop_type}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Disease:</span>
              <span className="font-semibold text-destructive">{results.disease_name}</span>
            </div>
          </div>
        </div>

        {/* Symptoms */}
        {results.symptoms && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Symptoms
            </h3>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm">{results.symptoms}</p>
            </div>
          </div>
        )}

        {/* Treatment - Organic */}
        {results.treatment_organic && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Leaf className="w-5 h-5 text-green-500" />
              Organic Treatment
            </h3>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm">{results.treatment_organic}</p>
            </div>
          </div>
        )}

        {/* Treatment - Chemical */}
        {results.treatment_chemical && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Droplets className="w-5 h-5 text-blue-500" />
              Chemical Treatment
            </h3>
            <div className="bg-muted/50 p-4 rounded-lg">
              <p className="text-sm">{results.treatment_chemical}</p>
            </div>
          </div>
        )}

        {/* Prevention Tips */}
        {results.prevention_tips && results.prevention_tips.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold flex items-center gap-2">
              <Shield className="w-5 h-5 text-chart-4" />
              Prevention Tips
            </h3>
            <ul className="space-y-2 text-sm">
              {results.prevention_tips.map((tip, idx) => (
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

export default DiseaseResults;
