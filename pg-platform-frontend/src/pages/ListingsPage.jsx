import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { pgService } from '../services/pgService';
import PGCard from '../components/Listings/PGCard';
import FilterSidebar from '../components/Listings/FilterSidebar';
import PgMap from '../components/Map/PgMap';
import { Search, Loader2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

// Locality coordinates mapping for mock geo-search in Bangalore tech hubs
const LOCALITY_COORDINATES = {
  koramangala: [12.9348, 77.6189],
  hsr: [12.9100, 77.6450],
  hsrlayout: [12.9100, 77.6450],
  indiranagar: [12.9718, 77.6412],
  whitefield: [12.9698, 77.7500],
  bangalore: [12.9716, 77.5946]
};

export default function ListingsPage() {
  const [searchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchMode, setSearchMode] = useState('FILTER'); // 'FILTER' or 'RADIUS'
  const [mapCenter, setMapCenter] = useState([12.9716, 77.5946]);
  const [searchQuery, setSearchQuery] = useState('');

  // Initial filter state
  const [filters, setFilters] = useState({
    city: searchParams.get('city') || 'Bangalore',
    minRent: '',
    maxRent: '',
    genderType: '',
    roomType: '',
    foodType: '',
    amenities: new Set(),
    radius: 3000
  });

  // Resolve search parameters from URL on load
  useEffect(() => {
    const urlCity = searchParams.get('city');
    const urlQuery = searchParams.get('searchQuery');
    
    if (urlCity) {
      setFilters(prev => ({ ...prev, city: urlCity }));
    }

    if (urlQuery) {
      setSearchQuery(urlQuery);
      handleLocalityCenter(urlQuery);
    } else {
      fetchListings();
    }
  }, [searchParams]);

  const handleLocalityCenter = (query) => {
    const normalized = query.toLowerCase().replace(/\s/g, '');
    let resolvedCenter = LOCALITY_COORDINATES[normalized];
    
    // Check if query contains any of the keys
    if (!resolvedCenter) {
      for (const key of Object.keys(LOCALITY_COORDINATES)) {
        if (normalized.includes(key)) {
          resolvedCenter = LOCALITY_COORDINATES[key];
          break;
        }
      }
    }

    if (resolvedCenter) {
      setMapCenter(resolvedCenter);
      setSearchMode('RADIUS'); // Switch to radius map search
      fetchNearby(resolvedCenter[0], resolvedCenter[1], filters.radius);
    } else {
      fetchListings();
    }
  };

  const fetchListings = async () => {
    setLoading(true);
    try {
      const amenitiesArr = Array.from(filters.amenities);
      const params = {
        city: filters.city || null,
        minRent: filters.minRent || null,
        maxRent: filters.maxRent || null,
        foodType: filters.foodType || null,
        genderType: filters.genderType || null,
        roomType: filters.roomType || null,
        amenities: amenitiesArr.length > 0 ? amenitiesArr.join(',') : null
      };

      const data = await pgService.searchListings(params);
      setListings(data);
      
      // Focus map on first listing if available
      if (data.length > 0 && data[0].latitude && data[0].longitude) {
        setMapCenter([data[0].latitude, data[0].longitude]);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const fetchNearby = async (lat, lng, rad) => {
    setLoading(true);
    try {
      const data = await pgService.getNearbyListings(lat, lng, rad);
      
      // Further filter these spatial results locally based on sidebar selections
      const filtered = data.filter(pg => {
        if (filters.minRent && pg.rentMin < parseFloat(filters.minRent)) return false;
        if (filters.maxRent && pg.rentMin > parseFloat(filters.maxRent)) return false;
        if (filters.genderType && pg.genderType !== filters.genderType) return false;
        if (filters.roomType && pg.roomType !== filters.roomType) return false;
        if (filters.foodType && pg.foodType !== filters.foodType) return false;
        
        if (filters.amenities.size > 0) {
          const hasAll = Array.from(filters.amenities).every(am => pg.amenities && pg.amenities.includes(am));
          if (!hasAll) return false;
        }
        return true;
      });

      setListings(filtered);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch nearby listings');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = () => {
    if (searchMode === 'RADIUS') {
      fetchNearby(mapCenter[0], mapCenter[1], filters.radius);
    } else {
      fetchListings();
    }
  };

  const handleTextSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      handleLocalityCenter(searchQuery.trim());
    } else {
      setSearchMode('FILTER');
      fetchListings();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Search Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-800 leading-tight">Find Hostels & PGs</h1>
          <p className="text-gray-500 text-sm mt-1">
            {listings.length} {listings.length === 1 ? 'accommodation' : 'accommodations'} found in Bangalore
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {/* Quick search input */}
          <form onSubmit={handleTextSearchSubmit} className="flex bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm p-1.5 w-full sm:w-80">
            <input
              type="text"
              placeholder="Locality (e.g. Koramangala)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-3 text-sm focus:outline-none placeholder-gray-400 font-semibold"
            />
            <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-xl transition-all">
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Search Mode Toggle */}
          <div className="flex bg-gray-100 p-1 rounded-2xl border border-gray-200 self-start shrink-0">
            <button
              onClick={() => { setSearchMode('FILTER'); fetchListings(); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                searchMode === 'FILTER' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Standard Search
            </button>
            <button
              onClick={() => { setSearchMode('RADIUS'); handleLocalityCenter(searchQuery || 'Bangalore'); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                searchMode === 'RADIUS' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              Radius Map Search
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left pane: Filters & Cards */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="grid md:grid-cols-3 gap-6 items-start">
            {/* Sidebar filter component */}
            <div className="md:col-span-1">
              <FilterSidebar
                filters={filters}
                setFilters={setFilters}
                onApply={handleApplyFilters}
              />
            </div>

            {/* PG Listings Grid */}
            <div className="md:col-span-2">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                  <Loader2 className="w-10 h-10 animate-spin text-purple-600 mb-4" />
                  <p className="text-sm font-semibold">Searching accommodations...</p>
                </div>
              ) : listings.length === 0 ? (
                <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl p-8">
                  <p className="text-gray-400 font-bold mb-2">No PGs Found</p>
                  <p className="text-gray-400 text-xs mb-6">Try relaxing your search filter conditions or checking another tech area.</p>
                  <button
                    onClick={() => {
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
                      setSearchMode('FILTER');
                      setSearchQuery('');
                      setMapCenter([12.9716, 77.5946]);
                    }}
                    className="inline-flex items-center gap-2 bg-purple-50 hover:bg-purple-100 text-purple-700 font-extrabold text-xs px-5 py-2.5 rounded-xl border border-purple-100 transition-all"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset Search
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-6">
                  {listings.map((pg) => (
                    <PGCard key={pg.id} pg={pg} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right pane: Leaflet Map (sticky) */}
        <div className="lg:col-span-4 h-[75vh] lg:sticky lg:top-8 z-0">
          <PgMap
            listings={listings}
            center={mapCenter}
            radius={filters.radius}
            showRadius={searchMode === 'RADIUS'}
          />
        </div>
      </div>
    </div>
  );
}
