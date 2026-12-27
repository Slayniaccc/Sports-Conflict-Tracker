package com.slayniaccc.sportsconflicttracker.service;

import org.junit.jupiter.api.Test;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class SyncSchedulerTest {

    private final TeamSyncService teams = mock(TeamSyncService.class);
    private final FixtureSyncService fixtures = mock(FixtureSyncService.class);

    @Test
    void oneLeagueFailingDoesNotStopTheOthers() {
        doThrow(new RuntimeException("429")).when(teams).syncNbaTeams("bdl");

        new SyncScheduler(teams, fixtures, "bdl", "fd", false).syncAll();

        verify(fixtures, never()).syncNbaFixtures(any());
        verify(fixtures).syncEplFixtures("fd");
        verify(fixtures).syncNflFixtures("bdl");
        verify(fixtures).syncMlbFixtures("bdl");
    }

    @Test
    void startupSyncIsOffByDefault() {
        new SyncScheduler(teams, fixtures, "bdl", "fd", false).syncOnStartup();

        verifyNoInteractions(teams, fixtures);
    }
}