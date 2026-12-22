"use client";

import { locations } from "@/lib/kenyaLocations";
import React, { useState } from "react";

export type Place = { county: string; city: string; suburb: string };

const sorted = (list: string[]) => [...list].sort((a, b) => a.localeCompare(b));

type Props = {
  value?: Place;
  onChange?: (place: Place) => void;
  required?: boolean;
  suburb?: boolean;
};

const LocationSelect = ({ value, onChange, required, suburb = true }: Props) => {
  const [own, setOwn] = useState<Place>({ county: "", city: "", suburb: "" });
  const place = value ?? own;
  const update = onChange ?? setOwn;

  const towns = locations[place.county] ?? {};
  const fields = [
    { name: "county", label: "County", options: sorted(Object.keys(locations)) },
    { name: "city", label: "City", options: sorted(Object.keys(towns)) },
    {
      name: "suburb",
      label: "Suburb",
      options: place.city ? sorted(towns[place.city] ?? []) : [],
    },
  ].slice(0, suburb ? 3 : 2);

  // Changing a level clears the ones below it
  const pick = (name: string, picked: string) => {
    if (name === "county") update({ county: picked, city: "", suburb: "" });
    else if (name === "city") update({ ...place, city: picked, suburb: "" });
    else update({ ...place, suburb: picked });
  };

  return (
    <>
      {fields.map(({ name, label, options }) => (
        <label key={name} className="block">
          {value ? null : label}
          <select
            name={name}
            aria-label={label}
            required={required}
            disabled={!options.length}
            value={place[name as keyof Place]}
            onChange={(e) => pick(name, e.target.value)}
            className="border border-gray-300 rounded-md p-2 w-full bg-white text-black disabled:opacity-60"
          >
            <option value="">{value ? "Any " + label.toLowerCase() : "Select " + label.toLowerCase()}</option>
            {options.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
      ))}
    </>
  );
};

export default LocationSelect;
