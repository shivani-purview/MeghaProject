'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/notifications/page'));

function NotificationPage() {
  return <LandingPage />;
}

export default NotificationPage;
