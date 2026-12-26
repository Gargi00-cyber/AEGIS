import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./style.css";
export const metadata = {
  title: "AEGIS | Investigation workspace",
  description: "AI-Enabled Guardian for Investigation & Security · Phase 1",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
