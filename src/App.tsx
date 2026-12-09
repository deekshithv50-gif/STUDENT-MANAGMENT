/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal.tsx';
import { DashboardShell } from './components/DashboardShell.tsx';
import { HomePage } from './components/HomePage.tsx';
import { PhpXamppKitView } from './components/PhpXamppKitView.tsx';
import { api } from './lib/api.ts';
import type { PublicUser } from './types.ts';

export default function App() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [adminConfigured, setAdminConfigured] = useState(true);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showStandaloneKit, setShowStandaloneKit] = useState(false);

  async function refreshAuthStatus() {
    try {
      const status = await api.getAuthStatus();
      setAdminConfigured(status.adminConfigured);
      setEnvPasscodeActive(status.envPasscodeActive);
      if (status.user) {
        setUser(status.user);
      }
    } catch {
      // ignore initial status error
    }
  }

  useEffect(() => {
    refreshAuthStatus();
  }, []);

  if (user) {
    return (
      <DashboardShell
        user={user}
        onLoggedOut={() => {
          setUser(null);
          refreshAuthStatus();
        }}
      />
    );
  }

  if (showStandaloneKit) {
    return <PhpXamppKitView standalone onBackHome={() => setShowStandaloneKit(false)} />;
  }

  return (
    <>
      <HomePage
        onOpenAuth={(mode) => {
          setAuthMode(mode);
          setAuthModalOpen(true);
        }}
        onOpenXamppKit={() => setShowStandaloneKit(true)}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authMode}
        adminConfigured={adminConfigured}
        envPasscodeActive={envPasscodeActive}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(loggedUser) => {
          setUser(loggedUser);
          setAuthModalOpen(false);
          refreshAuthStatus();
        }}
      />
    </>
  );
}
