/**
 * Example: How to integrate Voice Assistant into your FINSATHI app
 * 
 * This file shows different integration patterns and use cases.
 */

import React from 'react';
import { VoiceAssistant } from './VoiceAssistant';

// ============================================================================
// EXAMPLE 1: Basic Integration
// ============================================================================

export const BasicVoiceAssistantExample = () => {
  return (
    <div className="app">
      {/* Your app content */}
      <h1>FINSATHI Dashboard</h1>
      
      {/* Add voice assistant - it will float in bottom-right corner */}
      <VoiceAssistant apiUrl="http://localhost:3001" />
    </div>
  );
};

// ============================================================================
// EXAMPLE 2: With User Context
// ============================================================================

export const VoiceAssistantWithContext = () => {
  const currentUser = {
    id: 'user123',
    name: 'John Doe',
    balance: 5420.50
  };

  return (
    <div className="app">
      <h1>Welcome, {currentUser.name}</h1>
      
      {/* Voice assistant with user context */}
      <VoiceAssistant 
        apiUrl="http://localhost:3001"
      />
    </div>
  );
};

// ============================================================================
// EXAMPLE 3: Conditional Rendering (Only for logged-in users)
// ============================================================================

export const ConditionalVoiceAssistant = () => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);

  return (
    <div className="app">
      {isLoggedIn ? (
        <>
          <h1>Dashboard</h1>
          {/* Only show voice assistant when logged in */}
          <VoiceAssistant apiUrl="http://localhost:3001" />
        </>
      ) : (
        <div>Please log in</div>
      )}
    </div>
  );
};

// ============================================================================
// EXAMPLE 4: Multiple Pages with Voice Assistant
// ============================================================================

export const AppWithVoiceAssistant = () => {
  const [currentPage, setCurrentPage] = React.useState('dashboard');

  return (
    <div className="app">
      <nav>
        <button onClick={() => setCurrentPage('dashboard')}>Dashboard</button>
        <button onClick={() => setCurrentPage('transactions')}>Transactions</button>
        <button onClick={() => setCurrentPage('goals')}>Goals</button>
      </nav>

      {currentPage === 'dashboard' && <DashboardPage />}
      {currentPage === 'transactions' && <TransactionsPage />}
      {currentPage === 'goals' && <GoalsPage />}

      {/* Voice assistant persists across all pages */}
      <VoiceAssistant apiUrl="http://localhost:3001" />
    </div>
  );
};

// ============================================================================
// EXAMPLE 5: Custom Styling
// ============================================================================

export const CustomStyledVoiceAssistant = () => {
  return (
    <div className="app">
      <h1>FINSATHI</h1>
      
      {/* Add custom CSS class for positioning */}
      <div className="custom-voice-position">
        <VoiceAssistant apiUrl="http://localhost:3001" />
      </div>
      
      <style>{`
        .custom-voice-position .voice-assistant {
          bottom: 80px;  /* Move up to avoid footer */
          right: 20px;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// EXAMPLE 6: Production Configuration
// ============================================================================

export const ProductionVoiceAssistant = () => {
  // Use environment variable for API URL
  const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';

  return (
    <div className="app">
      <h1>FINSATHI</h1>
      <VoiceAssistant apiUrl={apiUrl} />
    </div>
  );
};

// ============================================================================
// EXAMPLE 7: With Error Boundary
// ============================================================================

class VoiceAssistantErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Voice Assistant Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return null; // Silently fail - app continues working
    }

    return this.props.children;
  }
}

export const SafeVoiceAssistant = () => {
  return (
    <div className="app">
      <h1>FINSATHI</h1>
      
      {/* Wrap in error boundary so voice assistant errors don't crash the app */}
      <VoiceAssistantErrorBoundary>
        <VoiceAssistant apiUrl="http://localhost:3001" />
      </VoiceAssistantErrorBoundary>
    </div>
  );
};

// ============================================================================
// EXAMPLE 8: Mobile-Responsive Integration
// ============================================================================

export const ResponsiveVoiceAssistant = () => {
  const [isMobile, setIsMobile] = React.useState(window.innerWidth < 768);

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="app">
      <h1>FINSATHI</h1>
      
      {/* Voice assistant adapts to mobile automatically via CSS */}
      <VoiceAssistant apiUrl="http://localhost:3001" />
      
      {isMobile && (
        <div className="mobile-hint">
          Tap the voice button to speak with your financial assistant
        </div>
      )}
    </div>
  );
};

// ============================================================================
// USAGE IN YOUR MAIN APP
// ============================================================================

/**
 * In your main App.tsx, simply add:
 * 
 * import { VoiceAssistant } from './components/VoiceAssistant';
 * 
 * function App() {
 *   return (
 *     <div className="app">
 *       {/* Your existing app code *\/}
 *       <VoiceAssistant apiUrl="http://localhost:3001" />
 *     </div>
 *   );
 * }
 */

// Dummy components for examples
const DashboardPage = () => <div>Dashboard Content</div>;
const TransactionsPage = () => <div>Transactions Content</div>;
const GoalsPage = () => <div>Goals Content</div>;
