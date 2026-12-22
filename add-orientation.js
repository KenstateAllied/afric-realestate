// Run from the project root: node add-orientation.js
const fs = require("fs");
const pending = [];

function edit(file, marker, steps) {
  let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (s.includes(marker)) return console.log("Already done:", file);
  for (const [find, replace] of steps) {
    if (!s.includes(find)) throw new Error(`Could not find "${find}" in ${file}. Nothing was changed.`);
    s = s.replace(find, () => replace);
  }
  pending.push([file, s]);
}

edit("server/prisma/schema.prisma", "PropertyOrientation", [
  ["model Property {", "enum PropertyOrientation {\n  Sale\n  Rent\n  Lease\n}\n\nmodel Property {\n  orientation PropertyOrientation @default(Rent)"],
]);
edit("client/src/lib/schemas.ts", "orientation:", [
  ["export const propertySchema = z.object({\n", 'export const propertySchema = z.object({\n  orientation: z.enum(["Sale", "Rent", "Lease"]),\n'],
]);
edit("client/src/app/(dashboard)/managers/newproperty/page.tsx", 'name="orientation"', [
  ["    defaultValues: {\n", '    defaultValues: {\n      orientation: "Rent",\n'],
  ['<CustomFormField name="name" label="Property Name" />', `<CustomFormField
                  name="orientation"
                  label="Property Orientation"
                  type="select"
                  options={["Sale", "Rent", "Lease"].map((value) => ({
                    value,
                    label: value,
                  }))}
                />
                <CustomFormField name="name" label="Property Name" />`],
]);

for (const [file, s] of pending) {
  fs.writeFileSync(file, s);
  console.log("Updated:", file);
}

fs.writeFileSync("server/prisma/add-orientation.sql", `DO $$ BEGIN
  CREATE TYPE "PropertyOrientation" AS ENUM ('Sale', 'Rent', 'Lease');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "Property"
  ADD COLUMN IF NOT EXISTS "orientation" "PropertyOrientation" NOT NULL DEFAULT 'Rent';
`);
console.log("Done. Now update the database.");