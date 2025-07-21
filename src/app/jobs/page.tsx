'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/jobs/page'));

function JobsPage() {
  return <LandingPage />;
}

export default JobsPage;
