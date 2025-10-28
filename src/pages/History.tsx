import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, Leaf, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

interface DiseaseScan {
  id: string;
  crop_type: string;
  disease_name: string;
  confidence: number;
  scan_date: string;
  symptoms: string;
  treatment_organic: string;
  treatment_chemical: string;
  prevention_tips: string[];
  image_url: string;
}

const History = () => {
  const navigate = useNavigate();
  const [scans, setScans] = useState<DiseaseScan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkAuth();
    fetchScans();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/");
      return;
    }
    setUser(session.user);
  };

  const fetchScans = async () => {
    try {
      const { data, error } = await supabase
        .from("disease_scans")
        .select("*")
        .order("scan_date", { ascending: false });

      if (error) throw error;
      setScans(data || []);
    } catch (error: any) {
      console.error("Error fetching scans:", error);
      toast.error("Failed to load scan history");
    } finally {
      setIsLoading(false);
    }
  };

  const deleteScan = async (id: string) => {
    try {
      const { error } = await supabase
        .from("disease_scans")
        .delete()
        .eq("id", id);

      if (error) throw error;
      
      setScans(scans.filter(scan => scan.id !== id));
      toast.success("Scan deleted successfully");
    } catch (error: any) {
      console.error("Error deleting scan:", error);
      toast.error("Failed to delete scan");
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-accent/30 to-background py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate("/dashboard")} className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </div>

        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-6 h-6 text-primary" />
              Scan History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-32 w-full" />
                ))}
              </div>
            ) : scans.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Leaf className="w-16 h-16 mx-auto opacity-20 mb-4" />
                <p>No scans yet. Start by detecting your first plant disease!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {scans.map((scan) => (
                  <Card key={scan.id} className="bg-accent/5">
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row gap-4">
                        {/* Image */}
                        {scan.image_url && (
                          <div className="w-full md:w-48 h-48 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                            <img 
                              src={scan.image_url} 
                              alt={scan.crop_type} 
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        
                        {/* Content */}
                        <div className="flex-1 space-y-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h3 className="font-semibold text-lg">{scan.crop_type}</h3>
                                <Badge variant={scan.confidence > 0.8 ? "default" : "secondary"}>
                                  {(scan.confidence * 100).toFixed(0)}% Confidence
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {new Date(scan.scan_date).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                              <p className="text-sm">
                                <span className="font-semibold">Disease:</span>{" "}
                                <span className="text-destructive">{scan.disease_name}</span>
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteScan(scan.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          {scan.symptoms && (
                            <div className="p-3 bg-muted/50 rounded-lg">
                              <p className="text-sm"><span className="font-semibold">Symptoms:</span> {scan.symptoms}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default History;
