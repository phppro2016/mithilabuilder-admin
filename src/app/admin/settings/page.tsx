import SettingsClient from "@/components/SettingsClient";

const SETTINGS = [
  {
    key: "appName",
    label: "App Name",
    description: "Display name for the admin panel",
    type: "text",
    value: "Admin Panel",
  },
  {
    key: "notifications",
    label: "Email Notifications",
    description: "Receive email alerts for new orders",
    type: "toggle",
    value: "enabled",
  },
  {
    key: "orderUpdates",
    label: "Order Status Updates",
    description: "Notify when order statuses change",
    type: "toggle",
    value: "enabled",
  },
  {
    key: "language",
    label: "Language",
    description: "Preferred admin panel language",
    type: "select",
    value: "en",
  },
] as const;

export default function SettingsPage() {
  return <SettingsClient settings={SETTINGS} />;
}
