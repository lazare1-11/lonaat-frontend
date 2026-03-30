// Frontend Social Distribution Utilities

interface ContentData {
  hook?: string;
  script: string;
  cta?: string;
  hashtags?: string[];
  product?: {
    name: string;
    link: string;
  };
}

export function formatForTikTok(content: ContentData): string {
  const { hook, script, cta, hashtags = [], product } = content;

  let caption = '';
  
  if (hook) {
    caption += `${hook}\n\n`;
  }

  let mainContent = script;
  if (mainContent.length > 300) {
    mainContent = mainContent.substring(0, 297) + '...';
  }
  caption += mainContent;

  if (cta) {
    caption += `\n\n${cta}`;
  }

  if (product) {
    caption += `\n\n🔗 ${product.link}`;
  }

  const tiktokHashtags = hashtags.slice(0, 10);
  if (tiktokHashtags.length > 0) {
    caption += `\n\n${tiktokHashtags.join(' ')}`;
  }

  return caption.trim();
}

export function formatForInstagram(content: ContentData): string {
  const { hook, script, cta, hashtags = [], product } = content;

  let caption = '';
  
  if (hook) {
    caption += `${hook}\n.\n`;
  }

  let mainContent = script.replace(/\n\n/g, '\n.\n');
  if (mainContent.length > 400) {
    mainContent = mainContent.substring(0, 397) + '...';
  }
  caption += mainContent;

  if (cta) {
    caption += `\n.\n${cta}`;
  }

  if (product) {
    caption += `\n.\n🔗 Link in bio for ${product.name}`;
  }

  caption += '\n.\n━━━━━━━━━━━━━━━';

  const instaHashtags = hashtags.slice(0, 30);
  if (instaHashtags.length > 0) {
    caption += `\n${instaHashtags.join(' ')}`;
  }

  return caption.trim();
}

export function formatForTwitter(content: ContentData): string {
  const { hook, script, cta, hashtags = [] } = content;

  let tweet = '';
  
  if (hook && hook.length < 100) {
    tweet += `${hook}\n\n`;
  }

  const twitterHashtags = hashtags.slice(0, 3);
  const hashtagString = twitterHashtags.join(' ');
  const hashtagLength = hashtagString.length + 2;
  
  let ctaText = '';
  if (cta && cta.length < 50) {
    ctaText = `\n\n${cta}`;
  }

  const usedSpace = tweet.length + hashtagLength + ctaText.length;
  const availableSpace = 280 - usedSpace - 10;

  let mainContent = script;
  if (mainContent.length > availableSpace) {
    mainContent = mainContent.substring(0, availableSpace - 5) + '... 🧵';
  }
  tweet += mainContent;

  if (ctaText) {
    tweet += ctaText;
  }

  if (hashtagString) {
    tweet += `\n\n${hashtagString}`;
  }

  return tweet.trim();
}

export function copyToClipboard(text: string): Promise<void> {
  return navigator.clipboard.writeText(text);
}
