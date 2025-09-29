import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Clock, Thermometer, Wind } from 'lucide-react';
import { useF1Context } from '../context/F1Context';
import { f1Api } from '../services/f1Api';
import { format } from 'date-fns';

interface WeatherData {
  air_temperature: number;
  humidity: number;
  pressure: number;
  rainfall: number;
  track_temperature: number;
  wind_direction: number;
  wind_speed: number;
}

export const RaceOverview: React.FC = () => {
  const { state } = useF1Context();
  const [sessions, setSessions] = useState<any[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!state.selectedMeeting) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const sessionsData = await f1Api.getSessions(state.selectedYear);
        const meetingSessions = sessionsData.filter(
          session => session.meeting_key === state.selectedMeeting?.meeting_key
        );
        setSessions(meetingSessions);

        // Get weather data from race session if available
        const raceSession = meetingSessions.find(s => s.session_name === 'Race');
        if (raceSession) {
          const weatherData = await f1Api.getWeather(raceSession.session_key);
          if (weatherData.length > 0) {
            setWeather(weatherData[0]);
          }
        }
      } catch (error) {
        console.error('Error fetching overview data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [state.selectedMeeting, state.selectedYear]);

  if (!state.selectedMeeting) {
    return (
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
        <div className="text-center text-gray-400">
          <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Select a race to view overview</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-700 rounded mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-700 rounded"></div>
            <div className="h-4 bg-gray-700 rounded w-3/4"></div>
            <div className="h-4 bg-gray-700 rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700 shadow-xl">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">
            {state.selectedMeeting.meeting_name}
          </h2>
          <div className="flex items-center gap-2 text-gray-300">
            <MapPin className="w-4 h-4" />
            <span>{state.selectedMeeting.location}</span>
            <span className="text-gray-500">•</span>
            <span>{state.selectedMeeting.country_name}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-400 mb-1">Circuit</div>
          <div className="text-white font-medium">
            {state.selectedMeeting.circuit_short_name}
          </div>
        </div>
      </div>

      {/* Sessions Schedule */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">Sessions</h3>
        <div className="grid gap-3">
          {sessions.map((session) => (
            <div
              key={session.session_key}
              className="flex items-center justify-between bg-gray-800/50 rounded-lg p-3 border border-gray-700"
            >
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${
                  session.session_name === 'Race' ? 'bg-red-500' :
                  session.session_name === 'Qualifying' ? 'bg-yellow-500' :
                  'bg-blue-500'
                }`}></div>
                <span className="text-white font-medium">{session.session_name}</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(session.date_start), 'MMM dd')}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{format(new Date(session.date_start), 'HH:mm')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weather Information */}
      {weather && (
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Weather Conditions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Thermometer className="w-4 h-4 text-red-400" />
                <span className="text-sm text-gray-400">Air Temp</span>
              </div>
              <div className="text-xl font-bold text-white">
                {Math.round(weather.air_temperature)}°C
              </div>
            </div>
            
            <div className="bg-gray-800/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Thermometer className="w-4 h-4 text-orange-400" />
                <span className="text-sm text-gray-400">Track Temp</span>
              </div>
              <div className="text-xl font-bold text-white">
                {Math.round(weather.track_temperature)}°C
              </div>
            </div>
            
            <div className="bg-gray-800/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Wind className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-gray-400">Wind</span>
              </div>
              <div className="text-xl font-bold text-white">
                {Math.round(weather.wind_speed)} km/h
              </div>
            </div>
            
            <div className="bg-gray-800/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-4 h-4 rounded-full bg-blue-300"></div>
                <span className="text-sm text-gray-400">Humidity</span>
              </div>
              <div className="text-xl font-bold text-white">
                {Math.round(weather.humidity)}%
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};