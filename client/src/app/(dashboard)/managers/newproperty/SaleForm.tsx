"use client";

import LocationSelect from "@/components/LocationSelect";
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
      name: `${type} for sale in ${city}`,
      description: `${type} for sale in ${city}, ${county}`,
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
        <LocationSelect required suburb={false} />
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
