# Support CRM - Customer Ticketing System

A fully functional web-based customer support management system built with React, TypeScript, and Tailwind CSS. This system handles support tickets, customer data, and team collaboration.

![Support CRM](https://img.shields.io/badge/Status-Ready%20to%20Deploy-green)
![React](https://img.shields.io/badge/React-18+-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4+-blue)

## 🚀 Features

### Core Features (Implemented)
1. **Create Tickets** - Customer name, email, issue title, description, auto-generated ticket ID & timestamp
2. **List All Tickets** - Clean list view with ID, Name, Title, Status, and Date
3. **Search Functionality** - Quick search across names, IDs, emails, and descriptions
4. **Filter by Status** - Filter by: Open, In Progress, Closed
5. **View & Update Tickets** - Detailed view, status updates, notes/comments

### Additional Features
- 📊 **Dashboard** - Overview with statistics and recent tickets
- 💬 **Notes System** - Add comments and notes to tickets
- 📱 **Mobile Responsive** - Works on all devices
- 🎨 **Professional UI** - Clean, modern design with Tailwind CSS
- ⚡ **Real-time Updates** - Instant UI updates on all actions

## 🛠️ Technology Stack

- **Frontend**: React 18+ with TypeScript
- **Styling**: Tailwind CSS 4
- **Build Tool**: Vite
- **Data Storage**: LocalStorage (simulated API)
- **Icons**: Emoji-based icons (no external dependencies)

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/support-crm.git

# Navigate to project directory
cd support-crm

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## 🌐 Deployment Options

### Vercel (Recommended)
1. Push code to GitHub
2. Import project to [Vercel](https://vercel.com)
3. Deploy automatically

### Netlify
1. Push code to GitHub
2. Import project to [Netlify](https://netlify.com)
3. Build command: `npm run build`
4. Publish directory: `dist`

### Railway
1. Connect GitHub repository
2. Railway auto-detects Vite
3. Deploy with one click

## 📊 Database Schema

### Tickets Table
| Field | Type | Description |
|-------|------|-------------|
| id | PK | Primary key (UUID) |
| ticket_id | TEXT | Unique ID (e.g., TKT-0001) |
| customer_name | TEXT | Customer's full name |
| customer_email | TEXT | Customer's email |
| subject | TEXT | Issue title |
| description | TEXT | Issue description |
| status | ENUM | Open/In Progress/Closed |
| created_at | TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

### Notes Table
| Field | Type | Description |
|-------|------|-------------|
| id | PK | Primary key (UUID) |
| ticket_id | FK | Reference to tickets |
| note_text | TEXT | Note content |
| created_at | TIMESTAMP | Creation timestamp |

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/tickets` | Create new ticket |
| GET | `/api/tickets` | List all tickets (with search/filter) |
| GET | `/api/tickets/{ticket_id}` | Get ticket details |
| PUT | `/api/tickets/{ticket_id}` | Update ticket status/notes |

## 🔧 Connecting to FastAPI Backend

To connect this frontend to a real FastAPI backend:

1. Create your FastAPI backend with the endpoints above
2. Update `src/services/api.ts` to make real HTTP calls:

```typescript
const API_BASE_URL = 'https://your-api.railway.app';

export const api = {
  createTicket: async (input: CreateTicketInput) => {
    const response = await fetch(`${API_BASE_URL}/api/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    return response.json();
  },
  // ... other methods
};
```

## 📁 Project Structure

```
support-crm/
├── src/
│   ├── components/
│   │   ├── Layout.tsx        # Main layout wrapper
│   │   ├── Dashboard.tsx     # Dashboard with stats
│   │   ├── TicketList.tsx    # All tickets view
│   │   ├── CreateTicket.tsx  # New ticket form
│   │   └── TicketDetail.tsx  # Single ticket view
│   ├── services/
│   │   └── api.ts            # API service layer
│   ├── types/
│   │   └── index.ts          # TypeScript types
│   ├── App.tsx               # Main app component
│   ├── main.tsx              # Entry point
│   └── index.css             # Global styles
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎯 Key Design Decisions

1. **Component Architecture**: Modular components for easy maintenance
2. **Type Safety**: Full TypeScript for better developer experience
3. **API Abstraction**: Service layer allows easy backend swap
4. **Responsive Design**: Mobile-first approach with Tailwind
5. **State Management**: React useState for simplicity (can scale to Redux/Zustand)

## 🔮 Future Improvements

- [ ] User authentication system
- [ ] Email notifications
- [ ] File attachments
- [ ] Ticket priority levels
- [ ] Assignment to team members
- [ ] Analytics dashboard
- [ ] Export to CSV/PDF
- [ ] Keyboard shortcuts
- [ ] Dark mode support

## 📝 License

MIT License - feel free to use for any purpose.

## 👤 Author

Built for Datastraw Technologies Internship Assignment

---

**Happy Coding! 🚀**
