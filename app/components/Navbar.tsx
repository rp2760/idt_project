'use client';

import React from 'react';
import Link from 'next/link';
import { SignInButton, UserButton } from '@clerk/nextjs';
import { useAuth } from '@clerk/nextjs';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { isSignedIn } = useAuth();
  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <Link href="/">
            <span className={styles.logoText}>EcoAlerts</span>
          </Link>
        </div>
        
        <div className={styles.navLinks}>
          <Link href="/" className={styles.link}>Home</Link>
          <Link href="/weather" className={styles.link}>Explorer</Link>
          <Link href="/about" className={styles.link}>Regarding</Link>
        </div>

        <div className={styles.authContainer}>
          {!isSignedIn ? (
            <SignInButton mode="modal">
               <button className={styles.signInBtn}>Log In</button>
            </SignInButton>
          ) : (
            <UserButton />
          )}
        </div>
      </div>
    </nav>
  );
}
