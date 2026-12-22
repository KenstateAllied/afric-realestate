// Run from the project root, after add-rent-form.js: node add-location-search.js
const fs = require("fs");
const pending = [];
const app = "client/src/app/(nondashboard)";

function edit(file, marker, steps) {
  let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (marker.test(s)) return console.log("Already done:", file);
  for (const [find, replace] of steps) {
    if (!find.test(s)) throw new Error(`Could not find ${find} in ${file}. Nothing was changed.`);
    s = s.replace(find, replace);
  }
  pending.push([file, s]);
}

edit("server/src/controllers/propertyControllers.ts", /req\.query\.county/, [
  [/let whereConditions: Prisma\.Sql\[\] = \[\];/, `let whereConditions: Prisma.Sql[] = [];

    const county = String(req.query.county ?? "").trim();
    const city = String(req.query.city ?? "").trim();
    const suburb = String(req.query.suburb ?? "").trim();
    if (county) whereConditions.push(Prisma.sql\`l.state ILIKE \${\`%\${county}%\`}\`);
    if (city) whereConditions.push(Prisma.sql\`l.city ILIKE \${\`%\${city}%\`}\`);
    if (suburb) {
      const like = \`%\${suburb}%\`;
      whereConditions.push(Prisma.sql\`(p.suburb ILIKE \${like} OR l.address ILIKE \${like})\`);
    }`],
]);

edit("client/src/state/index.ts", /county: string/, [
  [/  location: string;\n/, "  location: string;\n  county: string;\n  city: string;\n  suburb: string;\n"],
  [/location: "Los Angeles",/, 'location: "",\n    county: "",\n    city: "",\n    suburb: "",'],
  [/coordinates: \[-118\.25, 34\.05\],/, "coordinates: [36.82, -1.29],"],
]);

// Search by the typed names, not by distance from a map point
edit("client/src/state/api.ts", /county: filters\.county/, [
  [/location: filters\.location,\n/, "county: filters.county,\n          city: filters.city,\n          suburb: filters.suburb,\n"],
  [/ *latitude: filters\.coordinates\?\.\[1\],\n *longitude: filters\.coordinates\?\.\[0\],\n/, ""],
]);

edit(`${app}/landing/HeroSection.tsx`, /components\/LocationSearch/, [
  [/  const dispatch = useDispatch\(\);[\s\S]*?\n  return \(/, "  return ("],
  [/          <div className="flex justify-center">\s*<Input[\s\S]*?<\/Button>\s*<\/div>/, '          <div className="flex justify-center">\n            <LocationSearch />\n          </div>'],
  [/import React, \{ useState \} from "react";[\s\S]*?\nconst HeroSection/, 'import React from "react";\nimport { motion } from "framer-motion";\nimport LocationSearch from "@/components/LocationSearch";\n\nconst HeroSection'],
]);

edit(`${app}/search/FiltersBar.tsx`, /LocationSearch \/>/, [
  [/\{\/\* Search Location \*\/\}[\s\S]*?(?=\{\/\* Price Range \*\/\})/, "{/* Search Location */}\n        <LocationSearch />\n\n        "],
  [/  const handleLocationSearch = async[\s\S]*?\n  \};\n\n/, ""],
  [/  const \[searchInput, setSearchInput\] = useState\(filters\.location\);\n/, ""],
  [/import React, \{ useState \} from "react";/, 'import React from "react";\nimport LocationSearch from "@/components/LocationSearch";'],
  [/Grid, List, Search \}/, "Grid, List }"],
  [/import \{ Input \} from "@\/components\/ui\/input";\n/, ""],
]);

edit(`${app}/search/FiltersFull.tsx`, /Location is searched from the top bar/, [
  [/  const handleLocationSearch = async[\s\S]*?\n  \};\n\n/, ""],
  [/\{\/\* Location \*\/\}[\s\S]*?(?=\{\/\* Property Type \*\/\})/, "{/* Location is searched from the top bar */}\n\n        "],
]);

edit(`${app}/search/Listings.tsx`, /filters\.suburb/, [
  [/Places in \{filters\.location\}/, 'Places in {[filters.suburb, filters.city, filters.county].filter(Boolean).join(", ") || "all areas"}'],
]);

const component = `"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setFilters } from "@/state";
import { useAppDispatch, useAppSelector } from "@/state/redux";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

const fields = [
  ["county", "County"],
  ["city", "City"],
  ["suburb", "Suburb"],
] as const;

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
          \`https://api.mapbox.com/geocoding/v5/mapbox.places/\${encodeURIComponent(place)}.json?country=ke&access_token=\${process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN}\`
        );
        const data = await response.json();
        if (data.features?.length) coordinates = data.features[0].center;
      } catch (error) {
        console.error("Error finding location:", error);
      }
    }

    dispatch(setFilters({ ...search, coordinates }));
    const params = new URLSearchParams({ ...search, coordinates: coordinates.join(",") });
    router.push(\`/search?\${params}\`);
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-1">
      {fields.map(([name, label]) => (
        <Input
          key={name}
          aria-label={label}
          placeholder={label}
          value={values[name]}
          onChange={(e) => setValues({ ...values, [name]: e.target.value })}
          className="w-36 bg-white text-black"
        />
      ))}
      <Button type="submit" className="bg-secondary-500 text-white hover:bg-secondary-600">
        Search
      </Button>
    </form>
  );
};

export default LocationSearch;
`;

for (const [file, s] of pending) {
  fs.writeFileSync(file, s);
  console.log("Updated:", file);
}
const file = "client/src/components/LocationSearch.tsx";
if (!fs.existsSync(file)) fs.writeFileSync(file, component);
console.log("Done");