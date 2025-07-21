'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/monitoring/page'));

function monitoringPage() {
  return <LandingPage />;
}

export default monitoringPage;
