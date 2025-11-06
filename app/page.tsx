'use client';

import { useState, useEffect, useRef } from 'react';
import { Book, searchBooks, allCategories, allLanguages } from '@/lib/books';
import { BookOpen, Mic, MicOff, MessageSquare, Search, Globe, Library, Volume2, X } from 'lucide-react';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [language, setLanguage] = useState('All');
  const [filteredBooks, setFilteredBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{role: 'user' | 'assistant', content: string}>>([]);
  const [chatInput, setChatInput] = useState('');
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [userLanguage, setUserLanguage] = useState('en');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setFilteredBooks(searchBooks(searchQuery, category, language));
  }, [searchQuery, category, language]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setChatInput(transcript);
        setIsVoiceActive(false);
      };

      recognitionRef.current.onerror = () => {
        setIsVoiceActive(false);
      };

      recognitionRef.current.onend = () => {
        setIsVoiceActive(false);
      };
    }
  }, []);

  const startVoiceRecognition = () => {
    if (recognitionRef.current) {
      const langCode = userLanguage === 'es' ? 'es-ES' :
                       userLanguage === 'fr' ? 'fr-FR' :
                       userLanguage === 'de' ? 'de-DE' :
                       userLanguage === 'it' ? 'it-IT' :
                       userLanguage === 'pt' ? 'pt-PT' :
                       userLanguage === 'zh' ? 'zh-CN' :
                       userLanguage === 'ja' ? 'ja-JP' :
                       userLanguage === 'ar' ? 'ar-SA' :
                       userLanguage === 'ru' ? 'ru-RU' : 'en-US';

      recognitionRef.current.lang = langCode;
      recognitionRef.current.start();
      setIsVoiceActive(true);
    }
  };

  const stopVoiceRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsVoiceActive(false);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = userLanguage === 'es' ? 'es-ES' :
                       userLanguage === 'fr' ? 'fr-FR' :
                       userLanguage === 'de' ? 'de-DE' :
                       userLanguage === 'it' ? 'it-IT' :
                       userLanguage === 'pt' ? 'pt-PT' :
                       userLanguage === 'zh' ? 'zh-CN' :
                       userLanguage === 'ja' ? 'ja-JP' :
                       userLanguage === 'ar' ? 'ar-SA' :
                       userLanguage === 'ru' ? 'ru-RU' : 'en-US';

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;

    const userMessage = chatInput.trim();
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          bookContext: selectedBook,
          language: userLanguage,
          conversationHistory: chatMessages
        })
      });

      const data = await response.json();
      const assistantMessage = data.response || "I'm sorry, I couldn't process that request.";

      setChatMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }]);
      speak(assistantMessage);
    } catch (error) {
      const errorMsg = "Sorry, I encountered an error. Please try again.";
      setChatMessages(prev => [...prev, { role: 'assistant', content: errorMsg }]);
      speak(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="min-h-screen text-white p-4 md:p-8">
      <header className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Library className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI Digital Library
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-400" />
            <select
              value={userLanguage}
              onChange={(e) => setUserLanguage(e.target.value)}
              className="bg-purple-900/50 border border-purple-500/30 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="it">Italiano</option>
              <option value="pt">Português</option>
              <option value="zh">中文</option>
              <option value="ja">日本語</option>
              <option value="ar">العربية</option>
              <option value="ru">Русский</option>
            </select>
          </div>
        </div>

        <div className="bg-purple-900/30 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="relative md:col-span-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-400" />
              <input
                type="text"
                placeholder="Search books..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-purple-950/50 border border-purple-500/30 rounded-lg pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-purple-950/50 border border-purple-500/30 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {allCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-purple-950/50 border border-purple-500/30 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {allLanguages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>

          <p className="text-purple-300 text-sm">
            {filteredBooks.length} books found
          </p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 max-h-[800px] overflow-y-auto scrollbar-hide pr-2">
            {filteredBooks.map(book => (
              <div
                key={book.id}
                onClick={() => setSelectedBook(book)}
                className="bg-purple-900/30 backdrop-blur-sm rounded-xl overflow-hidden border border-purple-500/20 hover:border-purple-500/50 transition-all cursor-pointer hover:transform hover:scale-105"
              >
                <img
                  src={book.cover}
                  alt={book.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-3">
                  <h3 className="font-semibold text-sm mb-1 line-clamp-2">{book.title}</h3>
                  <p className="text-purple-300 text-xs mb-1">{book.author}</p>
                  <div className="flex items-center justify-between text-xs text-purple-400">
                    <span>{book.year}</span>
                    <span>{book.language}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-purple-900/30 backdrop-blur-sm rounded-2xl border border-purple-500/20 h-[800px] flex flex-col">
            <div className="p-4 border-b border-purple-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-purple-400" />
                <h2 className="text-lg font-semibold">AI Assistant</h2>
              </div>
              {selectedBook && (
                <button
                  onClick={() => setSelectedBook(null)}
                  className="text-purple-400 hover:text-purple-300"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {selectedBook && (
              <div className="p-4 border-b border-purple-500/20 bg-purple-950/30">
                <div className="flex gap-3">
                  <img
                    src={selectedBook.cover}
                    alt={selectedBook.title}
                    className="w-16 h-24 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm mb-1 line-clamp-2">{selectedBook.title}</h3>
                    <p className="text-purple-300 text-xs">{selectedBook.author}</p>
                    <p className="text-purple-400 text-xs mt-1">{selectedBook.category}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {chatMessages.length === 0 && (
                <div className="text-center text-purple-400 mt-8">
                  <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-sm">
                    {selectedBook
                      ? "Ask me anything about this book!"
                      : "Select a book to start chatting"}
                  </p>
                </div>
              )}

              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-xl px-4 py-2 ${
                      msg.role === 'user'
                        ? 'bg-purple-600 text-white'
                        : 'bg-purple-950/50 text-purple-100 border border-purple-500/30'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-purple-950/50 border border-purple-500/30 rounded-xl px-4 py-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            <div className="p-4 border-t border-purple-500/20">
              <div className="flex gap-2">
                <button
                  onClick={isVoiceActive ? stopVoiceRecognition : startVoiceRecognition}
                  disabled={!selectedBook}
                  className={`${
                    isVoiceActive ? 'bg-red-600 hover:bg-red-700' : 'bg-purple-700 hover:bg-purple-800'
                  } disabled:opacity-50 disabled:cursor-not-allowed rounded-lg px-4 py-3 transition-colors flex items-center justify-center`}
                >
                  {isVoiceActive ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </button>

                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={selectedBook ? "Ask about this book..." : "Select a book first"}
                  disabled={!selectedBook}
                  className="flex-1 bg-purple-950/50 border border-purple-500/30 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
                />

                <button
                  onClick={handleSendMessage}
                  disabled={!selectedBook || !chatInput.trim() || isLoading}
                  className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg px-4 py-3 transition-colors"
                >
                  <MessageSquare className="w-5 h-5" />
                </button>
              </div>

              {isSpeaking && (
                <div className="mt-2 flex items-center justify-center gap-2 text-purple-400 text-sm">
                  <Volume2 className="w-4 h-4 animate-pulse" />
                  <span>Speaking...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
