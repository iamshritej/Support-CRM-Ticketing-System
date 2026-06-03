import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Ticket, Note, TicketStatus } from '../types';

interface TicketDetailProps {
  ticketId: string;
  onNavigate: (page: string, ticketId?: string) => void;
}

export const TicketDetail: React.FC<TicketDetailProps> = ({ ticketId, onNavigate }) => {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    loadTicket();
  }, [ticketId]);

  const loadTicket = async () => {
    setLoading(true);
    setError(null);
    const result = await api.getTicket(ticketId);
    if (result) {
      setTicket(result.ticket);
      setNotes(result.notes);
    } else {
      setError('Ticket not found');
    }
    setLoading(false);
  };

  const handleStatusChange = async (newStatus: TicketStatus) => {
    if (!ticket || ticket.status === newStatus) return;
    
    setUpdatingStatus(true);
    try {
      await api.updateTicket(ticketId, { status: newStatus });
      setTicket(prev => prev ? { ...prev, status: newStatus, updated_at: new Date().toISOString() } : null);
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setAddingNote(true);
    try {
      await api.updateTicket(ticketId, { note: newNote });
      const newNoteObj: Note = {
        id: crypto.randomUUID(),
        ticket_id: ticketId,
        note_text: newNote,
        created_at: new Date().toISOString(),
      };
      setNotes(prev => [newNoteObj, ...prev]);
      setNewNote('');
    } catch (err) {
      console.error('Failed to add note:', err);
    } finally {
      setAddingNote(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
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
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Closed':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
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

  const statusOptions: TicketStatus[] = ['Open', 'In Progress', 'Closed'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 text-center">
          <span className="text-5xl mb-4 block">😕</span>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Ticket Not Found</h2>
          <p className="text-gray-500 mb-6">
            The ticket "{ticketId}" could not be found. It may have been deleted or the ID is incorrect.
          </p>
          <button
            onClick={() => onNavigate('tickets')}
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
          >
            ← Back to Tickets
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => onNavigate('tickets')}
          className="text-gray-500 hover:text-gray-700 mb-4 inline-flex items-center gap-1 text-sm"
        >
          ← Back to Tickets
        </button>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl font-mono font-bold text-indigo-600">{ticket.ticket_id}</span>
              <span className={`inline-flex items-center gap-1 px-3 py-1 text-sm font-medium rounded-full border ${getStatusColor(ticket.status)}`}>
                {getStatusIcon(ticket.status)} {ticket.status}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{ticket.subject}</h1>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <span>📝</span> Issue Description
            </h2>
            <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{ticket.description}</p>
          </div>

          {/* Notes Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <span>💬</span> Notes & Comments
                <span className="ml-auto text-sm font-normal text-gray-500">{notes.length} note{notes.length !== 1 ? 's' : ''}</span>
              </h2>
            </div>

            {/* Add Note Form */}
            <form onSubmit={handleAddNote} className="px-6 py-4 bg-gray-50 border-b border-gray-100">
              <div className="flex gap-3">
                <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0">
                  A
                </div>
                <div className="flex-1">
                  <textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a note or comment..."
                    rows={3}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                  />
                  <div className="flex justify-end mt-2">
                    <button
                      type="submit"
                      disabled={!newNote.trim() || addingNote}
                      className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {addingNote ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Adding...
                        </>
                      ) : (
                        'Add Note'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </form>

            {/* Notes List */}
            {notes.length === 0 ? (
              <div className="px-6 py-8 text-center">
                <span className="text-3xl mb-2 block">📭</span>
                <p className="text-gray-500">No notes yet. Add a note above to start the conversation.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notes.map((note) => (
                  <div key={note.id} className="px-6 py-4">
                    <div className="flex gap-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-semibold flex-shrink-0">
                        A
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900">Admin</span>
                          <span className="text-sm text-gray-500">{formatDate(note.created_at)}</span>
                        </div>
                        <p className="text-gray-700 whitespace-pre-wrap">{note.note_text}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Update */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Update Status</h3>
            <div className="space-y-2">
              {statusOptions.map((status) => (
                <button
                  key={status}
                  onClick={() => handleStatusChange(status)}
                  disabled={updatingStatus}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
                    ticket.status === status
                      ? getStatusColor(status) + ' border-2'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  } ${updatingStatus ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <span className="text-lg">{getStatusIcon(status)}</span>
                  <span className={`font-medium ${ticket.status === status ? '' : 'text-gray-700'}`}>
                    {status}
                  </span>
                  {ticket.status === status && (
                    <span className="ml-auto">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Customer Details</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                  <span className="text-xl">👤</span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{ticket.customer_name}</p>
                  <p className="text-sm text-gray-500">Customer</p>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Email</p>
                <a
                  href={`mailto:${ticket.customer_email}`}
                  className="text-indigo-600 hover:text-indigo-700 font-medium"
                >
                  {ticket.customer_email}
                </a>
              </div>
            </div>
          </div>

          {/* Ticket Metadata */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Ticket Info</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Ticket ID</p>
                <p className="font-mono font-medium text-gray-900">{ticket.ticket_id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p className="text-gray-900">{formatDate(ticket.created_at)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Last Updated</p>
                <p className="text-gray-900">{formatDate(ticket.updated_at)}</p>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <a
                href={`mailto:${ticket.customer_email}?subject=Re: ${ticket.subject} [${ticket.ticket_id}]`}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors w-full"
              >
                <span>✉️</span>
                Send Email
              </a>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Link copied to clipboard!');
                }}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors w-full"
              >
                <span>🔗</span>
                Copy Link
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
