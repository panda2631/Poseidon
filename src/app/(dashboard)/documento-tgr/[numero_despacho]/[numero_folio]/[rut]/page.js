"use client";

import dynamic from "next/dynamic";

const View = dynamic(() => import("@/views/Tesoreria/visualizarTgr"), { ssr: false });

export default function Page() {
  return <View />;
}
