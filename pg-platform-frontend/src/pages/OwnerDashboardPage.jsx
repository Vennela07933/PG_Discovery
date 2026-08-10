import React, { useState, useEffect } from 'react';
import { pgService } from '../services/pgService';
import { useAuth } from '../context/AuthContext';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import {
  Building2, Users, FileText, CheckCircle, Clock, Check, X,
  Trash2, Edit, Plus, Loader2, Save, Send, MessageSquare, Info
} from 'lucide-react';
import toast from 'react-hot-toast';

// Register ChartJS modules
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const MOCK_PHOTOS = [
  'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80'
];

export default function OwnerDashboardPage() {
  const { user } = useAuth();
  
  const [activeTab, setActiveTab] = useState('LISTINGS'); // LISTINGS, INQUIRIES, REVIEWS, VERIFY
  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Listing Form Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: 'Bangalore',
    latitude: 12.9716,
    longitude: 77.5946,
    description: '',
    totalBeds: 20,
    availableBeds: 20,
    rentMin: 6000,
    rentMax: 12000,
    foodType: 'BOTH',
    genderType: 'CO_ED',
    roomType: 'DOUBLE',
    amenities: ['WiFi', 'AC', 'Power Backup'],
    photoUrls: []
  });

  // Review reply state
  const [replyingReviewId, setReplyingReviewId] = useState(null);
  const [replyText, setReplyText] = useState('');

  // Mock Verification state
  const [verifyDocs, setVerifyDocs] = useState({ gstNumber: '', pgLicense: '' });
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const listingsData = await pgService.getMyListings();
      setListings(listingsData);
      
      const inquiriesData = await pgService.getMyInquiries();
      setInquiries(inquiriesData);

      // Fetch reviews for all owner listings
      const allReviews = [];
      for (const pg of listingsData) {
        const revs = await pgService.getReviewsForPg(pg.id);
        allReviews.push(...revs);
      }
      setReviews(allReviews);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleInquiryStatus = async (inqId, status) => {
    try {
      await pgService.updateInquiryStatus(inqId, status);
      toast.success(`Inquiry status updated to ${status}`);
      
      // Update local state
      setInquiries(inquiries.map(inq => inq.id === inqId ? { ...inq, status } : inq));
    } catch (err) {
      console.error(err);
      toast.error('Failed to update inquiry status');
    }
  };

  const handleVacancyChange = async (pgId, currentAvailable, delta, totalBeds) => {
    const nextVal = currentAvailable + delta;
    if (nextVal < 0 || nextVal > totalBeds) return;

    try {
      await pgService.updateVacancy(pgId, nextVal);
      setListings(listings.map(pg => pg.id === pgId ? { ...pg, availableBeds: nextVal } : pg));
      toast.success('Vacancy beds updated successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to update vacancy');
    }
  };

  const handleDeleteListing = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await pgService.deleteListing(id);
      setListings(listings.filter(pg => pg.id !== id));
      toast.success('Listing deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete listing');
    }
  };

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({
      name: '',
      address: '',
      city: 'Bangalore',
      latitude: 12.9716,
      longitude: 77.5946,
      description: '',
      totalBeds: 20,
      availableBeds: 20,
      rentMin: 6000,
      rentMax: 12000,
      foodType: 'BOTH',
      genderType: 'CO_ED',
      roomType: 'DOUBLE',
      amenities: ['WiFi', 'AC', 'Power Backup'],
      photoUrls: [MOCK_PHOTOS[0], MOCK_PHOTOS[1]]
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (pg) => {
    setEditingId(pg.id);
    setFormData({
      name: pg.name,
      address: pg.address,
      city: pg.city,
      latitude: pg.latitude || 12.9716,
      longitude: pg.longitude || 77.5946,
      description: pg.description || '',
      totalBeds: pg.totalBeds,
      availableBeds: pg.availableBeds,
      rentMin: pg.rentMin,
      rentMax: pg.rentMax,
      foodType: pg.foodType || 'BOTH',
      genderType: pg.genderType || 'CO_ED',
      roomType: pg.roomType || 'DOUBLE',
      amenities: Array.from(pg.amenities || []),
      photoUrls: pg.photos?.map(p => p.photoUrl) || [MOCK_PHOTOS[0]]
    });
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        amenities: Array.isArray(formData.amenities)
          ? formData.amenities
          : Array.from(formData.amenities || [])
      };

      if (editingId) {
        await pgService.updateListing(editingId, payload);
        toast.success('Listing updated successfully!');
      } else {
        await pgService.createListing(payload);
        toast.success('Listing created successfully!');
      }
      setIsModalOpen(false);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save listing');
    }
  };

  const handleReviewReplySubmit = async (e, reviewId) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    try {
      await pgService.replyToReview(reviewId, replyText);
      toast.success('Reply submitted successfully!');
      setReplyingReviewId(null);
      setReplyText('');
      
      // Update local reviews array
      setReviews(reviews.map(r => r.id === reviewId ? { ...r, ownerReply: replyText } : r));
    } catch (err) {
      console.error(err);
      toast.error('Failed to submit response');
    }
  };

  const handleVerifySubmit = (e) => {
    e.preventDefault();
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      toast.success('Documents uploaded! Verification pending admin audit.');
      setVerifyDocs({ gstNumber: '', pgLicense: '' });
    }, 2000);
  };

  // Calculate statistics
  const totalBeds = listings.reduce((acc, curr) => acc + curr.totalBeds, 0);
  const occupiedBeds = totalBeds - listings.reduce((acc, curr) => acc + curr.availableBeds, 0);
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  // Chart configuration data
  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Booking Inquiries',
        data: [4, 12, 18, 10, 15, inquiries.length * 2, inquiries.length, 3, 5, 8, 9, 11],
        backgroundColor: '#8b5cf6',
        borderRadius: 8
      }
    ]
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-gray-400">
        <Loader2 className="w-10 h-10 animate-spin text-purple-600 mb-4" />
        <p className="font-semibold text-sm">Loading Owner Portal...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Page Title */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">Hostel Owner Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Manage listings, check inquiries, and view vacancy analytics</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-sm px-5 py-3 rounded-2xl flex items-center gap-2 shadow-md shadow-purple-100 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Add PG Listing
        </button>
      </div>

      {/* Analytics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-50 rounded-2xl text-purple-600">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Listings</p>
            <p className="text-2xl font-black text-gray-800">{listings.length}</p>
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Occupancy Rate</p>
            <p className="text-2xl font-black text-gray-800">{occupancyRate}%</p>
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Inquiries</p>
            <p className="text-2xl font-black text-gray-800">{inquiries.length}</p>
          </div>
        </div>

        <div className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending Tasks</p>
            <p className="text-2xl font-black text-gray-800">
              {inquiries.filter(i => i.status === 'PENDING').length} Inquiries
            </p>
          </div>
        </div>
      </div>

      {/* Tabs and Content Split */}
      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-3 flex flex-col gap-2 bg-white border border-gray-100 p-4 rounded-3xl shadow-sm self-start">
          {[
            { id: 'LISTINGS', label: 'My PG Listings', icon: <Building2 className="w-4 h-4" /> },
            { id: 'INQUIRIES', label: 'Tenant Inquiries', icon: <FileText className="w-4 h-4" /> },
            { id: 'REVIEWS', label: 'User Reviews', icon: <MessageSquare className="w-4 h-4" /> },
            { id: 'VERIFY', label: 'Get Verified Badge', icon: <CheckCircle className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-extrabold transition-all text-left ${
                activeTab === tab.id
                  ? 'bg-purple-50 text-purple-700 shadow-sm border border-purple-100'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800 border border-transparent'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Box */}
        <div className="lg:col-span-9 bg-white border border-gray-100 rounded-3xl p-8 shadow-sm flex flex-col gap-6">
          
          {/* TAB 1: LISTINGS */}
          {activeTab === 'LISTINGS' && (
            <div className="space-y-6">
              <h2 className="text-xl font-black text-gray-800">My PG Listings</h2>
              
              {listings.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 border border-dashed rounded-3xl">
                  <p className="text-gray-400 font-bold mb-4">No listings registered yet</p>
                  <button onClick={handleOpenAddModal} className="bg-purple-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl">
                    Create your first PG
                  </button>
                </div>
              ) : (
                <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase">
                        <th className="p-4">PG Name</th>
                        <th className="p-4">Location</th>
                        <th className="p-4">Rent Range</th>
                        <th className="p-4">Beds Availability</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-sm">
                      {listings.map((pg) => (
                        <tr key={pg.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="p-4 font-bold text-gray-800">{pg.name}</td>
                          <td className="p-4 text-gray-500">{pg.city}</td>
                          <td className="p-4 font-semibold text-purple-700">₹{pg.rentMin} - ₹{pg.rentMax}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleVacancyChange(pg.id, pg.availableBeds, -1, pg.totalBeds)}
                                className="w-6 h-6 border border-gray-200 rounded-full flex items-center justify-center font-black hover:bg-gray-100"
                              >
                                -
                              </button>
                              <span className="font-extrabold w-12 text-center">
                                {pg.availableBeds} / {pg.totalBeds}
                              </span>
                              <button
                                onClick={() => handleVacancyChange(pg.id, pg.availableBeds, 1, pg.totalBeds)}
                                className="w-6 h-6 border border-gray-200 rounded-full flex items-center justify-center font-black hover:bg-gray-100"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="p-4 flex gap-2 justify-center">
                            <button
                              onClick={() => handleOpenEditModal(pg)}
                              className="p-2 border border-gray-200 text-gray-500 hover:text-purple-600 rounded-lg hover:border-purple-200 transition-colors"
                              title="Edit PG details"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteListing(pg.id)}
                              className="p-2 border border-gray-200 text-red-500 hover:text-red-700 rounded-lg hover:border-red-200 transition-colors"
                              title="Delete Listing"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Analytics chart view */}
              <div className="pt-6 border-t border-gray-100">
                <h3 className="font-bold text-gray-800 text-base mb-4">Inquiry Traffic Analytics</h3>
                <div className="h-64 bg-gray-50 rounded-2xl p-4 border border-gray-100">
                  <Bar
                    data={chartData}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } }
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INQUIRIES */}
          {activeTab === 'INQUIRIES' && (
            <div className="space-y-6">
              <h2 className="text-xl font-black text-gray-800">Tenant Booking Inquiries</h2>

              {inquiries.length === 0 ? (
                <p className="text-gray-400 text-center py-8 text-sm">No inquiries received yet.</p>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="border border-gray-100 hover:border-purple-100 rounded-2xl p-5 shadow-sm transition-all flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-gray-800 text-sm">{inq.tenant.fullName}</span>
                          <span className="text-gray-400 text-xs">•</span>
                          <span className="text-purple-600 text-xs font-extrabold">{inq.pgListing.name}</span>
                          <span className="text-gray-400 text-xs">•</span>
                          <span className="text-gray-400 text-[10px] font-bold">
                            {new Date(inq.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-gray-600 text-xs italic bg-gray-50 p-3 rounded-xl border border-gray-100">{inq.message}</p>
                        
                        <div className="flex gap-4 text-xs font-semibold text-gray-500 pt-1">
                          <span>Phone: {inq.tenant.phone || 'N/A'}</span>
                          <span>Email: {inq.tenant.email}</span>
                          {inq.tenant.collegeName && <span>College: {inq.tenant.collegeName}</span>}
                        </div>
                      </div>

                      {/* Status and Action Buttons */}
                      <div className="flex flex-col items-end gap-2 shrink-0 self-center">
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                          inq.status === 'ACCEPTED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                          inq.status === 'REJECTED' ? 'bg-red-50 text-red-700 border-red-100' :
                          'bg-amber-50 text-amber-700 border-amber-100'
                        }`}>
                          {inq.status}
                        </span>

                        {inq.status === 'PENDING' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleInquiryStatus(inq.id, 'ACCEPTED')}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white p-1.5 rounded-lg shadow transition-colors flex items-center gap-1 text-[11px] font-bold"
                            >
                              <Check className="w-3.5 h-3.5" /> Accept
                            </button>
                            <button
                              onClick={() => handleInquiryStatus(inq.id, 'REJECTED')}
                              className="bg-red-500 hover:bg-red-600 text-white p-1.5 rounded-lg shadow transition-colors flex items-center gap-1 text-[11px] font-bold"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: REVIEWS */}
          {activeTab === 'REVIEWS' && (
            <div className="space-y-6">
              <h2 className="text-xl font-black text-gray-800">User Reviews</h2>

              {reviews.length === 0 ? (
                <p className="text-gray-400 text-center py-8 text-sm">No reviews received yet.</p>
              ) : (
                <div className="space-y-6">
                  {reviews.map((rev) => (
                    <div key={rev.id} className="border border-gray-100 hover:border-purple-100 rounded-2xl p-5 shadow-sm space-y-4">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <p className="font-bold text-gray-800 text-sm">
                            {rev.isAnonymous ? 'Anonymous Student' : rev.tenant.fullName}
                          </p>
                          <p className="text-[10px] text-purple-600 font-extrabold uppercase tracking-wide">
                            On: {rev.pgListing.name}
                          </p>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => {
                            const avgVal = (rev.ratingFood + rev.ratingCleanliness + rev.ratingWifi + rev.ratingStaff) / 4.0;
                            return <Star key={s} className={`w-3.5 h-3.5 ${s <= Math.round(avgVal) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />;
                          })}
                        </div>
                      </div>
                      
                      <p className="text-gray-600 text-xs leading-relaxed">{rev.comment}</p>

                      {/* Existing Response or Reply Form */}
                      {rev.ownerReply ? (
                        <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-3 text-xs leading-relaxed text-gray-600">
                          <span className="font-bold text-purple-800 block mb-1">Your reply:</span>
                          {rev.ownerReply}
                        </div>
                      ) : replyingReviewId === rev.id ? (
                        <form onSubmit={(e) => handleReviewReplySubmit(e, rev.id)} className="space-y-3 pt-2">
                          <textarea
                            rows={3}
                            placeholder="Write your response to the student..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl p-3 text-xs outline-none"
                            required
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setReplyingReviewId(null)}
                              className="text-xs font-bold text-gray-400 px-3 py-1.5 rounded-lg border hover:bg-gray-50"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-4 py-1.5 rounded-lg flex items-center gap-1"
                            >
                              <Send className="w-3 h-3" /> Submit Reply
                            </button>
                          </div>
                        </form>
                      ) : (
                        <button
                          onClick={() => { setReplyingReviewId(rev.id); setReplyText(''); }}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-600 hover:text-purple-700"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Reply to Review
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: VERIFY */}
          {activeTab === 'VERIFY' && (
            <div className="space-y-6">
              <div className="flex gap-4 bg-purple-50/50 border border-purple-100 rounded-2xl p-6">
                <Info className="w-6 h-6 text-purple-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-gray-800 text-sm">Why Get Verified?</h3>
                  <p className="text-gray-500 text-xs leading-relaxed mt-1">
                    Verified properties get highlighted in search results with a special badge, rank higher in standard searches, and receive 4x more tenant booking inquiries.
                  </p>
                </div>
              </div>

              <form onSubmit={handleVerifySubmit} className="space-y-4 max-w-lg">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">GST/Registration Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 29GGGGG1314R9Z8"
                    value={verifyDocs.gstNumber}
                    onChange={(e) => setVerifyDocs({ ...verifyDocs, gstNumber: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-3 px-4 text-xs outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">PG License Document (.pdf / JPG)</label>
                  <input
                    type="file"
                    className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2 px-3 text-xs outline-none file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200 cursor-pointer"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-extrabold text-xs px-6 py-3 rounded-xl shadow-md transition-all flex items-center gap-2"
                >
                  {isVerifying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Submit Documents'}
                </button>
              </form>
            </div>
          )}

        </div>
      </div>

      {/* Listing Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8 relative space-y-6">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 font-extrabold"
            >
              ✕
            </button>

            <h2 className="text-2xl font-black text-gray-800">
              {editingId ? 'Edit PG Listing' : 'Add New PG Listing'}
            </h2>

            <form onSubmit={handleFormSubmit} className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">PG Listing Name</label>
                <input
                  type="text"
                  placeholder="e.g. Stanza Living Tokyo House"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Address Details</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Sector 1, HSR Layout, near NIFT"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Food Service</label>
                <select
                  value={formData.foodType}
                  onChange={(e) => setFormData({ ...formData, foodType: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3 text-xs outline-none"
                >
                  <option value="VEG">Veg Only</option>
                  <option value="NON_VEG">Non-Veg Only</option>
                  <option value="BOTH">Both Veg & Non-Veg</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Gender Restriction</label>
                <select
                  value={formData.genderType}
                  onChange={(e) => setFormData({ ...formData, genderType: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3 text-xs outline-none"
                >
                  <option value="BOYS">Boys Only</option>
                  <option value="GIRLS">Girls Only</option>
                  <option value="CO_ED">Co-Ed</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Room Sharing Type</label>
                <select
                  value={formData.roomType}
                  onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3 text-xs outline-none"
                >
                  <option value="SINGLE">Single Room</option>
                  <option value="DOUBLE">Double Sharing</option>
                  <option value="SHARING">Multi Sharing</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Latitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Longitude</label>
                <input
                  type="number"
                  step="0.0001"
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Total Beds Count</label>
                <input
                  type="number"
                  value={formData.totalBeds}
                  onChange={(e) => setFormData({ ...formData, totalBeds: parseInt(e.target.value) })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Available Beds Count</label>
                <input
                  type="number"
                  value={formData.availableBeds}
                  onChange={(e) => setFormData({ ...formData, availableBeds: parseInt(e.target.value) })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Min Rent per Month (₹)</label>
                <input
                  type="number"
                  value={formData.rentMin}
                  onChange={(e) => setFormData({ ...formData, rentMin: parseFloat(e.target.value) })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Max Rent per Month (₹)</label>
                <input
                  type="number"
                  value={formData.rentMax}
                  onChange={(e) => setFormData({ ...formData, rentMax: parseFloat(e.target.value) })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1">Listing Description</label>
                <textarea
                  rows={3}
                  placeholder="Detail your facilities. Power backup specifications, rules, wifi speeds..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 rounded-xl py-2.5 px-3.5 text-xs outline-none"
                  required
                />
              </div>

              <div className="col-span-2 flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs font-bold text-gray-400 px-5 py-2.5 rounded-xl border hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-6 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md shadow-purple-100"
                >
                  <Save className="w-4 h-4" />
                  Save PG Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
