import { NextResponse } from 'next/server';
import { clerkClient } from '@clerk/nextjs/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import nodemailer from 'nodemailer';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
const weatherApiKey = process.env.OPENWEATHER_API_KEY;

export async function GET(request: Request) {
  // In production, you would secure this cron endpoint with a secret token
  // Example: if (request.headers.get('Authorization') !== `Bearer ${CRON_SECRET}`) return 401;

  try {
    const client = await clerkClient();
    const { data: users } = await client.users.getUserList();

    let alertsSent = 0;

    for (const user of users) {
      const location = user.publicMetadata?.alertLocation as string;
      if (!location) continue; // User hasn't set an alert location

      const emailAddress = user.emailAddresses[0]?.emailAddress;
      if (!emailAddress) continue;

      // 1. Check Weather for this location
      const geoResponse = await fetch(
        `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(location)}&limit=1&appid=${weatherApiKey}`
      );
      const geoData = await geoResponse.json();
      if (!geoData || geoData.length === 0) continue;

      const { lat, lon } = geoData[0];

      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${weatherApiKey}`
      );
      const weatherData = await weatherResponse.json();

      const temp = weatherData.main.temp;
      const condition = weatherData.weather[0].main.toLowerCase(); // 'rain', 'thunderstorm', 'clear'

      // DISASTER CONDITIONS
      let disasterType = null;
      if (temp >= 28) {
        disasterType = `Extreme Heat (${Math.round(temp)}°C)`;
      } else if (condition.includes('thunderstorm') || condition.includes('tornado')) {
        disasterType = `Severe Storms / ${condition}`;
      } else if (condition.includes('rain') && weatherData.wind.speed > 20) {
        disasterType = `Heavy Rainfall and High Winds`;
      }

      if (disasterType) {
        // 2. Generate Warning via Gemini
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = `You are an automated disaster alert system. Create a short, highly urgent (but calming) safety email warning targeting a user located in ${location}. 
The current condition is: ${disasterType}. 
Provide 3 quick bullet points on how to stay safe. Start directly with the safety instructions, do not include placeholders. Keep it under 150 words.`;
        
        const result = await model.generateContent(prompt);
        const warningMessage = result.response.text();

        // 3. Send Email via NodeMailer
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_PORT === '465',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        await transporter.sendMail({
          from: `"WeatherAlert System" <${process.env.SMTP_USER}>`,
          to: emailAddress,
          subject: `🚧 URGENT WEATHER ALERT: ${disasterType} in ${location}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
              <h2 style="color: #d32f2f;">WeatherAlert Emergency Notification</h2>
              <p>Critical threshold met for your registered location: <strong>${location}</strong>.</p>
              <div style="background: #fff3f3; padding: 15px; border-left: 5px solid #d32f2f; margin: 20px 0;">
                ${warningMessage.replace(/\n/g, '<br>')}
              </div>
              <p style="font-size: 0.8em; color: #888;">You are receiving this because you registered ${location} for alerts via WeatherAlert.</p>
            </div>
          `
        });

        alertsSent++;
      }
    }

    return NextResponse.json({ success: true, message: `Processed users, ${alertsSent} alerts sent.` });

  } catch (error: any) {
    console.error("Cron check failed:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
