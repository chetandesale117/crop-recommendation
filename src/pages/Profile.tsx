import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { toast } from "sonner";
import { LogOut, History as HistoryIcon, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ProfileData {
  full_name: string;
  phone: string;
  state: string;
  district: string;
  farm_size: string;
  crops_grown: string[];
}

const Profile = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    full_name: "",
    phone: "",
    state: "",
    district: "",
    farm_size: "",
    crops_grown: [],
  });
  const [newCrop, setNewCrop] = useState("");

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate("/");
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (!session) {
        navigate("/");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfileData({
          full_name: data.full_name || "",
          phone: data.phone || "",
          state: data.state || "",
          district: data.district || "",
          farm_size: data.farm_size || "",
          crops_grown: data.crops_grown || [],
        });
      }
    } catch (error: any) {
      toast.error("Failed to load profile");
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .upsert({
          user_id: user.id,
          full_name: profileData.full_name,
          phone: profileData.phone,
          state: profileData.state,
          district: profileData.district,
          farm_size: profileData.farm_size,
          crops_grown: profileData.crops_grown,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;

      toast.success("Profile updated successfully");
    } catch (error: any) {
      toast.error("Failed to update profile");
      console.error("Error updating profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleAddCrop = () => {
    if (newCrop.trim() && !profileData.crops_grown.includes(newCrop.trim())) {
      setProfileData({
        ...profileData,
        crops_grown: [...profileData.crops_grown, newCrop.trim()],
      });
      setNewCrop("");
    }
  };

  const handleRemoveCrop = (crop: string) => {
    setProfileData({
      ...profileData,
      crops_grown: profileData.crops_grown.filter((c) => c !== crop),
    });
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

          <main className="flex-1 overflow-auto p-6">
            <div className="max-w-2xl mx-auto space-y-6">
              <div>
                <h1 className="text-3xl font-bold">{t('profile.title')}</h1>
                <p className="text-muted-foreground">{t('profile.description')}</p>
              </div>

              {loading ? (
                <Card>
                  <CardContent className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>{t('profile.farmDetails')}</CardTitle>
                    <CardDescription>{t('profile.farmDetailsDescription')}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="full_name">{t('profile.fullName')}</Label>
                      <Input
                        id="full_name"
                        value={profileData.full_name}
                        onChange={(e) => setProfileData({ ...profileData, full_name: e.target.value })}
                        placeholder={t('profile.fullNamePlaceholder')}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">{t('profile.phone')}</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        placeholder={t('profile.phonePlaceholder')}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="state">{t('profile.state')}</Label>
                        <Input
                          id="state"
                          value={profileData.state}
                          onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                          placeholder={t('profile.statePlaceholder')}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="district">{t('profile.district')}</Label>
                        <Input
                          id="district"
                          value={profileData.district}
                          onChange={(e) => setProfileData({ ...profileData, district: e.target.value })}
                          placeholder={t('profile.districtPlaceholder')}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="farm_size">{t('profile.farmSize')}</Label>
                      <Input
                        id="farm_size"
                        value={profileData.farm_size}
                        onChange={(e) => setProfileData({ ...profileData, farm_size: e.target.value })}
                        placeholder={t('profile.farmSizePlaceholder')}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>{t('profile.cropsGrown')}</Label>
                      <div className="flex gap-2">
                        <Input
                          value={newCrop}
                          onChange={(e) => setNewCrop(e.target.value)}
                          placeholder={t('profile.cropsGrownPlaceholder')}
                          onKeyPress={(e) => e.key === 'Enter' && handleAddCrop()}
                        />
                        <Button type="button" onClick={handleAddCrop} variant="secondary">
                          {t('profile.add')}
                        </Button>
                      </div>
                      {profileData.crops_grown.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {profileData.crops_grown.map((crop) => (
                            <Badge key={crop} variant="secondary" className="gap-1">
                              {crop}
                              <button
                                onClick={() => handleRemoveCrop(crop)}
                                className="ml-1 hover:text-destructive"
                              >
                                ×
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>

                    <Button onClick={handleSave} disabled={saving} className="w-full">
                      {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      {t('profile.save')}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default Profile;
