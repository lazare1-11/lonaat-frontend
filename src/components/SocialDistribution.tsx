"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { formatForTikTok, formatForInstagram, formatForTwitter } from "@/utils/socialDistribution";

interface SocialDistributionProps {
  content: {
    hook?: string;
    script: string;
    cta?: string;
    hashtags?: string[];
    product?: {
      name: string;
      link: string;
    };
  };
}

export default function SocialDistribution({ content }: SocialDistributionProps) {
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);

  const copyForPlatform = async (platform: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPlatform(platform);
      setTimeout(() => setCopiedPlatform(null), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
      alert("Failed to copy to clipboard");
    }
  };

  const tiktokContent = formatForTikTok(content);
  const instagramContent = formatForInstagram(content);
  const twitterContent = formatForTwitter(content);

  const platforms = [
    {
      id: "tiktok",
      name: "TikTok",
      icon: "🎵",
      color: "from-pink-500 to-purple-500",
      bgColor: "bg-pink-50",
      borderColor: "border-pink-200",
      textColor: "text-pink-600",
      content: tiktokContent,
      charCount: tiktokContent.length,
      charLimit: 2200
    },
    {
      id: "instagram",
      name: "Instagram",
      icon: "📸",
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      textColor: "text-purple-600",
      content: instagramContent,
      charCount: instagramContent.length,
      charLimit: 2200
    },
    {
      id: "twitter",
      name: "Twitter",
      icon: "🐦",
      color: "from-blue-400 to-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      textColor: "text-blue-600",
      content: twitterContent,
      charCount: twitterContent.length,
      charLimit: 280
    }
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-text">📱 Copy for Social Media</h3>
        <p className="text-sm text-text/60">Click to copy platform-optimized content</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {platforms.map((platform) => (
          <div
            key={platform.id}
            className={`${platform.bgColor} border-2 ${platform.borderColor} rounded-xl p-4 transition-all hover:shadow-lg`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{platform.icon}</span>
                <div>
                  <h4 className={`font-bold ${platform.textColor}`}>{platform.name}</h4>
                  <p className="text-xs text-text/60">
                    {platform.charCount}/{platform.charLimit} chars
                  </p>
                </div>
              </div>
              <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${platform.color} flex items-center justify-center`}>
                {copiedPlatform === platform.id ? (
                  <Check className="w-6 h-6 text-white" />
                ) : (
                  <Copy className="w-6 h-6 text-white" />
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg p-3 mb-3 max-h-32 overflow-y-auto">
              <p className="text-xs text-text/80 whitespace-pre-wrap line-clamp-4">
                {platform.content.substring(0, 150)}...
              </p>
            </div>

            <button
              onClick={() => copyForPlatform(platform.id, platform.content)}
              className={`w-full py-3 rounded-lg font-semibold transition-all ${
                copiedPlatform === platform.id
                  ? "bg-green-500 text-white"
                  : `bg-gradient-to-r ${platform.color} text-white hover:shadow-lg hover:scale-105`
              }`}
            >
              {copiedPlatform === platform.id ? (
                <span className="flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" />
                  Copied!
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Copy className="w-4 h-4" />
                  Copy for {platform.name}
                </span>
              )}
            </button>

            {platform.charCount > platform.charLimit && (
              <p className="text-xs text-red-500 mt-2 text-center">
                ⚠️ Exceeds {platform.name} limit
              </p>
            )}
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-4 mt-4">
        <h4 className="font-bold text-text mb-2 flex items-center gap-2">
          <span>💡</span>
          Quick Tips
        </h4>
        <ul className="text-sm text-text/80 space-y-1">
          <li>• <strong>TikTok:</strong> Use trending sounds and post during peak hours (6-10 PM)</li>
          <li>• <strong>Instagram:</strong> Post Reels consistently and engage with comments</li>
          <li>• <strong>Twitter:</strong> Keep it concise and use 1-2 hashtags max</li>
        </ul>
      </div>
    </div>
  );
}
