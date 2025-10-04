
import "./globals.css";
export const metadata = {
  title: "Mass Monster • iPhone Training & Nutrition",
  description: "Light-only training + nutrition planner with variants, videos, and saved weights.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
