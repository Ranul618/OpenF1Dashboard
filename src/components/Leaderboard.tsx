import React, { useState, useEffect } from 'react';
import { Trophy, Clock, Heart, Star } from 'lucide-react';
import { useF1Context } from '../context/F1Context';
import { f1Api } from '../services/f1Api';

interface LeaderboardEntry {
  driver_number: number;
  driver_name: string;
  team_name: string;
  team_colour: string;
  position: number;
  gap_to_leader?: string;
  last_lap_time?: number;
  pit_stops?: number;
}

export const Leaderboard: React.FC = () => {
  const { state, dispatch } = useF1Context();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [sessionType, setSessionType] = useState<string>('Race');

  useEffect(() => {
    if (!state.selectedSession) return;

    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const [drivers, positions, laps, pitStops] = await Promise.all([
          f1Api.getDrivers(state.selectedSession!.session_key),
          f1Api.getPositions(state.selectedSession!.session_key),
          f1Api.getLaps(state.selectedSession!.session_key),
          f1Api.getPitStops(state.selectedSession!.session_key),
        ]);

        // Group positions by driver and get latest
        const latestPositions = new Map();
        positions
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .forEach(pos => {
            if (!latestPositions.has(pos.driver_number)) {
              latestPositions.set(pos.driver_number, pos);
            }
          });

        // Create leaderboard entries
        const entries: LeaderboardEntry[] = drivers.map(driver => {
          const position = latestPositions.get(driver.driver_number);
          const driverLaps = laps.filter(lap => lap.driver_number === driver.driver_number);
          const driverPitStops = pitStops.filter(pit => pit.driver_number === driver.driver_number);
          
          return {
            driver_number: driver.driver_number,
            driver_name: driver.full_name || `${driver.first_name} ${driver.last_name}`,
            team_name: driver.team_name,
            team_colour: driver.team_colour ? `#${driver.team_colour}` : '#6B7280',
            position: position?.position || 0,
            last_lap_time: driverLaps.length > 0 ? driverLaps[driverLaps.length - 1]?.lap_duration : undefined,
            pit_stops: driverPitStops.length,
          };
        });

        // Sort by position
        entries.sort((a, b) => {
          if (a.position === 0) return 1;
          if (b.position === 0) return -1;
          return a.position - b.position;
        });

        setLeaderboard(entries);
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [state.selectedSession]);

  const toggleFavoriteDriver = (driverNumber: number) => {
    dispatch({ type: 'TOGGLE_FAVORITE_DRIVER', payload: driverNumber });
  };

  const formatTime = (seconds?: number) => {
    if (!seconds) return '--';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toFixed(3).padStart(6, '0')}`;
  };

  const getPositionColor = (position: number) => {
    if (position === 1) return 'text-yellow-400';
    if (position === 2) return 'text-gray-300';
    if (position === 3) return 'text-orange-400';
    return 'text-white';
  };

  const getPositionIcon = (position: number) => {
    if (position <= 3) {
      return <Trophy className={`w-4 h-4 ${getPositionColor(position)}`} />;
    }
    return null;
  };

  if (!state.selectedSession) {
    return (
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
        <div className="text-center text-gray-400">
          <Trophy className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Select a session to view leaderboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl border border-gray-700 shadow-xl overflow-hidden">
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-400" />
            Live Leaderboard
          </h2>
          <div className="text-sm text-gray-400">
            {state.selectedSession.session_name}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-6">
          <div className="space-y-3">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="animate-pulse bg-gray-800 rounded-lg h-16"></div>
            ))}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-800/50 border-b border-gray-700">
                <th className="text-left py-3 px-4 text-gray-300 font-medium">Pos</th>
                <th className="text-left py-3 px-4 text-gray-300 font-medium">Driver</th>
                <th className="text-left py-3 px-4 text-gray-300 font-medium">Team</th>
                <th className="text-center py-3 px-4 text-gray-300 font-medium">Last Lap</th>
                <th className="text-center py-3 px-4 text-gray-300 font-medium">Pit Stops</th>
                <th className="text-center py-3 px-4 text-gray-300 font-medium">Fav</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((entry, index) => (
                <tr
                  key={entry.driver_number}
                  className={`border-b border-gray-700/50 hover:bg-gray-800/30 transition-colors ${
                    state.favoriteDrivers.includes(entry.driver_number) ? 'bg-red-900/20' : ''
                  }`}
                >
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      {getPositionIcon(entry.position)}
                      <span className={`font-bold ${getPositionColor(entry.position)}`}>
                        {entry.position || '--'}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-1 h-8 rounded"
                        style={{ backgroundColor: entry.team_colour }}
                      ></div>
                      <div>
                        <div className="text-white font-medium">{entry.driver_name}</div>
                        <div className="text-sm text-gray-400">#{entry.driver_number}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-gray-300">{entry.team_name}</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Clock className="w-3 h-3 text-gray-400" />
                      <span className="text-white font-mono text-sm">
                        {formatTime(entry.last_lap_time)}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <span className="text-white font-bold">{entry.pit_stops}</span>
                  </td>
                  <td className="py-4 px-4 text-center">
                    <button
                      onClick={() => toggleFavoriteDriver(entry.driver_number)}
                      className="p-1 rounded-full hover:bg-gray-700 transition-colors"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          state.favoriteDrivers.includes(entry.driver_number)
                            ? 'text-red-500 fill-current'
                            : 'text-gray-400'
                        }`}
                      />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};