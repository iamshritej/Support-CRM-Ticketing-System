import React, { useEffect, useState, useMemo } from 'react';
import { api } from '../services/api';
import { Ticket, TicketStatus } from '../types';

interface TicketListProps {
  onNavigate: (page: string, ticketId?: string) => void;
}

export const TicketList: React.FC<TicketListProps> = ({ onNavigate }) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'All'>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    setLoading(true);
    const data = await api.getTickets();
    setTickets(data);
    setLoading(false);
  };

  const filteredTickets = useMemo(() => {
    let result = [...tickets];

    // Filter by status
    if (statusFilter !== 'All') {
      result = result.filter(t => t.status === statusFilter);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(t =>
        t.ticket_id.toLowerCase().includes(query) ||
        t.customer_name.toLowerCase().includes(query) ||
        t.customer_email.toLowerCase().includes(query) ||
        t.subject.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query)
      );
    }

    // Sort
    result.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [tickets, searchQuery, statusFilter, sortBy]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Closed':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Open':
        return '🟡';
      case 'In Progress':
        return '🔵';
      case 'Closed':
        return '🟢';
      default:
        return '⚪';
    }
  };

  const statusOptions: (TicketStatus | 'All')[] = ['All', 'Open', 'In Progress', 'Closed'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">All Tickets</h1>
          <p className="mt-1 text-gray-500">
            {filteredTickets.length} ticket{filteredTickets.length !== 1 ? 's' : ''} found
          </p>
        </div>
        <button
          onClick={() => onNavigate('create')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <span>➕</span>
          New Ticket
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
              <input
                type="text"
                placeholder="Search by ID, name, email, or subject..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex gap-2 flex-wrap">
            {statusOptions.map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  statusFilter === status
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {status === 'All' ? '📋 All' : `${getStatusIcon(status)} ${status}`}
              </button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
            className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Tickets Grid/List */}
      {filteredTickets.length === 0 ? (
        <div className="bg-white rounded-xl p-12 shadow-sm border border-gray-100 text-center">
          <span className="text-5xl mb-4 block">🔍</span>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets found</h3>
          <p className="text-gray-500 mb-4">
            {searchQuery || statusFilter !== 'All'
              ? 'Try adjusting your search or filter criteria'
              : 'Create your first support ticket to get started'}
          </p>
          {searchQuery || statusFilter !== 'All' ? (
            <button
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('All');
              }}
              className="text-indigo-600 hover:text-indigo-700 font-medium"
            >
              Clear Filters
            </button>
          ) : (
            <button
              onClick={() => onNavigate('create')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <span>➕</span>
              Create Ticket
            </button>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Table Header - Desktop */}
          <div className="hidden lg:grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 border-b border-gray-100 text-sm font-medium text-gray-500">
            <div className="col-span-2">Ticket ID</div>
            <div className="col-span-3">Customer</div>
            <div className="col-span-3">Subject</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2">Created</div>
          </div>

          {/* Ticket Rows */}
          <div className="divide-y divide-gray-100">
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => onNavigate('detail', ticket.ticket_id)}
                className="px-6 py-4 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                {/* Desktop View */}
                <div className="hidden lg:grid grid-cols-12 gap-4 items-center">
                  <div className="col-span-2">
                    <span className="font-mono font-medium text-indigo-600">{ticket.ticket_id}</span>
                  </div>
                  <div className="col-span-3">
                    <p className="font-medium text-gray-900 truncate">{ticket.customer_name}</p>
                    <p className="text-sm text-gray-500 truncate">{ticket.customer_email}</p>
                  </div>
                  <div className="col-span-3">
                    <p className="text-gray-900 truncate">{ticket.subject}</p>
                  </div>
                  <div className="col-span-2">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(ticket.status)}`}>
                      {getStatusIcon(ticket.status)} {ticket.status}
                    </span>
                  </div>
                  <div className="col-span-2 text-sm text-gray-500">
                    {formatDate(ticket.created_at)}
                  </div>
                </div>

                {/* Mobile View */}
                <div className="lg:hidden space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-mono font-medium text-indigo-600">{ticket.ticket_id}</span>
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-full border ${getStatusColor(ticket.status)}`}>
                      {getStatusIcon(ticket.status)} {ticket.status}
                    </span>
                  </div>
                  <h3 className="font-medium text-gray-900">{ticket.subject}</h3>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{ticket.customer_name}</span>
                    <span>{formatDate(ticket.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pagination Info */}
      {filteredTickets.length > 0 && (
        <div className="text-center text-sm text-gray-500">
          Showing {filteredTickets.length} of {tickets.length} tickets
        </div>
      )}
    </div>
  );
};
