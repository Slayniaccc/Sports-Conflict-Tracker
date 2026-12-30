package com.slayniaccc.sportsconflicttracker.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class SyncScheduler {

    private static final Logger log = LoggerFactory.getLogger(SyncScheduler.class);

    private final TeamSyncService teams;
    private final FixtureSyncService fixtures;
    private final String bdlKey;
    private final String footballKey;
    private final boolean onStartup;

    public SyncScheduler(TeamSyncService teams, FixtureSyncService fixtures,
                         @Value("${balldontlie.api-key}") String bdlKey,
                         @Value("${football.data.api-key}") String footballKey,
                         @Value("${SYNC_ON_STARTUP:false}") boolean onStartup) {
        this.teams = teams;
        this.fixtures = fixtures;
        this.bdlKey = bdlKey;
        this.footballKey = footballKey;
        this.onStartup = onStartup;
    }

    @Scheduled(cron = "0 0 4 * * *", zone = "Europe/London")
    public void syncAll() {
        run("EPL", () -> { teams.syncEplTeams(footballKey); fixtures.syncEplFixtures(footballKey); });
        run("NBA", () -> { teams.syncNbaTeams(bdlKey); fixtures.syncNbaFixtures(bdlKey); });
        run("NFL", () -> { teams.syncNflTeams(bdlKey); fixtures.syncNflFixtures(bdlKey); });
        run("MLB", () -> { teams.syncMlbTeams(bdlKey); fixtures.syncMlbFixtures(bdlKey); });
    }

    @EventListener(ApplicationReadyEvent.class)
    public void syncOnStartup() {
        if (onStartup) {
            syncAll();
        }
    }

    // One league failing must not stop the others.
    private void run(String league, Runnable sync) {
        try {
            log.info("{} sync started", league);
            sync.run();
            log.info("{} sync finished", league);
        } catch (RuntimeException e) {
            log.error("{} sync failed", league, e);
        }
    }
}