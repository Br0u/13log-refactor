import React from "react";
import SiteAtmosphere from "../components/SiteAtmosphere";

export default function AdminLayout({ children }) {
  return (
    <>
      <SiteAtmosphere scene="paper" placement="admin" />
      {children}
    </>
  );
}
