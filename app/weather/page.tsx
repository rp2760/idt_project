import WeatherClient from './WeatherClient';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Weather Explorer | Check District, State, and City Forecasts',
  description: 'Get real-time weather information, humidity, and rain predictions across your district, state, and city.',
};

export default function WeatherPage() {
  return <WeatherClient />;
}
