import {
  CheckCircle,
  Sparkles,
  Camera,
  UtensilsCrossed,
  Music,
  Building2,
  Heart,
  Palette,
  Shirt,
  Cake,
  Home,
  Briefcase,
  Film,
  User,
  Star,
  Award,
  Users,
} from '@lucide/vue'

export const HOME_ICONS: Record<string, typeof CheckCircle> = {
  CheckCircle,
  Sparkles,
  Camera,
  UtensilsCrossed,
  Music,
  Building2,
  Heart,
  Palette,
  Shirt,
  Cake,
  Home,
  Briefcase,
  Film,
  User,
  Star,
  Award,
  Users,
}

export function resolveIcon(name: string | null | undefined) {
  if (!name) return Camera
  return HOME_ICONS[name] || Camera
}
