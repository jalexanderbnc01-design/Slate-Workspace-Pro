export interface ValidationResult {
  isValid: boolean;
  platform: 'pinterest' | 'tiktok' | 'instagram' | 'other';
  error?: string;
}

export function validateSocialUrl(url: string): ValidationResult {
  const trimmed = url.trim();
  if (!trimmed) {
    return { isValid: false, platform: 'other', error: 'URL cannot be empty' };
  }

  // Check Pinterest
  // Matches e.g. https://www.pinterest.com/pin/12345/ or https://pinterest.com/pin/12345
  const pinRegex = /^(https?:\/\/)?([a-z0-9-]+\.)?pinterest\.(com|[a-z]{2,3})\/pin\/\d+/i;
  const pinShortRegex = /^(https?:\/\/)?pin\.it\/[A-Za-z0-9_-]+/i;
  if (pinRegex.test(trimmed) || pinShortRegex.test(trimmed)) {
    return { isValid: true, platform: 'pinterest' };
  }

  // Check TikTok
  // Matches e.g. https://www.tiktok.com/@user/video/123456789 or mobile vt.tiktok.com/abcde/
  const tikRegex = /^(https?:\/\/)?([a-z0-9-]+\.)?tiktok\.com\/(#[^\/]+\/video\/|@[A-Za-z0-9_.-]+\/video\/)\d+/i;
  const tikShortRegex = /^(https?:\/\/)?(vt|vm|v)\.tiktok\.com\/[A-Za-z0-9_-]+/i;
  if (tikRegex.test(trimmed) || tikShortRegex.test(trimmed)) {
    return { isValid: true, platform: 'tiktok' };
  }

  // Check Instagram
  // Matches e.g. https://www.instagram.com/p/C6O182iL82x/ or https://instagram.com/reel/C6O182/
  const instaRegex = /^(https?:\/\/)?([a-z0-9-]+\.)?instagram\.com\/(p|reel|tv|stories)\/[A-Za-z0-9_-]+/i;
  const instaShortRegex = /^(https?:\/\/)?instagr\.am\/p\/[A-Za-z0-9_-]+/i;
  if (instaRegex.test(trimmed) || instaShortRegex.test(trimmed)) {
    return { isValid: true, platform: 'instagram' };
  }

  return {
    isValid: false,
    platform: 'other',
    error: 'Invalid source path. Please verify it is a valid live Pinterest Pin, TikTok Video, or Instagram Reel/Post.'
  };
}
