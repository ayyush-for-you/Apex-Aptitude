import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { AppStateProvider } from './context/AppStateContext';
import { ArenaPage } from './pages/ArenaPage';
import { FriendResultsPage } from './pages/FriendResultsPage';
import { LobbyPage } from './pages/LobbyPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PersonalBestsPage } from './pages/PersonalBestsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { ProfilePage } from './pages/ProfilePage';
import { ResultsPage } from './pages/ResultsPage';
import { TermsPage } from './pages/TermsPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppStateProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/arena/:setId" element={<ArenaPage />} />
            <Route
              path="/"
              element={
                <AppShell>
                  <LobbyPage />
                </AppShell>
              }
            />
            <Route
              path="/results/:attemptId"
              element={
                <AppShell>
                  <ResultsPage />
                </AppShell>
              }
            />
            <Route
              path="/bests"
              element={
                <AppShell>
                  <PersonalBestsPage />
                </AppShell>
              }
            />
            <Route
              path="/friends"
              element={
                <AppShell>
                  <FriendResultsPage />
                </AppShell>
              }
            />
            <Route
              path="/profile"
              element={
                <AppShell>
                  <ProfilePage />
                </AppShell>
              }
            />
            <Route
              path="/privacy"
              element={
                <AppShell>
                  <PrivacyPage />
                </AppShell>
              }
            />
            <Route
              path="/terms"
              element={
                <AppShell>
                  <TermsPage />
                </AppShell>
              }
            />
            <Route
              path="*"
              element={
                <AppShell>
                  <NotFoundPage />
                </AppShell>
              }
            />
          </Routes>
        </BrowserRouter>
      </AppStateProvider>
    </MotionConfig>
  );
}

export default App;
