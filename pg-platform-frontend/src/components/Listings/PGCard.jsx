import React from 'react';
import { Link } from 'react-router-dom';
import { Star, CheckCircle, Wifi, ShieldAlert, Wind, Utensils, Shield } from 'lucide-react';

const amenityIcons = {
  WiFi: <Wifi className="w-3.5 h-3.5" />,
  AC: <Wind className="w-3.5 h-3.5" />,
  Food: <Utensils className="w-3.5 h-3.5" />,
  Security: <Shield className="w-3.5 h-3.5" />
};

export default function PGCard({ pg }) {
  const featuredPhoto = pg.photos?.find(p => p.isFeatured)?.photoUrl || pg.photos?.[0]?.photoUrl || 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80';

  const getBedsColor = (beds) => {
    if (beds === 0) return 'bg-red-100 text-red-800';
    if (beds <= 3) return 'bg-amber-100 text-amber-800';
    return 'bg-emerald-100 text-emerald-800';
  };

  const getBedsText = (beds) => {
    if (beds === 0) return 'No Beds Available';
    if (beds === 1) return 'Only 1 Bed Left!';
    if (beds <= 3) return `${beds} Beds Left`;
    return `${beds} Beds Available`;
  };

  const getGenderStyle = (gender) => {
    switch (gender) {
      case 'BOYS': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'GIRLS': return 'bg-pink-50 text-pink-700 border-pink-100';
      default: return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 hover:border-purple-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full overflow-hidden group">
      {/* Photo header */}
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img
          src={featuredPhoto}
          alt={pg.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          <span className={`text-[10px] uppercase font-extrabold tracking-wider px-2.5 py-1 rounded-full border shadow-sm ${getGenderStyle(pg.genderType)}`}>
            {pg.genderType}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm ${getBedsColor(pg.availableBeds)}`}>
            {getBedsText(pg.availableBeds)}
          </span>
        </div>

        {pg.isVerified && (
          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-purple-700 p-1.5 rounded-full shadow-md z-10 flex items-center justify-center" title="Verified Listing">
            <CheckCircle className="w-4 h-4 fill-purple-100" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-start gap-2 mb-2">
            <h3 className="font-bold text-gray-800 text-lg leading-snug group-hover:text-purple-600 transition-colors line-clamp-1">
              {pg.name}
            </h3>
            <div className="flex items-center gap-1 shrink-0 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-bold text-amber-800">{pg.avgRating > 0 ? pg.avgRating.toFixed(1) : 'New'}</span>
            </div>
          </div>
          
          <p className="text-gray-500 text-xs mb-3 line-clamp-2">{pg.address}</p>

          {/* Quick Amenities */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {Array.from(pg.amenities || []).slice(0, 3).map((amenity, idx) => (
              <span key={idx} className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-600 bg-gray-50 border border-gray-100 rounded px-2 py-0.5">
                {amenityIcons[amenity]}
                {amenity}
              </span>
            ))}
            {(pg.amenities?.size || pg.amenities?.length || 0) > 3 && (
              <span className="text-[10px] font-bold text-gray-400 bg-gray-50 border border-gray-100 rounded px-2 py-0.5">
                +{(pg.amenities?.size || pg.amenities?.length || 0) - 3} more
              </span>
            )}
          </div>
        </div>

        <div>
          <hr className="mb-4 border-gray-50" />
          <div className="flex justify-between items-center">
            <div>
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider leading-none mb-0.5">Monthly Rent</p>
              <p className="text-purple-700 font-black text-lg leading-none">
                ₹{pg.rentMin?.toLocaleString()}
                <span className="text-gray-400 text-xs font-normal"> /mo</span>
              </p>
            </div>
            
            <Link
              to={`/listings/${pg.id}`}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all shadow-md shadow-purple-100"
            >
              Explore PG
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
