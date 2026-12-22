import { Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const getLeases = async (req: Request, res: Response): Promise<void> => {
  try {
    const leases = await prisma.lease.findMany({
      include: {
        tenant: true,
        property: true,
      },
    });
    res.json(leases);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error retrieving leases: ${error.message}` });
  }
};

export const getLeasePayments = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const payments = await prisma.payment.findMany({
      where: { leaseId: Number(id) },
    });
    res.json(payments);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error retrieving lease payments: ${error.message}` });
  }
};
export const getPropertyLeases = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const leases = await prisma.lease.findMany({
      where: {
        propertyId: Number(req.params.id),
        property: { managerCognitoId: req.user?.id },
      },
      include: { tenant: true },
    });
    res.json(leases);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error retrieving leases: ${error.message}` });
  }
};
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
    res.status(500).json({ message: `Error adding tenant: ${error.message}` });
  }
};
