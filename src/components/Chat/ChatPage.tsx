import React, { useState, useRef, useEffect } from 'react';
import { aiChatService } from '../../services/aiChatService';
import type { ChatMessage } from '../../types';
import { MessageCircle, Send, Bot, User, Loader, Zap, Database, Brain } from 'lucide-react';

const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [systemStats, setSystemStats] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Сбрасываем чат при первой загрузке
    aiChatService.clearMessages();
    const welcomeMessage: ChatMessage = {
      id: 'welcome',
      content: '🤖 Привет! Я AI-помощник Faculty CRM. Задайте любой вопрос о ваших студентах, курсах или системе!',
      sender: 'bot',
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
    loadSystemStats();
  }, []);

  const loadSystemStats = async () => {
    try {
      const stats = await aiChatService.getSystemStats();
      setSystemStats(stats);
    } catch (error) {
      console.error('Error loading system stats:', error);
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputMessage.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      // Всегда используем режим 'crm'
      await aiChatService.sendMessage(inputMessage.trim(), 'crm');
      setMessages([...aiChatService.getMessages()]);
    } catch (error) {
      // Ошибка уже добавлена в aiChatService, просто обновляем UI
      setMessages([...aiChatService.getMessages()]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const clearChat = () => {
    aiChatService.clearMessages();
    const welcomeMessage: ChatMessage = {
      id: 'welcome',
      content: '🤖 Привет! Я AI-помощник Faculty CRM. Чем могу помочь?',
      sender: 'bot',
      timestamp: new Date(),
    };
    setMessages([welcomeMessage]);
  };
  
  const handleQuickQuestion = (question: string) => {
    setInputMessage(question);
    // Небольшая задержка, чтобы React успел обновить input перед отправкой
    setTimeout(() => handleSendMessage(), 0);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <MessageCircle className="h-8 w-8 text-indigo-600" />
            <div className="absolute -top-1 -right-1 h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800 flex items-center space-x-2">
              <span>AI Помощник (CRM)</span>
              <Zap className="h-5 w-5 text-yellow-500" />
            </h1>
            <p className="text-gray-600 flex items-center space-x-2">
              <Database className="h-4 w-4 text-green-500" />
              <span>Доступ к данным из Google Sheets</span>
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3 order-2 sm:order-3">
          {systemStats && (
            <div className="hidden md:block bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-2 rounded-lg border border-indigo-200">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <div className="flex items-center space-x-1">
                  <Brain className="h-4 w-4 text-indigo-600" />
                  <span className="text-gray-600">Студенты:</span>
                  <span className="font-semibold text-indigo-600">{systemStats.totalStudents}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-gray-600">Средний балл:</span>
                  <span className="font-semibold text-green-600">{systemStats.averageGrade}</span>
                </div>
              </div>
            </div>
          )}
          <button
            onClick={clearChat}
            className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors duration-200"
          >
            Очистить чат
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex-1 flex flex-col overflow-hidden">
        {messages.length <= 1 && (
          <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-indigo-50 to-purple-50">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center space-x-2">
              <Zap className="h-4 w-4 text-indigo-600" />
              <span>Быстрые вопросы:</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                "Сколько студентов в системе?",
                "Какая успеваемость у студентов?",
                "Покажи статистику по курсам."
              ].map((question, index) => (
                <button
                  key={index}
                  onClick={() => handleQuickQuestion(question)}
                  className="flex-grow sm:flex-grow-0 px-3 py-1 bg-white text-indigo-600 text-sm rounded-full border border-indigo-200 hover:bg-indigo-50 transition-colors duration-200"
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start space-x-3 ${
                message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                message.sender === 'user' 
                  ? 'bg-gradient-to-br from-indigo-500 to-purple-600' 
                  : 'bg-gradient-to-br from-emerald-500 to-teal-600 ring-2 ring-emerald-200'
              }`}>
                {message.sender === 'user' ? (
                  <User className="h-4 w-4 text-white" />
                ) : (
                  <Bot className="h-4 w-4 text-white" />
                )}
              </div>
              
              <div className={`max-w-[80%] sm:max-w-xs lg:max-w-md xl:max-w-lg ${
                message.sender === 'user' ? 'text-right' : 'text-left'
              }`}>
                <div className={`inline-block p-3 rounded-2xl ${
                  message.sender === 'user'
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                    : 'bg-gradient-to-br from-gray-50 to-gray-100 text-gray-800 border border-gray-200'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-line">{message.content}</p>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {message.timestamp.toLocaleTimeString('ru-RU', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center ring-2 ring-emerald-200">
                <Bot className="h-4 w-4 text-white" />
              </div>
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-3 rounded-2xl border border-gray-200">
                <div className="flex items-center space-x-2">
                  <Loader className="h-4 w-4 text-emerald-600 animate-spin" />
                  <span className="text-sm text-gray-600">Анализирую данные...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-gray-100 p-4">
          <div className="flex items-end space-x-3">
            <div className="flex-1">
              <textarea
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Спросите о студентах, курсах, успеваемости или любой статистике..."
                className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                rows={1}
                style={{ minHeight: '44px', maxHeight: '120px' }}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || loading}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-3 rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-2 text-xs text-gray-500 text-center">
            AI ассистент на базе Google Gemini
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
