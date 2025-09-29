import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, ChevronDown } from 'lucide-react';
import { useF1Context } from '../context/F1Context';
import { f1Api } from '../services/f1Api';
import { Meeting } from '../types/f1';

export const YearRaceSelector: React.FC = () => {
  const { state, dispatch } = useF1Context();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [isYearOpen, setIsYearOpen] = useState(false);
  const [isRaceOpen, setIsRaceOpen] = useState(false);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 2017 }, (_, i) => currentYear - i);

  useEffect(() => {
    const fetchMeetings = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const data = await f1Api.getMeetings(state.selectedYear);
        setMeetings(data);
        dispatch({ type: 'SET_ERROR', payload: null });
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Failed to load meetings' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    fetchMeetings();
  }, [state.selectedYear, dispatch]);

  const handleYearSelect = (year: number) => {
    dispatch({ type: 'SET_YEAR', payload: year });
    dispatch({ type: 'SET_MEETING', payload: null });
    setIsYearOpen(false);
  };

  const handleRaceSelect = (meeting: Meeting) => {
    dispatch({ type: 'SET_MEETING', payload: meeting });
    setIsRaceOpen(false);
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      {/* Year Selector */}
      <div className="relative">
        <button
          onClick={() => setIsYearOpen(!isYearOpen)}
          className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 transition-colors duration-200 text-white px-4 py-3 rounded-lg border border-gray-700 min-w-[140px] justify-between"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span className="font-medium">{state.selectedYear}</span>
          </div>
          <ChevronDown className={`w-4 h-4 transition-transform ${isYearOpen ? 'rotate-180' : ''}`} />
        </button>

        {isYearOpen && (
          <div className="absolute top-full left-0 mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 max-h-60 overflow-y-auto">
            {years.map((year) => (
              <button
                key={year}
                onClick={() => handleYearSelect(year)}
                className={`w-full text-left px-4 py-2 hover:bg-gray-800 transition-colors first:rounded-t-lg last:rounded-b-lg ${
                  year === state.selectedYear ? 'bg-red-600 text-white' : 'text-gray-300'
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Race Selector */}
      <div className="relative flex-1">
        <button
          onClick={() => setIsRaceOpen(!isRaceOpen)}
          className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 transition-colors duration-200 text-white px-4 py-3 rounded-lg border border-gray-700 w-full justify-between"
          disabled={meetings.length === 0}
        >
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span className="font-medium truncate">
              {state.selectedMeeting?.meeting_name || 'Select a race...'}
            </span>
          </div>
          <ChevronDown className={`w-4 h-4 transition-transform ${isRaceOpen ? 'rotate-180' : ''}`} />
        </button>

        {isRaceOpen && meetings.length > 0 && (
          <div className="absolute top-full left-0 mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-40 w-full max-h-60 overflow-y-auto">
            {meetings.map((meeting) => (
              <button
                key={meeting.meeting_key}
                onClick={() => handleRaceSelect(meeting)}
                className={`w-full text-left px-4 py-3 hover:bg-gray-800 transition-colors border-b border-gray-700 last:border-b-0 ${
                  meeting.meeting_key === state.selectedMeeting?.meeting_key ? 'bg-red-600 text-white' : 'text-gray-300'
                }`}
              >
                <div className="flex flex-col">
                  <span className="font-medium">{meeting.meeting_name}</span>
                  <span className="text-sm text-gray-400">{meeting.location}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};