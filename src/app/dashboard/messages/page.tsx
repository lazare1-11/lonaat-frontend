"use client";
import DashboardLayout from "@/layouts/DashboardLayout";
import MessageList from "@/components/Messages/MessageList";
import ConversationView from "@/components/Messages/ConversationView";
import MessageComposer from "@/components/Messages/MessageComposer";
import { useState, useEffect } from "react";
import { apiFetch } from "@/lib/api";

interface Message {
  id: number;
  senderId: number;
  senderName: string;
  senderEmail: string;
  receiverId: number;
  receiverName: string;
  receiverEmail: string;
  subject: string;
  content: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function MessagesDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  useEffect(() => {
    loadMessages();
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadSingleMessage(selectedId);
    }
  }, [selectedId]);

  const loadMessages = async () => {
    setLoading(true);
    setError("");
    
    try {
      console.log('📬 MESSAGES PAGE - Fetching real messages from API...');
      
      const data = await apiFetch('/api/messages');
      console.log('✅ MESSAGES PAGE - Messages received:', data);
      
      if (data.messages) {
        setMessages(data.messages);
        if (data.messages.length > 0 && !selectedId) {
          setSelectedId(String(data.messages[0].id));
        }
      }
      
    } catch (err: any) {
      console.error('❌ MESSAGES PAGE - Load error:', err);
      setError(err.message || 'Failed to load messages');
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  const loadSingleMessage = async (id: string) => {
    try {
      const data = await apiFetch(`/api/messages/${id}`);
      if (data.message) {
        setSelectedMessage(data.message);
      }
    } catch (err) {
      console.error('Failed to load message:', err);
    }
  };

  const handleSendMessage = async (receiverId: number, subject: string, content: string) => {
    try {
      await apiFetch('/api/messages/send', {
        method: 'POST',
        body: JSON.stringify({ receiverId, subject, content })
      });
      
      // Reload messages after sending
      loadMessages();
    } catch (err) {
      console.error('Failed to send message:', err);
      throw err;
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <h1 className="text-2xl font-bold mb-6">Messages</h1>
        <div className="animate-pulse space-y-4">
          <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <h1 className="text-2xl font-bold mb-6">Messages</h1>
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </div>
      </DashboardLayout>
    );
  }

  if (messages.length === 0) {
    return (
      <DashboardLayout>
        <h1 className="text-2xl font-bold mb-6">Messages</h1>
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">No messages yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">Your messages will appear here</p>
        </div>
      </DashboardLayout>
    );
  }

  // Convert messages to format expected by MessageList component
  const formattedMessages = (messages || []).map(m => ({
    id: String(m.id),
    sender: m.senderName,
    subject: m.subject,
    preview: m.content.substring(0, 50) + (m.content.length > 50 ? '...' : ''),
    time: new Date(m.createdAt).toLocaleString(),
    unread: !m.isRead
  }));

  // Convert selected message to format expected by ConversationView
  const formattedConversation = selectedMessage ? {
    id: String(selectedMessage.id),
    sender: selectedMessage.senderName,
    subject: selectedMessage.subject,
    body: selectedMessage.content,
    time: new Date(selectedMessage.createdAt).toLocaleString()
  } : null;

  return (
    <DashboardLayout>
      <h1 className="text-2xl font-bold mb-6">Messages</h1>
      <div className="flex flex-col md:flex-row gap-6 h-[60vh]">
        <MessageList messages={formattedMessages} onSelect={setSelectedId} selectedId={selectedId} />
        <div className="flex-1 flex flex-col">
          <ConversationView message={formattedConversation} />
          <MessageComposer />
        </div>
      </div>
    </DashboardLayout>
  );
}
