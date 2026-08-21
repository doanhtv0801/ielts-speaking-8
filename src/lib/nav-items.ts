import {
  LayoutDashboard,
  Mic,
  BookOpenText,
  Sparkles,
  MessageCircleQuestion,
  Layers,
  Volume2,
  AlertTriangle,
  LineChart,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Not yet built in this MVP pass — still shown so the IA reads as a real product. */
  comingSoon?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Practice", href: "/practice", icon: Mic },
  { label: "Mock Test", href: "/mock-test", icon: Layers, comingSoon: true },
  { label: "AI Examiner", href: "/examiner", icon: MessageCircleQuestion, comingSoon: true },
  { label: "Vocabulary", href: "/vocabulary", icon: BookOpenText },
  { label: "Collocations", href: "/collocations", icon: Sparkles, comingSoon: true },
  { label: "Pronunciation", href: "/pronunciation", icon: Volume2, comingSoon: true },
  { label: "Error Bank", href: "/error-bank", icon: AlertTriangle, comingSoon: true },
  { label: "Progress", href: "/progress", icon: LineChart },
  { label: "Settings", href: "/settings", icon: Settings },
];

export const MOBILE_NAV_ITEMS = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Practice", href: "/practice", icon: BookOpenText },
  { label: "Record", href: "/practice", icon: Mic, primary: true },
  { label: "Progress", href: "/progress", icon: LineChart },
  { label: "Profile", href: "/settings", icon: Settings },
];
