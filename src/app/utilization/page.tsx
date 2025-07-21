'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/utilization/page'));

function UtilizationPage() {
  return <LandingPage />;
}

export default UtilizationPage;
