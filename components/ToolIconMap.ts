import type { LucideIcon } from 'lucide-react';
import {
  Archive,
  Binary,
  Braces,
  Calculator,
  Camera,
  Clock,
  Code2,
  CreditCard,
  Crop,
  Database,
  Diff,
  Download,
  FileCode2,
  FileJson2,
  FilePlus2,
  FileSearch,
  FileSpreadsheet,
  FileText,
  Fingerprint,
  GitBranch,
  Globe,
  GraduationCap,
  Hash,
  KeyRound,
  Keyboard,
  Layers,
  Link2,
  Lock,
  MonitorSmartphone,
  Music,
  Network,
  Palette,
  Percent,
  Phone,
  QrCode,
  Radio,
  RefreshCw,
  Regex,
  Scissors,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store,
  Terminal,
  Thermometer,
  Timer,
  Type,
  UtensilsCrossed,
  Wifi,
  Wrench,
} from 'lucide-react';
import type { UnifiedCategoryId } from '@/lib/tools/unifiedHub';

function getFallbackCategoryIcon(categoryId: UnifiedCategoryId): LucideIcon {
  switch (categoryId) {
    case 'downloader':
      return Download;
    case 'converter':
      return RefreshCw;
    case 'pdf-media':
      return FileText;
    case 'cyber-security':
      return Shield;
    case 'crypto':
      return Lock;
    case 'developer':
      return Code2;
    case 'educational':
      return GraduationCap;
    case 'apps':
      return Store;
  }
}

export function getToolAppIcon(toolId: string, categoryId: UnifiedCategoryId): LucideIcon {
  const id = toolId.toLowerCase();

  // Specific standalone apps
  if (id.includes('downloader')) return Download;
  if (id.includes('almumtaz')) return UtensilsCrossed;
  if (id.includes('pos-store') || id.includes('pos')) return Store;

  // PDF & Media
  if (id.includes('pdf-merge')) return FilePlus2;
  if (id.includes('pdf-split')) return Scissors;
  if (id.includes('pdf-inspector')) return FileSearch;
  if (id.includes('pdf')) return FileText;
  if (id.includes('qr') && id.includes('wifi')) return Wifi;
  if (id.includes('qr')) return QrCode;
  if (id.includes('crop')) return Crop;
  if (id.includes('id-photo') || id.includes('photo')) return Camera;
  if (id.includes('audio') || id.includes('trim')) return Music;
  if (id.includes('svg')) return Layers;

  // Converters & Data
  if (id.includes('date') || id.includes('epoch') || id.includes('time')) return Clock;
  if (id.includes('color') || id.includes('hex') && id.includes('rgb')) return Palette;
  if (id.includes('base64') || id.includes('base32') || id.includes('base58') || id.includes('base85') || id.includes('base-converter') || id.includes('binary')) return Binary;
  if (id.includes('json')) return FileJson2;
  if (id.includes('yaml') || id.includes('xml') || id.includes('html') || id.includes('markdown')) return FileCode2;
  if (id.includes('csv')) return FileSpreadsheet;
  if (id.includes('case') || id.includes('nato') || id.includes('slug') || id.includes('lorem') || id.includes('text-statistics')) return Type;
  if (id.includes('roman')) return Hash;

  // Crypto & Security
  if (id.includes('uuid') || id.includes('ulid')) return Fingerprint;
  if (id.includes('password') || id.includes('bcrypt') || id.includes('strength')) return ShieldCheck;
  if (id.includes('totp') || id.includes('token') || id.includes('bip39') || id.includes('key') || id.includes('auth')) return KeyRound;
  if (id.includes('hmac') || id.includes('sha') || id.includes('md5') || id.includes('hash') || id.includes('crc') || id.includes('adler')) return Hash;
  if (id.includes('cipher') || id.includes('aes') || id.includes('xor') || id.includes('rot') || id.includes('atbash') || id.includes('morse') || id.includes('vigenere')) return Lock;
  if (id.includes('jwt') || id.includes('defang') || id.includes('entropy') || id.includes('magic')) return ShieldAlert;

  // Developer & Network
  if (id.includes('sql')) return Database;
  if (id.includes('regex')) return Regex;
  if (id.includes('git')) return GitBranch;
  if (id.includes('docker') || id.includes('chmod') || id.includes('cron')) return Terminal;
  if (id.includes('diff')) return Diff;
  if (id.includes('url')) return Link2;
  if (id.includes('http') || id.includes('meta') || id.includes('user-agent')) return Globe;
  if (id.includes('ipv4') || id.includes('ipv6') || id.includes('subnet') || id.includes('mac') || id.includes('port')) return Network;
  if (id.includes('keycode')) return Keyboard;
  if (id.includes('device')) return MonitorSmartphone;
  if (id.includes('iban')) return CreditCard;
  if (id.includes('phone')) return Phone;
  if (id.includes('gzip') || id.includes('compress') || id.includes('zlib')) return Archive;

  // Math, Time & Educational
  if (id.includes('math')) return Calculator;
  if (id.includes('percent')) return Percent;
  if (id.includes('temp')) return Thermometer;
  if (id.includes('chrono') || id.includes('stopwatch')) return Timer;
  if (id.includes('server') || id.includes('dns')) return Server;
  if (id.includes('freq') || id.includes('radio')) return Radio;
  if (id.includes('filter') || id.includes('sort') || id.includes('split')) return SlidersHorizontal;
  if (id.includes('json') || id.includes('code')) return Braces;
  if (id.includes('cyber')) return Shield;
  if (id.includes('convert')) return RefreshCw;
  if (id.includes('clean') || id.includes('strip')) return Sparkles;
  if (id.includes('tool')) return Wrench;
  if (id.includes('dev')) return Code2;

  return getFallbackCategoryIcon(categoryId);
}
