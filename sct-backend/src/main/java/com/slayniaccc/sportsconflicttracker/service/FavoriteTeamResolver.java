package com.slayniaccc.sportsconflicttracker.service;

import com.slayniaccc.sportsconflicttracker.entity.AppUserEntity;
import com.slayniaccc.sportsconflicttracker.entity.TeamEntity;
import com.slayniaccc.sportsconflicttracker.repository.AppUserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;


@Component 

public class FavoriteTeamResolver {
    private final AppUserRepository userRepository;

    public FavoriteTeamResolver(AppUserRepository userRepository){
        this.userRepository = userRepository;
    }

    public Long favoriteTeamId(Authentication auth){
        if (auth == null) return null;
        return userRepository.findByEmail(auth.getName())
               .map(AppUserEntity::getFavoriteTeam)
                .map(TeamEntity::getId)
                .orElse(null);
    }
}