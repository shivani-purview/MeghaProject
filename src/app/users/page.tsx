'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/users/page'));

function UsersPage() {
  return <LandingPage />;
}

export default UsersPage;
