"use client";

import { useAddTenantMutation } from "@/state/api";
import React, { useState } from "react";

const empty = { email: "", startDate: "", endDate: "", rent: "" };

const AddTenantForm = ({ propertyId }: { propertyId: number }) => {
  const [values, setValues] = useState(empty);
  const [addTenant, { isLoading }] = useAddTenantMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await addTenant({ ...values, propertyId, rent: Number(values.rent) });
    if (!result.error) setValues(empty);
  };

  const fields = [
    ["email", "Tenant email", "email"],
    ["startDate", "Lease start", "date"],
    ["endDate", "Lease end", "date"],
    ["rent", "Monthly rent", "number"],
  ] as const;

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3 bg-white rounded-xl shadow-md p-6">
      {fields.map(([name, label, type]) => (
        <label key={name} className="flex flex-col text-sm">
          {label}
          <input
            type={type}
            required
            min={type === "number" ? 1 : undefined}
            value={values[name]}
            onChange={(e) => setValues({ ...values, [name]: e.target.value })}
            className="border border-gray-300 rounded-md p-2"
          />
        </label>
      ))}
      <button
        type="submit"
        disabled={isLoading}
        className="bg-primary-700 text-white py-2 px-4 rounded-md disabled:opacity-50"
      >
        {isLoading ? "Adding..." : "Add Tenant"}
      </button>
    </form>
  );
};

export default AddTenantForm;
