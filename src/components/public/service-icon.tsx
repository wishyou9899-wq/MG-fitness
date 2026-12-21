import {
  Activity,
  Dumbbell,
  Flame,
  HeartPulse,
  TrendingDown,
  UserCheck,
  Zap,
} from "lucide-react";

export function ServiceIcon({
  name,
  className = "h-6 w-6 text-accent",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "Flame":
      return <Flame className={className} />;
    case "HeartPulse":
      return <HeartPulse className={className} />;
    case "UserCheck":
      return <UserCheck className={className} />;
    case "TrendingDown":
      return <TrendingDown className={className} />;
    case "Zap":
      return <Zap className={className} />;
    case "Activity":
      return <Activity className={className} />;
    default:
      return <Dumbbell className={className} />;
  }
}
