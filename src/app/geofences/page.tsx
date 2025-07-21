'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/geofences/page'));

function GeofencesPage() {
  return <LandingPage />;
}

export default GeofencesPage;
