package com.tripful.api.trip.data.dto;

import java.time.LocalDate;
import java.util.List;
import javax.validation.Valid;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Positive;
import javax.validation.constraints.Size;

public class TripDraft {
    @NotBlank @Size(max = 120)
    public String title;
    @NotNull
    public LocalDate startDate;
    @NotNull
    public LocalDate endDate;
    @NotNull @Size(min = 1)
    public List<@NotNull @Positive Long> cityIds;
    public boolean routePublic;
    @NotNull
    public List<@NotNull @Valid Stop> stops;
    @Size(max = 10000)
    public String reflection;
    public boolean reflectionPublic;

    public static class Stop {
        @Min(1)
        public int dayNumber;
        @Positive
        public long cityId;
        @NotBlank @Size(max = 120)
        public String placeName;
        @Size(max = 1024)
        public String googlePlaceId;
        @Size(max = 1000)
        public String note;
    }
}
