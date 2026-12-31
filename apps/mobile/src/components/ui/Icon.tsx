import React from 'react';
import { ViewStyle } from 'react-native';
import {
  AppleLogo,
  ArrowClockwise,
  ArrowCounterClockwise,
  ArrowRight,
  ArrowsDownUp,
  Bicycle,
  Books,
  CalendarBlank,
  Camera,
  CameraRotate,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  Check,
  CheckCircle,
  CloudCheck,
  DeviceMobile,
  DownloadSimple,
  EnvelopeSimple,
  Export,
  Eye,
  EyeSlash,
  FacebookLogo,
  FilmSlate,
  Gear,
  Globe,
  GoogleLogo,
  HandsClapping,
  Hash,
  House,
  Images,
  Info,
  InstagramLogo,
  Lock,
  MagnifyingGlass,
  MapPin,
  MicrophoneStage,
  Minus,
  PaperPlaneTilt,
  PencilLine,
  PencilSimple,
  Plus,
  ShareNetwork,
  Signature,
  SignOut,
  SmileyWink,
  SmileyXEyes,
  SoccerBall,
  Sparkle,
  Star,
  Ticket,
  TiktokLogo,
  Trash,
  TwitterLogo,
  User,
  Users,
  UsersThree,
  VideoCamera,
  Warning,
  WifiSlash,
  X,
  XCircle,
} from 'phosphor-react-native';
import { useUnit } from '@/components/design/native';

// Map des icônes avec leurs noms en kebab-case
const ICON_MAP = {
  house: House,
  books: Books,
  gear: Gear,
  globe: Globe,
  lock: Lock,
  'smiley-x-eyes': SmileyXEyes,
  'check-circle': CheckCircle,
  'x-circle': XCircle,
  warning: Warning,
  info: Info,
  'pencil-line': PencilLine,
  'map-pin': MapPin,
  camera: Camera,
  'camera-rotate': CameraRotate,
  turn: ArrowClockwise,
  minus: Minus,
  plus: Plus,
  undo: ArrowCounterClockwise,
  share: ShareNetwork,
  download: DownloadSimple,
  sort: ArrowsDownUp,
  check: Check,
  'arrow-right': ArrowRight,
  'chevron-down': CaretDown,
  'chevron-up': CaretUp,
  'chevron-left': CaretLeft,
  'chevron-right': CaretRight,
  calendar: CalendarBlank,
  'cloud-check': CloudCheck,
  envelope: EnvelopeSimple,
  export: Export,
  images: Images,
  phone: DeviceMobile,
  send: PaperPlaneTilt,
  pencil: PencilSimple,
  signature: Signature,
  'sign-out': SignOut,
  sparkle: Sparkle,
  star: Star,
  offline: WifiSlash,
  trash: Trash,
  users: UsersThree,
  eye: Eye,
  'eye-slash': EyeSlash,
  x: X,
  bicycle: Bicycle,
  bravo: HandsClapping,
  duo: Users,
  film: FilmSlate,
  hash: Hash,
  microphone: MicrophoneStage,
  search: MagnifyingGlass,
  soccer: SoccerBall,
  ticket: Ticket,
  user: User,
  video: VideoCamera,
  wink: SmileyWink,
  'google-logo': GoogleLogo,
  'apple-logo': AppleLogo,
  'facebook-logo': FacebookLogo,
  'twitter-logo': TwitterLogo,
  'instagram-logo': InstagramLogo,
  'tiktok-logo': TiktokLogo,
} as const;

export type IconName = keyof typeof ICON_MAP;
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
export type IconWeight =
  'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';

interface IconComponentProps {
  name: IconName;
  size?: IconSize;
  color?: string;
  weight?: IconWeight;
  style?: ViewStyle;
}

const SIZE_MAP: Record<Exclude<IconSize, number>, number> = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
};

/**
 * Icon component using Phosphor Icons
 *
 * @example
 * ```tsx
 * <Icon name="house" size="md" color="#000" weight="bold" />
 * <Icon name="camera" size={24} />
 * <Icon name="lock" size="sm" weight="fill" />
 * ```
 */
export function Icon({
  name,
  size = 'md',
  color = '#000',
  weight = 'regular',
  style,
}: IconComponentProps) {
  const unit = useUnit();
  const IconComponent = ICON_MAP[name];

  if (!IconComponent) {
    console.warn(`Icon "${name}" not found`);
    return null;
  }

  const resolvedSize = typeof size === 'number' ? size : SIZE_MAP[size];

  return (
    <IconComponent
      size={resolvedSize * unit}
      color={color}
      weight={weight}
      style={style}
    />
  );
}
