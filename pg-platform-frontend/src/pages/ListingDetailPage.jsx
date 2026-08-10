import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { pgService } from '../services/pgService';
import { useAuth } from '../context/AuthContext';
import PgMap from '../components/Map/PgMap';
import { Star, CheckCircle, Wifi, Wind, Utensils, Shield, Loader2, Send, MessageSquare, Plus, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ListingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  
  const [pg, setPg] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Photo selection state
  const [selectedPhoto, setSelectedPhoto] = useState('');
  
  // Inquiry form state
  const [inquiryMsg, setInquiryMsg] = useState('Hi, I am interested in exploring vacancy slots at your hostel. Please get back to me.');
  const [inquirySending, setInquirySending] = useState(false);

  // Review submission state
  const [ratingFood, setRatingFood] = useState(5);
  const [ratingCleanliness, setRatingCleanliness] = useState(5);
  const [ratingWifi, setRatingWifi] = useState(5);
  const [ratingStaff, setRatingStaff] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const pgData = await pgService.getListingById(id);
      const reviewsData = await pgService.getReviewsForPg(id);
      setPg(pgData);
      setReviews(reviewsData);
      if (pgData.photos && pgData.photos.length > 0) {
        setSelectedPhoto(pgData.photos.find(p => p.isFeatured)?.photoUrl || pgData.photos[0].photoUrl);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load listing details');
    } finally {
      setLoading(false);
    }
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to send inquiries');
      return;
    }
    
    setInquirySending(true);
    try {
      await pgService.createInquiry({ pgId: pg.id, message: inquiryMsg });
      toast.success('Inquiry sent to PG owner successfully!');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to send inquiry');
    } finally {
      setInquirySending(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please log in to submit reviews');
      return;
    }

    setReviewSubmitting(true);
    try {
      await pgService.submitReview({
        pgId: pg.id,
        ratingFood,
        ratingCleanliness,
        ratingWifi,
        ratingStaff,
        comment: reviewComment,
        isAnonymous
      });
      toast.success('Review submitted successfully!');
      setReviewComment('');
      // Reload reviews and PG data to update ratings
      const pgData = await pgService.getListingById(id);
      const reviewsData = await pgService.getReviewsForPg(id);
      setPg(pgData);
      setReviews(reviewsData);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-gray-400">
        <Loader2 className="w-10 h-10 animate-spin text-purple-600 mb-4" />
        <p className="font-semibold text-sm">Loading listing details...</p>
      </div>
    );
  }

  if (!pg) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 font-bold mb-4">Listing not found</p>
        <Link to="/listings" className="text-purple-600 hover:underline text-sm font-bold">Back to Listings</Link>
      </div>
    );
  }

  // Calculate specific sub-ratings for display
  const averageSubRating = (category) => {
    if (reviews.length === 0) return 5;
    const sum = reviews.reduce((acc, curr) => acc + curr[category], 0);
    return Math.round((sum / reviews.length) * 10) / 10;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Back button */}
      <Link to="/listings" className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-purple-600 transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Listings
      </Link>

      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* Left Side: Photos & Details */}
        <div className="lg:col-span-8 flex flex-col gap-8">
          
          {/* Photos Grid */}
          <div className="flex flex-col gap-3">
            <div className="w-full h-96 rounded-3xl overflow-hidden shadow-md bg-gray-100">
              <img
                src={selectedPhoto || 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80'}
                alt={pg.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="flex gap-3 overflow-x-auto pb-2">
              {pg.photos?.map((photo) => (
                <button
                  key={photo.id}
                  onClick={() => setSelectedPhoto(photo.photoUrl)}
                  className={`w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    selectedPhoto === photo.photoUrl ? 'border-purple-600 scale-95' : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img src={photo.photoUrl} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Core Info */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
            <div className="flex justify-between items-start gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border ${
                    pg.genderType === 'BOYS' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                    pg.genderType === 'GIRLS' ? 'bg-pink-50 text-pink-700 border-pink-100' :
                    'bg-green-50 text-green-700 border-green-100'
                  }`}>
                    {pg.genderType} Hostel
                  </span>
                  
                  {pg.isVerified && (
                    <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 border border-purple-100 text-[10px] font-bold px-2.5 py-1 rounded-full">
                      <CheckCircle className="w-3.5 h-3.5 fill-purple-100 text-purple-700" />
                      Verified Platform Listing
                    </span>
                  )}
                </div>
                
                <h1 className="text-3xl font-black text-gray-800 leading-tight">{pg.name}</h1>
                <p className="text-gray-500 text-sm mt-1">{pg.address}, {pg.city}</p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">Starts from</p>
                <p className="text-purple-700 text-3xl font-black">₹{pg.rentMin?.toLocaleString()}</p>
                <p className="text-gray-400 text-xs">per bed / month</p>
              </div>
            </div>

            <hr className="my-6 border-gray-50" />

            {/* Description */}
            <div className="mb-8">
              <h3 className="font-bold text-gray-800 text-lg mb-3">About this Hostel</h3>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{pg.description}</p>
            </div>

            {/* Amenities Grid */}
            <div>
              <h3 className="font-bold text-gray-800 text-lg mb-4">Amenities Provided</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {Array.from(pg.amenities || []).map((amenity, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <div className="p-2 rounded-lg bg-purple-100/60 text-purple-600">
                      {amenity === 'WiFi' ? <Wifi className="w-4 h-4" /> :
                       amenity === 'AC' ? <Wind className="w-4 h-4" /> :
                       amenity === 'Food' ? <Utensils className="w-4 h-4" /> :
                       <Shield className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-semibold text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Ratings Details card */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
            <h3 className="font-bold text-gray-800 text-lg mb-6">Detailed Ratings</h3>
            <div className="grid md:grid-cols-12 gap-8 items-center">
              
              {/* Average Box */}
              <div className="md:col-span-4 bg-purple-50/50 border border-purple-100 rounded-2xl p-6 text-center">
                <p className="text-5xl font-black text-purple-600 mb-2">{pg.avgRating > 0 ? pg.avgRating.toFixed(1) : 'New'}</p>
                <div className="flex justify-center gap-0.5 mb-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= Math.round(pg.avgRating || 0)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">{reviews.length} ratings</p>
              </div>

              {/* Progress bars */}
              <div className="md:col-span-8 space-y-4">
                {[
                  { name: 'Food Quality', key: 'ratingFood', color: 'bg-orange-500' },
                  { name: 'Cleanliness', key: 'ratingCleanliness', color: 'bg-emerald-500' },
                  { name: 'WiFi Speed', key: 'ratingWifi', color: 'bg-blue-500' },
                  { name: 'Staff Behavior', key: 'ratingStaff', color: 'bg-indigo-500' }
                ].map((bar) => {
                  const rating = averageSubRating(bar.key);
                  return (
                    <div key={bar.key}>
                      <div className="flex justify-between items-center text-xs font-bold text-gray-600 mb-1">
                        <span>{bar.name}</span>
                        <span>{rating} / 5.0</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className={`${bar.color} h-2 rounded-full`}
                          style={{ width: `${(rating / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Reviews Timeline */}
          <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
            <h3 className="font-bold text-gray-800 text-lg mb-6">User Reviews & Discussion</h3>

            {reviews.length === 0 ? (
              <p className="text-gray-400 text-center py-8 text-sm">No reviews submitted yet. Be the first to share your experience!</p>
            ) : (
              <div className="space-y-6">
                {reviews.map((rev) => (
                  <div key={rev.id} className="border-b border-gray-50 pb-6 last:border-b-0 last:pb-0">
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <div className="flex items-center gap-3">
                        <img
                          src={rev.isAnonymous ? 'https://api.dicebear.com/7.x/adventurer/svg?seed=Anonymous' : rev.tenant.profilePicUrl}
                          alt=""
                          className="w-10 h-10 rounded-full bg-gray-100"
                        />
                        <div>
                          <p className="font-bold text-gray-800 text-sm">
                            {rev.isAnonymous ? 'Anonymous Tenant' : rev.tenant.fullName}
                          </p>
                          <p className="text-[10px] text-gray-400 font-bold">
                            {new Date(rev.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => {
                          const avgReviewVal = (rev.ratingFood + rev.ratingCleanliness + rev.ratingWifi + rev.ratingStaff) / 4.0;
                          return (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= Math.round(avgReviewVal)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-gray-200'
                              }`}
                            />
                          );
                        })}
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm pl-13 leading-relaxed">{rev.comment}</p>

                    {/* Owner reply block */}
                    {rev.ownerReply && (
                      <div className="mt-4 bg-purple-50/50 border border-purple-100 rounded-2xl p-4 ml-13">
                        <p className="text-xs font-bold text-purple-800 uppercase tracking-wider mb-1">PG Owner Response</p>
                        <p className="text-gray-600 text-xs leading-relaxed">{rev.ownerReply}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Review form */}
            {user?.role === 'TENANT' && (
              <form onSubmit={handleReviewSubmit} className="mt-10 pt-8 border-t border-gray-100 space-y-6 bg-gray-50/50 p-6 rounded-2xl border border-gray-100">
                <h4 className="font-black text-gray-800 text-base flex items-center gap-2">
                  <Plus className="w-5 h-5 text-purple-600" />
                  Write a Review
                </h4>

                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    { label: 'Food Menu / Quality', val: ratingFood, setVal: setRatingFood },
                    { label: 'Cleanliness & Hygiene', val: ratingCleanliness, setVal: setRatingCleanliness },
                    { label: 'Wi-Fi Speed / Stability', val: ratingWifi, setVal: setRatingWifi },
                    { label: 'Staff Behavior & Support', val: ratingStaff, setVal: setRatingStaff }
                  ].map((cat, idx) => (
                    <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-xl border border-gray-100">
                      <span className="text-xs font-bold text-gray-600">{cat.label}</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            type="button"
                            key={star}
                            onClick={() => cat.setVal(star)}
                            className="focus:outline-none"
                          >
                            <Star className={`w-4 h-4 ${star <= cat.val ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <textarea
                    rows={4}
                    placeholder="Share your stay experience details. Food, security deposit refund speed, rules..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full bg-white border border-gray-200 focus:border-purple-500 rounded-2xl p-4 text-xs outline-none transition-all"
                    required
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isAnonymous}
                      onChange={(e) => setIsAnonymous(e.target.checked)}
                      className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-xs font-bold text-gray-500">Submit Anonymously</span>
                  </label>

                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-extrabold text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2"
                  >
                    {reviewSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Submit Review'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right Side: Map & Inquiry Form */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* Real-time beds banner */}
          <div className={`rounded-3xl p-6 text-center border ${
            pg.availableBeds === 0 ? 'bg-red-50 border-red-100 text-red-800' :
            pg.availableBeds <= 3 ? 'bg-amber-50 border-amber-100 text-amber-800' :
            'bg-emerald-50 border-emerald-100 text-emerald-800'
          }`}>
            <p className="text-xs font-bold uppercase tracking-wider mb-1">Availability Status</p>
            <p className="text-3xl font-black">
              {pg.availableBeds === 0 ? 'Fully Booked' : `${pg.availableBeds} / ${pg.totalBeds} Beds Left`}
            </p>
            <p className="text-xs opacity-75 mt-1">Daily vacancies updated by landlord</p>
          </div>

          {/* Contact Landlord Inquiry Card */}
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
            <h3 className="font-bold text-gray-800 text-base mb-4">Contact Owner</h3>
            
            {user ? (
              user.role === 'TENANT' ? (
                <form onSubmit={handleInquirySubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Your message</label>
                    <textarea
                      rows={4}
                      value={inquiryMsg}
                      onChange={(e) => setInquiryMsg(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl p-3.5 text-xs outline-none transition-all"
                      required
                    />
                  </div>
                  
                  <button
                    type="submit"
                    disabled={inquirySending || pg.availableBeds === 0}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-extrabold text-xs py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    {inquirySending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Send Booking Inquiry
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="text-center py-4 bg-gray-50 border border-gray-100 rounded-2xl">
                  <p className="text-gray-400 text-xs font-bold">Only students/tenants can send inquiries.</p>
                </div>
              )
            ) : (
              <div className="text-center py-6 bg-purple-50/50 border border-purple-100 rounded-2xl">
                <p className="text-gray-500 text-xs font-semibold mb-4">Log in as student to check contact details or make reservations.</p>
                <Link
                  to="/login"
                  className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-extrabold px-6 py-2.5 rounded-xl transition-colors inline-block"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>

          {/* Map display */}
          <div className="h-72">
            <PgMap listings={[pg]} center={[pg.latitude, pg.longitude]} showRadius={false} />
          </div>
        </div>

      </div>
    </div>
  );
}
