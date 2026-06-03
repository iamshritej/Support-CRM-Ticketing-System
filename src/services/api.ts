import { Ticket, Note, CreateTicketInput, UpdateTicketInput, TicketStatus } from '../types';

// LocalStorage keys
const TICKETS_KEY = 'crm_tickets';
const NOTES_KEY = 'crm_notes';
const TICKET_COUNTER_KEY = 'crm_ticket_counter';

// Helper functions for localStorage
const getTickets = (): Ticket[] => {
  const data = localStorage.getItem(TICKETS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveTickets = (tickets: Ticket[]): void => {
  localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
};

const getNotes = (): Note[] => {
  const data = localStorage.getItem(NOTES_KEY);
  return data ? JSON.parse(data) : [];
};

const saveNotes = (notes: Note[]): void => {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
};

const getNextTicketId = (): string => {
  const counter = parseInt(localStorage.getItem(TICKET_COUNTER_KEY) || '0') + 1;
  localStorage.setItem(TICKET_COUNTER_KEY, counter.toString());
  return `TKT-${counter.toString().padStart(4, '0')}`;
};

// Generate UUID
const generateId = (): string => {
  return crypto.randomUUID();
};

// Simulate API delay
const delay = (ms: number = 300): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// API Functions
export const api = {
  // POST /api/tickets
  createTicket: async (input: CreateTicketInput): Promise<{ ticket_id: string; created_at: string }> => {
    await delay();
    
    const tickets = getTickets();
    const ticket_id = getNextTicketId();
    const now = new Date().toISOString();
    
    const newTicket: Ticket = {
      id: generateId(),
      ticket_id,
      customer_name: input.customer_name,
      customer_email: input.customer_email,
      subject: input.subject,
      description: input.description,
      status: 'Open',
      created_at: now,
      updated_at: now,
    };
    
    tickets.unshift(newTicket);
    saveTickets(tickets);
    
    return { ticket_id, created_at: now };
  },

  // GET /api/tickets
  getTickets: async (params?: { status?: TicketStatus; search?: string }): Promise<Ticket[]> => {
    await delay();
    
    let tickets = getTickets();
    
    if (params?.status) {
      tickets = tickets.filter(t => t.status === params.status);
    }
    
    if (params?.search) {
      const searchLower = params.search.toLowerCase();
      tickets = tickets.filter(t =>
        t.ticket_id.toLowerCase().includes(searchLower) ||
        t.customer_name.toLowerCase().includes(searchLower) ||
        t.customer_email.toLowerCase().includes(searchLower) ||
        t.subject.toLowerCase().includes(searchLower) ||
        t.description.toLowerCase().includes(searchLower)
      );
    }
    
    return tickets;
  },

  // GET /api/tickets/{ticket_id}
  getTicket: async (ticket_id: string): Promise<{ ticket: Ticket; notes: Note[] } | null> => {
    await delay();
    
    const tickets = getTickets();
    const ticket = tickets.find(t => t.ticket_id === ticket_id);
    
    if (!ticket) return null;
    
    const allNotes = getNotes();
    const notes = allNotes.filter(n => n.ticket_id === ticket_id).sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    
    return { ticket, notes };
  },

  // PUT /api/tickets/{ticket_id}
  updateTicket: async (ticket_id: string, input: UpdateTicketInput): Promise<{ success: boolean; updated_at: string }> => {
    await delay();
    
    const tickets = getTickets();
    const ticketIndex = tickets.findIndex(t => t.ticket_id === ticket_id);
    
    if (ticketIndex === -1) {
      throw new Error('Ticket not found');
    }
    
    const now = new Date().toISOString();
    
    if (input.status) {
      tickets[ticketIndex].status = input.status;
      tickets[ticketIndex].updated_at = now;
    }
    
    if (input.note) {
      const notes = getNotes();
      const newNote: Note = {
        id: generateId(),
        ticket_id,
        note_text: input.note,
        created_at: now,
      };
      notes.unshift(newNote);
      saveNotes(notes);
    }
    
    saveTickets(tickets);
    
    return { success: true, updated_at: now };
  },

  // Get dashboard stats
  getStats: async (): Promise<{ total: number; open: number; inProgress: number; closed: number }> => {
    await delay(100);
    
    const tickets = getTickets();
    
    return {
      total: tickets.length,
      open: tickets.filter(t => t.status === 'Open').length,
      inProgress: tickets.filter(t => t.status === 'In Progress').length,
      closed: tickets.filter(t => t.status === 'Closed').length,
    };
  },

  // Initialize with sample data if empty
  initializeSampleData: async (): Promise<void> => {
    const tickets = getTickets();
    if (tickets.length > 0) return;

    const sampleTickets: CreateTicketInput[] = [
      {
        customer_name: 'John Smith',
        customer_email: 'john.smith@example.com',
        subject: 'Unable to access my account',
        description: 'I have been trying to log into my account for the past 2 hours but keep getting an error message saying "Invalid credentials". I am sure my password is correct. Please help!',
      },
      {
        customer_name: 'Sarah Johnson',
        customer_email: 'sarah.j@company.org',
        subject: 'Billing discrepancy on invoice #4521',
        description: 'I noticed that my latest invoice shows a charge of $299 instead of the agreed $199 monthly plan. Could you please look into this and correct the billing?',
      },
      {
        customer_name: 'Michael Chen',
        customer_email: 'mchen@techfirm.io',
        subject: 'Feature request: Export to PDF',
        description: 'It would be really helpful if we could export our reports to PDF format. Currently we can only export to CSV which is not ideal for sharing with stakeholders.',
      },
      {
        customer_name: 'Emily Davis',
        customer_email: 'emily.davis@startup.co',
        subject: 'Integration with Slack not working',
        description: 'We recently set up the Slack integration but notifications are not coming through. We have followed all the steps in the documentation.',
      },
      {
        customer_name: 'Robert Wilson',
        customer_email: 'rwilson@enterprise.com',
        subject: 'Need to upgrade our plan',
        description: 'Our team has grown significantly and we need to upgrade from the Team plan to the Enterprise plan. Can you help us with the migration process?',
      },
    ];

    for (const ticketData of sampleTickets) {
      await api.createTicket(ticketData);
    }

    // Update some ticket statuses
    const allTickets = getTickets();
    if (allTickets[1]) {
      await api.updateTicket(allTickets[1].ticket_id, { status: 'In Progress', note: 'Looking into the billing system now.' });
    }
    if (allTickets[3]) {
      await api.updateTicket(allTickets[3].ticket_id, { status: 'In Progress', note: 'Investigating the Slack API connection.' });
    }
    if (allTickets[4]) {
      await api.updateTicket(allTickets[4].ticket_id, { status: 'Closed', note: 'Upgrade completed successfully. Customer confirmed.' });
    }
  },
};
