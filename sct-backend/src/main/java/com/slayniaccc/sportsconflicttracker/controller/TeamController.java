package com.slayniaccc.sportsconflicttracker.controller;


import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PathVariable;

import com.slayniaccc.sportsconflicttracker.engine.ConflictEngine;
import com.slayniaccc.sportsconflicttracker.entity.FixtureEntity;
import com.slayniaccc.sportsconflicttracker.entity.TeamEntity;
import com.slayniaccc.sportsconflicttracker.model.ConflictScore;
import com.slayniaccc.sportsconflicttracker.repository.*;
import com.slayniaccc.sportsconflicttracker.service.FixtureMapper;

import com.slayniaccc.sportsconflicttracker.service.FavoriteTeamResolver;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.slayniaccc.sportsconflicttracker.model.TeamDetailResponse;

import java.util.*;

@RestController 
public class TeamController{
    private final TeamRepository teamRepository;
    private final FixtureRepository fixtureRepository;

        private final ConflictEngine conflictEngine;
     private final FavoriteTeamResolver favoriteTeamResolver;
        private final FixtureMapper fixtureMapper;

   

    public TeamController(TeamRepository teamRepository, 
        ConflictEngine conflictEngine, FixtureMapper fixtureMapper, FavoriteTeamResolver favoriteTeamResolver, FixtureRepository fixtureRepository
    ){
        this.conflictEngine = conflictEngine;
        this.fixtureMapper = fixtureMapper;
       this.favoriteTeamResolver = favoriteTeamResolver;
        this.fixtureRepository = fixtureRepository;
        this.teamRepository = teamRepository;
    
    }
    @GetMapping("/api/teams")
    public List<TeamEntity> getAllTeams(){
        return teamRepository.findAll();

    }
    @GetMapping("/api/teams/{id}")
    public ResponseEntity<TeamDetailResponse> getTeamDetail(
        @PathVariable Long id,
        Authentication auth){
        TeamEntity team = teamRepository.findById(id)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));

                Long favoriteTeamId = favoriteTeamResolver.favoriteTeamId(auth);

        List<FixtureEntity> fixtures = fixtureRepository.findAllByTeamId(id);
        List<ConflictScore> scoredFixtures = fixtures.stream()
        .map(entity -> fixtureMapper.toDomain(entity))
        .map(f -> conflictEngine.evaluate(f, favoriteTeamId))
        .toList();

        return ResponseEntity.ok(new TeamDetailResponse(
            team.getId(),
            team.getName(),
            team.getLeague(),
            team.getExternalId(),
            scoredFixtures
        ));
        }


}