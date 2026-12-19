"use client";

import dynamic from "next/dynamic";

const View = dynamic(() => import("@/views/Tesoreria/visualizarDin"), { ssr: false });

export default function Page() {
  return <View />;
}
