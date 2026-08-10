import api from './api';

export const pgService = {
  // --- PG Listing Endpoints ---
  getAllListings: async () => {
    const response = await api.get('/api/pg/listings');
    return response.data;
  },

  getListingById: async (id) => {
    const response = await api.get(`/api/pg/listings/${id}`);
    return response.data;
  },

  getNearbyListings: async (lat, lng, radius = 2000) => {
    const response = await api.get(`/api/pg/listings/nearby`, {
      params: { lat, lng, radius }
    });
    return response.data;
  },

  searchListings: async (filters) => {
    const response = await api.get('/api/pg/listings/search', { params: filters });
    return response.data;
  },

  getMyListings: async () => {
    const response = await api.get('/api/pg/listings/my-listings');
    return response.data;
  },

  createListing: async (listingData) => {
    const response = await api.post('/api/pg/listings', listingData);
    return response.data;
  },

  updateListing: async (id, listingData) => {
    const response = await api.put(`/api/pg/listings/${id}`, listingData);
    return response.data;
  },

  updateVacancy: async (id, availableBeds) => {
    const response = await api.put(`/api/pg/listings/${id}/vacancy`, { availableBeds });
    return response.data;
  },

  deleteListing: async (id) => {
    const response = await api.delete(`/api/pg/listings/${id}`);
    return response.data;
  },

  verifyListing: async (id) => {
    const response = await api.put(`/api/pg/listings/${id}/verify`);
    return response.data;
  },

  // --- Review Endpoints ---
  getReviewsForPg: async (pgId) => {
    const response = await api.get(`/api/reviews/pg/${pgId}`);
    return response.data;
  },

  submitReview: async (reviewData) => {
    const response = await api.post('/api/reviews', reviewData);
    return response.data;
  },

  replyToReview: async (reviewId, reply) => {
    const response = await api.put(`/api/reviews/${reviewId}/reply`, { reply });
    return response.data;
  },

  deleteReview: async (reviewId) => {
    const response = await api.delete(`/api/reviews/${reviewId}`);
    return response.data;
  },

  // --- Inquiry Endpoints ---
  createInquiry: async (inquiryData) => {
    const response = await api.post('/api/inquiries', inquiryData);
    return response.data;
  },

  getMyInquiries: async () => {
    const response = await api.get('/api/inquiries/my-inquiries');
    return response.data;
  },

  getInquiriesForPg: async (pgId) => {
    const response = await api.get(`/api/inquiries/pg/${pgId}`);
    return response.data;
  },

  updateInquiryStatus: async (inquiryId, status) => {
    const response = await api.put(`/api/inquiries/${inquiryId}/status`, { status });
    return response.data;
  }
};
