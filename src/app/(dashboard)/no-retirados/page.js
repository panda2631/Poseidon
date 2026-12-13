"use client";

import React, { Suspense } from "react";
import GeneralLayout from "@/layouts/GeneralLayout";
import NoRetiradosView from "@/views/NoRetiradosView";
import LoadingScreen from "@/components/LoadingScreen";

export default function Page() {
  return (
    <GeneralLayout>
      <Suspense fallback={<LoadingScreen />}>
        <NoRetiradosView routeParams={{}} />
      </Suspense>
    </GeneralLayout>
  );
}
