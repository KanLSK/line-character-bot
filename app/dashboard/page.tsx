'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AdminNotification } from '../../types/admin';
import {
  Hospital,
  ClipboardList,
  MessageSquareReply,
  Zap,
  Inbox,
  MousePointerClick,
  Send,
  XCircle,
  RefreshCw,
  DatabaseZap,
  FlaskConical,
  Loader2,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Home,
} from 'lucide-react';

// --- Helper Component for Priority Badges ---
const PriorityIndicator = ({ priority }: { priority: string }) => {
  const styles: { [key: string]: string } = {
    high: 'bg-red-100 text-red-700 border-red-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    default: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const icons: { [key: string]: React.ReactNode } = {
    high: <AlertTriangle className="h-3 w-3" />,
    medium: <AlertCircle className="h-3 w-3" />,
    low: <CheckCircle className="h-3 w-3" />,
  };

  const priorityStyle = styles[priority] || styles.default;
  const priorityIcon = icons[priority] || null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-semibold rounded-full border ${priorityStyle}`}
    >
      {priorityIcon}
      {priority.charAt(0).toUpperCase() + priority.slice(1)}
    </span>
  );
};

export default function AdminDashboard() {
  const [pendingRequests, setPendingRequests] = useState<AdminNotification[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [adminMessage, setAdminMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [adminId] = useState('admin-' + Date.now());

  const fetchPendingRequests = async () => {
    if (!isFetching) setIsFetching(true);
    try {
      const response = await fetch('/api/admin/requests');
      if (response.ok) {
        const data = await response.json();
        setPendingRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Error fetching pending requests:', error);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(fetchPendingRequests, 5000);
    fetchPendingRequests(); // Initial fetch
    return () => clearInterval(interval);
  }, []);

  const respondToUser = async (userId: string) => {
    if (!adminMessage.trim()) {
      alert('Please enter a message');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch('/api/admin/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, adminId, message: adminMessage }),
      });
      if (response.ok) {
        const result = await response.json();
        alert(result.message);
        setAdminMessage('');
        setSelectedUser(null);
        await fetchPendingRequests();
      } else {
        alert('Error sending response');
      }
    } catch (error) {
      console.error('Error responding to user:', error);
      alert('Error sending response');
    } finally {
      setLoading(false);
    }
  };

  const endSession = async (userId: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/end-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId }),
      });
      if (response.ok) {
        const result = await response.json();
        alert(result.message);
        setSelectedUser(null);
        await fetchPendingRequests();
      } else {
        alert('Error ending session');
      }
    } catch (error) {
      console.error('Error ending session:', error);
      alert('Error ending session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between gap-4 mb-8">
          {/* Left side: Title and Icon */}
          <div className="flex items-center gap-4">
            <div className="bg-emerald-100 p-3 rounded-lg shadow-sm">
              <Hospital className="h-8 w-8 text-emerald-600" strokeWidth={2} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                Admin Dashboard
              </h1>
              <p className="text-slate-500">
                Siriraj Medical Camp 2025 - Human Support Interface
              </p>
            </div>
          </div>

          {/* Right side: Home Button */}
          <Link
            href="/"
            title="Back to Home"
            className="p-3 bg-white rounded-lg shadow-sm border border-slate-200/80 hover:bg-slate-100 hover:border-slate-300 transition-all duration-200"
          >
            <Home className="h-6 w-6 text-slate-500" />
          </Link>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Pending Requests Column */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200/80 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-3 text-xl font-semibold text-slate-800">
                <ClipboardList className="h-6 w-6 text-slate-500" />
                Pending Requests ({pendingRequests.length})
              </h2>
              {isFetching && <Loader2 className="h-5 w-5 text-slate-400 animate-spin" />}
            </div>

            {pendingRequests.length === 0 && !isFetching ? (
              <div className="flex flex-col items-center justify-center text-center p-8 rounded-lg bg-gradient-to-br from-emerald-50 via-white to-white">
                <CheckCircle className="h-20 w-20 mb-4 text-emerald-500" strokeWidth={1.5} />
                <h3 className="text-xl font-bold text-slate-700">The queue is clear!</h3>
                <p className="text-slate-500 mb-6">There are no pending requests. Great job!</p>
                <button
                  onClick={fetchPendingRequests}
                  className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-md hover:bg-emerald-700 transition-colors font-semibold shadow-sm"
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingRequests.map((request) => (
                  <div
                    key={request.userId}
                    className={`rounded-lg p-4 cursor-pointer transition-all duration-200 border-l-4 ${selectedUser === request.userId
                      ? 'border-l-emerald-500 bg-emerald-50 shadow-inner'
                      : 'border-l-transparent hover:bg-slate-50'
                      }`}
                    onClick={() => setSelectedUser(request.userId)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <p className="font-mono text-sm font-medium text-slate-800">
                          User: {request.userId.substring(0, 8)}...
                        </p>
                        <PriorityIndicator priority={request.priority} />
                      </div>
                      <span className="text-xs text-slate-400">
                        {new Date(request.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-slate-600 text-sm line-clamp-2">
                      {request.userMessage}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Response Panel Column */}
          <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200/80 p-6 sticky top-8">
            <h2 className="flex items-center gap-3 text-xl font-semibold text-slate-800 mb-4">
              <MessageSquareReply className="h-6 w-6 text-slate-500" />
              Respond to User
            </h2>

            {selectedUser ? (
              <div className="space-y-4">
                <div className="p-3 bg-slate-100 rounded-lg">
                  <p className="text-xs text-slate-500 mb-1">Responding to:</p>
                  <p className="font-mono font-semibold text-slate-800">{selectedUser}</p>
                </div>

                <textarea
                  value={adminMessage}
                  onChange={(e) => setAdminMessage(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                  rows={5}
                  placeholder="Type your response here..."
                />

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => respondToUser(selectedUser)}
                    disabled={loading || !adminMessage.trim()}
                    className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 py-2.5 rounded-md hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold shadow-sm"
                  >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                    Send
                  </button>
                  <button
                    onClick={() => endSession(selectedUser)}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 bg-slate-600 text-white px-4 py-2.5 rounded-md hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold shadow-sm"
                  >
                    <XCircle className="h-5 w-5" />
                    End Session
                  </button>
                </div>

                <button
                  onClick={() => setSelectedUser(null)}
                  className="w-full text-sm text-slate-500 hover:text-slate-800 transition-colors py-1"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center p-8 rounded-lg bg-slate-50">
                <MousePointerClick className="h-16 w-16 mb-4 text-slate-400" strokeWidth={1} />
                <h3 className="text-lg font-semibold text-slate-600">Select a Request</h3>
                <p className="text-slate-500">Click on a user from the list to begin.</p>
              </div>
            )}
          </div>
        </main>

        {/* Quick Actions Section */}
        <footer className="mt-8 bg-white rounded-xl shadow-sm border border-slate-200/80 p-6">
          <h2 className="flex items-center gap-3 text-xl font-semibold text-slate-800 mb-4">
            <Zap className="h-6 w-6 text-slate-500" />
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: RefreshCw, label: 'Refresh Requests', action: fetchPendingRequests },
              { icon: DatabaseZap, label: 'Seed Medical Data', action: () => window.open('/api/medical-camp?action=seed', '_blank') },
              { icon: FlaskConical, label: 'Test Features', action: () => window.open('/api/test-advanced', '_blank') },
            ].map(({ icon: Icon, label, action }) => (
              <button
                key={label}
                onClick={action}
                className="group flex flex-col items-center justify-center p-4 bg-slate-50/80 rounded-lg hover:bg-slate-100 border border-slate-200/80 hover:border-slate-300 transition-all duration-200"
              >
                <Icon className="h-8 w-8 mb-2 text-slate-500 group-hover:text-emerald-600 transition-colors" strokeWidth={1.5} />
                <span className="font-semibold text-slate-700">{label}</span>
              </button>
            ))}
          </div>
        </footer>
      </div>
    </div>
  );
}