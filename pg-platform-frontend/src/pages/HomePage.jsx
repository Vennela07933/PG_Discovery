import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, Sparkles, Compass, ShieldCheck, HeartHandshake } from 'lucide-react';

export default function HomePage() {
  const [city, setCity] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (city.trim()) {
      navigate(`/listings?city=${encodeURIComponent(city.trim())}`);
    } else {
      navigate('/listings');
    }
  };

  const handleQuickSearch = (hubName) => {
    navigate(`/listings?city=Bangalore&searchQuery=${encodeURIComponent(hubName)}`);
  };

  return (
    <div className="bg-gray-50 text-gray-800">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-purple-900 to-violet-950 text-white py-24 px-4 sm:px-6 lg:px-8">
        {/* Abstract blur background blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />

        <div className="max-w-6xl mx-auto text-center relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-purple-200 border border-white/5 mb-6">
            <Sparkles className="w-4.5 h-4.5 text-amber-400" />
            Discover Premium Student Accommodation
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight max-w-4xl mb-6">
            Your Comfort Zone,<br />
            Away From Home
          </h1>
          <p className="text-lg sm:text-xl text-purple-100 max-w-2xl mb-10 font-medium">
            Search verified PGs & hostels near universities, tech hubs, and metro stations. Complete with reviews, maps, and real-time bed counts.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="w-full max-w-2xl bg-white p-2 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-3 px-4 py-2 border-b sm:border-b-0 sm:border-r border-gray-100">
              <MapPin className="w-5 h-5 text-purple-600 shrink-0" />
              <input
                type="text"
                placeholder="Enter city or locality (e.g. Bangalore)..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full text-gray-800 text-sm font-semibold focus:outline-none placeholder-gray-400"
              />
            </div>
            <button
              type="submit"
              className="bg-purple-600 hover:bg-purple-700 active:scale-95 text-white font-extrabold text-sm py-4 px-8 rounded-xl sm:rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-900/20"
            >
              <Search className="w-4 h-4" />
              Find PGs
            </button>
          </form>

          {/* Tech Hub tags */}
          <div className="mt-8 flex flex-wrap justify-center items-center gap-3">
            <span className="text-xs text-purple-200 font-semibold uppercase tracking-wider">Popular tech hubs:</span>
            {['Koramangala', 'HSR Layout', 'Indiranagar', 'Whitefield'].map((hub) => (
              <button
                key={hub}
                onClick={() => handleQuickSearch(hub)}
                className="text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 hover:border-purple-400/40 rounded-full px-3.5 py-1.5 transition-all text-purple-100"
              >
                {hub}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-6xl mx-auto -mt-10 px-4 relative z-20">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xl p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <p className="text-4xl font-black text-purple-600 mb-1">500+</p>
            <p className="text-gray-400 text-xs font-extrabold uppercase tracking-wide">Verified listings</p>
          </div>
          <div className="border-l border-gray-100">
            <p className="text-4xl font-black text-purple-600 mb-1">10k+</p>
            <p className="text-gray-400 text-xs font-extrabold uppercase tracking-wide">Happy Tenants</p>
          </div>
          <div className="border-l border-gray-100">
            <p className="text-4xl font-black text-purple-600 mb-1">2km</p>
            <p className="text-gray-400 text-xs font-extrabold uppercase tracking-wide">Radius Filters</p>
          </div>
          <div className="border-l border-gray-100">
            <p className="text-4xl font-black text-purple-600 mb-1">4.8★</p>
            <p className="text-gray-400 text-xs font-extrabold uppercase tracking-wide">Average Rating</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto py-24 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-black text-gray-800 mb-3">Why Choose PG Discovery Platform?</h2>
          <p className="text-gray-500 max-w-2xl mx-auto">We streamline the process of finding safe, clean, and amenity-rich rooms close to your college or workspace.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 hover:border-purple-200 shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 mb-6 border border-purple-100">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-800 text-lg mb-3">Map-based Navigation</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Find PGs within a 2km or 5km walking radius. Select your campus and see nearby hostings instantly with markers.
            </p>
          </div>
          {/* Card 2 */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 hover:border-purple-200 shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-6 border border-emerald-100">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-800 text-lg mb-3">Verification Badges</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Every listing marked with a check badge is physically verified by our team. Zero risk of fake pictures or online scams.
            </p>
          </div>
          {/* Card 3 */}
          <div className="bg-white p-8 rounded-3xl border border-gray-100 hover:border-purple-200 shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 mb-6 border border-blue-100">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-800 text-lg mb-3">Real-time Bed Counts</h3>
            <p className="text-gray-500 text-sm leading-relaxed">
              Check active vacancy lists loaded directly by PG owners. Never get turned down after visiting a full hostel.
            </p>
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section className="bg-purple-900 py-16 px-4 text-white text-center relative overflow-hidden">
        <div className="max-w-3xl mx-auto relative z-10">
          <h2 className="text-3xl font-black mb-4">Are you a PG/Hostel Owner?</h2>
          <p className="text-purple-100 text-sm sm:text-base max-w-xl mx-auto mb-8 font-medium">
            List your PG to thousands of students and manage your vacancies, reviews, and inquiries through our dedicated dashboard.
          </p>
          <Link
            to="/register"
            className="inline-flex bg-white hover:bg-purple-100 text-purple-900 font-extrabold text-sm px-8 py-3.5 rounded-2xl transition-all shadow-md active:scale-95"
          >
            List Your PG Today
          </Link>
        </div>
      </section>
    </div>
  );
}
