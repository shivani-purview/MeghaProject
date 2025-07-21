'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/units/page'));

function UnitsPage() {
  return <LandingPage />;
}

export default UnitsPage;
