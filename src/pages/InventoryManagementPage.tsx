import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { useLanguage } from '../contexts/LanguageContext';
import {
  Package,
  Search,
  Filter,
  Edit2,
  TrendingUp,
  AlertTriangle,
  Eye,
  Save,
  X,
} from 'lucide-react';
import { getStockStatus, formatStockMessage } from '../lib/inventoryUtils';

const STAT_COLOR_CLASSES: Record<string, string> = {
  blue: 'text-primary',
  green: 'text-primary',
  yellow: 'text-muted-foreground',
  red: 'text-destructive',
  gold: 'text-primary',
};

type FilterStatus = 'all' | 'in-stock' | 'low-stock' | 'out-of-stock';

interface Product {
  id: string;
  name_en: string;
  name_bn: string;
  price: number;
  stock_quantity: number;
  category: string;
  is_available: boolean;
  sku?: string;
}

interface EditingProduct extends Product {
  isEditing?: boolean;
}

const InventoryManagementPage: React.FC = () => {
  
  const { language } = useLanguage();
  

  const [products, setProducts] = useState<EditingProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Record<string, number>>({});

  const translations = {
    en: {
      inventory: 'Inventory Management',
      totalProducts: 'Total Products',
      inStock: 'In Stock',
      lowStock: 'Low Stock',
      outOfStock: 'Out of Stock',
      totalValue: 'Total Inventory Value',
      productName: 'Product Name',
      category: 'Category',
      stock: 'Stock',
      status: 'Status',
      price: 'Price',
      actions: 'Actions',
      edit: 'Edit',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      search: 'Search products...',
      noResults: 'No products found',
      lowStockAlert: 'Low stock alert',
      outOfStockAlert: 'Out of stock',
    },
    bn: {
      inventory: '????????? ???????????',
      totalProducts: '??? ????',
      inStock: '????? ???',
      lowStock: '?? ????',
      outOfStock: '???? ???',
      totalValue: '??? ????????? ?????',
      productName: '?????? ???',
      category: '?????',
      stock: '????',
      status: '??????',
      price: '?????',
      actions: '???????',
      edit: '????????',
      save: '??????? ????',
      cancel: '????? ????',
      delete: '???? ?????',
      search: '???? ??????...',
      noResults: '??? ???? ?????? ??????',
      lowStockAlert: '?? ???? ???????',
      outOfStockAlert: '???? ???',
    },
  };

  const t = (key: keyof typeof translations.en) => {
    return language === 'en' ? translations.en[key] : translations.bn[key];
  };

  // Load products
  useEffect(() => {
    const loadProducts = async () => {
      try {
        // TODO: Replace with actual Supabase query
        // For demo, using mock data
        const mockProducts: Product[] = [
          {
            id: '1',
            name_en: 'Brake Pad Set',
            name_bn: '????? ????? ???',
            price: 4500,
            stock_quantity: 25,
            category: 'Accessories',
            is_available: true,
            sku: 'BP-001',
          },
          {
            id: '2',
            name_en: 'Air Filter',
            name_bn: '????? ???????',
            price: 2500,
            stock_quantity: 8,
            category: 'Filters',
            is_available: true,
            sku: 'AF-001',
          },
          {
            id: '3',
            name_en: 'Oil Filter',
            name_bn: '????? ???????',
            price: 1200,
            stock_quantity: 0,
            category: 'Filters',
            is_available: false,
            sku: 'OF-001',
          },
          {
            id: '4',
            name_en: 'Spark Plugs',
            name_bn: '??????? ?????',
            price: 3200,
            stock_quantity: 45,
            category: 'Engine',
            is_available: true,
            sku: 'SP-001',
          },
          {
            id: '5',
            name_en: 'Battery',
            name_bn: '????????',
            price: 8500,
            stock_quantity: 3,
            category: 'Electrical',
            is_available: true,
            sku: 'BAT-001',
          },
        ];
        setProducts(mockProducts);
      } catch (error) {
        console.warn('Products could not be loaded:', error);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // Filter products
  const filteredProducts = useMemo(
    () =>
      products.filter((product) => {
        const matchesSearch =
          product.name_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.name_bn.includes(searchTerm) ||
          product.sku?.includes(searchTerm.toUpperCase());

        const stockInfo = getStockStatus(product.stock_quantity);
        const matchesFilter = filterStatus === 'all' || stockInfo.status === filterStatus;

        return matchesSearch && matchesFilter;
      }),
    [products, searchTerm, filterStatus]
  );

  // Calculate stats
  const stats = useMemo(
    () => ({
      total: products.length,
      inStock: products.filter((p) => p.stock_quantity > 10).length,
      lowStock: products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= 10).length,
      outOfStock: products.filter((p) => p.stock_quantity === 0).length,
      totalValue: products.reduce((sum, p) => sum + p.price * p.stock_quantity, 0),
    }),
    [products]
  );

  const handleEdit = (product: Product) => {
    setEditingId(product.id);
    setEditValues({ [product.id]: product.stock_quantity });
  };

  const handleSave = (product: Product) => {
    const newStock = editValues[product.id];
    setProducts(
      products.map((p) =>
        p.id === product.id ? { ...p, stock_quantity: newStock, is_available: newStock > 0 } : p
      )
    );
    setEditingId(null);
  };

  if (loading) {
    return (
      <div
        className={`min-h-dvh flex items-center justify-center bg-background`}
      >
        <div className="animate-spin">
          <Package size={48} className="text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-dvh bg-background transition-colors duration-300`}
    >
      {/* Header */}
      <div
        className={`sticky top-0 z-40 bg-card transition-colors duration-300`}
      >
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className={`text-3xl font-bold text-foreground`}>
            {t('inventory')}
          </h1>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: t('totalProducts'), value: stats.total, icon: Package, color: 'blue' },
            { label: t('inStock'), value: stats.inStock, icon: TrendingUp, color: 'green' },
            { label: t('lowStock'), value: stats.lowStock, icon: AlertTriangle, color: 'yellow' },
            { label: t('outOfStock'), value: stats.outOfStock, icon: Eye, color: 'red' },
            {
              label: t('totalValue'),
              value: `?${(stats.totalValue / 1000).toFixed(0)}K`,
              icon: Package,
              color: 'gold',
            },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm text-muted-foreground`}>
                    {stat.label}
                  </p>
                  <p className={`text-2xl font-bold text-foreground`}>
                    {stat.value}
                  </p>
                </div>
                <stat.icon
                  size={32}
                  className={STAT_COLOR_CLASSES[stat.color] || 'text-muted-foreground'}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Controls */}
        <div className="mb-8 border border-border bg-card p-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search size={20} className="absolute left-3 top-3 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t('search')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 border font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 bg-background border-border text-foreground`}
                />
              </div>
            </div>
            <div className="flex gap-2">
              {['all', 'in-stock', 'low-stock', 'out-of-stock'].map((status) => (
                <motion.button
                  key={status}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFilterStatus(status as FilterStatus)}
                  className={`px-4 py-2 font-medium transition-all ${
                    filterStatus === status
                      ? 'bg-primary text-white shadow-lg'
                      : 'bg-background border-border text-foreground'
                  }`}
                >
                  <Filter size={16} className="inline mr-2" />
                  {status === 'all' ? 'All' : status.replace('-', ' ')}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* Products: Mobile Card Layout */}
        <div className="md:hidden space-y-3">
          <AnimatePresence>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => {
                const stockInfo = getStockStatus(product.stock_quantity);
                const isEditing = editingId === product.id;
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="border border-border bg-card p-4"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-medium truncate text-foreground`}
                        >
                          {product.name_en}
                        </p>
                        <p className={`text-xs text-muted-foreground`}>
                          {product.category} � {product.sku}
                        </p>
                      </div>
                      <span
                        className={`ml-2 flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-bold ${
                          stockInfo.status === 'in-stock'
                            ? 'bg-background border-border text-foreground'
                            : stockInfo.status === 'low-stock'
                              ? 'bg-background border-border text-foreground'
                              : 'bg-background border-border text-foreground'
                        }`}
                      >
                        {formatStockMessage(stockInfo)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p
                          className={`text-sm font-semibold text-foreground`}
                        >
                          ?{product.price.toLocaleString()}
                        </p>
                        <p className={`text-xs text-muted-foreground`}>
                          {t('stock')}:{' '}
                          {isEditing ? (
                            <input
                              type="number"
                              value={editValues[product.id] || product.stock_quantity}
                              onChange={(e) =>
                                setEditValues({
                                  ...editValues,
                                  [product.id]: Math.max(0, parseInt(e.target.value, 10) || 0),
                                })
                              }
                              className={`w-16 px-1 py-0.5 rounded text-center border text-xs bg-background border-border text-foreground`}
                            />
                          ) : (
                            product.stock_quantity
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => handleSave(product)}
                              className="p-2 rounded bg-primary text-white"
                              aria-label="Save"
                            >
                              <Save size={14} />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className={`p-2 rounded bg-muted`}
                              aria-label="Cancel"
                            >
                              <X size={14} />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleEdit(product)}
                            className={`p-2 rounded text-muted-foreground hover:bg-muted`}
                            aria-label={`Edit ${product.name_en}`}
                          >
                            <Edit2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div
                className="border border-border bg-card p-8 text-center"
              >
                <p className={'text-muted-foreground'}>{t('noResults')}</p>
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Products Table: Desktop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="hidden overflow-hidden border border-border bg-card md:block"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={'bg-muted'}>
                  <th
                    className={`px-6 py-3 text-left text-sm font-semibold text-muted-foreground`}
                  >
                    {t('productName')}
                  </th>
                  <th
                    className={`px-6 py-3 text-left text-sm font-semibold text-muted-foreground`}
                  >
                    {t('category')}
                  </th>
                  <th
                    className={`px-6 py-3 text-center text-sm font-semibold text-muted-foreground`}
                  >
                    {t('stock')}
                  </th>
                  <th
                    className={`px-6 py-3 text-left text-sm font-semibold text-muted-foreground`}
                  >
                    {t('status')}
                  </th>
                  <th
                    className={`px-6 py-3 text-right text-sm font-semibold text-muted-foreground`}
                  >
                    {t('price')}
                  </th>
                  <th
                    className={`px-6 py-3 text-center text-sm font-semibold text-muted-foreground`}
                  >
                    {t('actions')}
                  </th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product, index) => {
                      const stockInfo = getStockStatus(product.stock_quantity);
                      const isEditing = editingId === product.id;

                      return (
                        <motion.tr
                          key={product.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={`border-t border-border hover:bg-muted/40`}
                        >
                          <td
                            className={`px-6 py-4 font-medium text-foreground`}
                          >
                            {product.name_en}
                          </td>
                          <td
                            className={`px-6 py-4 text-sm text-muted-foreground`}
                          >
                            {product.category}
                          </td>
                          <td
                            className={`px-6 py-4 text-center font-semibold text-foreground`}
                          >
                            {isEditing ? (
                              <input
                                type="number"
                                value={editValues[product.id] || product.stock_quantity}
                                onChange={(e) =>
                                  setEditValues({
                                    ...editValues,
                                    [product.id]: Math.max(0, parseInt(e.target.value, 10) || 0),
                                  })
                                }
                                className={`w-20 px-2 py-1 rounded text-center border bg-background border-border text-foreground`}
                              />
                            ) : (
                              product.stock_quantity
                            )}
                          </td>
                          <td className={`px-6 py-4 text-sm font-medium`}>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-bold ${
                                stockInfo.status === 'in-stock'
                                  ? 'bg-background border-border text-foreground'
                                  : stockInfo.status === 'low-stock'
                                    ? 'bg-background border-border text-foreground'
                                    : 'bg-background border-border text-foreground'
                              }`}
                            >
                              {formatStockMessage(stockInfo)}
                            </span>
                          </td>
                          <td
                            className={`px-6 py-4 text-right font-semibold text-foreground`}
                          >
                            ?{product.price.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 text-center">
                            {isEditing ? (
                              <div className="flex items-center justify-center gap-2">
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => handleSave(product)}
                                  className="p-2 rounded bg-primary text-white hover:bg-primary/90"
                                >
                                  <Save size={16} />
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => setEditingId(null)}
                                  className={`p-2 rounded bg-muted`}
                                >
                                  <X size={16} />
                                </motion.button>
                              </div>
                            ) : (
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleEdit(product)}
                                className={`p-2 rounded transition-colors bg-background border-border text-foreground`}
                              >
                                <Edit2 size={16} />
                              </motion.button>
                            )}
                          </td>
                        </motion.tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <p className={'text-muted-foreground'}>
                          {t('noResults')}
                        </p>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default InventoryManagementPage;

