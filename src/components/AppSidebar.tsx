import { Sprout, Search, Droplets, Settings, User as UserIcon } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SettingsDialog } from "@/components/SettingsDialog";

const menuItems = [
  { 
    title: "sidebar.cropRecommendations", 
    value: "recommendations", 
    icon: Sprout 
  },
  { 
    title: "sidebar.diseaseDetection", 
    value: "disease", 
    icon: Search 
  },
  { 
    title: "sidebar.soilMoisture", 
    value: "soil", 
    icon: Droplets 
  },
  { 
    title: "sidebar.profile", 
    value: "profile", 
    icon: UserIcon,
    isRoute: true
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [user, setUser] = useState<any>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  
  const collapsed = state === "collapsed";

  // Get current tab from URL hash or default to recommendations
  const currentTab = location.hash.slice(1) || "recommendations";

  // Get user email
  supabase.auth.getUser().then(({ data }) => {
    setUser(data.user);
  });

  const handleTabChange = (value: string, isRoute?: boolean) => {
    if (isRoute) {
      navigate(`/${value}`);
    } else {
      navigate(`/dashboard#${value}`);
    }
  };

  const getUserInitials = () => {
    if (!user?.email) return "U";
    return user.email.charAt(0).toUpperCase();
  };

  return (
    <>
      <Sidebar className={collapsed ? "w-16" : "w-64"} collapsible="icon">
        <SidebarHeader className="border-b border-sidebar-border p-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">{user?.email || t('sidebar.user')}</p>
                <p className="text-xs text-muted-foreground">{t('sidebar.farmer')}</p>
              </div>
            )}
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{t('sidebar.features')}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isRoute = 'isRoute' in item && item.isRoute;
                  const isActive = isRoute 
                    ? location.pathname === `/${item.value}`
                    : currentTab === item.value;
                  
                  return (
                    <SidebarMenuItem key={item.value}>
                      <SidebarMenuButton
                        onClick={() => handleTabChange(item.value, isRoute)}
                        isActive={isActive}
                        tooltip={collapsed ? t(item.title) : undefined}
                      >
                        <Icon className="h-4 w-4" />
                        {!collapsed && <span>{t(item.title)}</span>}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                onClick={() => setSettingsOpen(true)}
                tooltip={collapsed ? t('sidebar.settings') : undefined}
              >
                <Settings className="h-4 w-4" />
                {!collapsed && <span>{t('sidebar.settings')}</span>}
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}
