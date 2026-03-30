// VehicleCard.tsx
import { useState } from 'react';
import { Share2, Eye, MousePointer, Star } from 'lucide-react';

interface VehicleCardProps {
  id: string;
  brand: string;
  model: string;
  imageUrl?: string;
  price: string;
  year: string;
  location: string;
  views?: number;
  clicks?: number;
  featured?: boolean;
  onView?: () => void;
  onTrackView?: (id: string) => void;
  onTrackClick?: (id: string) => void;
}

export default function VehicleCard({ 
  id, 
  brand, 
  model, 
  imageUrl, 
  price, 
  year, 
  location, 
  views = 0, 
  clicks = 0, 
  featured = false, 
  onView, 
  onTrackView, 
  onTrackClick 
}: VehicleCardProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = `${window.location.origin}/automobiles/${id}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${brand} ${model}`,
          text: `Check out this ${brand} ${model} for ${price}`,
          url: url
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy link');
      }
    }
    
    // Track click
    onTrackClick?.(id);
  };

  const handleViewDetails = () => {
    // Track view
    onTrackView?.(id);
    onView?.();
  };

  return (
    <div className="bg-white shadow rounded-lg p-4 flex flex-col relative">
      {/* Featured Badge */}
      {featured && (
        <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full flex items-center gap-1">
          <Star className="w-3 h-3" />
          Featured
        </div>
      )}
      
      {imageUrl && <img src={imageUrl} alt={model} className="w-full h-32 object-cover rounded mb-2" onError={(e) => { e.currentTarget.src = "/images/default.svg"; }} />}
      
      <div className="font-semibold text-base mb-1">{brand} {model}</div>
      <div className="text-xs text-gray-500 mb-1">{year} • {location}</div>
      <div className="text-blue-700 font-bold mb-2">{price}</div>
      
      {/* Stats */}
      <div className="flex gap-4 text-xs text-gray-500 mb-2">
        <div className="flex items-center gap-1">
          <Eye className="w-3 h-3" />
          {views}
        </div>
        <div className="flex items-center gap-1">
          <MousePointer className="w-3 h-3" />
          {clicks}
        </div>
      </div>
      
      {/* Actions */}
      <div className="flex gap-2 mt-auto">
        <button 
          className="flex-1 px-3 py-1 bg-blue-600 text-white rounded text-sm" 
          onClick={handleViewDetails}
        >
          View Details
        </button>
        <button 
          className="px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300 transition-colors" 
          onClick={handleShare}
          title="Share listing"
        >
          {copied ? '✓' : <Share2 className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
