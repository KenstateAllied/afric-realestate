// Run from the project root: node add-tenant.js
const fs = require("fs");
const pending = [];

function edit(file, marker, steps) {
  let s = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  if (s.includes(marker)) return console.log("Already done:", file);
  for (const [find, replace] of steps) {
    if (find && !s.includes(find)) throw new Error(`Could not find "${find}" in ${file}. Nothing was changed.`);
    s = find ? s.replace(find, () => replace) : s + replace;
  }
  pending.push([file, s]);
}

edit("server/src/controllers/leaseControllers.ts", "addTenantToProperty", [[null, `
export const addTenantToProperty = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const propertyId = Number(req.params.id);
    const email = String(req.body.email ?? "").trim();
    const startDate = new Date(req.body.startDate);
    const endDate = new Date(req.body.endDate);
    const rent = Number(req.body.rent);
    const fail = (code: number, message: string) => {
      res.status(code).json({ message });
    };

    if (!email || !(endDate > startDate) || !(rent > 0)) {
      return fail(400, "Enter an email, a valid date range and the rent");
    }
    const property = await prisma.property.findFirst({
      where: { id: propertyId, managerCognitoId: req.user?.id },
    });
    if (!property) return fail(404, "Property not found");

    const tenant = await prisma.tenant.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
    });
    if (!tenant) return fail(404, "No tenant account uses that email");

    const overlap = await prisma.lease.findFirst({
      where: {
        propertyId,
        tenantCognitoId: tenant.cognitoId,
        startDate: { lte: endDate },
        endDate: { gte: startDate },
      },
    });
    if (overlap) return fail(409, "This tenant already has a lease for those dates");

    const [lease] = await prisma.$transaction([
      prisma.lease.create({
        data: {
          propertyId,
          tenantCognitoId: tenant.cognitoId,
          startDate,
          endDate,
          rent,
          deposit: property.securityDeposit,
        },
      }),
      prisma.property.update({
        where: { id: propertyId },
        data: { tenants: { connect: { cognitoId: tenant.cognitoId } } },
      }),
    ]);
    res.status(201).json(lease);
  } catch (error: any) {
    res.status(500).json({ message: \`Error adding tenant: \${error.message}\` });
  }
};
`]]);

edit("server/src/routes/propertyRoutes.ts", "addTenantToProperty", [
  ["const router = express.Router();\n", 'const router = express.Router();\n\nrouter.post("/:id/tenants", authMiddleware(["manager"]), addTenantToProperty);\n'],
  ["import multer", 'import { addTenantToProperty } from "../controllers/leaseControllers";\nimport multer'],
]);

edit("client/src/state/api.ts", "addTenant:", [
  ["    createProperty: build.mutation", `    addTenant: build.mutation<
      Lease,
      { propertyId: number; email: string; startDate: string; endDate: string; rent: number }
    >({
      query: ({ propertyId, ...body }) => ({
        url: \`properties/\${propertyId}/tenants\`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Leases"],
      async onQueryStarted(_, { queryFulfilled }) {
        await withToast(queryFulfilled, {
          success: "Tenant added.",
          error: "Could not add the tenant. Check the email and dates.",
        });
      },
    }),

    createProperty: build.mutation`],
  ["  useCreatePropertyMutation,\n", "  useCreatePropertyMutation,\n  useAddTenantMutation,\n"],
]);

const page = "client/src/app/(dashboard)/managers/properties/[id]/page.tsx";
edit(page, "AddTenantForm", [
  ['import Header from "@/components/Header";\n', 'import Header from "@/components/Header";\nimport AddTenantForm from "./AddTenantForm";\n'],
  ['      <div className="w-full space-y-6">', '      <AddTenantForm propertyId={propertyId} />\n\n      <div className="w-full space-y-6">'],
]);

const form = `"use client";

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
`;

for (const [file, s] of pending) {
  fs.writeFileSync(file, s);
  console.log("Updated:", file);
}
const formFile = page.replace("page.tsx", "AddTenantForm.tsx");
if (!fs.existsSync(formFile)) fs.writeFileSync(formFile, form);
console.log("Done");