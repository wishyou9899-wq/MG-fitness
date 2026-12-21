export const SITE_DEFAULTS = {
  brandName: "MG Fitness GYM",
  shortName: "MG Fitness",
  locality: "Law Gate, Phagwara",
  region: "Punjab, India",
  landmark: "Near Lovely Professional University (LPU)",
  locale: "en-IN",
  currency: "INR",
  timezone: "Asia/Kolkata",
  /**
   * Online payment gateway (Razorpay) is intentionally disabled in this phase
   * per owner instruction.
   */
  onlinePaymentsEnabled: false,
} as const;

export const PUBLIC_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/plans", label: "Plans" },
  { href: "/trainers", label: "Trainers" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

export const LEGAL_NAV_LINKS = [
  { href: "/legal/privacy", label: "Privacy Policy" },
  { href: "/legal/terms", label: "Terms & Conditions" },
  { href: "/legal/gym-rules", label: "Gym Rules" },
] as const;

export const ADMIN_NAV_LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/check-in", label: "Entry & QR Check-In" },
  { href: "/admin/members", label: "Members & QR Passes" },
  { href: "/admin/plans", label: "Membership Plans" },
  { href: "/admin/enquiries", label: "Enquiries" },
  { href: "/admin/trials", label: "Trial Bookings" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/trainers", label: "Trainers" },
  { href: "/admin/gallery", label: "Gallery" },
  { href: "/admin/testimonials", label: "Testimonials" },
  { href: "/admin/content", label: "Site Content & Legal" },
  { href: "/admin/settings", label: "Settings & Admins" },
  { href: "/admin/audit-log", label: "Audit Log" },
] as const;
