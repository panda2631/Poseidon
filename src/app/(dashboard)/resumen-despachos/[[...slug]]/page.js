"use client";

import React, { Suspense } from "react";
import { useParams } from "next/navigation";
import GeneralLayout from "@/layouts/GeneralLayout";
import ResumenDespachosViewV4 from "@/views/ResumenDespachosViewV4";
import LoadingScreen from "@/components/LoadingScreen";

function Inner() {
  const params = useParams() || {};
  const slug = Array.isArray(params.slug) ? params.slug : (params.slug ? [params.slug] : []);
  const routeParams = { calendario: slug[0], filtro_entregados: slug[1], manifiesto: slug[2], filtro_din: slug[3] };
  return <ResumenDespachosViewV4 routeParams={routeParams} />;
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
