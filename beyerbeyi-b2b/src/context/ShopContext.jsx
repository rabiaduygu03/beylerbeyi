import React, { createContext, useState, useEffect, useContext } from 'react';
import { getProducts } from '../services/productService';
import { getOrders, createOrder, cancelOrder as cancelOrderService, updateOrder } from '../services/orderService';
import { useAuth } from './AuthContext';

const ShopContext = createContext();

export const ShopProvider = ({ children }) => {
  const { token } = useAuth();
  
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('beylerbeyi-cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('beylerbeyi-favorites');
    return saved ? JSON.parse(saved) : [];
  });
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('beylerbeyi-cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('beylerbeyi-favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    if (token) {
      fetchProducts();
      fetchOrders();
    } else {
      setProducts([]);
      setOrders([]);
    }
  }, [token]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      console.error('Ürün getirme hatası:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      console.error('Sipariş getirme hatası:', err);
    }
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const changeQuantity = (id, delta) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === id) {
          const newQ = item.quantity + delta;
          return newQ > 0 ? { ...item, quantity: newQ } : item;
        }
        return item;
      }).filter(item => item.quantity > 0);
    });
  };

  const toggleFavorite = (productId) => {
    setFavorites(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const submitOrder = async (orderNotes, isEdit = false, editingOrderId = null) => {
    const orderData = {
      items: cart.map(c => ({ productId: c.id, quantity: c.quantity })),
      orderNotes: orderNotes || ''
    };
    
    if (isEdit && editingOrderId) {
      await updateOrder(editingOrderId, orderData);
    } else {
      await createOrder(orderData);
    }
    setCart([]);
    await fetchOrders();
  };

  const cancelOrder = async (id) => {
    await cancelOrderService(id);
    await fetchOrders();
  };

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const cartQuantity = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <ShopContext.Provider value={{
      products, cart, favorites, orders, isLoading,
      cartTotal, cartQuantity,
      addToCart, changeQuantity, toggleFavorite,
      submitOrder, cancelOrder, fetchOrders
    }}>
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => useContext(ShopContext);
