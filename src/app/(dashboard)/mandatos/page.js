"use client";

import dynamic from "next/dynamic";
import GeneralLayout from "@/layouts/GeneralLayout";

const View = dynamic(() => import("@/views/MandatosView"), { ssr: false });

export default function Page() {
  return (
    <GeneralLayout>
      <View />
    </GeneralLayout>
  );
}
