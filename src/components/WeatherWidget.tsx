import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Cloud, Droplets, Wind, Eye, Sunrise, Sunset, MapPin, RefreshCw } from "lucide-react";

interface WeatherData {
  location: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  description: string;
  icon: string;
  clouds: number;
  visibility: number;
  sunrise: number;
  sunset: number;
  timestamp: number;
}

interface WeatherWidgetProps {
  onWeatherUpdate?: (weather: WeatherData) => void;
}

const WeatherWidget = ({ onWeatherUpdate }: WeatherWidgetProps) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState("");
  const [useLocation, setUseLocation] = useState(false);

  const fetchWeatherByLocation = async () => {
    setLoading(true);
    try {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          await fetchWeather({ lat: latitude, lon: longitude });
        },
        (error) => {
          console.error('Geolocation error:', error);
          toast.error("Unable to get your location. Please enter a city name.");
          setLoading(false);
        }
      );
    } catch (error) {
      console.error('Error getting location:', error);
      toast.error("Failed to get location");
      setLoading(false);
    }
  };

  const fetchWeatherByCity = async () => {
    if (!city.trim()) {
      toast.error("Please enter a city name");
      return;
    }
    await fetchWeather({ city: city.trim() });
  };

  const fetchWeather = async (params: { lat?: number; lon?: number; city?: string }) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-weather', {
        body: params
      });

      if (error) throw error;

      setWeather(data);
      if (onWeatherUpdate) {
        onWeatherUpdate(data);
      }
      toast.success(`Weather updated for ${data.location}`);
    } catch (error) {
      console.error('Error fetching weather:', error);
      toast.error("Failed to fetch weather data");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cloud className="w-5 h-5" />
          Weather Intelligence
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Location Input */}
        <div className="flex gap-2">
          <Input
            placeholder="Enter city name (e.g., Mumbai, Delhi)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && fetchWeatherByCity()}
            disabled={loading}
          />
          <Button
            onClick={fetchWeatherByCity}
            disabled={loading}
            variant="outline"
          >
            Search
          </Button>
          <Button
            onClick={fetchWeatherByLocation}
            disabled={loading}
            variant="outline"
            className="gap-2"
          >
            <MapPin className="w-4 h-4" />
            Use Location
          </Button>
        </div>

        {loading && (
          <div className="text-center py-8">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto text-primary" />
            <p className="text-sm text-muted-foreground mt-2">Fetching weather data...</p>
          </div>
        )}

        {weather && !loading && (
          <div className="space-y-4">
            {/* Main Weather Display */}
            <div className="text-center py-4">
              <div className="flex items-center justify-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <p className="text-lg font-semibold">
                  {weather.location}, {weather.country}
                </p>
              </div>
              <div className="flex items-center justify-center gap-4">
                <img
                  src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                  alt={weather.description}
                  className="w-20 h-20"
                />
                <div>
                  <p className="text-5xl font-bold">{weather.temperature}°C</p>
                  <p className="text-sm text-muted-foreground capitalize">
                    {weather.description}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Feels like {weather.feelsLike}°C
                  </p>
                </div>
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg">
                <Droplets className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Humidity</p>
                  <p className="font-semibold">{weather.humidity}%</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg">
                <Wind className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Wind Speed</p>
                  <p className="font-semibold">{weather.windSpeed} m/s</p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg">
                <Cloud className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Clouds</p>
                  <p className="font-semibold">{weather.clouds}%</p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg">
                <Eye className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Visibility</p>
                  <p className="font-semibold">{weather.visibility} km</p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg">
                <Sunrise className="w-5 h-5 text-orange-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Sunrise</p>
                  <p className="font-semibold">{formatTime(weather.sunrise)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg">
                <Sunset className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Sunset</p>
                  <p className="font-semibold">{formatTime(weather.sunset)}</p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => weather.location && fetchWeather({ city: weather.location })}
              variant="outline"
              className="w-full gap-2"
              size="sm"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh Weather
            </Button>
          </div>
        )}

        {!weather && !loading && (
          <div className="text-center py-8 text-muted-foreground">
            <Cloud className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Enter a city or use your location to see weather data</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WeatherWidget;
