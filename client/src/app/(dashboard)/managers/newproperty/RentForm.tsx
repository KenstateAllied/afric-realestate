"use client";

import LocationSelect from "@/components/LocationSelect";
import Header from "@/components/Header";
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
  ["ownerName", "Owner Name", "text"],
  ["ownerPhone", "Telephone", "tel"],
  ["pricePerMonth", "Monthly Rent (KSh)", "number"],
  ["securityDeposit", "Deposit (KSh)", "number"],
  ["beds", "Bedrooms", "number"],
  ["baths", "Bathrooms", "number"],
  ["squareFeet", "Size (square feet)", "number"],
];

const amenities = [
  ["Kitchen", "Kitchen"],
  ["WalkInClosets", "Walk-in Closets"],
  ["WiFi", "WiFi"],
  ["Parking", "Parking"],
];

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

    // Ticked amenities are sent as one comma-separated value
    const picked = data.getAll("amenities").join(",");
    data.delete("amenities");
    if (picked) data.set("amenities", picked);

    const automatic = {
      orientation: "Rent",
      managerCognitoId: authUser.authInfo.userId,
      name: `${type} for rent in ${suburb}`,
      description: `${type} for rent in ${suburb}, ${city}`,
      address: suburb,
      state: county,
      country: "Kenya",
      postalCode: "",
      applicationFee: "0",
      isPetsAllowed: String(data.has("isPetsAllowed")),
      isParkingIncluded: String(picked.includes("Parking")),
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
        <LocationSelect required />
        {inputs.map(([name, label, type]) => (
          <label key={name} className="block">
            {label}
            <input name={name} type={type} required min={type === "number" ? 0 : undefined} className={box} />
          </label>
        ))}
        <label className="block">
          <input type="checkbox" name="isPetsAllowed" /> Pets allowed
        </label>
        <fieldset className="flex flex-wrap gap-4">
          <legend className="font-semibold">Amenities</legend>
          {amenities.map(([value, label]) => (
            <label key={value}>
              <input type="checkbox" name="amenities" value={value} /> {label}
            </label>
          ))}
        </fieldset>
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
