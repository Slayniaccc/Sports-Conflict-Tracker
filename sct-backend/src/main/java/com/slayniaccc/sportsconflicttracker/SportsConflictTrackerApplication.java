package com.slayniaccc.sportsconflicttracker;

import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;


@EnableScheduling
@SpringBootApplication
public class SportsConflictTrackerApplication {
    public static void main(String[] args) {
        SpringApplication.run(SportsConflictTrackerApplication.class, args);
    }
}