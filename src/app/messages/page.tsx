'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/messages/page'));

function MessagesPage() {
  return <LandingPage />;
}

export default MessagesPage;
