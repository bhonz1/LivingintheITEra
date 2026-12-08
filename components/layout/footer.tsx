import { portalName } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="portal-footer">
      <div className="container px-3 px-lg-4">
        <p className="text-portal-faint text-center mb-0 py-4" style={{ fontSize: "0.75rem" }}>
          © 2026 {portalName}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
