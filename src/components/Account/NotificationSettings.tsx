// NotificationSettings.tsx
export default function NotificationSettings() {
  return (
    <section className="bg-white shadow rounded p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4">Notification Settings</h2>
      <form className="flex flex-col gap-3">
        <label htmlFor="email-alerts" className="flex items-center gap-2">
          <input id="email-alerts" name="emailAlerts" type="checkbox" defaultChecked /> Email Alerts
        </label>
        <label htmlFor="campaign-alerts" className="flex items-center gap-2">
          <input id="campaign-alerts" name="campaignAlerts" type="checkbox" defaultChecked /> Campaign Alerts
        </label>
        <label htmlFor="security-alerts" className="flex items-center gap-2">
          <input id="security-alerts" name="securityAlerts" type="checkbox" /> Security Alerts
        </label>
      </form>
      <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">Save Preferences</button>
    </section>
  );
}
