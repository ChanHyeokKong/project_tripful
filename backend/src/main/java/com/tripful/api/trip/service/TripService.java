package com.tripful.api.trip.service;

import com.tripful.api.trip.data.dto.TripDraft;
import com.tripful.api.trip.data.repository.TripRepository;
import java.sql.Date;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TripService {
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    private final TripRepository trips;

    TripService(TripRepository trips) {
        this.trips = trips;
    }

    public List<Map<String, Object>> destinations() {
        return trips.destinations();
    }

    public List<Map<String, Object>> publicInCity(long cityId) {
        return trips.publicInCity(cityId);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> publicTrip(long tripId) {
        Map<String, Object> trip = trips.findPublicTrip(tripId).orElseThrow(this::notFound);
        trip.put("cities", trips.cities(tripId));
        if (enabled(trip.get("routePublic"))) {
            trip.put("stops", trips.stops(tripId));
        }
        if (enabled(trip.get("reflectionPublic"))) {
            trip.put("reflection", trips.findPublicReflection(tripId));
        }
        return trip;
    }

    public List<Map<String, Object>> mine(long memberId) {
        return trips.findOwnedTrips(memberId, Date.valueOf(LocalDate.now(SEOUL)));
    }

    @Transactional(readOnly = true)
    public Map<String, Object> mine(long tripId, long memberId) {
        Date today = Date.valueOf(LocalDate.now(SEOUL));
        Map<String, Object> trip = trips.findOwnedTrip(tripId, memberId, today).orElseThrow(this::notFound);
        trip.put("cities", trips.cities(tripId));
        trip.put("stops", trips.stops(tripId));
        trip.put("today", today.toString());
        return trip;
    }

    @Transactional
    public long create(long memberId, TripDraft draft) {
        validate(draft);
        long tripId = trips.insert(memberId, draft);
        trips.writeDetails(tripId, draft);
        return tripId;
    }

    @Transactional
    public void update(long tripId, long memberId, TripDraft draft) {
        if (!trips.lockOwnedTrip(tripId, memberId)) {
            throw notFound();
        }
        validate(draft);
        trips.update(tripId, draft);
        trips.writeDetails(tripId, draft);
    }

    private void validate(TripDraft draft) {
        long days = ChronoUnit.DAYS.between(draft.startDate, draft.endDate) + 1;
        if (days < 1 || draft.startDate.getYear() < 1000 || draft.endDate.getYear() > 9999) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "INVALID_TRIP_DATES");
        }
        Set<Long> cityIds = new HashSet<>(draft.cityIds);
        List<Long> existing = trips.cityIds();
        if (cityIds.size() != draft.cityIds.size() || !existing.containsAll(cityIds)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "INVALID_TRIP_CITIES");
        }
        for (TripDraft.Stop stop : draft.stops) {
            if (stop.dayNumber > days || !cityIds.contains(stop.cityId)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "INVALID_ROUTE_STOP");
            }
        }
        if (draft.reflection != null && !draft.reflection.trim().isEmpty() &&
                draft.startDate.isAfter(LocalDate.now(SEOUL))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "TRIP_NOT_STARTED");
        }
    }

    private ResponseStatusException notFound() {
        return new ResponseStatusException(HttpStatus.NOT_FOUND);
    }

    private boolean enabled(Object value) {
        return Boolean.TRUE.equals(value) || (value instanceof Number && ((Number) value).intValue() == 1);
    }
}
