import {
  FileSearch,
  Link2,
  MapPin,
  Globe,
  Mail,
  KeyRound,
  BookOpen,
} from "lucide-react";
export const tools = [
  {
    name: "File analysis",
    icon: FileSearch,
    desc: "Compare file signatures and review metadata.",
  },
  {
    name: "URL review",
    icon: Link2,
    desc: "Read a link and inspect its destination.",
  },
  {
    name: "IPv4 review",
    icon: MapPin,
    desc: "Classify selected IPv4 ranges.",
  },
  {
    name: "Domain records",
    icon: Globe,
    desc: "Read a supplied domain record.",
  },
  {
    name: "Email headers",
    icon: Mail,
    desc: "Compare sender and reply addresses.",
  },
  {
    name: "Password health",
    icon: KeyRound,
    desc: "Understand password hygiene.",
  },
  {
    name: "CVE advisory",
    icon: BookOpen,
    desc: "Read vulnerability advisory details.",
  },
];
