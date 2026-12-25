package com.tripful.api.trip.data.repository;

import com.tripful.api.trip.data.dto.TripDraft;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

@Repository
public class TripRepository {
    private static final String VISIBLE = "(t.route_is_public OR r.is_public = TRUE)";
    private static final String PUBLIC_FIELDS =
            "SELECT t.trip_id AS tripId, t.title, m.member_name AS author, " +
            "t.route_is_public AS routePublic, COALESCE(r.is_public, FALSE) AS reflectionPublic " +
            "FROM trip t JOIN member m ON m.member_id = t.member_id " +
            "LEFT JOIN trip_reflection r ON r.trip_id = t.trip_id ";
    private static final String OWNER_FIELDS =
            "SELECT t.trip_id AS tripId, t.title, CAST(t.start_date AS CHAR) AS startDate, " +
            "CAST(t.end_date AS CHAR) AS endDate, t.route_is_public AS routePublic, " +
            "CASE WHEN t.end_date < ? THEN 'PAST' WHEN t.start_date > ? THEN 'UPCOMING' " +
            "ELSE 'ONGOING' END AS status ";

    private final JdbcTemplate jdbc;

    TripRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<Map<String, Object>> destinations() {
        return jdbc.queryForList("SELECT c.city_id AS cityId, c.name AS city, " +
                "n.country_code AS countryCode, n.name AS country FROM city c " +
                "JOIN country n ON n.country_code = c.country_code ORDER BY c.city_id");
    }

    public List<Map<String, Object>> publicInCity(long cityId) {
        return jdbc.queryForList(PUBLIC_FIELDS +
                "JOIN trip_city tc ON tc.trip_id = t.trip_id WHERE tc.city_id = ? AND " + VISIBLE +
                " ORDER BY t.updated_at DESC, t.trip_id DESC", cityId);
    }

    public Optional<Map<String, Object>> findPublicTrip(long tripId) {
        return first(PUBLIC_FIELDS + "WHERE t.trip_id = ? AND " + VISIBLE, tripId);
    }

    public String findPublicReflection(long tripId) {
        return jdbc.queryForObject("SELECT content FROM trip_reflection WHERE trip_id = ? AND is_public = TRUE",
                String.class, tripId);
    }

    public List<Long> cityIds() {
        return jdbc.queryForList("SELECT city_id FROM city", Long.class);
    }

    public List<Map<String, Object>> findOwnedTrips(long memberId, Date today) {
        return jdbc.queryForList(OWNER_FIELDS +
                "FROM trip t WHERE t.member_id = ? ORDER BY t.start_date DESC, t.trip_id DESC",
                today, today, memberId);
    }

    public Optional<Map<String, Object>> findOwnedTrip(long tripId, long memberId, Date today) {
        return first(OWNER_FIELDS +
                ", r.content AS reflection, COALESCE(r.is_public, FALSE) AS reflectionPublic " +
                "FROM trip t LEFT JOIN trip_reflection r ON r.trip_id = t.trip_id " +
                "WHERE t.trip_id = ? AND t.member_id = ?", today, today, tripId, memberId);
    }

    public boolean lockOwnedTrip(long tripId, long memberId) {
        return first("SELECT trip_id FROM trip WHERE trip_id = ? AND member_id = ? FOR UPDATE", tripId, memberId)
                .isPresent();
    }

    public long insert(long memberId, TripDraft draft) {
        GeneratedKeyHolder keys = new GeneratedKeyHolder();
        jdbc.update(connection -> {
            PreparedStatement insert = connection.prepareStatement(
                    "INSERT INTO trip (member_id, title, start_date, end_date, route_is_public) " +
                    "VALUES (?, ?, ?, ?, ?)", Statement.RETURN_GENERATED_KEYS);
            insert.setLong(1, memberId);
            insert.setString(2, draft.title.trim());
            insert.setDate(3, Date.valueOf(draft.startDate));
            insert.setDate(4, Date.valueOf(draft.endDate));
            insert.setBoolean(5, draft.routePublic);
            return insert;
        }, keys);
        return keys.getKey().longValue();
    }

    public void update(long tripId, TripDraft draft) {
        jdbc.update("UPDATE trip SET title = ?, start_date = ?, end_date = ?, route_is_public = ?, " +
                        "updated_at = CURRENT_TIMESTAMP(6) WHERE trip_id = ?",
                draft.title.trim(), Date.valueOf(draft.startDate), Date.valueOf(draft.endDate),
                draft.routePublic, tripId);
        jdbc.update("DELETE FROM route_stop WHERE trip_id = ?", tripId);
        jdbc.update("DELETE FROM trip_day WHERE trip_id = ?", tripId);
        jdbc.update("DELETE FROM trip_city WHERE trip_id = ?", tripId);
    }

    public void writeDetails(long tripId, TripDraft draft) {
        for (long cityId : draft.cityIds) {
            jdbc.update("INSERT INTO trip_city (trip_id, city_id) VALUES (?, ?)", tripId, cityId);
        }
        Set<Integer> days = new HashSet<>();
        int position = 0;
        for (TripDraft.Stop stop : draft.stops) {
            if (days.add(stop.dayNumber)) {
                jdbc.update("INSERT INTO trip_day (trip_id, day_number) VALUES (?, ?)", tripId, stop.dayNumber);
            }
            jdbc.update("INSERT INTO route_stop " +
                            "(trip_id, day_number, city_id, position, place_name, note, google_place_id) " +
                            "VALUES (?, ?, ?, ?, ?, ?, ?)",
                    tripId, stop.dayNumber, stop.cityId, ++position, stop.placeName.trim(),
                    stop.note == null ? "" : stop.note.trim(), stop.googlePlaceId);
        }
        String reflection = draft.reflection == null ? "" : draft.reflection.trim();
        if (reflection.isEmpty()) {
            jdbc.update("DELETE FROM trip_reflection WHERE trip_id = ?", tripId);
        } else {
            jdbc.update("INSERT INTO trip_reflection (trip_id, content, is_public) VALUES (?, ?, ?) " +
                            "ON DUPLICATE KEY UPDATE content = ?, is_public = ?",
                    tripId, reflection, draft.reflectionPublic, reflection, draft.reflectionPublic);
        }
    }

    private Optional<Map<String, Object>> first(String sql, Object... args) {
        return jdbc.queryForList(sql, args).stream().findFirst();
    }

    public List<Map<String, Object>> cities(long tripId) {
        return jdbc.queryForList("SELECT c.city_id AS cityId, c.name AS city, n.name AS country " +
                "FROM trip_city tc JOIN city c ON c.city_id = tc.city_id " +
                "JOIN country n ON n.country_code = c.country_code WHERE tc.trip_id = ? ORDER BY c.city_id",
                tripId);
    }

    public List<Map<String, Object>> stops(long tripId) {
        return jdbc.queryForList("SELECT s.day_number AS dayNumber, s.city_id AS cityId, " +
                "c.name AS city, s.place_name AS placeName, s.note, s.google_place_id AS googlePlaceId FROM route_stop s " +
                "JOIN city c ON c.city_id = s.city_id WHERE s.trip_id = ? ORDER BY s.day_number, s.position",
                tripId);
    }
}
