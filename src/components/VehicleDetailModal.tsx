// VehicleDetailModal.tsx
import React from 'react';
import { Sparkles } from 'lucide-react';

interface VehicleDetailModalProps {
  open: boolean;
  onClose: () => void;
  vehicle: {
    id: string;
    brand: string;
    model: string;
    imageUrl?: string;
    price: string;
    year: string;
    location: string;
    description: string;
    seller: string;
    contact: string;
  };
  onPromote?: (vehicle: any) => void;
}

export default function VehicleDetailModal({ open, onClose, vehicle, onPromote }: VehicleDetailModalProps) {
  if (!open) return null;
  
  const handlePromote = () => {
    onPromote?.(vehicle);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded shadow-lg p-8 w-full max-w-lg relative">
        <button className="absolute top-2 right-2 text-gray-400 hover:text-gray-700" onClick={onClose}>✕</button>
        {vehicle.imageUrl && <img src={vehicle.imageUrl} alt={vehicle.model} className="w-full h-48 object-cover rounded mb-4" onError={(e) => { e.currentTarget.src = "/images/default.svg"; }} />}
        <h2 className="text-2xl font-bold mb-2">{vehicle.brand} {vehicle.model}</h2>
        <div className="text-blue-700 font-bold mb-2">{vehicle.price}</div>
        <div className="text-sm text-gray-500 mb-2">{vehicle.year} • {vehicle.location}</div>
        <div className="mb-4 text-gray-700">{vehicle.description}</div>
        <div className="text-sm text-gray-600 mb-2">Seller: {vehicle.seller}</div>
        
        {/* Action Buttons */}
        <div className="flex gap-3">
          <a href={`mailto:${vehicle.contact}`} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded text-center">Contact Seller</a>
          <button 
            onClick={handlePromote}
            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded flex items-center justify-center gap-2 hover:bg-purple-700 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Promote
          </button>
        </div>
      </div>
    </div>
  );
}
