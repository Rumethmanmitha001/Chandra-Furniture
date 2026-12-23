import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Plus,
  Trash2,
  Share2,
  Save,
  MessageCircle,
  Send,
  Check,
  AlertCircle,
  Layers,
  DollarSign,
  Maximize2,
  X,
  FileText,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiRequest } from '../../utils/api';
import { useSettings } from '../../context/SettingsContext';
import { buildWhatsAppUrl, formatCurrency } from '../../utils/formatters';

export default function BedroomBuilderPage() {
  const { settings } = useSettings();
  const [searchParams] = useSearchParams();

  // User Preferences
  const [budget, setBudget] = useState(150000);
  const [roomSize, setRoomSize] = useState('Medium');
  const [style, setStyle] = useState('Modern');
  const [colorPreference, setColorPreference] = useState('Warm Earthy Teak');

  // Available catalog items from backend
  const [availableItems, setAvailableItems] = useState([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  // Selected Set Items
  const [selectedItems, setSelectedItems] = useState([]);

  // AI Assistant Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'ai',
      text: 'Greetings! I am Chandra’s Bedroom Suite Advisor. Tell me your vision, adjust your budget, or pick a bed below to begin curating a harmonious sanctuary from our live in-stock pieces.',
    },
  ]);
  const [userInput, setUserInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Quote Request Modal
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteForm, setQuoteForm] = useState({ name: '', phone: '', email: '', notes: '' });
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  // Save Set Feedback
  const [saveSuccessMessage, setSaveSuccessMessage] = useState(null);

  // Load live bedroom catalog from backend
  useEffect(() => {
    const loadCatalog = async () => {
      setLoadingCatalog(true);
      try {
        const res = await apiRequest('/ai/bedroom-catalog');
        if (res.success && res.data) {
          setAvailableItems(res.data);
        }
      } catch (err) {
        console.warn('Could not load bedroom catalog', err);
      } finally {
        setLoadingCatalog(false);
      }
    };
    loadCatalog();
  }, []);

  // If setId query param is present, load saved set
  useEffect(() => {
    const setId = searchParams.get('setId');
    if (setId) {
      const loadSaved = async () => {
        try {
          const res = await apiRequest(`/saved-sets/${setId}`);
          if (res.success && res.data) {
            const data = res.data;
            if (data.budget) setBudget(data.budget);
            if (data.roomSize) setRoomSize(data.roomSize);
            if (data.style) setStyle(data.style);
            if (data.colorPreference) setColorPreference(data.colorPreference);
            if (Array.isArray(data.selectedItems)) setSelectedItems(data.selectedItems);
          }
        } catch (e) {
          console.warn('Could not load saved set', e);
        }
      };
      loadSaved();
    }
  }, [searchParams]);

  // Live total calculations
  const liveTotal = selectedItems.reduce((acc, item) => acc + (item.price || 0) * (item.quantity || 1), 0);
  const remainingBudget = budget - liveTotal;
  const budgetPercentage = Math.min(100, Math.round((liveTotal / budget) * 100));

  // Add Item to Set
  const addItemToSet = (item) => {
    setSelectedItems((prev) => {
      const exists = prev.find((p) => p.id === item.id);
      if (exists) {
        return prev.map((p) => (p.id === item.id ? { ...p, quantity: (p.quantity || 1) + 1 } : p));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  // Remove Item
  const removeItemFromSet = (itemId) => {
    setSelectedItems((prev) => prev.filter((p) => p.id !== itemId));
  };

  // Send message to AI Advisor
  const handleSendMessage = async (customText = null) => {
    const query = customText || userInput;
    if (!query.trim()) return;

    const newMessages = [...chatMessages, { sender: 'user', text: query }];
    setChatMessages(newMessages);
    if (!customText) setUserInput('');
    setAiLoading(true);

    try {
      const res = await apiRequest('/ai/bedroom-advisor', {
        method: 'POST',
        body: JSON.stringify({
          budget,
          roomSize,
          style,
          colorPreference,
          selectedItemIds: selectedItems.map((i) => i.id),
          customerMessage: query,
        }),
      });

      if (res.success && res.reply) {
        setChatMessages([...newMessages, { sender: 'ai', text: res.reply }]);

        // Auto-recommend highlight items
        if (res.recommendedProductIds && res.recommendedProductIds.length > 0) {
          // Highlight candidates available
        }
      }
    } catch (err) {
      setChatMessages([
        ...newMessages,
        {
          sender: 'ai',
          text: 'I apologize, our designer engine encountered a connection pause. Please select items from our live catalog below or enquire on WhatsApp!',
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  };

  // Save Set
  const handleSaveSet = async () => {
    if (selectedItems.length === 0) return;

    try {
      const res = await apiRequest('/saved-sets', {
        method: 'POST',
        body: JSON.stringify({
          setName: `${style} ${roomSize} Bedroom Suite`,
          budget,
          roomSize,
          style,
          colorPreference,
          selectedItems,
          totalPrice: liveTotal,
        }),
      });

      if (res.success) {
        confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
        setSaveSuccessMessage('Set saved successfully! You can share your link anytime.');
        setTimeout(() => setSaveSuccessMessage(null), 4000);
      }
    } catch (e) {
      alert('Could not save set. Please try again.');
    }
  };

  // WhatsApp Share
  const handleShareWhatsApp = () => {
    const itemsList = selectedItems
      .map(
        (i) =>
          `• ${i.name} (${
            i.priceUponRequest
              ? 'Price upon request'
              : formatCurrency(i.price, settings.currency_symbol)
          }) x ${i.quantity || 1}`
      )
      .join('\n');
    const url = buildWhatsAppUrl(
      settings.whatsapp_number,
      `Hello Chandra Furniture! I built a custom bedroom set on your website:\n\n*Theme:* ${style} (${roomSize} Room)\n*Budget:* ${formatCurrency(
        budget,
        settings.currency_symbol
      )}\n*Total Price:* ${formatCurrency(
        liveTotal,
        settings.currency_symbol
      )}\n\n*Selected Items:*\n${itemsList}\n\nPlease let me know the delivery timeframe and available fabric swatches!`
    );
    window.open(url, '_blank');
  };

  // Request Quote Submission
  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/saved-sets', {
        method: 'POST',
        body: JSON.stringify({
          setName: `${style} Suite Quote Request`,
          customerName: quoteForm.name,
          customerPhone: quoteForm.phone,
          budget,
          roomSize,
          style,
          colorPreference,
          selectedItems,
          totalPrice: liveTotal,
          quoteRequested: true,
        }),
      });

      // Also create Customer Enquiry
      await apiRequest('/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          name: quoteForm.name,
          phone: quoteForm.phone,
          email: quoteForm.email,
          subject: `Quote Request for ${style} Bedroom Suite (${formatCurrency(liveTotal, settings.currency_symbol)})`,
          message: `Customer requested official quote for a ${selectedItems.length}-item set. Notes: ${quoteForm.notes}`,
        }),
      });

      confetti({ particleCount: 100, spread: 70 });
      setQuoteSubmitted(true);
      setTimeout(() => {
        setQuoteModalOpen(false);
        setQuoteSubmitted(false);
      }, 3000);
    } catch (err) {
      alert('Failed to send quote request. Please connect on WhatsApp.');
    }
  };

  return (
    <div className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Header Banner */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-terracotta-100 text-terracotta-700 border border-terracotta-200">
          <Sparkles className="w-3.5 h-3.5 fill-current" />
          Intelligent Showroom Suite Studio
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-charcoal-950">
          AI Bedroom Set Builder
        </h1>
        <p className="text-sm sm:text-base text-charcoal-700/80 font-light leading-relaxed">
          Select your room dimensions, styling, and budget. Curate complementary solid teak beds, wardrobes, and ergonomic mattresses with real-time AI styling advice and live catalog validation.
        </p>
      </div>

      {/* 1. PREFERENCES CONTROL PANEL */}
      <div className="p-6 rounded-3xl bg-white border border-wood-200/70 shadow-soft grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Budget Picker */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
              Target Budget
            </label>
            <span className="text-sm font-serif font-bold text-wood-700">
              {formatCurrency(budget, settings.currency_symbol)}
            </span>
          </div>
          <input
            type="range"
            min="1000"
            max="500000"
            step="1000"
            value={budget}
            onChange={(e) => setBudget(Number(e.target.value))}
            className="w-full accent-wood-600 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-charcoal-500 font-mono">
            <span>{formatCurrency(1000, settings.currency_symbol)}</span>
            <span>{formatCurrency(500000, settings.currency_symbol)}</span>
          </div>
        </div>

        {/* Room Size */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
            Room Size
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {['Small', 'Medium', 'Large'].map((size) => (
              <button
                key={size}
                onClick={() => setRoomSize(size)}
                className={`py-2 text-xs font-medium rounded-xl transition-all ${
                  roomSize === size
                    ? 'bg-wood-700 text-white font-semibold shadow-sm'
                    : 'bg-cream-100 text-charcoal-800 hover:bg-wood-100'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Style */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
            Aesthetic Style
          </label>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-cream-50 border border-wood-200 text-xs font-medium text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-wood-500"
          >
            <option value="Modern">Modern Architectural</option>
            <option value="Minimalist">Minimalist / Japandi</option>
            <option value="Classic">Classic Heritage</option>
            <option value="Rustic">Rustic Live Edge</option>
          </select>
        </div>

        {/* Color Palette */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
            Color Preference
          </label>
          <select
            value={colorPreference}
            onChange={(e) => setColorPreference(e.target.value)}
            className="w-full p-2.5 rounded-xl bg-cream-50 border border-wood-200 text-xs font-medium text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-wood-500"
          >
            <option value="Warm Earthy Teak">Warm Earthy Teak</option>
            <option value="Honey Natural Nadun">Honey Natural Nadun</option>
            <option value="Rich Burutha & Steel">Rich Burutha &amp; Steel</option>
            <option value="Matte Melamine & Neutral">Matte Melamine &amp; Neutral</option>
            <option value="Emerald Forest Velvet">Emerald Forest Velvet</option>
          </select>
        </div>
      </div>

      {/* 2. MAIN WORKSPACE: Visual Collage & AI Chat Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Interactive Suite Canvas & Selected Items (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live Set Summary Bar */}
          <div className="p-5 rounded-2xl bg-charcoal-950 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div>
              <span className="text-xs uppercase tracking-widest text-wood-400 font-semibold">
                Live Suite Value
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="font-serif text-3xl font-bold">
                  {formatCurrency(liveTotal, settings.currency_symbol)}
                </span>
                <span className="text-xs text-cream-300/70">
                  of {formatCurrency(budget, settings.currency_symbol)} budget ({budgetPercentage}%)
                </span>
              </div>
            </div>

            {/* Budget Bar Meter */}
            <div className="w-full sm:w-48">
              <div className="h-2.5 rounded-full bg-white/20 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    remainingBudget < 0 ? 'bg-red-500' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, budgetPercentage)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] text-cream-300/70 mt-1">
                <span>
                  {remainingBudget >= 0
                    ? `${formatCurrency(remainingBudget, settings.currency_symbol)} left`
                    : `${formatCurrency(Math.abs(remainingBudget), settings.currency_symbol)} over`}
                </span>
                <span>{selectedItems.length} piece(s)</span>
              </div>
            </div>
          </div>

          {/* VISUAL SET PREVIEW COLLAGE */}
          <div className="p-6 rounded-3xl bg-cream-100/70 border border-wood-200/80 shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif text-lg font-bold text-charcoal-950 flex items-center gap-2">
                <Layers className="w-4 h-4 text-wood-600" />
                <span>Visual Suite Preview Collage</span>
              </h3>
              <span className="text-xs text-wood-700 font-medium">
                {selectedItems.length === 0 ? 'Empty Canvas' : `${selectedItems.length} Items Arranged`}
              </span>
            </div>

            {selectedItems.length === 0 ? (
              <div className="h-64 rounded-2xl border-2 border-dashed border-wood-300 flex flex-col items-center justify-center p-6 text-center text-charcoal-500 bg-white/40">
                <Maximize2 className="w-8 h-8 text-wood-400 mb-2 stroke-1" />
                <p className="font-serif text-base font-bold text-charcoal-800">Your suite canvas is empty</p>
                <p className="text-xs max-w-sm mt-1 font-light">
                  Click "+ Add to Suite" on pieces from the live catalog below to preview your bedroom composition.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {selectedItems.map((item) => {
                  let img = 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80';
                  if (Array.isArray(item.images) && item.images.length > 0) img = item.images[0];
                  return (
                    <div
                      key={item.id}
                      className="group relative rounded-xl overflow-hidden bg-white border border-wood-200 shadow-sm aspect-square flex flex-col justify-end p-2.5"
                    >
                      <img
                        src={img}
                        alt={item.name}
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-transparent to-transparent" />
                      
                      {/* Remove Button */}
                      <button
                        onClick={() => removeItemFromSet(item.id)}
                        aria-label="Remove item"
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 hover:bg-red-500 hover:text-white text-charcoal-800 transition-colors shadow-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="relative z-10 text-white">
                        <span className="text-[10px] font-semibold text-brass-300 block line-clamp-1">
                          {item.name}
                        </span>
                        <span className="text-xs font-bold font-serif">
                          {item.priceUponRequest
                            ? 'Price upon request'
                            : formatCurrency(item.price, settings.currency_symbol)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Canvas Action Bar */}
            {selectedItems.length > 0 && (
              <div className="mt-5 pt-4 border-t border-wood-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveSet}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Set</span>
                  </button>

                  <button
                    onClick={handleShareWhatsApp}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-sm transition-all"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Share on WhatsApp</span>
                  </button>
                </div>

                <button
                  onClick={() => setQuoteModalOpen(true)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-charcoal-900 hover:bg-black text-white text-xs font-semibold tracking-wide uppercase transition-all shadow-sm"
                >
                  <FileText className="w-3.5 h-3.5 text-brass-400" />
                  <span>Request Official Showroom Quote</span>
                </button>
              </div>
            )}

            {saveSuccessMessage && (
              <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{saveSuccessMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: AI Interior Advisor Chat Panel (5 cols) */}
        <div className="lg:col-span-5 h-[620px] rounded-3xl bg-white border border-wood-200 shadow-soft flex flex-col overflow-hidden">
          {/* AI Header */}
          <div className="p-4 bg-wood-900 text-white flex items-center justify-between border-b border-wood-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-wood-700 flex items-center justify-center text-brass-300">
                <Sparkles className="w-4 h-4 fill-current" />
              </div>
              <div>
                <h4 className="font-serif text-sm font-bold text-white">Chandra AI Bedroom Advisor</h4>
                <span className="text-[10px] text-cream-300/70">
                  Strictly grounded in live showroom inventory
                </span>
              </div>
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>

          {/* Messages Container */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-cream-50/50">
            {chatMessages.map((msg, index) => (
              <div
                key={index}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-wood-700 text-white rounded-tr-none'
                      : 'bg-white border border-wood-200/70 text-charcoal-900 rounded-tl-none shadow-xs'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
              </div>
            ))}

            {aiLoading && (
              <div className="flex items-center gap-2 text-xs text-wood-600 font-medium p-2">
                <div className="w-2 h-2 rounded-full bg-wood-500 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-wood-500 animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 rounded-full bg-wood-500 animate-bounce [animation-delay:0.4s]" />
                <span>Evaluating room harmony & stock...</span>
              </div>
            )}
          </div>

          {/* Quick Consultation Chips */}
          <div className="p-2 border-t border-wood-100 bg-white flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
            <button
              onClick={() => handleSendMessage('Suggest complementary bedside tables for this set')}
              className="px-2.5 py-1 rounded-full bg-wood-50 hover:bg-wood-100 text-[11px] text-wood-800 border border-wood-200"
            >
              Side tables match?
            </button>
            <button
              onClick={() => handleSendMessage('Suggest an orthopedic mattress for this bed')}
              className="px-2.5 py-1 rounded-full bg-wood-50 hover:bg-wood-100 text-[11px] text-wood-800 border border-wood-200"
            >
              Which mattress?
            </button>
            <button
              onClick={() => handleSendMessage('Keep my selections strictly under my budget')}
              className="px-2.5 py-1 rounded-full bg-wood-50 hover:bg-wood-100 text-[11px] text-wood-800 border border-wood-200"
            >
              Budget check
            </button>
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 border-t border-wood-200 bg-white flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="Ask for design advice, color pairing, or item swaps..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className="flex-1 px-3 py-2 text-xs rounded-xl bg-cream-50 border border-wood-200 focus:outline-none focus:ring-1 focus:ring-wood-500 text-charcoal-900"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="p-2.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white disabled:opacity-50 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* 3. LIVE BEDROOM CATALOG FOR CLICK-TO-ADD */}
      <div className="pt-10 border-t border-wood-200 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs uppercase tracking-widest text-wood-600 font-semibold">
              Live Showroom Inventory
            </span>
            <h3 className="font-serif text-2xl font-bold text-charcoal-950 mt-1">
              Select Pieces for Your Bedroom Suite
            </h3>
          </div>
          <span className="text-xs text-charcoal-500 font-medium">
            Showing in-stock beds, wardrobes, nightstands & mirrors
          </span>
        </div>

        {loadingCatalog ? (
          <div className="text-center py-12">
            <div className="inline-block w-8 h-8 border-3 border-wood-300 border-t-wood-700 rounded-full animate-spin mb-2" />
            <p className="text-xs text-charcoal-600">Loading catalog items...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {availableItems.map((item) => {
              const isSelected = selectedItems.some((s) => s.id === item.id);
              let img = 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80';
              if (Array.isArray(item.images) && item.images.length > 0) img = item.images[0];

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl bg-white border p-4 shadow-soft transition-all duration-300 flex flex-col justify-between ${
                    isSelected ? 'border-wood-600 ring-2 ring-wood-600/20' : 'border-wood-200/60 hover:shadow-md'
                  }`}
                >
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-cream-100 mb-3 relative">
                    <img src={img} alt={item.name} className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded text-[10px] font-semibold bg-charcoal-900/80 text-white">
                      {item.category?.name}
                    </span>
                  </div>

                  <div className="space-y-1 mb-4">
                    <h4 className="font-serif text-sm font-bold text-charcoal-900 line-clamp-1">{item.name}</h4>
                    <p className="text-[11px] text-charcoal-600 font-light line-clamp-1">{item.material}</p>
                    <p className="text-[11px] text-wood-700 font-serif font-bold">
                      {item.priceUponRequest
                        ? 'Price upon request'
                        : formatCurrency(item.price, settings.currency_symbol)}
                    </p>
                  </div>

                  {isSelected ? (
                    <button
                      onClick={() => removeItemFromSet(item.id)}
                      className="w-full py-2 rounded-xl bg-terracotta-50 hover:bg-terracotta-100 text-terracotta-700 border border-terracotta-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove from Suite</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => addItemToSet(item)}
                      className="w-full py-2 rounded-xl bg-wood-700 hover:bg-wood-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to Suite</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. REQUEST QUOTE MODAL */}
      {quoteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-charcoal-950/70 backdrop-blur-sm" onClick={() => setQuoteModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-cream-50 rounded-3xl p-6 sm:p-8 shadow-2xl border border-wood-200 z-10">
            <button
              onClick={() => setQuoteModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-charcoal-800 hover:bg-wood-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-bold text-charcoal-950">
              Request Official Showroom Quote
            </h3>
            <p className="text-xs text-charcoal-600 mt-1">
              Your {selectedItems.length}-piece custom suite total is{' '}
              <strong>{formatCurrency(liveTotal, settings.currency_symbol)}</strong>. Our senior consultant will
              prepare a tailored proposal with delivery schedule and swatches.
            </p>

            {quoteSubmitted ? (
              <div className="my-8 p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs text-center font-medium">
                ✨ Quote requested successfully! Our team will contact you within 2 business hours.
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={quoteForm.name}
                    onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500"
                    placeholder="e.g. Dr. Rohan Wickramasinghe"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={quoteForm.phone}
                      onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500"
                      placeholder="+94 77 ..."
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={quoteForm.email}
                      onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500"
                      placeholder="rohan@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-charcoal-800 uppercase tracking-wider block mb-1">
                    Special Requests (Dimensions, Custom Wood Finish)
                  </label>
                  <textarea
                    rows={3}
                    value={quoteForm.notes}
                    onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-wood-200 text-sm focus:outline-none focus:ring-2 focus:ring-wood-500"
                    placeholder="Any specific architectural preferences or delivery date constraints..."
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-wood-700 hover:bg-wood-800 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-md mt-2"
                >
                  Submit Quote Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
