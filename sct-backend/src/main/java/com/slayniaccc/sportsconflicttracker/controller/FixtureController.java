package com.slayniaccc.sportsconflicttracker.controller;

import org.springframework.security.core.Authentication;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;

import com.slayniaccc.sportsconflicttracker.entity.FixtureEntity;
import com.slayniaccc.sportsconflicttracker.model.ConflictScore;
import com.slayniaccc.sportsconflicttracker.service.FavoriteTeamResolver;
import com.slayniaccc.sportsconflicttracker.repository.AppUserRepository;
import com.slayniaccc.sportsconflicttracker.repository.FixtureRepository;
import com.slayniaccc.sportsconflicttracker.service.FixtureSyncService;
import com.slayniaccc.sportsconflicttracker.service.FixtureMapper;
import com.slayniaccc.sportsconflicttracker.engine.ConflictEngine;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class FixtureController {
    private final FixtureRepository fixtureRepository;
    private final FixtureSyncService fixtureSyncService;
    private final ConflictEngine conflictEngine;
private final FixtureMapper fixtureMapper;
private final FavoriteTeamResolver favoriteTeamResolver;
        @Value("${balldontlie.api-key}")
    private String bdlApiKey;

    @Value("${football.data.api-key}")
    private String footballDataApiKey;


    public FixtureController(FixtureRepository fixtureRepository, FixtureSyncService fixtureSyncService, ConflictEngine conflictEngine, FixtureMapper fixtureMapper, FavoriteTeamResolver favoriteTeamResolver) {
        this.fixtureRepository = fixtureRepository;
        this.fixtureSyncService = fixtureSyncService;
        this.conflictEngine = conflictEngine;
        this.fixtureMapper = fixtureMapper;
       this.favoriteTeamResolver = favoriteTeamResolver;
    }

    @GetMapping("/api/fixtures")
    public List<FixtureEntity> getAllFixtures() {
        return fixtureRepository.findAll();
    }


    @GetMapping("/api/fixtures/scored")
    public List<ConflictScore> getScoredFixtures(
         @RequestParam(value = "league", required = false) String league, Authentication auth) {


Long favoriteTeamId = favoriteTeamResolver.favoriteTeamId(auth);


List<FixtureEntity> fixtures = (league == null)
? fixtureRepository.findAll()
: fixtureRepository.findByLeague(league.toUpperCase());
return fixtures.stream()
.map(fixtureMapper::toDomain)
.map(f -> conflictEngine.evaluate(f, favoriteTeamId))
.toList();
         }


@GetMapping("/api/fixtures/scored/{id}")
public ResponseEntity<ConflictScore> getScoredFixture(@PathVariable Long id
    ,Authentication auth
){



Long favoriteTeamId = favoriteTeamResolver.favoriteTeamId(auth);
    return fixtureRepository.findById(id)
    .map(fixtureMapper:: toDomain)
    .map( f -> conflictEngine.evaluate(f, favoriteTeamId))
    .map(ResponseEntity::ok)
    .orElse(ResponseEntity.notFound().build());
}


      @PostMapping("/api/fixtures/sync/nba")
    public String syncNba() {
        fixtureSyncService.syncNbaFixtures(bdlApiKey);
        return "NBA fixtures synced";
    }
    @PostMapping("/api/fixtures/sync/epl")
public String syncEpl() {
    fixtureSyncService.syncEplFixtures(footballDataApiKey);
    return "EPL fixtures synced";
}
@PostMapping("/api/fixtures/sync/nfl")
public String syncNfl() {
    fixtureSyncService.syncNflFixtures(bdlApiKey);
    return "NFL fixtures synced";
}

@PostMapping("/api/fixtures/sync/mlb")
public String syncMlb() {
    fixtureSyncService.syncMlbFixtures(bdlApiKey);
    return "MLB fixtures synced";
}
}