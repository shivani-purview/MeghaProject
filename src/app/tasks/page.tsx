'use client';

import dynamic from 'next/dynamic';

// ✅ Dynamic import must be declared outside the component
const LandingPage = dynamic(() => import('../../pageComponents/tasks/page'));

function TasksPage() {
  return <LandingPage />;
}

export default TasksPage;
