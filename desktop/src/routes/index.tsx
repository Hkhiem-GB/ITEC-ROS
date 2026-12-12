import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { TournamentsPage } from '@/pages/TournamentsPage';
import { TournamentWizardPage } from '@/pages/TournamentWizardPage';
import { TournamentDetailPage } from '@/pages/TournamentDetailPage';
import { ParticipantsPage } from '@/pages/ParticipantsPage';
import { TeamsPage } from '@/pages/TeamsPage';
import { RandomizerPage } from '@/pages/RandomizerPage';
import { MatchesPage } from '@/pages/MatchesPage';
import { StandingsPage } from '@/pages/StandingsPage';
import { ArchivesPage } from '@/pages/ArchivesPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        path: 'tournaments',
        element: <TournamentsPage />,
      },
      {
        path: 'tournaments/create',
        element: <TournamentWizardPage />,
      },
      {
        path: 'tournaments/:id',
        element: <TournamentDetailPage />,
      },
      {
        path: 'participants',
        element: <ParticipantsPage />,
      },
      {
        path: 'teams',
        element: <TeamsPage />,
      },
      {
        path: 'randomizer',
        element: <RandomizerPage />,
      },
      {
        path: 'matches',
        element: <MatchesPage />,
      },
      {
        path: 'standings',
        element: <StandingsPage />,
      },
      {
        path: 'archives',
        element: <ArchivesPage />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
      {
        path: 'settings',
        element: <SettingsPage />,
      },
      {
        path: '*',
        element: <Navigate to="/dashboard" replace />,
      },
    ],
  },
]);
