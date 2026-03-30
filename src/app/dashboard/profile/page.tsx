"use client";

import DashboardLayout from '@/layouts/DashboardLayout';
import UserProfile from '@/components/UserProfile';

export default function ProfilePage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <UserProfile />
      </div>
    </DashboardLayout>
  );
}
