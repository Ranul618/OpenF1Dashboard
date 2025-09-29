import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { useF1Context } from '../context/F1Context';
import { f1Api } from '../services/f1Api';

interface LapData {
  lap: number;
  [key: string]: number; // driver numbers as keys with lap times
}

export const LapTimeChart: React.FC = () => {
  const { state } = useF1Context();
  const [chartData, setChartData] = useState<LapData[]>([]);
  const [selectedDrivers, setSelectedDrivers] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!state.selectedSession || !state.drivers.length) return;

    const fetchLapTimes = async () => {
      setLoading(true);
      try {
        const laps = await f1Api.getLaps(state.selectedSession!.session_key);
        
        // Group laps by lap number
        const lapGroups = new Map<number, any[]>();
        laps.forEach(lap => {
          if (!lapGroups.has(lap.lap_number)) {
            lapGroups.set(lap.lap_number, []);
          }
          lapGroups.get(lap.lap_number)!.push(lap);
        });

        // Convert to chart data format
        const data: LapData[] = [];
        lapGroups.forEach((lapData, lapNumber) => {
          const lapEntry: LapData = { lap: lapNumber };
          lapData.forEach(lap => {
            if (lap.lap_duration && lap.lap_duration < 200) { // Filter out invalid times
              lapEntry[lap.driver_number] = lap.lap_duration;
            }
          });
          data.push(lapEntry);
        });

        data.sort((a, b) => a.lap - b.lap);
        setChartData(data);

        // Auto-select favorite drivers or top 5 drivers
        const topDrivers = state.favoriteDrivers.length > 0 
          ? state.favoriteDrivers 
          : state.drivers.slice(0, 5).map(d => d.driver_number);
        setSelectedDrivers(new Set(topDrivers));
      } catch (error) {
        console.error('Error fetching lap times:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLapTimes();
  }, [state.selectedSession, state.drivers, state.favoriteDrivers]);

  const toggleDriver = (driverNumber: number) => {
    const newSelected = new Set(selectedDrivers);
    if (newSelected.has(driverNumber)) {
      newSelected.delete(driverNumber);
    } else {
      newSelected.add(driverNumber);
    }
    setSelectedDrivers(newSelected);
  };

  const getDriverColor = (driverNumber: number): string => {
    const driver = state.drivers.find(d => d.driver_number === driverNumber);
    return driver?.team_colour ? `#${driver.team_colour}` : '#6B7280';
  };

  const formatTime = (value: number) => {
    const minutes = Math.floor(value / 60);
    const seconds = value % 60;
    return `${minutes}:${seconds.toFixed(3).padStart(6, '0')}`;
  };

  if (!state.selectedSession) {
    return (
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700">
        <div className="text-center text-gray-400">
          <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Select a session to view lap times</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-xl p-6 border border-gray-700 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-blue-400" />
          Lap Time Analysis
        </h2>
      </div>

      {/* Driver Selection */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
          {state.drivers.map((driver) => (
            <button
              key={driver.driver_number}
              onClick={() => toggleDriver(driver.driver_number)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all duration-200 border ${
                selectedDrivers.has(driver.driver_number)
                  ? 'border-transparent text-white shadow-lg transform scale-105'
                  : 'border-gray-600 text-gray-400 hover:border-gray-500'
              }`}
              style={{
                backgroundColor: selectedDrivers.has(driver.driver_number) 
                  ? getDriverColor(driver.driver_number) 
                  : 'transparent'
              }}
            >
              {driver.name_acronym || driver.full_name?.split(' ').map(n => n[0]).join('')}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-96 flex items-center justify-center">
          <div className="text-gray-400">Loading lap time data...</div>
        </div>
      ) : (
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="lap" 
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
              />
              <YAxis
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
                tickFormatter={formatTime}
                domain={['dataMin - 5', 'dataMax + 5']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1F2937',
                  border: '1px solid #374151',
                  borderRadius: '8px',
                  color: '#F9FAFB'
                }}
                formatter={(value: number, name: string) => [
                  formatTime(value),
                  `Driver #${name}`
                ]}
                labelFormatter={(lap) => `Lap ${lap}`}
              />
              <Legend 
                wrapperStyle={{ color: '#9CA3AF' }}
                formatter={(value) => {
                  const driver = state.drivers.find(d => d.driver_number === parseInt(value));
                  return driver ? `#${value} ${driver.name_acronym || driver.full_name?.split(' ').map(n => n[0]).join('')}` : `#${value}`;
                }}
              />
              {Array.from(selectedDrivers).map((driverNumber) => (
                <Line
                  key={driverNumber}
                  type="monotone"
                  dataKey={driverNumber}
                  stroke={getDriverColor(driverNumber)}
                  strokeWidth={2}
                  dot={{ fill: getDriverColor(driverNumber), strokeWidth: 2, r: 3 }}
                  connectNulls={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};