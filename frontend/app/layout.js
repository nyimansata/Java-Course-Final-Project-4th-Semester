import "./globals.css";

export const metadata = {
  title: "SmartStudy",
  description: "AI study schedule planner",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
