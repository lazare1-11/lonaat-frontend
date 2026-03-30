// ProfileSettings.tsx
export default function ProfileSettings() {
  return (
    <section className="bg-white shadow rounded p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Profile Settings</h2>
      <div className="flex gap-6 items-center mb-4">
        <img src="https://placehold.co/80x80" alt="Profile" className="w-20 h-20 rounded-full" onError={(e) => { e.currentTarget.src = "/images/default.svg"; }} />
        <div>
          <button className="px-3 py-1 bg-gray-200 text-blue-700 rounded">Change Image</button>
        </div>
      </div>
      <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="profile-name" className="block text-sm font-medium mb-1">Name</label>
          <input id="profile-name" name="name" className="border rounded px-3 py-2 w-full" placeholder="Name" defaultValue="Jane Doe" />
        </div>
        <div>
          <label htmlFor="profile-email" className="block text-sm font-medium mb-1">Email</label>
          <input id="profile-email" name="email" type="email" className="border rounded px-3 py-2 w-full" placeholder="Email" defaultValue="jane@example.com" />
        </div>
        <div>
          <label htmlFor="profile-phone" className="block text-sm font-medium mb-1">Phone</label>
          <input id="profile-phone" name="phone" type="tel" className="border rounded px-3 py-2 w-full" placeholder="Phone" defaultValue="+234 800 000 0000" />
        </div>
        <div>
          <label htmlFor="profile-country" className="block text-sm font-medium mb-1">Country</label>
          <input id="profile-country" name="country" className="border rounded px-3 py-2 w-full" placeholder="Country" defaultValue="Nigeria" />
        </div>
        <div>
          <label htmlFor="profile-company" className="block text-sm font-medium mb-1">Company</label>
          <input id="profile-company" name="company" className="border rounded px-3 py-2 w-full" placeholder="Company" defaultValue="Lonaat Ltd" />
        </div>
      </form>
      <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">Save Changes</button>
    </section>
  );
}
