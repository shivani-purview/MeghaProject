'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/dashboard/page'));

function DashboardPage() {
  return <LandingPage />;
}

export default DashboardPage;
