import React from "react";
import Navbar from "../features/navigation/components/Navbar";
import { ManageCatalog } from "../features/admin/components/ManageCatalog";

export const ManageCatalogPage = () => {
  return (
    <>
      <Navbar />
      <ManageCatalog />
    </>
  );
};
