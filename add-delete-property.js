// Run from the project root: node add-delete-property.js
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

edit("server/src/controllers/propertyControllers.ts", "deleteProperty", [[null, `
export const deleteProperty = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    const property = await prisma.property.findFirst({
      where: { id, managerCognitoId: req.user?.id },
      include: { _count: { select: { leases: true } } },
    });

    if (!property) {
      res.status(404).json({ message: "Property not found" });
      return;
    }
    if (property._count.leases > 0) {
      res.status(409).json({ message: "This property has leases, so it can't be deleted" });
      return;
    }

    await prisma.$transaction([
      prisma.application.deleteMany({ where: { propertyId: id } }),
      prisma.property.delete({ where: { id } }),
    ]);
    res.status(200).json({ id });
  } catch (error: any) {
    res.status(500).json({ message: \`Error deleting property: \${error.message}\` });
  }
};
`]]);

edit("server/src/routes/propertyRoutes.ts", "deleteProperty", [
  ["export default router;", 'router.delete("/:id", authMiddleware(["manager"]), deleteProperty);\n\nexport default router;'],
  ["  createProperty,\n", "  createProperty,\n  deleteProperty,\n"],
]);

edit("client/src/state/api.ts", "deleteProperty", [
  ["    createProperty: build.mutation", `    deleteProperty: build.mutation<{ id: number }, number>({
      query: (id) => ({ url: \`properties/\${id}\`, method: "DELETE" }),
      invalidatesTags: ["Properties", "Managers", "Applications"],
      async onQueryStarted(_, { queryFulfilled }) {
        await withToast(queryFulfilled, {
          success: "Property deleted.",
          error: "Could not delete the property. It may have leases.",
        });
      },
    }),

    createProperty: build.mutation`],
  ["  useCreatePropertyMutation,\n", "  useCreatePropertyMutation,\n  useDeletePropertyMutation,\n"],
]);

edit("client/src/app/(dashboard)/managers/properties/[id]/page.tsx", "useDeletePropertyMutation", [
  ["  useGetPaymentsQuery,\n", "  useDeletePropertyMutation,\n  useGetPaymentsQuery,\n"],
  ["useParams }", "useParams, useRouter }"],
  ["  const propertyId = Number(id);\n", `  const propertyId = Number(id);
  const router = useRouter();
  const [deleteProperty, { isLoading: deleting }] = useDeletePropertyMutation();

  const handleDelete = async () => {
    if (!window.confirm("Delete this property and its applications? This cannot be undone.")) return;
    const result = await deleteProperty(propertyId);
    if (!result.error) router.push("/managers/properties");
  };
`],
  ["      <Header\n", `      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        className="float-right bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50"
      >
        {deleting ? "Deleting..." : "Delete Property"}
      </button>

      <Header
`],
]);

for (const [file, s] of pending) {
  fs.writeFileSync(file, s);
  console.log("Updated:", file);
}
