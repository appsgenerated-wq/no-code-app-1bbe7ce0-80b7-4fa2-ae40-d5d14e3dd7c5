import React, { useEffect, useState, useCallback } from 'react';
import config from '../constants.js';

const DashboardPage = ({ user, manifest, onLogout }) => {
  const [restaurants, setRestaurants] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [myRestaurant, setMyRestaurant] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState('restaurants'); // 'restaurants', 'menu', 'orders', 'manage'
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [newItem, setNewItem] = useState({ title: '', description: '', price: '' });

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [restaurantsRes, ordersRes] = await Promise.all([
        manifest.from('Restaurant').find({ include: ['owner'] }),
        manifest.from('Order').find({ include: ['items', 'customer'], filter: { customerId: user.id } })
      ]);
      setRestaurants(restaurantsRes.data);
      setOrders(ordersRes.data);

      if (user.role === 'owner') {
        const myRestaurantRes = await manifest.from('Restaurant').find({ filter: { ownerId: user.id } });
        if (myRestaurantRes.data.length > 0) {
          setMyRestaurant(myRestaurantRes.data[0]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [manifest, user.id, user.role]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSelectRestaurant = async (restaurant) => {
    setSelectedRestaurant(restaurant);
    setIsLoading(true);
    try {
        const menuItemsRes = await manifest.from('MenuItem').find({ filter: { restaurantId: restaurant.id } });
        setMenuItems(menuItemsRes.data);
        setActiveView('menu');
    } catch(error) {
        console.error('Failed to fetch menu items:', error);
    } finally {
        setIsLoading(false);
    }
  };

  const handleCreateMenuItem = async (e) => {
    e.preventDefault();
    if (!myRestaurant) return;
    try {
      const createdItem = await manifest.from('MenuItem').create({
        ...newItem,
        price: parseFloat(newItem.price),
        restaurantId: myRestaurant.id,
        ownerId: user.id, // For policy check
      });
      setMenuItems([...menuItems, createdItem]);
      setNewItem({ title: '', description: '', price: '' });
    } catch (error) {
      console.error('Failed to create menu item:', error);
    }
  };

  const renderContent = () => {
    if (isLoading) return <div className="text-center p-10">Loading...</div>;
    
    switch (activeView) {
      case 'menu':
        return (
          <div>
            <button onClick={() => setActiveView('restaurants')} className="mb-4 text-blue-600 hover:underline">← Back to Restaurants</button>
            <h2 className="text-2xl font-bold mb-4">Menu for {selectedRestaurant.title}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuItems.map(item => (
                <div key={item.id} className="bg-white rounded-lg shadow-md p-4">
                  <h3 className="font-semibold text-lg">{item.title}</h3>
                  <p className="text-gray-600 text-sm">{item.description}</p>
                  <p className="text-green-600 font-bold mt-2">${item.price}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'orders':
        return (
          <div>
            <h2 className="text-2xl font-bold mb-4">My Orders</h2>
            {orders.length > 0 ? (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-lg shadow">
                    <p>Order ID: {order.id}</p>
                    <p>Status: <span className="font-medium">{order.status}</span></p>
                    <p>Total: <span className="font-bold text-green-700">${order.total}</span></p>
                  </div>
                ))}
              </div>
            ) : <p>You have no past orders.</p>}
          </div>
        );
      case 'manage':
        if (user.role !== 'owner') return null;
        return (
          <div>
            <h2 className="text-2xl font-bold mb-4">Manage My Restaurant</h2>
            {myRestaurant ? (
              <div>
                <h3 className="text-xl font-semibold mb-2">{myRestaurant.title}</h3>
                 <div className="bg-white p-6 rounded-lg shadow mb-8">
                    <h2 className="text-xl font-semibold mb-4">Add New Menu Item</h2>
                    <form onSubmit={handleCreateMenuItem} className="space-y-4">
                      <input type="text" placeholder="Item Name" value={newItem.title} onChange={(e) => setNewItem({...newItem, title: e.target.value})} className="w-full p-2 border rounded" required />
                      <textarea placeholder="Description" value={newItem.description} onChange={(e) => setNewItem({...newItem, description: e.target.value})} className="w-full p-2 border rounded" />
                      <input type="number" placeholder="Price" value={newItem.price} onChange={(e) => setNewItem({...newItem, price: e.target.value})} className="w-full p-2 border rounded" step="0.01" min="0" required/>
                      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Add Item</button>
                    </form>
                  </div>
              </div>
            ) : <p>You have not set up your restaurant yet. Please contact an admin.</p>}
          </div>
        );
      case 'restaurants':
      default:
        return (
          <div>
            <h2 className="text-2xl font-bold mb-4">Restaurants Near You</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurants.map(r => (
                <div key={r.id} onClick={() => handleSelectRestaurant(r)} className="bg-white rounded-lg shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow">
                  <img src={r.photo?.thumbnailUrl || 'https://via.placeholder.com/400x300'} alt={r.title} className="w-full h-48 object-cover" />
                  <div className="p-4">
                    <h3 className="font-bold text-xl mb-1">{r.title}</h3>
                    <p className="text-gray-600 text-sm">{r.cuisine}</p>
                    <p className="text-gray-500 text-xs mt-2">Owned by {r.owner.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">FlavorFleet</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-700">Welcome, {user.name}!</span>
            <a href={`${config.BACKEND_URL}/admin`} target="_blank" rel="noopener noreferrer" className="text-sm text-green-600 hover:underline">Admin</a>
            <button onClick={onLogout} className="bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-600">Logout</button>
          </div>
        </div>
      </header>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex">
        <nav className="w-1/5 pr-8">
          <ul className="space-y-2">
            <li><button onClick={() => setActiveView('restaurants')} className={`w-full text-left p-2 rounded ${activeView === 'restaurants' ? 'bg-blue-100 text-blue-700' : ''}`}>Restaurants</button></li>
            <li><button onClick={() => setActiveView('orders')} className={`w-full text-left p-2 rounded ${activeView === 'orders' ? 'bg-blue-100 text-blue-700' : ''}`}>My Orders</button></li>
            {user.role === 'owner' && (
              <li><button onClick={() => setActiveView('manage')} className={`w-full text-left p-2 rounded ${activeView === 'manage' ? 'bg-blue-100 text-blue-700' : ''}`}>Manage Restaurant</button></li>
            )}
          </ul>
        </nav>
        <main className="w-4/5">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
