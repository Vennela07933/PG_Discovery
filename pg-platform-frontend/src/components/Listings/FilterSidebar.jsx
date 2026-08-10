import React from 'react';
import { SlidersHorizontal, MapPin, DollarSign, Users, Shield, Compass } from 'lucide-react';

const AMENITIES_LIST = [
  'WiFi', 'AC', 'Parking', 'Gym', 'Food', 'Power Backup', '24x7 Water', 'Laundry', 'Security'
];

export default function FilterSidebar({ filters, setFilters, onApply }) {
  
  const handleAmenityToggle = (amenity) => {
    const nextAmenities = new Set(filters.amenities);
    if (nextAmenities.has(amenity)) {
      nextAmenities.delete(amenity);
    } else {
      nextAmenities.add(amenity);
    }
    setFilters({ ...filters, amenities: nextAmenities });
  };

  const handleClearAll = () => {
    setFilters({
      city: 'Bangalore',
      minRent: '',
      maxRent: '',
      genderType: '',
      roomType: '',
      foodType: '',
      amenities: new Set(),
      radius: 3000
    });
  };

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-gray-100 p-6 flex flex-col gap-6 shadow-sm">
      {/* Title */}
      <div className="flex justify-between items-center pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-5 h-5 text-purple-600" />
          <h3 className="font-bold text-gray-800 text-lg">Filters</h3>
        </div>
        <button
          onClick={handleClearAll}
          className="text-xs font-bold text-purple-600 hover:text-purple-700 hover:underline transition-colors"
        >
          Reset All
        </button>
      </div>

      {/* City */}
      <div>
        <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-2">City Location</label>
        <div className="relative">
          <MapPin className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
          <input
            type="text"
            placeholder="e.g. Bangalore"
            value={filters.city}
            onChange={(e) => setFilters({ ...filters, city: e.target.value })}
            className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 rounded-xl py-3 pl-10 pr-4 text-sm outline-none transition-colors"
          />
        </div>
      </div>

      {/* Budget */}
      <div>
        <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-2">Monthly Budget (₹)</label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="number"
              placeholder="Min"
              value={filters.minRent}
              onChange={(e) => setFilters({ ...filters, minRent: e.target.value })}
              className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3 text-sm outline-none"
            />
          </div>
          <span className="self-center text-gray-400 text-sm font-semibold">-</span>
          <div className="relative flex-1">
            <input
              type="number"
              placeholder="Max"
              value={filters.maxRent}
              onChange={(e) => setFilters({ ...filters, maxRent: e.target.value })}
              className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3 text-sm outline-none"
            />
          </div>
        </div>
      </div>

      {/* Gender Restriction */}
      <div>
        <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-2">Gender Preference</label>
        <div className="grid grid-cols-3 gap-1 bg-gray-50 p-1 rounded-xl border border-gray-200">
          {['BOYS', 'GIRLS', 'CO_ED'].map((gender) => (
            <button
              key={gender}
              type="button"
              onClick={() => setFilters({ ...filters, genderType: filters.genderType === gender ? '' : gender })}
              className={`py-2 px-1 text-center rounded-lg text-xs font-bold transition-all ${
                filters.genderType === gender
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {gender === 'CO_ED' ? 'Co-ed' : gender.charAt(0) + gender.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Room Sharing Type */}
      <div>
        <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-2">Room Type</label>
        <select
          value={filters.roomType}
          onChange={(e) => setFilters({ ...filters, roomType: e.target.value })}
          className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-3 px-3.5 text-sm outline-none transition-colors"
        >
          <option value="">Any Room Type</option>
          <option value="SINGLE">Single Room</option>
          <option value="DOUBLE">Double Sharing</option>
          <option value="SHARING">Multi Sharing</option>
        </select>
      </div>

      {/* Food Type */}
      <div>
        <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-2">Food Service</label>
        <select
          value={filters.foodType}
          onChange={(e) => setFilters({ ...filters, foodType: e.target.value })}
          className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-3 px-3.5 text-sm outline-none transition-colors"
        >
          <option value="">Food Options (Any)</option>
          <option value="VEG">Veg Only</option>
          <option value="NON_VEG">Non-Veg Only</option>
          <option value="BOTH">Both Veg & Non-Veg</option>
        </select>
      </div>

      {/* Search Radius */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-400">Search Radius</label>
          <span className="text-xs font-extrabold text-purple-700">{(filters.radius / 1000).toFixed(1)} km</span>
        </div>
        <input
          type="range"
          min="1000"
          max="10000"
          step="500"
          value={filters.radius}
          onChange={(e) => setFilters({ ...filters, radius: parseInt(e.target.value) })}
          className="w-full accent-purple-600 cursor-pointer"
        />
      </div>

      {/* Amenities Checkbox */}
      <div>
        <label className="block text-xs font-extrabold uppercase tracking-wider text-gray-400 mb-3">Amenities Included</label>
        <div className="grid grid-cols-2 gap-x-2 gap-y-3">
          {AMENITIES_LIST.map((amenity) => (
            <label key={amenity} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.amenities.has(amenity)}
                onChange={() => handleAmenityToggle(amenity)}
                className="rounded border-gray-300 text-purple-600 focus:ring-purple-500 w-4 h-4"
              />
              <span className="text-xs font-medium text-gray-600 group-hover:text-gray-800 transition-colors">
                {amenity}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Apply Button */}
      <button
        onClick={onApply}
        className="w-full bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-extrabold text-sm py-3.5 rounded-xl shadow-lg shadow-purple-100 transition-all text-center mt-2"
      >
        Apply Search Filters
      </button>
    </div>
  );
}
