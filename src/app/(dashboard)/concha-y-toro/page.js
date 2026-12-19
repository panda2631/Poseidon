'use client';

import dynamic from 'next/dynamic';

import GeneralLayout from '@/layouts/GeneralLayout';

const View = dynamic(() => import('@/views/ConchaYToroView'), { ssr: false });

export default function Page() {
  return (
    <GeneralLayout>
      <View />
    </GeneralLayout>
  );
}
