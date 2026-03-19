import React from 'react';
import styles from './about.module.css';

export default function AboutPage() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Regarding Our Alerts</h1>
          <p className={styles.subtitle}>
            A transparent look into how we use advanced AI and real-time meteorology 
            to protect lives and property.
          </p>
        </div>

        <div className={styles.cardContainer}>
          <div className={styles.glassCard}>
            <h2>1. OpenWeather Engine</h2>
            <p>
              We continuously digest data from the OpenWeather API targeting specific 
              user localities. The moment critical thresholds are breached (e.g., temperatures 
              soaring above dangerous limits, wind speeds indicative of cyclones, or high precipitation 
              suggesting flooding), the system triggers an evaluation phase.
            </p>
          </div>

          <div className={styles.glassCard}>
            <h2>2. Google Gemini Contextualization</h2>
            <p>
              Raw weather data is useful, but actionable advice saves lives. When an anomaly is detected, 
              we feed the meteorological constraints to our integrated Google Gemini AI module. Gemini acts 
              as a rapid-response meteorologist, structuring a clear, calming, and decisive advisory tailored 
              to your exact disaster scenario.
            </p>
          </div>

          <div className={styles.glassCard}>
            <h2>3. Secure Dispatch via NodeMailer</h2>
            <p>
              Communication speed is critical during emergencies. Our NodeMailer instance immediately bounds 
              the AI-generated response and rapidly broadcasts urgent emails directly to registered users 
              via secure SMTP protocols. Your data privacy is guaranteed, as location info is only used 
              synthetically to generate alerts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
