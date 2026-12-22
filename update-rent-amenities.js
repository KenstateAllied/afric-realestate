// Run from the project root, after add-rent-form.js: node update-rent-amenities.js
const fs = require("fs");
const pending = [];

function edit(file, marker, steps) {
  let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (marker.test(s)) return console.log("Already done:", file);
  for (const [find, replace] of steps) {
    if (!find.test(s)) throw new Error(`Could not find ${find} in ${file}. Nothing was changed.`);
    s = s.replace(find, replace);
  }
  pending.push([file, s]);
}

edit("server/prisma/schema.prisma", /^\s+Kitchen$/m, [
  [/enum Amenity \{/, "enum Amenity {\n  Kitchen"],
]);
edit("client/src/lib/constants.ts", /Kitchen = "Kitchen"/, [
  [/export enum AmenityEnum \{/, 'export enum AmenityEnum {\n  Kitchen = "Kitchen",'],
  [/(export const AmenityIcons[^\n]*\{)/, "$1\n  Kitchen: Home,"],
]);
edit("client/src/app/(dashboard)/managers/newproperty/RentForm.tsx", /"Walk-in Closets"/, [
  [/import \{ AmenityEnum, HighlightEnum \}[^\n]*\n/, ""],
  [/const choices = \[[\s\S]*?\] as const;/, `const amenities = [
  ["Kitchen", "Kitchen"],
  ["WalkInClosets", "Walk-in Closets"],
  ["WiFi", "WiFi"],
  ["Parking", "Parking"],
];`],
  [/    \/\/ Several ticked boxes[\s\S]*?\n    \}\);\n/, `    // Ticked amenities are sent as one comma-separated value
    const picked = data.getAll("amenities").join(",");
    data.delete("amenities");
    if (picked) data.set("amenities", picked);
`],
  [/isParkingIncluded: String\(data\.has\("isParkingIncluded"\)\),/, 'isParkingIncluded: String(picked.includes("Parking")),'],
  [/ *<label className="block">\s*<input type="checkbox" name="isParkingIncluded" \/>[^\n]*\n *<\/label>\n/, ""],
  [/ *\{choices\.map\([\s\S]*?<\/fieldset>\s*\)\)\}/, `        <fieldset className="flex flex-wrap gap-4">
          <legend className="font-semibold">Amenities</legend>
          {amenities.map(([value, label]) => (
            <label key={value}>
              <input type="checkbox" name="amenities" value={value} /> {label}
            </label>
          ))}
        </fieldset>`],
]);

for (const [file, s] of pending) {
  fs.writeFileSync(file, s);
  console.log("Updated:", file);
}
fs.writeFileSync("server/prisma/add-kitchen.sql", `ALTER TYPE "Amenity" ADD VALUE IF NOT EXISTS 'Kitchen';\n`);
console.log("Done. Now update the database.");