import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Driver, Session, Meeting } from '../types/f1';

interface F1State {
  selectedYear: number;
  selectedMeeting: Meeting | null;
  selectedSession: Session | null;
  drivers: Driver[];
  favoriteDrivers: number[];
  favoriteTeams: string[];
  isLoading: boolean;
  error: string | null;
}

type F1Action =
  | { type: 'SET_YEAR'; payload: number }
  | { type: 'SET_MEETING'; payload: Meeting | null }
  | { type: 'SET_SESSION'; payload: Session | null }
  | { type: 'SET_DRIVERS'; payload: Driver[] }
  | { type: 'TOGGLE_FAVORITE_DRIVER'; payload: number }
  | { type: 'TOGGLE_FAVORITE_TEAM'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

const initialState: F1State = {
  selectedYear: new Date().getFullYear(),
  selectedMeeting: null,
  selectedSession: null,
  drivers: [],
  favoriteDrivers: JSON.parse(localStorage.getItem('f1-favorite-drivers') || '[]'),
  favoriteTeams: JSON.parse(localStorage.getItem('f1-favorite-teams') || '[]'),
  isLoading: false,
  error: null,
};

const f1Reducer = (state: F1State, action: F1Action): F1State => {
  switch (action.type) {
    case 'SET_YEAR':
      return { ...state, selectedYear: action.payload };
    case 'SET_MEETING':
      return { ...state, selectedMeeting: action.payload };
    case 'SET_SESSION':
      return { ...state, selectedSession: action.payload };
    case 'SET_DRIVERS':
      return { ...state, drivers: action.payload };
    case 'TOGGLE_FAVORITE_DRIVER':
      const newFavoriteDrivers = state.favoriteDrivers.includes(action.payload)
        ? state.favoriteDrivers.filter(id => id !== action.payload)
        : [...state.favoriteDrivers, action.payload];
      localStorage.setItem('f1-favorite-drivers', JSON.stringify(newFavoriteDrivers));
      return { ...state, favoriteDrivers: newFavoriteDrivers };
    case 'TOGGLE_FAVORITE_TEAM':
      const newFavoriteTeams = state.favoriteTeams.includes(action.payload)
        ? state.favoriteTeams.filter(team => team !== action.payload)
        : [...state.favoriteTeams, action.payload];
      localStorage.setItem('f1-favorite-teams', JSON.stringify(newFavoriteTeams));
      return { ...state, favoriteTeams: newFavoriteTeams };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
};

interface F1ContextType {
  state: F1State;
  dispatch: React.Dispatch<F1Action>;
}

const F1Context = createContext<F1ContextType | undefined>(undefined);

export const useF1Context = () => {
  const context = useContext(F1Context);
  if (!context) {
    throw new Error('useF1Context must be used within an F1Provider');
  }
  return context;
};

export const F1Provider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(f1Reducer, initialState);

  return (
    <F1Context.Provider value={{ state, dispatch }}>
      {children}
    </F1Context.Provider>
  );
};