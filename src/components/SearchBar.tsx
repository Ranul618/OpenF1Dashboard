import React, { useState, useRef, useEffect } from 'react';
import { Search, User, Users } from 'lucide-react';
import { useF1Context } from '../context/F1Context';

interface SearchResult {
  type: 'driver' | 'team';
  id: string;
  name: string;
  details: string;
  color?: string;
}

export const SearchBar: React.FC = () => {
  const { state, dispatch } = useF1Context();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setSelectedIndex(-1);
      return;
    }

    const searchResults: SearchResult[] = [];

    // Search drivers
    state.drivers.forEach((driver) => {
      const fullName = driver.full_name || `${driver.first_name} ${driver.last_name}`;
      if (
        fullName.toLowerCase().includes(query.toLowerCase()) ||
        driver.name_acronym?.toLowerCase().includes(query.toLowerCase()) ||
        driver.driver_number.toString().includes(query)
      ) {
        searchResults.push({
          type: 'driver',
          id: driver.driver_number.toString(),
          name: fullName,
          details: `#${driver.driver_number} • ${driver.team_name}`,
          color: driver.team_colour ? `#${driver.team_colour}` : '#6B7280',
        });
      }
    });

    // Search teams
    const uniqueTeams = Array.from(
      new Set(state.drivers.map(d => d.team_name))
    ).map(teamName => {
      const driver = state.drivers.find(d => d.team_name === teamName);
      return {
        type: 'team' as const,
        id: teamName,
        name: teamName,
        details: `${state.drivers.filter(d => d.team_name === teamName).length} drivers`,
        color: driver?.team_colour ? `#${driver.team_colour}` : '#6B7280',
      };
    });

    uniqueTeams.forEach((team) => {
      if (team.name.toLowerCase().includes(query.toLowerCase())) {
        searchResults.push(team);
      }
    });

    setResults(searchResults.slice(0, 8)); // Limit to 8 results
    setSelectedIndex(-1);
    setIsOpen(searchResults.length > 0);
  }, [query, state.drivers]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || results.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : results.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < results.length) {
          handleResultClick(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        inputRef.current?.blur();
        break;
    }
  };

  const handleResultClick = (result: SearchResult) => {
    setQuery('');
    setIsOpen(false);
    inputRef.current?.blur();
    
    // Handle the selection based on type
    if (result.type === 'driver') {
      const driverNumber = parseInt(result.id);
      dispatch({ type: 'TOGGLE_FAVORITE_DRIVER', payload: driverNumber });
      
      // Show a brief notification or highlight effect
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-all duration-300';
      notification.textContent = `${result.name} ${state.favoriteDrivers.includes(driverNumber) ? 'removed from' : 'added to'} favorites`;
      document.body.appendChild(notification);
      
      setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => document.body.removeChild(notification), 300);
      }, 2000);
    } else if (result.type === 'team') {
      dispatch({ type: 'TOGGLE_FAVORITE_TEAM', payload: result.id });
      
      // Show a brief notification
      const notification = document.createElement('div');
      notification.className = 'fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-all duration-300';
      notification.textContent = `${result.name} ${state.favoriteTeams.includes(result.id) ? 'removed from' : 'added to'} favorites`;
      document.body.appendChild(notification);
      
      setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => document.body.removeChild(notification), 300);
      }, 2000);
    }
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => query.trim() && results.length > 0 && setIsOpen(true)}
          placeholder="Search drivers and teams..."
          className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors"
        />
      </div>

      {isOpen && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-gray-900 border border-gray-700 rounded-lg shadow-xl z-50 max-h-64 overflow-y-auto">
          {results.map((result, index) => (
            <button
              key={`${result.type}-${result.id}`}
              onClick={() => handleResultClick(result)}
              className={`w-full text-left px-4 py-3 hover:bg-gray-800 transition-colors flex items-center gap-3 border-b border-gray-700 last:border-b-0 ${
                index === selectedIndex ? 'bg-gray-800' : ''
              }`}
            >
              <div className="flex items-center gap-3 flex-1">
                <div className="flex-shrink-0">
                  {result.type === 'driver' ? (
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <div
                        className="w-2 h-6 rounded"
                        style={{ backgroundColor: result.color }}
                      ></div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      <div
                        className="w-2 h-6 rounded"
                        style={{ backgroundColor: result.color }}
                      ></div>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-medium truncate">
                    {result.name}
                  </div>
                  <div className="text-sm text-gray-400 truncate">
                    {result.details}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};