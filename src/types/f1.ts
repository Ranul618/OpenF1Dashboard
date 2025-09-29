export interface Driver {
  driver_number: number;
  full_name: string;
  name_acronym: string;
  team_name: string;
  team_colour: string;
  first_name: string;
  last_name: string;
  headshot_url?: string;
  country_code: string;
}

export interface Team {
  team_name: string;
  team_colour: string;
  logo_url?: string;
}

export interface Session {
  session_key: number;
  session_name: string;
  session_type: string;
  date_start: string;
  date_end: string;
  gmt_offset: string;
  location: string;
  country_name: string;
  country_code: string;
  circuit_key: number;
  circuit_short_name: string;
  year: number;
}

export interface Position {
  driver_number: number;
  position: number;
  date: string;
}

export interface LapTime {
  driver_number: number;
  lap_number: number;
  lap_time: number;
  lap_duration: number;
  is_pit_out_lap: boolean;
  sector_1_time: number;
  sector_2_time: number;
  sector_3_time: number;
}

export interface PitStop {
  driver_number: number;
  lap_number: number;
  pit_duration: number;
  date: string;
}

export interface RaceResult {
  driver_number: number;
  position: number;
  points: number;
  time: string;
  status: string;
}

export interface Meeting {
  meeting_key: number;
  meeting_name: string;
  meeting_official_name: string;
  location: string;
  country_name: string;
  country_code: string;
  circuit_key: number;
  circuit_short_name: string;
  date_start: string;
  year: number;
}