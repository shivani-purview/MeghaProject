'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/drivers/page'));

function DriversPage() {
  return <LandingPage />;
}

export default DriversPage;
