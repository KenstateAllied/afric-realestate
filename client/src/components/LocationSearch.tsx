"use client";

import LocationSelect from "@/components/LocationSelect";
import { Button } from "@/components/ui/button";
import { setFilters } from "@/state";
import { useAppDispatch, useAppSelector } from "@/state/redux";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

const LocationSearch = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const filters = useAppSelector((state) => state.global.filters);
  const [values, setValues] = useState({
    county: filters.county,
    city: filters.city,
    suburb: filters.suburb,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const search = {
      county: values.county.trim(),
      city: values.city.trim(),
      suburb: values.suburb.trim(),
    };
    let coordinates = filters.coordinates;

    // Only used to centre the map; results are matched by name
    const place = [search.suburb, search.city, search.county].filter(Boolean).join(", ");
    if (place) {
      try {
        const response = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(place)}.json?country=ke&access_token=${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}`
        );
        const data = await response.json();
        if (data.features?.length) coordinates = data.features[0].center;
      } catch (error) {
        console.error("Error finding location:", error);
      }
    }

    dispatch(setFilters({ ...search, coordinates }));
    const params = new URLSearchParams({ ...search, coordinates: coordinates.join(",") });
    router.push(`/search?${params}`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end justify-center gap-1">
      <LocationSelect value={values} onChange={setValues} />
            <Button type="submit" className="bg-secondary-500 text-white hover:bg-secondary-600">
        Search
      </Button>
    </form>
  );
};

export default LocationSearch;
