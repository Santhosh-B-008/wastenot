import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Plus, Search, MapPin, Clock, Users, Heart, Leaf } from 'lucide-react';
import { FoodListing } from './types/FoodListing';
import { useFoodListings } from './hooks/useFoodListings';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorMessage } from './components/ErrorMessage';
import { ImageService } from './services/imageService';
import Login from './components/Login';
import Register from './components/Register';
import { authService } from './services/authService';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!authService.getCurrentUser());
  const {
    listings,
    loading,
    error,
    createListing,
    claimListing,
    fetchListings
  } = useFoodListings();

  const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
    return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
  };

  const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    return !isAuthenticated ? <>{children}</> : <Navigate to="/" />;
  };

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };
  
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = ['All', 'Bakery', 'Produce', 'Prepared', 'Dairy', 'Pantry'];

  const filteredListings = listings.filter(listing => {
    const matchesSearch = searchTerm === '' || 
                         listing.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         listing.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || listing.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleClaim = async (id: string) => {
    try {
      await claimListing(id);
    } catch (error) {
      console.error('Failed to claim listing:', error);
    }
  };

  const handleAddListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.target as HTMLFormElement);
    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    
    const currentUser = authService.getCurrentUser();
    const newListing: FoodListing = {
      title,
      description: formData.get('description') as string,
      category,
      quantity: formData.get('quantity') as string,
      expiresIn: formData.get('expiresIn') as string,
      location: formData.get('location') as string,
      donor: currentUser?._id || '',
      donorName: currentUser?.name || '',
      organizationName: currentUser?.organizationName,
      imageUrl: ImageService.getRelevantImage(title, category),
      claimed: false
    };
    
    try {
      await createListing(newListing);
      setShowAddForm(false);
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      console.error('Failed to create listing:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearch = async () => {
    if (searchTerm.trim() || selectedCategory !== 'All') {
      await fetchListings();
    }
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
  };

  if (showAddForm) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-6xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Leaf className="w-8 h-8 text-emerald-600" />
                <h1 className="text-2xl font-bold text-gray-900">WasteNot</h1>
              </div>
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Share Food with Your Community</h2>
            <form onSubmit={handleAddListing} className="space-y-4">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                  Food Title *
                </label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="e.g., Fresh Bakery Bread"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Describe the food and any special instructions..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="">Select category</option>
                    {categories.slice(1).map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity *
                  </label>
                  <input
                    type="text"
                    id="quantity"
                    name="quantity"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="e.g., 5 lbs, 10 servings"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="expiresIn" className="block text-sm font-medium text-gray-700 mb-1">
                    Best consumed within *
                  </label>
                  <input
                    type="text"
                    id="expiresIn"
                    name="expiresIn"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="e.g., 2 hours, 1 day"
                  />
                </div>

                <div>
                  <label htmlFor="donor" className="block text-sm font-medium text-gray-700 mb-1">
                    Your Name/Organization *
                  </label>
                  <input
                    type="text"
                    id="donor"
                    name="donor"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder="Your name or business"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                  Pickup Location *
                </label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="Address or business name"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-emerald-600 text-white py-2 px-4 rounded-md hover:bg-emerald-700 transition-colors font-medium"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <LoadingSpinner size="sm" />
                    <span>Sharing...</span>
                  </div>
                ) : (
                  'Share Food'
                )}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={
        <PublicRoute>
          <Login onLoginSuccess={handleLoginSuccess} />
        </PublicRoute>
      } />
      <Route path="/register" element={
        <PublicRoute>
          <Register onRegisterSuccess={handleLoginSuccess} />
        </PublicRoute>
      } />
      <Route path="/" element={
        <PrivateRoute>
          <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow-sm">
              <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <Leaf className="w-6 h-6 text-emerald-500" />
                  <h1 className="text-xl font-semibold text-gray-900">WasteNot</h1>
                </div>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Share Food
                  </button>
                  <button
                    onClick={() => {
                      authService.logout();
                      setIsAuthenticated(false);
                    }}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-50 to-amber-50 py-16">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Turn Food Waste into Community Care
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Connect with neighbors to share surplus food, reduce waste, and build a stronger community. 
            Every meal shared is a step toward sustainability.
          </p>
          <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5 text-emerald-600" />
              <span>Community Driven</span>
            </div>
            <div className="flex items-center space-x-2">
              <Heart className="w-5 h-5 text-emerald-600" />
              <span>Reduce Hunger</span>
            </div>
            <div className="flex items-center space-x-2">
              <Leaf className="w-5 h-5 text-emerald-600" />
              <span>Environmental Impact</span>
            </div>
          </div>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search for food..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors"
            >
              Search
            </button>
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6">
            <ErrorMessage message={error} onRetry={fetchListings} />
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {/* Food Listings Grid */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map(listing => (
              <div key={listing._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <img
                  src={listing.imageUrl}
                  alt={listing.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{listing.title}</h3>
                    <span className="px-2 py-1 bg-emerald-100 text-emerald-800 text-xs rounded-full">
                      {listing.category}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{listing.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPin className="w-4 h-4 mr-1" />
                      {listing.location}
                    </div>
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="w-4 h-4 mr-1" />
                      Best within: {listing.expiresIn}
                    </div>
                    <div className="text-sm font-medium text-gray-700">
                      Quantity: {listing.quantity}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">by {listing.donor}</span>
                    <button
                      onClick={() => handleClaim(listing._id!)}
                      className="bg-amber-500 text-white px-4 py-2 rounded-md hover:bg-amber-600 transition-colors text-sm font-medium"
                    >
                      Claim Food
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredListings.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No food found</h3>
            <p className="text-gray-500">Try adjusting your search or check back later for new listings.</p>
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Leaf className="w-6 h-6 text-emerald-500" />
                <span className="text-xl font-bold">WasteNot</span>
              </div>
              <p className="text-gray-400">
                Building sustainable communities through food sharing and waste reduction.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">How It Works</h4>
              <ul className="space-y-2 text-gray-400">
                <li>1. Share surplus food</li>
                <li>2. Browse available items</li>
                <li>3. Claim and pickup</li>
                <li>4. Build community</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Impact</h4>
              <div className="space-y-2 text-gray-400">
                <p>Together we can reduce food waste and strengthen our communities one meal at a time.</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 WasteNot. Building sustainable communities.</p>
          </div>
        </div>
      </footer>
    </div>
        </PrivateRoute>
      } />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;