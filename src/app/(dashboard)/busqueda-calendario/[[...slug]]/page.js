"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import GeneralLayout from "@/layouts/GeneralLayout";
import CalendarioDespachosView from "@/views/CalendarioDespachosView";
import LoadingScreen from "@/components/LoadingScreen";

function Inner() {
  const params = useParams() || {};
  const slug = Array.isArray(params.slug) ? params.slug : (params.slug ? [params.slug] : []);
  let routeParams = {};
  if (slug[1] === "totales") {
    routeParams = { calendario: slug[0], manifiesto: slug[2], nombre_nave: slug[3], nombre_aduana: slug[4] };
  } else {
    routeParams = { calendario: slug[0], filtro_entregados: slug[1], manifiesto: slug[2], nombre_nave: slug[3], nombre_aduana: slug[4], filtro_din: slug[5] };
  }
  return <CalendarioDespachosView routeParams={routeParams} />;
}

export default function Page() {
  return (
    <GeneralLayout>
      <Suspense fallback={<LoadingScreen />}>
        <Inner />
      </Suspense>
    </GeneralLayout>
  );
}
