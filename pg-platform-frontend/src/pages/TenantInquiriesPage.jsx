import React, { useState, useEffect } from 'react';
import { pgService } from '../services/pgService';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Calendar, MessageSquare, Phone, Mail, User, Info, CheckCircle2, XCircle, Clock, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TenantInquiriesPage() {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInquiries();
  }, []);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const data = await pgService.getMyInquiries();
      setInquiries(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load your inquiries');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'ACCEPTED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'REJECTED':
        return 'bg-red-50 text-red-700 border-red-100';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ACCEPTED':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'REJECTED':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-amber-600" />;
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-gray-400">
        <Loader2 className="w-10 h-10 animate-spin text-purple-600 mb-4" />
        <p className="font-semibold text-sm">Loading your inquiries...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-800 tracking-tight">My Booking Inquiries</h1>
        <p className="text-gray-500 text-sm mt-1">Track the reservation status of hostels you have contacted</p>
      </div>

      {inquiries.length === 0 ? (
        <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl p-8 shadow-sm">
          <p className="text-gray-400 font-bold mb-2">No Inquiries Found</p>
          <p className="text-gray-400 text-xs mb-6">Explore listings and contact owners to see them listed here.</p>
          <Link
            to="/listings"
            className="inline-flex bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs px-6 py-3 rounded-xl transition-all shadow-md active:scale-95"
          >
            Explore PGs
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {inquiries.map((inq) => {
            const pg = inq.pgListing;
            const owner = pg?.owner || {};
            const isAccepted = inq.status === 'ACCEPTED';

            return (
              <div
                key={inq.id}
                className="bg-white border border-gray-100 hover:border-purple-100 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all space-y-4"
              >
                {/* Header section */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-3">
                  <div>
                    <h3 className="font-black text-gray-800 text-lg hover:text-purple-600 transition-colors">
                      <Link to={`/listings/${pg.id}`}>{pg.name}</Link>
                    </h3>
                    <p className="text-gray-400 text-xs font-semibold">{pg.address}, {pg.city}</p>
                  </div>
                  
                  {/* Status badge */}
                  <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-extrabold tracking-wide uppercase self-start sm:self-auto ${getStatusStyle(inq.status)}`}>
                    {getStatusIcon(inq.status)}
                    {inq.status === 'PENDING' ? 'Pending Review' : inq.status}
                  </div>
                </div>

                <hr className="border-gray-50" />

                {/* Message details */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400 font-bold uppercase tracking-wider">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Message Sent
                  </div>
                  <p className="text-gray-600 text-xs italic bg-gray-50 p-4 rounded-2xl border border-gray-100">
                    "{inq.message}"
                  </p>
                  <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold">
                    <Calendar className="w-3.5 h-3.5" />
                    Sent on {new Date(inq.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </div>
                </div>

                {/* Owner contact details (only visible if status is ACCEPTED) */}
                {isAccepted ? (
                  <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-800 text-xs font-black uppercase tracking-wider">
                      <Info className="w-4 h-4" />
                      Booking Approved! Host Details Revealed
                    </div>
                    
                    <div className="grid sm:grid-cols-3 gap-3 text-xs text-gray-600 font-bold">
                      <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-emerald-100/50 shadow-sm">
                        <User className="w-4 h-4 text-emerald-600" />
                        <span>Owner: {owner.fullName}</span>
                      </div>
                      
                      <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-emerald-100/50 shadow-sm">
                        <Phone className="w-4 h-4 text-emerald-600" />
                        <span>Phone: <a href={`tel:${owner.phone}`} className="hover:underline text-emerald-700">{owner.phone || 'N/A'}</a></span>
                      </div>

                      <div className="flex items-center gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-emerald-100/50 shadow-sm">
                        <Mail className="w-4 h-4 text-emerald-600" />
                        <span>Email: <a href={`mailto:${owner.email}`} className="hover:underline text-emerald-700">{owner.email}</a></span>
                      </div>
                    </div>
                    
                    <p className="text-[10px] text-emerald-600 font-semibold italic">
                      Please call or write to the owner to confirm your move-in date and deposit procedures.
                    </p>
                  </div>
                ) : inq.status === 'REJECTED' ? (
                  <div className="bg-red-50/50 border border-red-100 rounded-2xl p-4 text-xs font-semibold text-red-600 leading-relaxed">
                    This inquiry was declined by the hostel management due to lack of vacancy or eligibility criteria. Feel free to explore other PG accommodations.
                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 text-xs font-semibold text-gray-400 italic">
                    Waiting for the owner to review your details and vacancy slots. Host contact details will appear here once approved.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
