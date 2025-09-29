import React, { useEffect } from 'react';
import { Flag, Zap } from 'lucide-react';
import { F1Provider, useF1Context } from './context/F1Context';
import { YearRaceSelector } from './components/YearRaceSelector';
import { SessionSelector } from './components/SessionSelector';
import { RaceOverview } from './components/RaceOverview';
import { Leaderboard } from './components/Leaderboard';
import { LapTimeChart } from './components/LapTimeChart';
import { SearchBar } from './components/SearchBar';
import { f1Api } from './services/f1Api';

const Dashboard: React.FC = () => {
  const { state, dispatch } = useF1Context();

  useEffect(() => {
    const fetchDrivers = async () => {
      if (!state.selectedSession) return;
      
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const drivers = await f1Api.getDrivers(state.selectedSession.session_key);
        dispatch({ type: 'SET_DRIVERS', payload: drivers });
        dispatch({ type: 'SET_ERROR', payload: null });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load drivers' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    fetchDrivers();
  }, [state.selectedSession, dispatch]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-black text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-600 rounded-xl shadow-lg">
                <Flag className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-red-400 bg-clip-text text-transparent">
                  Formula 1 Dashboard
                </h1>
                <p className="text-gray-400 text-sm">Real-time F1 data and analytics</p>
              </div>
            </div>
            <SearchBar />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Controls */}
        <div className="mb-8">
          <div className="flex flex-col xl:flex-row gap-4 items-start xl:items-center">
            <YearRaceSelector />
            <SessionSelector />
            {state.selectedSession && (
              <div className="flex items-center gap-2 text-green-400">
                <Zap className="w-4 h-4" />
                <span className="text-sm font-medium">Live Data Active</span>
              </div>
            )}
          </div>
        </div>

        {/* Error Display */}
        {state.error && (
          <div className="mb-6 bg-red-900/50 border border-red-700 rounded-lg p-4">
            <p className="text-red-200">{state.error}</p>
          </div>
        )}

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column - Overview */}
          <div className="xl:col-span-1 space-y-6">
            <RaceOverview />
          </div>

          {/* Right Column - Leaderboard and Charts */}
          <div className="xl:col-span-2 space-y-6">
            <Leaderboard />
            <LapTimeChart />
          </div>
        </div>

        {/* Loading Overlay */}
        {state.isLoading && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl p-8 border border-gray-700 shadow-2xl">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-white font-medium">Loading F1 data...</span>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 bg-gray-900/50 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-gray-400 text-sm">
              Powered by OpenF1 API • Real-time Formula 1 data
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>Built with React & Tailwind CSS</span>
              <div className="w-px h-4 bg-gray-700"></div>
              <span>© 2024 F1 Dashboard</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <F1Provider>
      <Dashboard />
    </F1Provider>
  );
}

export default App;