import React, { useState, useEffect } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import { useF1Context } from '../context/F1Context';
import { f1Api } from '../services/f1Api';
import { Session } from '../types/f1';

export const SessionSelector: React.FC = () => {
  const { state, dispatch } = useF1Context();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!state.selectedMeeting) {
      setSessions([]);
      dispatch({ type: 'SET_SESSION', payload: null });
      return;
    }

    const fetchSessions = async () => {
      setLoading(true);
      try {
        const allSessions = await f1Api.getSessions(state.selectedYear);
        const meetingSessions = allSessions.filter(
          session => session.meeting_key === state.selectedMeeting?.meeting_key
        );
        setSessions(meetingSessions);
        
        // Auto-select race session if available
        const raceSession = meetingSessions.find(s => s.session_name === 'Race');
        if (raceSession && !state.selectedSession) {
          dispatch({ type: 'SET_SESSION', payload: raceSession });
        }
      } catch (error) {
        console.error('Error fetching sessions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [state.selectedMeeting, state.selectedYear, dispatch]);

  const handleSessionSelect = (session: Session) => {
    dispatch({ type: 'SET_SESSION', payload: session });
    setIsOpen(false);
  };

  const getSessionColor = (sessionName: string) => {
    switch (sessionName.toLowerCase()) {
      case 'race':
        return 'bg-red-600 hover:bg-red-700';
      case 'qualifying':
        return 'bg-yellow-600 hover:bg-yellow-700';
      case 'sprint':
        return 'bg-orange-600 hover:bg-orange-700';
      default:
        return 'bg-blue-600 hover:bg-blue-700';
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={sessions.length === 0 || loading}
        className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 transition-colors duration-200 text-white px-4 py-3 rounded-lg border border-gray-700 min-w-[180px] justify-between disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          <span className="font-medium">
            {loading ? 'Loading...' : (state.selectedSession?.session_name || 'Select session')}
          </span>
        </div>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && sessions.length > 0 && (
        <div className="absolute top-full left-0 mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 min-w-full overflow-hidden">
          {sessions.map((session) => (
            <button
              key={session.session_key}
              onClick={() => handleSessionSelect(session)}
              className={`w-full text-left px-4 py-3 hover:bg-gray-800 transition-colors border-b border-gray-700 last:border-b-0 ${
                session.session_key === state.selectedSession?.session_key ? 'bg-red-600 text-white' : 'text-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{session.session_name}</span>
                <div
                  className={`w-2 h-2 rounded-full ${getSessionColor(session.session_name).split(' ')[0]}`}
                ></div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};