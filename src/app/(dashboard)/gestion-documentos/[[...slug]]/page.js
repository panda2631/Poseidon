'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';

import GeneralLayout from '@/layouts/GeneralLayout';

const GestionDocumentosView = dynamic(() => import('@/views/MiGestionDocumentos'), {
  ssr: false
});
const CargaSimpleView = dynamic(() => import('@/views/MiGestionDocumentos/view_1'), {
  ssr: false
});
const CargaMasivaView = dynamic(() => import('@/views/MiGestionDocumentos/view_2'), {
  ssr: false
});

export default function Page() {
  const params = useParams();
  const rawSlug = params?.slug;
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug;

  let View = GestionDocumentosView;

  if (slug === '1_N' || /^1_\d+$/.test(slug || '')) {
    View = CargaSimpleView;
  } else if (slug === 'N_N' || /^\d+_\d+$/.test(slug || '')) {
    View = CargaMasivaView;
  }

  return (
    <GeneralLayout>
      <View />
    </GeneralLayout>
  );
}
