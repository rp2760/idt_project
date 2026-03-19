'use client';

import React, { useState } from 'react';
import { useUser } from '@clerk/nextjs';
import styles from './weather.module.css';

interface WeatherData {
  location: { name: string; state?: string; country: string };
  current: {
    main: { temp: number; feels_like: number; humidity: number; pressure: number };
    weather: Array<{ description: string; icon: string }>;
    wind: { speed: number };
  };
  forecast: {
    list: Array<{
      dt: number;
      main: { temp: number };
      weather: Array<{ icon: string }>;
      pop: number; // Probability of precipitation
    }>;
  };
}

export default function WeatherClient() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [query, setQuery] = useState('');
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savingLocation, setSavingLocation] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setData(null);

    try {
      const res = await fetch(`/api/weather?q=${encodeURIComponent(query)}`);
      const result = await res.json();
      
      if (!res.ok) {
        throw new Error(result.error || 'Failed to fetch weather');
      }

      setData(result);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.contentWrapper}>
        <div className={styles.header}>
          <h1 className={styles.title}>Weather Explorer</h1>
          <p className={styles.subtitle}>Discover current conditions and forecasts for any city, district, or state.</p>
        </div>

        <form onSubmit={handleSearch} className={styles.searchContainer}>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="e.g. Mumbai, Maharashtra"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" className={styles.searchButton} disabled={loading}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {error && <div className={styles.errorText}>{error}</div>}
        
        {loading && <div className={styles.loadingText}>Fetching sky data...</div>}

        {data && (
          <>
            <div className={`${styles.glassCard} ${styles.currentWeather}`}>
               <div className={styles.locationInfo}>
                 <h2>{data.location.name}</h2>
                 <p>{data.location.state ? `${data.location.state}, ` : ''}{data.location.country}</p>
                 
                 <div className={styles.tempContainer}>
                   <img 
                     src={`http://openweathermap.org/img/wn/${data.current.weather[0].icon}@4x.png`} 
                     alt="Weather icon" 
                     className={styles.weatherIcon} 
                   />
                   <div className={styles.tempDetail}>
                    <span className={styles.temperature}>{Math.round(data.current.main.temp)}°C</span>
                    <span className={styles.weatherDescription}>{data.current.weather[0].description}</span>
                    <span className={styles.feelsLike}>Feels like {Math.round(data.current.main.feels_like)}°C</span>
                   </div>
                 </div>
               </div>

               <div className={styles.detailsGrid}>
                 <div className={styles.detailItem}>
                   <div className={styles.detailLabel}>Humidity</div>
                   <div className={styles.detailValue}>{data.current.main.humidity}%</div>
                 </div>
                 <div className={styles.detailItem}>
                   <div className={styles.detailLabel}>Wind Speed</div>
                   <div className={styles.detailValue}>{data.current.wind.speed} m/s</div>
                 </div>
                 <div className={styles.detailItem}>
                   <div className={styles.detailLabel}>Pressure</div>
                   <div className={styles.detailValue}>{data.current.main.pressure} hPa</div>
                 </div>
               </div>
               
               {isSignedIn && (
                 <div style={{ marginTop: '2rem', textAlign: 'center', width: '100%', gridColumn: '1 / -1' }}>
                   <button 
                     onClick={async () => {
                       if (!data) return;
                       setSavingLocation(true);
                       setSaveMessage('');
                       try {
                         const dbLocation = `${data.location.name}, ${data.location.country}`;
                         const res = await fetch('/api/user/save-location', {
                           method: 'POST',
                           headers: { 'Content-Type': 'application/json' },
                           body: JSON.stringify({ location: dbLocation })
                         });
                         if (res.ok) {
                           setSaveMessage('Location saved successfully! You will receive AI alerts.');
                         } else {
                           setSaveMessage('Failed to save location.');
                         }
                       } catch {
                         setSaveMessage('Error saving location.');
                       } finally {
                         setSavingLocation(false);
                       }
                     }} 
                     disabled={savingLocation}
                     className={styles.searchButton}
                     style={{ padding: '0.8rem 1.5rem', fontSize: '1rem', background: 'linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)', boxShadow: '0 4px 15px rgba(168, 85, 247, 0.4)' }}
                   >
                     {savingLocation ? 'Saving Data...' : 'Set as Disaster Alert Location'}
                   </button>
                   {saveMessage && <p style={{ marginTop: '0.8rem', color: '#e9d5ff', fontWeight: 600 }}>{saveMessage}</p>}
                 </div>
               )}
            </div>

            <div className={`${styles.glassCard} ${styles.forecastSection}`}>
              <h3>3-Hour Rain & Forecast Info</h3>
              <div className={styles.forecastGrid}>
                {data.forecast.list.slice(0, 6).map((item, index) => {
                  const date = new Date(item.dt * 1000);
                  const hours = date.getHours();
                  const timeString = `${hours % 12 || 12}:00 ${hours >= 12 ? 'PM' : 'AM'}`;
                  
                  return (
                    <div key={index} className={styles.forecastCard}>
                      <div className={styles.forecastTime}>{timeString}</div>
                      <img 
                        src={`http://openweathermap.org/img/wn/${item.weather[0].icon}.png`} 
                        alt="Forecast icon" 
                        className={styles.forecastIcon} 
                      />
                      <div className={styles.forecastTemp}>{Math.round(item.main.temp)}°C</div>
                      {item.pop > 0 && (
                        <div className={styles.rainChance}>
                          {/* Droplet icon inline svg */}
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                           <path d="M12 21.5c-3.3 0-6-2.7-6-6 0-3.9 6-12.5 6-12.5s6 8.6 6 12.5c0 3.3-2.7 6-6 6z"/>
                          </svg>
                          {Math.round(item.pop * 100)}%
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
