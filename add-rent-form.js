// Run from the project root, after add-sale-form.js: node add-rent-form.js
const fs = require("fs");
const pending = [];
const pageFile = "client/src/app/(dashboard)/managers/newproperty/page.tsx";

function edit(file, marker, steps) {
  let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (s.includes(marker)) return console.log("Already done:", file);
  for (const [find, replace] of steps) {
    if (!s.includes(find)) throw new Error(`Could not find "${find}" in ${file}. Nothing was changed.`);
    s = s.replace(find, () => replace);
  }
  pending.push([file, s]);
}

edit("server/prisma/schema.prisma", "ownerPhone", [
  ["model Property {", "model Property {\n  suburb     String?\n  ownerName  String?\n  ownerPhone String?"],
  ["enum PropertyType {", "enum PropertyType {\n  Bedsitter\n  SQ\n  OwnCompound"],
]);
edit(pageFile, "RentForm", [
  ['  if (form.watch("orientation") === "Sale") {', `  if (form.watch("orientation") === "Rent") {
    return <RentForm onOrientationChange={(value) => form.setValue("orientation", value)} />;
  }

  if (form.watch("orientation") === "Sale") {`],
  ['import SaleForm from "./SaleForm";\n', 'import SaleForm from "./SaleForm";\nimport RentForm from "./RentForm";\n'],
]);

const rentForm = `"use client";

import Header from "@/components/Header";
import { AmenityEnum, HighlightEnum } from "@/lib/constants";
import { useCreatePropertyMutation, useGetAuthUserQuery } from "@/state/api";
import { useRouter } from "next/navigation";
import React from "react";
import { toast } from "sonner";

const types = [
  ["Apartment", "Apartment"],
  ["Bedsitter", "Bedsitter"],
  ["SQ", "SQ"],
  ["OwnCompound", "Own Compound"],
];
const box = "border border-gray-300 rounded-md p-3 w-full";

const inputs = [
  ["county", "County", "text"],
  ["city", "City", "text"],
  ["suburb", "Suburb", "text"],
  ["ownerName", "Owner Name", "text"],
  ["ownerPhone", "Telephone", "tel"],
  ["pricePerMonth", "Monthly Rent (KSh)", "number"],
  ["securityDeposit", "Deposit (KSh)", "number"],
  ["beds", "Bedrooms", "number"],
  ["baths", "Bathrooms", "number"],
  ["squareFeet", "Size (square feet)", "number"],
];

const choices = [
  ["amenities", "Amenities", Object.keys(AmenityEnum)],
  ["highlights", "Highlights", Object.keys(HighlightEnum)],
] as const;

const RentForm = ({
  onOrientationChange,
}: {
  onOrientationChange: (value: "Sale" | "Lease") => void;
}) => {
  const router = useRouter();
  const { data: authUser } = useGetAuthUserQuery();
  const [createProperty, { isLoading }] = useCreatePropertyMutation();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!authUser?.authInfo.userId) return;

    const data = new FormData(e.currentTarget);
    const county = String(data.get("county"));
    const city = String(data.get("city"));
    const suburb = String(data.get("suburb"));
    const type = types.find(([value]) => value === data.get("propertyType"))?.[1];

    // Several ticked boxes are sent as one comma-separated value
    choices.forEach(([name]) => {
      const picked = data.getAll(name).join(",");
      data.delete(name);
      if (picked) data.set(name, picked);
    });

    const automatic = {
      orientation: "Rent",
      managerCognitoId: authUser.authInfo.userId,
      name: \`\${type} for rent in \${suburb}\`,
      description: \`\${type} for rent in \${suburb}, \${city}\`,
      address: suburb,
      state: county,
      country: "Kenya",
      postalCode: "",
      applicationFee: "0",
      isPetsAllowed: String(data.has("isPetsAllowed")),
      isParkingIncluded: String(data.has("isParkingIncluded")),
    };
    Object.entries(automatic).forEach(([key, value]) => data.set(key, value));

    const result = await createProperty(data);
    if (result.data) {
      toast.success("Property listed for rent.");
      router.push("/managers/properties");
    } else {
      toast.error("Failed to create property.");
    }
  };

  return (
    <div className="dashboard-container">
      <Header title="Add New Property" subtitle="List a property for rent" />
      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 space-y-4">
        <label className="block">
          Property Orientation
          <select
            className={box}
            value="Rent"
            onChange={(e) => onOrientationChange(e.target.value as "Sale" | "Lease")}
          >
            <option>Rent</option>
            <option>Sale</option>
            <option>Lease</option>
          </select>
        </label>
        <label className="block">
          Property Type
          <select name="propertyType" required className={box}>
            {types.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        {inputs.map(([name, label, type]) => (
          <label key={name} className="block">
            {label}
            <input name={name} type={type} required min={type === "number" ? 0 : undefined} className={box} />
          </label>
        ))}
        <label className="block">
          <input type="checkbox" name="isPetsAllowed" /> Pets allowed
        </label>
        <label className="block">
          <input type="checkbox" name="isParkingIncluded" /> Parking included
        </label>
        {choices.map(([name, label, options]) => (
          <fieldset key={name} className="flex flex-wrap gap-4">
            <legend className="font-semibold">{label}</legend>
            {options.map((option) => (
              <label key={option}>
                <input type="checkbox" name={name} value={option} /> {option}
              </label>
            ))}
          </fieldset>
        ))}
        <label className="block">
          Photos
          <input name="photos" type="file" accept="image/*" multiple className={box} />
        </label>
        <button
          type="submit"
          disabled={isLoading}
          className="bg-primary-700 text-white py-3 px-6 rounded-md disabled:opacity-50"
        >
          {isLoading ? "Saving..." : "Create Property"}
        </button>
      </form>
    </div>
  );
};

export default RentForm;
`;

for (const [file, s] of pending) {
  fs.writeFileSync(file, s);
  console.log("Updated:", file);
}
const formFile = pageFile.replace("page.tsx", "RentForm.tsx");
if (!fs.existsSync(formFile)) fs.writeFileSync(formFile, rentForm);

fs.writeFileSync("server/prisma/add-rent.sql", `ALTER TYPE "PropertyType" ADD VALUE IF NOT EXISTS 'Bedsitter';
ALTER TYPE "PropertyType" ADD VALUE IF NOT EXISTS 'SQ';
ALTER TYPE "PropertyType" ADD VALUE IF NOT EXISTS 'OwnCompound';
ALTER TABLE "Property"
  ADD COLUMN IF NOT EXISTS "suburb" TEXT,
  ADD COLUMN IF NOT EXISTS "ownerName" TEXT,
  ADD COLUMN IF NOT EXISTS "ownerPhone" TEXT;
`);
console.log("Done. Now update the database.");