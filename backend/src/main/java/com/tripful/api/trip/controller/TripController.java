package com.tripful.api.trip.controller;

import static com.tripful.api.common.web.MemberSession.requireMember;

import com.tripful.api.trip.data.dto.TripDraft;
import com.tripful.api.trip.service.TripService;
import java.util.List;
import java.util.Map;
import javax.servlet.http.HttpServletRequest;
import javax.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/trips")
class TripController {
    private final TripService trips;

    TripController(TripService trips) {
        this.trips = trips;
    }

    @GetMapping("/destinations")
    List<Map<String, Object>> destinations() {
        return trips.destinations();
    }

    @GetMapping("/cities/{cityId}/public")
    List<Map<String, Object>> publicInCity(@PathVariable long cityId) {
        return trips.publicInCity(cityId);
    }

    @GetMapping("/public/{tripId}")
    Map<String, Object> publicTrip(@PathVariable long tripId) {
        return trips.publicTrip(tripId);
    }

    @GetMapping("/mine")
    List<Map<String, Object>> mine(HttpServletRequest request) {
        return trips.mine(requireMember(request));
    }

    @GetMapping("/mine/{tripId}")
    Map<String, Object> mine(@PathVariable long tripId, HttpServletRequest request) {
        return trips.mine(tripId, requireMember(request));
    }

    @PostMapping(path = "/mine", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    Map<String, Long> create(@Valid @RequestBody TripDraft draft, HttpServletRequest request) {
        return java.util.Collections.singletonMap("tripId", trips.create(requireMember(request), draft));
    }

    @PutMapping(path = "/mine/{tripId}", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void update(@PathVariable long tripId, @Valid @RequestBody TripDraft draft,
                HttpServletRequest request) {
        trips.update(tripId, requireMember(request), draft);
    }
}
