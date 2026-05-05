import React, { useState, useEffect, useRef } from 'react';
import { farmerAPI } from '../services/api';
import { Sprout, Plus, Search, X, Pencil, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import CropCard from '../components/CropCard';
import EmptyState from '../components/EmptyState';

const EMPTY_FORM = { crop_name: '', price: '', quantity: '', image: null };

const MyCrops = () => {
  const [crops, setCrops] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Add modal
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCrop, setNewCrop] = useState(EMPTY_FORM);
  const [addLoading, setAddLoading] = useState(false);

  // Edit modal
  const [editCrop, setEditCrop] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  // Delete confirmation
  const [confirmDelete, setConfirmDelete] = useState(null); // { id, name }
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => { fetchCrops(); }, []);

  const fetchCrops = async () => {
    try {
      setLoading(true);
      const { data } = await farmerAPI.getCrops();
      setCrops(data);
    } catch (err) {
      toast.error('Failed to load crops');
    } finally {
      setLoading(false);
    }
  };

  // ── ADD ────────────────────────────────────────────────────────────────────
  const handleAddCrop = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    try {
      const formData = new FormData();
      formData.append('crop_name', newCrop.crop_name);
      formData.append('price', Number(newCrop.price));
      formData.append('quantity', Number(newCrop.quantity));
      if (newCrop.image) formData.append('image', newCrop.image);

      await farmerAPI.addCrop(formData);
      toast.success('Crop listed successfully! 🌱');
      setShowAddForm(false);
      setNewCrop(EMPTY_FORM);
      fetchCrops();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add crop');
    } finally {
      setAddLoading(false);
    }
  };

  // ── DELETE ─────────────────────────────────────────────────────────────────
  const handleDeleteConfirmed = async () => {
    if (!confirmDelete) return;
    setDeleteLoading(true);
    try {
      await farmerAPI.deleteCrop(confirmDelete.id);
      toast.success(`"${confirmDelete.name}" deleted`);
      setCrops((prev) => prev.filter((c) => c.id !== confirmDelete.id));
      setConfirmDelete(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete crop');
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── EDIT ───────────────────────────────────────────────────────────────────
  const openEdit = (crop) => {
    setEditCrop({ id: crop.id, name: crop.name, price: crop.price, quantity: crop.quantity, status: crop.status });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      await farmerAPI.updateCrop(editCrop.id, {
        name: editCrop.name,
        price: editCrop.price,
        quantity: editCrop.quantity,
        status: editCrop.status,
      });
      toast.success('Crop updated! ✅');
      setEditCrop(null);
      fetchCrops();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update crop');
    } finally {
      setEditLoading(false);
    }
  };

  const filteredCrops = crops.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  const modalBg = 'fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm';

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 font-poppins flex items-center gap-3">
          My Crops <span className="text-2xl">🌱</span>
        </h1>
        <div className="flex w-full sm:w-auto items-center gap-3">
          <div className="flex items-center bg-gray-50 rounded-lg px-4 py-2 border border-gray-200 focus-within:border-green-400 focus-within:ring-2 focus-within:ring-green-100 transition-all flex-1">
            <Search size={18} className="text-gray-400 mr-2" />
            <input
              type="text"
              placeholder="Search my crops..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full text-gray-700 font-inter"
            />
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="shrink-0 bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-colors flex items-center gap-2"
          >
            <Plus size={18} /> <span className="hidden sm:inline">Add Crop</span>
          </button>
        </div>
      </div>

      {/* Crop Grid */}
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" />
        </div>
      ) : filteredCrops.length === 0 ? (
        <EmptyState
          icon={Sprout}
          message="No crops listed yet"
          description={search ? "No crops match your search." : "Add your first crop to get started."}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredCrops.map((crop) => (
            <CropCard
              key={crop.id}
              crop={crop}
              onEdit={openEdit}
              onDelete={(id, name) => setConfirmDelete({ id, name })}
            />
          ))}
        </div>
      )}

      {/* ── DELETE CONFIRM MODAL ─────────────────────────────────────────── */}
      <AnimatePresence>
        {confirmDelete && (
          <div className={modalBg}>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-sm w-full text-center"
            >
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={28} className="text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-800 font-poppins mb-2">Delete Crop?</h3>
              <p className="text-gray-500 font-inter mb-6">
                Are you sure you want to delete <span className="font-semibold text-gray-800">"{confirmDelete.name}"</span>? This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleDeleteConfirmed}
                  disabled={deleteLoading}
                  className="flex-1 bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors"
                >
                  {deleteLoading ? 'Deleting…' : 'Yes, Delete'}
                </button>
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── ADD MODAL ──────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showAddForm && (
          <div className={modalBg}>
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-md w-full"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold font-poppins text-gray-800 flex items-center gap-2">
                  <Plus className="text-green-600" /> New Crop
                </h2>
                <button onClick={() => { setShowAddForm(false); setNewCrop(EMPTY_FORM); }} className="text-gray-400 hover:text-gray-600"><X size={22} /></button>
              </div>
              <form onSubmit={handleAddCrop} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Crop Name *</label>
                  <input
                    placeholder="e.g. Organic Tomatoes"
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-colors font-inter"
                    value={newCrop.crop_name}
                    onChange={(e) => setNewCrop({ ...newCrop, crop_name: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹/kg) *</label>
                    <input type="number" min="0" step="0.01" placeholder="0.00"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-colors font-inter"
                      value={newCrop.price} onChange={(e) => setNewCrop({ ...newCrop, price: e.target.value })} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity (kg) *</label>
                    <input type="number" min="0" step="0.1" placeholder="0.0"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-colors font-inter"
                      value={newCrop.quantity} onChange={(e) => setNewCrop({ ...newCrop, quantity: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Crop Image</label>
                  <input type="file" accept="image/*"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 font-inter text-sm"
                    onChange={(e) => setNewCrop({ ...newCrop, image: e.target.files[0] })} />
                </div>
                <div className="pt-2 flex gap-3">
                  <button type="submit" disabled={addLoading}
                    className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition-colors shadow-md">
                    {addLoading ? 'Saving…' : 'List Crop'}
                  </button>
                  <button type="button" onClick={() => { setShowAddForm(false); setNewCrop(EMPTY_FORM); }}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── EDIT MODAL ─────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {editCrop && (
          <div className={modalBg}>
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-md w-full"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold font-poppins text-gray-800 flex items-center gap-2">
                  <Pencil className="text-blue-500" /> Edit Crop
                </h2>
                <button onClick={() => setEditCrop(null)} className="text-gray-400 hover:text-gray-600"><X size={22} /></button>
              </div>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Crop Name</label>
                  <input className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-colors font-inter"
                    value={editCrop.name} onChange={(e) => setEditCrop({ ...editCrop, name: e.target.value })} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹/kg)</label>
                    <input type="number" min="0" step="0.01"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-colors font-inter"
                      value={editCrop.price} onChange={(e) => setEditCrop({ ...editCrop, price: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity (kg)</label>
                    <input type="number" min="0" step="0.1"
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-colors font-inter"
                      value={editCrop.quantity} onChange={(e) => setEditCrop({ ...editCrop, quantity: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-colors font-inter"
                    value={editCrop.status} onChange={(e) => setEditCrop({ ...editCrop, status: e.target.value })}>
                    <option value="available">Available</option>
                    <option value="sold">Sold</option>
                    <option value="reserved">Reserved</option>
                  </select>
                </div>
                <div className="pt-2 flex gap-3">
                  <button type="submit" disabled={editLoading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition-colors shadow-md">
                    {editLoading ? 'Saving…' : 'Save Changes'}
                  </button>
                  <button type="button" onClick={() => setEditCrop(null)}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-lg transition-colors">
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyCrops;
