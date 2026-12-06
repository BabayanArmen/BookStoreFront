export function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

const BOOK_PALETTES = [
  { bg: 'from-[#2F4858] to-[#1D2D38]', spine: '#16232C', accent: '#E8B87D', text: '#FAF7F2' },
  { bg: 'from-[#8C3B2B] to-[#63261A]', spine: '#4B1B12', accent: '#F4D4A7', text: '#FAF7F2' },
  { bg: 'from-[#2E5A44] to-[#1E3D2E]', spine: '#152C21', accent: '#D9C58F', text: '#FAF7F2' },
  { bg: 'from-[#5B4158] to-[#3B2839]', spine: '#2A1C29', accent: '#EBC9A8', text: '#FAF7F2' },
  { bg: 'from-[#7A562C] to-[#52381B]', spine: '#3C2812', accent: '#F3E3C3', text: '#FAF7F2' },
  { bg: 'from-[#3A4F41] to-[#243329]', spine: '#19241D', accent: '#E2B887', text: '#FAF7F2' },
];

export function getBookCoverPalette(id: number, title?: string | null) {
  const seed = Math.abs(id * 31 + (title?.length ?? 0) * 7);
  return BOOK_PALETTES[seed % BOOK_PALETTES.length];
}

const AVATAR_PALETTES = [
  'bg-[#C2593F]/15 text-[#9C3F28] border-[#C2593F]/25 dark:bg-[#E07155]/18 dark:text-[#F39F8A] dark:border-[#E07155]/30',
  'bg-[#2E6F5E]/15 text-[#225447] border-[#2E6F5E]/25 dark:bg-[#4EA38B]/18 dark:text-[#7FD1B9] dark:border-[#4EA38B]/30',
  'bg-[#8A5A2B]/15 text-[#6D451F] border-[#8A5A2B]/25 dark:bg-[#D99B52]/18 dark:text-[#F0C184] dark:border-[#D99B52]/30',
  'bg-[#4A5568]/15 text-[#2D3748] border-[#4A5568]/25 dark:bg-[#94A3B8]/18 dark:text-[#CBD5E1] dark:border-[#94A3B8]/30',
  'bg-[#6B4666]/15 text-[#52324E] border-[#6B4666]/25 dark:bg-[#B985B3]/18 dark:text-[#E2BBE0] dark:border-[#B985B3]/30',
];

export function getAuthorAvatarClass(id: number): string {
  return AVATAR_PALETTES[Math.abs(id) % AVATAR_PALETTES.length];
}

export function getInitials(name?: string | null): string {
  if (!name?.trim()) return 'AU';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
