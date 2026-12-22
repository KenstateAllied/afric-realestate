// Run from the project root, after add-orientation.js: node add-sale-form.js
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

edit("server/prisma/schema.prisma", "salePrice", [
  ["model Property {", "model Property {\n  salePrice Float?\n  hasTitle  Boolean?"],
  ["enum PropertyType {", "enum PropertyType {\n  Plot\n  Land\n  House\n  Commercial"],
]);
edit("server/src/controllers/propertyControllers.ts", "salePrice", [
  ["        isPetsAllowed: propertyData.isPetsAllowed", `        salePrice: propertyData.salePrice ? parseFloat(propertyData.salePrice) : null,
        hasTitle: propertyData.hasTitle ? propertyData.hasTitle === "true" : null,
        isPetsAllowed: propertyData.isPetsAllowed`],
]);
edit(pageFile, "SaleForm", [
  ["const form = useForm<PropertyFormData>", "const form = useForm<PropertyFormData>"],
  ["  return (\n    <div className=\"dashboard-container\">", `  if (form.watch("orientation") === "Sale") {
    return <SaleForm onOrientationChange={(value) => form.setValue("orientation", value)} />;
  }

  return (
    <div className="dashboard-container">`],
  ["\nconst ", '\nimport SaleForm from "./SaleForm";\n\nconst '],
]);

const saleForm = `"use client";

import Header from "@/components/Header";
import { useCreatePropertyMutation, useGetAuthUserQuery } from "@/state/api";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";

const types = ["Plot", "Land", "House", "Apartment", "Commercial"];
const box = "border border-gray-300 rounded-md p-3 w-full";

const SaleForm = ({
  onOrientationChange,
}: {
  onOrientationChange: (value: "Rent" | "Lease") => void;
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
    const type = String(data.get("propertyType"));

    // The database requires these, so they are filled in automatically
    const automatic = {
      orientation: "Sale",
      managerCognitoId: authUser.authInfo.userId,
      name: \`\${type} for sale in \${city}\`,
      description: \`\${type} for sale in \${city}, \${county}\`,
      address: city,
      state: county,
      country: "Kenya",
      postalCode: "",
      pricePerMonth: "0",
      securityDeposit: "0",
      applicationFee: "0",
      beds: "0",
      baths: "0",
      squareFeet: "0",
      isPetsAllowed: "false",
      isParkingIncluded: "false",
    };
    Object.entries(automatic).forEach(([key, value]) => data.set(key, value));

    const result = await createProperty(data);
    if (result.data) {
      toast.success("Property listed for sale.");
      router.push("/managers/properties");
    } else {
      toast.error("Failed to create property.");
    }
  };

  return (
    <div className="dashboard-container">
      <Header title="Add New Property" subtitle="List a property for sale" />
      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 space-y-4">
        <label className="block">
          Property Orientation
          <select
            className={box}
            value="Sale"
            onChange={(e) => onOrientationChange(e.target.value as "Rent" | "Lease")}
          >
            <option>Sale</option>
            <option>Rent</option>
            <option>Lease</option>
          </select>
        </label>
        <label className="block">
          County
          <input name="county" required className={box} />
        </label>
        <label className="block">
          City
          <input name="city" required className={box} />
        </label>
        <label className="block">
          Property Type
          <select name="propertyType" required className={box}>
            {types.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        <label className="block">
          Has a title?
          <select name="hasTitle" required defaultValue="" className={box}>
            <option value="" disabled>Select</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </label>
        <label className="block">
          Price (KSh)
          <input name="salePrice" type="number" min="1" required className={box} />
        </label>
        <label className="block">
          Photos (optional)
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

export default SaleForm;
`;

for (const [file, s] of pending) {
  fs.writeFileSync(file, s);
  console.log("Updated:", file);
}
const formFile = pageFile.replace("page.tsx", "SaleForm.tsx");
if (!fs.existsSync(formFile)) fs.writeFileSync(formFile, saleForm);

fs.writeFileSync("server/prisma/add-sale.sql", `ALTER TYPE "PropertyType" ADD VALUE IF NOT EXISTS 'Plot';
ALTER TYPE "PropertyType" ADD VALUE IF NOT EXISTS 'Land';
ALTER TYPE "PropertyType" ADD VALUE IF NOT EXISTS 'House';
ALTER TYPE "PropertyType" ADD VALUE IF NOT EXISTS 'Commercial';
ALTER TABLE "Property"
  ADD COLUMN IF NOT EXISTS "salePrice" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "hasTitle" BOOLEAN;
`);
console.log("Done. Now update the database.");