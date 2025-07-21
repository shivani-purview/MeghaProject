'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/reports/page'));

function ReportPage() {
  return <LandingPage />;
}

export default ReportPage;
