"use client";

import Card from "@/components/Card";
import Header from "@/components/Header";
import Loading from "@/components/Loading";
import { Button } from "@/components/ui/button";
import {
  useDeletePropertyMutation,
  useGetAuthUserQuery,
  useGetManagerPropertiesQuery,
} from "@/state/api";
import { Trash2 } from "lucide-react";
import React from "react";
import { toast } from "sonner";

function getErrorMessage(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("data" in error)) {
    return null;
  }

  const data = error.data;
  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return null;
}

const Properties = () => {
  const { data: authUser } = useGetAuthUserQuery();
  const [deleteProperty, { isLoading: isDeleting }] =
    useDeletePropertyMutation();
  const {
    data: managerProperties,
    isLoading,
    error,
  } = useGetManagerPropertiesQuery(authUser?.authInfo.userId || "", {
    skip: !authUser?.authInfo.userId,
  });

  if (isLoading) return <Loading />;
  if (error) return <div>Error loading manager properties</div>;

  const handleDelete = async (propertyId: number, propertyName: string) => {
    if (
      !window.confirm(
        `Delete "${propertyName}" permanently? Properties with applications or leases cannot be deleted.`
      )
    ) {
      return;
    }

    try {
      await deleteProperty(propertyId).unwrap();
      toast.success("Property deleted.");
    } catch (deleteError) {
      toast.error(
        getErrorMessage(deleteError) || "Failed to delete property."
      );
    }
  };

  return (
    <div className="dashboard-container">
      <Header
        title="My Properties"
        subtitle="View and manage your property listings"
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {managerProperties?.map((property) => (
          <div key={property.id}>
            <Card
              property={property}
              isFavorite={false}
              onFavoriteToggle={() => {}}
              showFavoriteButton={false}
              propertyLink={`/managers/properties/${property.id}`}
            />
            <Button
              type="button"
              variant="destructive"
              className="w-full"
              disabled={isDeleting}
              onClick={() => handleDelete(property.id, property.name)}
            >
              <Trash2 aria-hidden="true" />
              Delete property
            </Button>
          </div>
        ))}
      </div>
      {(!managerProperties || managerProperties.length === 0) && (
        <p>You don&lsquo;t manage any properties</p>
      )}
    </div>
  );
};

export default Properties;
