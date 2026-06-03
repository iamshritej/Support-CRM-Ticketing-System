import React, { useState } from 'react';
import { api } from '../services/api';
import { CreateTicketInput } from '../types';

interface CreateTicketProps {
  onNavigate: (page: string, ticketId?: string) => void;
}

export const CreateTicket: React.FC<CreateTicketProps> = ({ onNavigate }) => {
  const [formData, setFormData] = useState<CreateTicketInput>({
    customer_name: '',
    customer_email: '',
    subject: '',
    description: '',
  });
  const [errors, setErrors] = useState<Partial<CreateTicketInput>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ ticket_id: string } | null>(null);

  const validateForm = (): boolean => {
    const newErrors: Partial<CreateTicketInput> = {};

    if (!formData.customer_name.trim()) {
      newErrors.customer_name = 'Customer name is required';
    }

    if (!formData.customer_email.trim()) {
      newErrors.customer_email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customer_email)) {
      newErrors.customer_email = 'Please enter a valid email address';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 20) {
      newErrors.description = 'Description must be at least 20 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const result = await api.createTicket(formData);
      setSuccess({ ticket_id: result.ticket_id });
      setFormData({
        customer_name: '',
        customer_email: '',
        subject: '',
        description: '',
      });
    } catch (error) {
      console.error('Failed to create ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof CreateTicketInput]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">✅</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Ticket Created Successfully!</h2>
          <p className="text-gray-500 mb-6">
            Your support ticket has been submitted and assigned the ID:
          </p>
          <div className="bg-indigo-50 rounded-lg p-4 mb-8">
            <span className="text-2xl font-mono font-bold text-indigo-600">{success.ticket_id}</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('detail', success.ticket_id)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              View Ticket →
            </button>
            <button
              onClick={() => setSuccess(null)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors"
            >
              Create Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => onNavigate('tickets')}
          className="text-gray-500 hover:text-gray-700 mb-4 inline-flex items-center gap-1 text-sm"
        >
          ← Back to Tickets
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Create New Ticket</h1>
        <p className="mt-1 text-gray-500">Fill out the form below to submit a new support request.</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 sm:p-8 shadow-sm border border-gray-100">
        <div className="space-y-6">
          {/* Customer Info Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-sm">👤</span>
              Customer Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="customer_name" className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="customer_name"
                  name="customer_name"
                  value={formData.customer_name}
                  onChange={handleChange}
                  placeholder="John Smith"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                    errors.customer_name ? 'border-red-300 bg-red-50' : 'border-gray-200'
                  }`}
                />
                {errors.customer_name && (
                  <p className="mt-1 text-sm text-red-500">{errors.customer_name}</p>
                )}
              </div>
              <div>
                <label htmlFor="customer_email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="customer_email"
                  name="customer_email"
                  value={formData.customer_email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                    errors.customer_email ? 'border-red-300 bg-red-50' : 'border-gray-200'
                  }`}
                />
                {errors.customer_email && (
                  <p className="mt-1 text-sm text-red-500">{errors.customer_email}</p>
                )}
              </div>
            </div>
          </div>

          {/* Divider */}
          <hr className="border-gray-100" />

          {/* Ticket Details Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-sm">🎫</span>
              Ticket Details
            </h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                  Subject <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Brief summary of the issue"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${
                    errors.subject ? 'border-red-300 bg-red-50' : 'border-gray-200'
                  }`}
                />
                {errors.subject && (
                  <p className="mt-1 text-sm text-red-500">{errors.subject}</p>
                )}
              </div>
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Please provide detailed information about your issue..."
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none ${
                    errors.description ? 'border-red-300 bg-red-50' : 'border-gray-200'
                  }`}
                />
                <div className="flex justify-between mt-1">
                  {errors.description ? (
                    <p className="text-sm text-red-500">{errors.description}</p>
                  ) : (
                    <p className="text-sm text-gray-400">Minimum 20 characters</p>
                  )}
                  <p className={`text-sm ${formData.description.length < 20 ? 'text-gray-400' : 'text-green-500'}`}>
                    {formData.description.length} characters
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm disabled:bg-indigo-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Creating Ticket...
                </>
              ) : (
                <>
                  <span>🎫</span>
                  Submit Ticket
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Help Text */}
      <div className="mt-6 bg-blue-50 rounded-xl p-4 border border-blue-100">
        <div className="flex gap-3">
          <span className="text-xl">💡</span>
          <div>
            <h4 className="font-medium text-blue-900">Tips for faster resolution</h4>
            <ul className="mt-1 text-sm text-blue-700 space-y-1">
              <li>• Be specific about the issue you're experiencing</li>
              <li>• Include any error messages you've seen</li>
              <li>• Mention steps to reproduce the problem</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
