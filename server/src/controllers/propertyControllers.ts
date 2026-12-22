import { v2 as cloudinary } from "cloudinary";
import { Request, Response } from "express";
import { PrismaClient, Prisma } from "@prisma/client";
import { wktToGeoJSON } from "@terraformer/wkt";
import { Location } from "@prisma/client";
import axios from "axios";

// The SDK reads its credentials from the CLOUDINARY_URL environment variable
function uploadToCloudinary(buffer: Buffer): Promise<string> {
  cloudinary.config(true); // re-read env, loaded by dotenv after imports
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: "properties" }, (error, result) => {
        if (error || !result) return reject(error);
        resolve(result.secure_url);
      })
      .end(buffer);
  });
}

const prisma = new PrismaClient();


export const getProperties = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      favoriteIds,
      priceMin,
      priceMax,
      beds,
      baths,
      propertyType,
      squareFeetMin,
      squareFeetMax,
      amenities,
      availableFrom,
      latitude,
      longitude,
    } = req.query;

    let whereConditions: Prisma.Sql[] = [];

    const county = String(req.query.county ?? "").trim();
    const city = String(req.query.city ?? "").trim();
    const suburb = String(req.query.suburb ?? "").trim();
    if (county) whereConditions.push(Prisma.sql`l.state ILIKE ${`%${county}%`}`);
    if (city) whereConditions.push(Prisma.sql`l.city ILIKE ${`%${city}%`}`);
    if (suburb) {
      const like = `%${suburb}%`;
      whereConditions.push(Prisma.sql`(p.suburb ILIKE ${like} OR l.address ILIKE ${like})`);
    }

    if (favoriteIds) {
      const favoriteIdsArray = (favoriteIds as string).split(",").map(Number);
      whereConditions.push(
        Prisma.sql`p.id IN (${Prisma.join(favoriteIdsArray)})`
      );
    }

    if (priceMin) {
      whereConditions.push(
        Prisma.sql`p."pricePerMonth" >= ${Number(priceMin)}`
      );
    }

    if (priceMax) {
      whereConditions.push(
        Prisma.sql`p."pricePerMonth" <= ${Number(priceMax)}`
      );
    }

    if (beds && beds !== "any") {
      whereConditions.push(Prisma.sql`p.beds >= ${Number(beds)}`);
    }

    if (baths && baths !== "any") {
      whereConditions.push(Prisma.sql`p.baths >= ${Number(baths)}`);
    }

    if (squareFeetMin) {
      whereConditions.push(
        Prisma.sql`p."squareFeet" >= ${Number(squareFeetMin)}`
      );
    }

    if (squareFeetMax) {
      whereConditions.push(
        Prisma.sql`p."squareFeet" <= ${Number(squareFeetMax)}`
      );
    }

    if (propertyType && propertyType !== "any") {
      whereConditions.push(
        Prisma.sql`p."propertyType" = ${propertyType}::"PropertyType"`
      );
    }

    if (amenities && amenities !== "any") {
      const amenitiesArray = (amenities as string).split(",");
      whereConditions.push(Prisma.sql`p.amenities @> ${amenitiesArray}`);
    }

    if (availableFrom && availableFrom !== "any") {
      const availableFromDate =
        typeof availableFrom === "string" ? availableFrom : null;
      if (availableFromDate) {
        const date = new Date(availableFromDate);
        if (!isNaN(date.getTime())) {
          whereConditions.push(
            Prisma.sql`EXISTS (
              SELECT 1 FROM "Lease" l 
              WHERE l."propertyId" = p.id 
              AND l."startDate" <= ${date.toISOString()}
            )`
          );
        }
      }
    }

    if (latitude && longitude) {
      const lat = parseFloat(latitude as string);
      const lng = parseFloat(longitude as string);
      const radiusInKilometers = 1000;
      const degrees = radiusInKilometers / 111; // Converts kilometers to degrees

      whereConditions.push(
        Prisma.sql`ST_DWithin(
          l.coordinates::geometry,
          ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326),
          ${degrees}
        )`
      );
    }

    const completeQuery = Prisma.sql`
      SELECT 
        p.*,
        json_build_object(
          'id', l.id,
          'address', l.address,
          'city', l.city,
          'state', l.state,
          'country', l.country,
          'postalCode', l."postalCode",
          'coordinates', json_build_object(
            'longitude', ST_X(l."coordinates"::geometry),
            'latitude', ST_Y(l."coordinates"::geometry)
          )
        ) as location
      FROM "Property" p
      JOIN "Location" l ON p."locationId" = l.id
      ${
        whereConditions.length > 0
          ? Prisma.sql`WHERE ${Prisma.join(whereConditions, " AND ")}`
          : Prisma.empty
      }
    `;

    const properties = await prisma.$queryRaw(completeQuery);

    res.json(properties);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: `Error retrieving properties: ${error.message}` });
  }
};

export const getProperty = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const property = await prisma.property.findUnique({
      where: { id: Number(id) },
      include: {
        location: true,
      },
    });

    if (property) {
      const coordinates: { coordinates: string }[] =
        await prisma.$queryRaw`SELECT ST_asText(coordinates) as coordinates from "Location" where id = ${property.location.id}`;

      const geoJSON: any = wktToGeoJSON(coordinates[0]?.coordinates || "");
      const longitude = geoJSON.coordinates[0];
      const latitude = geoJSON.coordinates[1];

      const propertyWithCoordinates = {
        ...property,
        location: {
          ...property.location,
          coordinates: {
            longitude,
            latitude,
          },
        },
      };
      res.json(propertyWithCoordinates);
    }
  } catch (err: any) {
    res
      .status(500)
      .json({ message: `Error retrieving property: ${err.message}` });
  }
};

export const createProperty = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const files = Array.isArray(req.files) ? req.files : [];
    const {
      address,
      city,
      state,
      country,
      postalCode,
      managerCognitoId,
      ...propertyData
    } = req.body;

    if (!req.user || managerCognitoId !== req.user.id) {
      res.status(403).json({ message: "Access denied" });
      return;
    }

    let photoUrls: (string | undefined)[] = [];

    if (files.length > 0 && !process.env.CLOUDINARY_URL) {
      console.warn(
        "Photo uploads are not configured; creating the property without photos."
      );
    } else if (files.length > 0) {
      photoUrls = await Promise.all(
        files.map(async (file) => {
          try {
            return await uploadToCloudinary(file.buffer);
          } catch (uploadError: any) {
            console.warn(
              `Failed to upload ${file.originalname}; continuing without it.`,
              uploadError?.message ?? uploadError
            );
            return undefined;
          }
        })
      );
    }

    const uploadedPhotoUrls = photoUrls.filter(
      (photoUrl): photoUrl is string => typeof photoUrl === "string"
    );

    let longitude = 0;
    let latitude = 0;

    try {
      const geocodingUrl = `https://nominatim.openstreetmap.org/search?${new URLSearchParams(
        {
          street: address,
          city,
          country,
          postalcode: postalCode,
          format: "json",
          limit: "1",
        }
      ).toString()}`;
      const geocodingResponse = await axios.get(geocodingUrl, {
        timeout: 5000,
        headers: {
          "User-Agent":
            "RealEstateApp (justsomedummyemail@gmail.com)",
        },
      });

      if (
        geocodingResponse.data[0]?.lon &&
        geocodingResponse.data[0]?.lat
      ) {
        longitude = parseFloat(geocodingResponse.data[0].lon);
        latitude = parseFloat(geocodingResponse.data[0].lat);
      }
    } catch (geocodingError) {
      console.warn(
        "Geocoding failed; creating the property without coordinates.",
        geocodingError instanceof Error
          ? geocodingError.message
          : geocodingError
      );
    }

    // create location
    const [location] = await prisma.$queryRaw<Location[]>`
      INSERT INTO "Location" (address, city, state, country, "postalCode", coordinates)
      VALUES (${address}, ${city}, ${state}, ${country}, ${postalCode}, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326))
      RETURNING id, address, city, state, country, "postalCode", ST_AsText(coordinates) as coordinates;
    `;

    // create property
    const newProperty = await prisma.property.create({
      data: {
        ...propertyData,
        photoUrls: uploadedPhotoUrls,
        locationId: location.id,
        managerCognitoId,
        amenities:
          typeof propertyData.amenities === "string"
            ? propertyData.amenities.split(",")
            : [],
        highlights:
          typeof propertyData.highlights === "string"
            ? propertyData.highlights.split(",")
            : [],
        salePrice: propertyData.salePrice ? parseFloat(propertyData.salePrice) : null,
        hasTitle: propertyData.hasTitle ? propertyData.hasTitle === "true" : null,
        isPetsAllowed: propertyData.isPetsAllowed === "true",
        isParkingIncluded: propertyData.isParkingIncluded === "true",
        pricePerMonth: parseFloat(propertyData.pricePerMonth),
        securityDeposit: parseFloat(propertyData.securityDeposit),
        applicationFee: parseFloat(propertyData.applicationFee),
        beds: parseInt(propertyData.beds),
        baths: parseFloat(propertyData.baths),
        squareFeet: parseInt(propertyData.squareFeet),
      },
      include: {
        location: true,
        manager: true,
      },
    });

    res.status(201).json(newProperty);
  } catch (err: any) {
    res
      .status(500)
      .json({ message: `Error creating property: ${err.message}` });
  }
};

export const deleteProperty = async (
  req: Request,
  res: Response
): Promise<void> => {
  const propertyId = Number(req.params.id);
  if (!Number.isSafeInteger(propertyId) || propertyId <= 0) {
    res.status(400).json({ message: "Invalid property ID." });
    return;
  }

  if (!req.user) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  const managerCognitoId = req.user.id;

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const property = await transaction.property.findUnique({
        where: { id: propertyId },
        select: {
          managerCognitoId: true,
          locationId: true,
          _count: {
            select: {
              applications: true,
              leases: true,
            },
          },
        },
      });

      if (!property) {
        return { status: 404, message: "Property not found." };
      }

      if (property.managerCognitoId !== managerCognitoId) {
        return { status: 403, message: "Access denied." };
      }

      if (property._count.applications > 0 || property._count.leases > 0) {
        return {
          status: 409,
          message:
            "This property cannot be deleted while it has applications or leases.",
        };
      }

      await transaction.property.delete({ where: { id: propertyId } });
      await transaction.location.deleteMany({
        where: {
          id: property.locationId,
          properties: { none: {} },
        },
      });

      return { status: 204 };
    });

    if (result.status === 204) {
      res.status(204).send();
      return;
    }

    res.status(result.status).json({ message: result.message });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      res.status(409).json({
        message:
          "This property cannot be deleted while it has applications or leases.",
      });
      return;
    }

    res.status(500).json({
      message: `Error deleting property: ${
        error instanceof Error ? error.message : "Unknown error"
      }`,
    });
  };
};