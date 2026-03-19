import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  
  if (!q) {
    return NextResponse.json({ error: 'Query parameter "q" is required' }, { status: 400 });
  }

  const apiKey = process.env.OPENWEATHER_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
  }

  try {
    // 1. Fetch Geocoding data to get precise coordinates for City/State/Country
    const geoResponse = await fetch(
      `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(q)}&limit=1&appid=${apiKey}`
    );
    const geoData = await geoResponse.json();

    if (!geoData || geoData.length === 0) {
      return NextResponse.json({ error: 'Location not found' }, { status: 404 });
    }

    const { lat, lon, name, state, country } = geoData[0];

    // 2. Fetch Current Weather
    const weatherResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
    );
    const weatherData = await weatherResponse.json();

    // 3. Fetch Forecast (for rain prediction and next days)
    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`
    );
    const forecastData = await forecastResponse.json();

    return NextResponse.json({
        location: { name, state, country },
        current: weatherData,
        forecast: forecastData
    });

  } catch (error) {
    console.error("Error fetching weather data:", error);
    return NextResponse.json({ error: 'Failed to fetch weather data' }, { status: 500 });
  }
}
