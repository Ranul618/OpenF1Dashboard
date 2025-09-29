const BASE_URL = 'https://api.openf1.org/v1';

class F1ApiService {
  private cache = new Map<string, { data: any; timestamp: number }>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  private async fetchWithCache<T>(endpoint: string): Promise<T> {
    const cacheKey = endpoint;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      this.cache.set(cacheKey, { data, timestamp: Date.now() });
      return data;
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      throw error;
    }
  }

  async getDrivers(sessionKey?: number): Promise<any[]> {
    let endpoint = '/drivers';
    if (sessionKey) {
      endpoint += `?session_key=${sessionKey}`;
    }
    return this.fetchWithCache(endpoint);
  }

  async getSessions(year?: number, countryCode?: string): Promise<any[]> {
    let endpoint = '/sessions';
    const params = new URLSearchParams();
    
    if (year) params.append('year', year.toString());
    if (countryCode) params.append('country_code', countryCode);
    
    if (params.toString()) {
      endpoint += `?${params.toString()}`;
    }
    
    return this.fetchWithCache(endpoint);
  }

  async getMeetings(year: number): Promise<any[]> {
    return this.fetchWithCache(`/meetings?year=${year}`);
  }

  async getPositions(sessionKey: number): Promise<any[]> {
    return this.fetchWithCache(`/position?session_key=${sessionKey}`);
  }

  async getLaps(sessionKey: number, driverNumber?: number): Promise<any[]> {
    let endpoint = `/laps?session_key=${sessionKey}`;
    if (driverNumber) {
      endpoint += `&driver_number=${driverNumber}`;
    }
    return this.fetchWithCache(endpoint);
  }

  async getPitStops(sessionKey: number): Promise<any[]> {
    return this.fetchWithCache(`/pit?session_key=${sessionKey}`);
  }

  async getStints(sessionKey: number): Promise<any[]> {
    return this.fetchWithCache(`/stints?session_key=${sessionKey}`);
  }

  async getRaceControl(sessionKey: number): Promise<any[]> {
    return this.fetchWithCache(`/race_control?session_key=${sessionKey}`);
  }

  async getWeather(sessionKey: number): Promise<any[]> {
    return this.fetchWithCache(`/weather?session_key=${sessionKey}`);
  }

  clearCache(): void {
    this.cache.clear();
  }
}

export const f1Api = new F1ApiService();