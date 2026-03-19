'use client';

import Link from 'next/link';
import { SignInButton, useAuth } from '@clerk/nextjs';
import styles from './home.module.css';

export default function Home() {
  const { isSignedIn } = useAuth();
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.heroSection}>
          <div className={styles.badge}>Live Disaster Intelligence</div>
          <h1 className={styles.title}>
            Stay Ahead of the Storm with <br />
            <span className={styles.highlight}>AI-Powered Precision</span>
          </h1>
          <p className={styles.subtitle}>
            WeatherAlert tracks extreme conditions across your area in real-time. Join our 
            network to receive highly personalized, AI-generated evacuation recommendations 
            and safety advisories directly to your inbox.
          </p>

          <div className={styles.actionGroup}>
            <Link href="/weather" className={styles.primaryBtn}>
              Explore Weather Data
            </Link>
            
            {!isSignedIn ? (
              <SignInButton mode="modal">
                <button className={styles.secondaryBtn}>Join the Network</button>
              </SignInButton>
            ) : (
              <Link href="/about" className={styles.secondaryBtn}>
                How Alerts Work
              </Link>
            )}
          </div>
        </div>

        <div className={styles.featureGrid}>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>⚡</div>
            <h3>Real-Time Tracking</h3>
            <p>Direct API integration with OpenWeather for live meteorological analysis.</p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>🧠</div>
            <h3>Gemini AI Analysis</h3>
            <p>Our intelligent system composes contextual safety and evacuation instructions.</p>
          </div>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>📱</div>
            <h3>Instant Dispatch</h3>
            <p>Automated alert distribution via NodeMailer to ensure you never miss a threat.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
