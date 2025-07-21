'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/apps/page'));

function AppsPage() {
  return <LandingPage />;
}

export default AppsPage;
