import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { TicketList } from './components/TicketList';
import { CreateTicket } from './components/CreateTicket';
import { TicketDetail } from './components/TicketDetail';
import { api } from './services/api';

type Page = 'dashboard' | 'tickets' | 'create' | 'detail';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Initialize sample data on first load
    const init = async () => {
      await api.initializeSampleData();
      setInitialized(true);
    };
    init();
  }, []);

  const handleNavigate = (page: string, ticketId?: string) => {
    if (page === 'detail' && ticketId) {
      setSelectedTicketId(ticketId);
      setCurrentPage('detail');
    } else {
      setCurrentPage(page as Page);
      setSelectedTicketId(null);
    }
    // Scroll to top on navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!initialized) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading Support CRM...</p>
        </div>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'tickets':
        return <TicketList onNavigate={handleNavigate} />;
      case 'create':
        return <CreateTicket onNavigate={handleNavigate} />;
      case 'detail':
        return selectedTicketId ? (
          <TicketDetail ticketId={selectedTicketId} onNavigate={handleNavigate} />
        ) : (
          <TicketList onNavigate={handleNavigate} />
        );
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={handleNavigate}>
      <div className="animate-fadeIn">{renderPage()}</div>
    </Layout>
  );
}

export default App;
