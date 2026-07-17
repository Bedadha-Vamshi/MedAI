import React, { useEffect, useState } from 'react';
import { getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } from '../services/addressService';
import AddressCard from '../components/AddressCard';

const AddressBookPage = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingAddress, setEditingAddress] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    houseNumber: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    postalCode: '',
    addressType: 'HOME',
    isDefault: false,
  });
  const [error, setError] = useState('');

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const res = await getAddresses();
      setAddresses(res.data);
    } catch (err) {}
    setLoading(false);
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleOpenCreate = () => {
    setEditingAddress(null);
    setFormData({
      fullName: '',
      phone: '',
      houseNumber: '',
      street: '',
      landmark: '',
      city: '',
      state: '',
      postalCode: '',
      addressType: 'HOME',
      isDefault: false,
    });
    setError('');
    setShowModal(true);
  };

  const handleOpenEdit = (addr) => {
    setEditingAddress(addr);
    setFormData({
      fullName: addr.fullName,
      phone: addr.phone,
      houseNumber: addr.houseNumber || '',
      street: addr.street,
      landmark: addr.landmark || '',
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      addressType: addr.addressType,
      isDefault: addr.isDefault,
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Quick regex validation
    const phoneRegex = /^[+]?[0-9]{10,15}$/;
    if (!phoneRegex.test(formData.phone)) {
      setError('Please enter a valid phone number (10-15 digits).');
      return;
    }
    const postalRegex = /^[0-9]{6}$/;
    if (!postalRegex.test(formData.postalCode)) {
      setError('Please enter a valid 6-digit postal code.');
      return;
    }

    try {
      if (editingAddress) {
        await updateAddress(editingAddress.id, formData);
      } else {
        await addAddress(formData);
      }
      setShowModal(false);
      fetchAddresses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save address.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await deleteAddress(id);
      fetchAddresses();
    } catch (err) {}
  };

  const handleSetDefault = async (id) => {
    try {
      await setDefaultAddress(id);
      fetchAddresses();
    } catch (err) {}
  };

  if (loading) return <div className="admin-loading"><div className="loading-spinner" /><p>Loading Address Book...</p></div>;

  return (
    <div className="address-book-page container-layout">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Manage Addresses</h1>
          <p className="page-subtitle">Add or edit your shipping addresses for quick checkout</p>
        </div>
        <button className="btn-primary" onClick={handleOpenCreate}>
          + Add New Address
        </button>
      </div>

      <div className="addresses-grid" style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {addresses.length === 0 ? (
          <div className="empty-state glassmorphism-card" style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center' }}>
            <p>No addresses found. Add a shipping address to get started.</p>
          </div>
        ) : (
          addresses.map((addr) => (
            <AddressCard
              key={addr.id}
              address={addr}
              onEdit={handleOpenEdit}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
            />
          ))
        )}
      </div>

      {showModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal-content glassmorphism-card" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h3>{editingAddress ? 'Edit Address' : 'Add New Address'}</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            {error && <div className="form-error" style={{ margin: '1rem 0 0' }}>{error}</div>}
            
            <form onSubmit={handleSubmit} style={{ marginTop: '1rem' }}>
              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="address-fullname">Contact Name</label>
                  <input
                    id="address-fullname"
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Receiver's name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="address-phone">Phone Number</label>
                  <input
                    id="address-phone"
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. 9876543210"
                    required
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="address-housenumber">Flat / House No.</label>
                  <input
                    id="address-housenumber"
                    type="text"
                    value={formData.houseNumber}
                    onChange={(e) => setFormData({ ...formData, houseNumber: e.target.value })}
                    placeholder="e.g. Flat 104, Block B"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="address-street">Street Address</label>
                  <input
                    id="address-street"
                    type="text"
                    value={formData.street}
                    onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                    placeholder="Road, Area, Colony"
                    required
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="address-landmark">Landmark (Optional)</label>
                  <input
                    id="address-landmark"
                    type="text"
                    value={formData.landmark}
                    onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                    placeholder="e.g. Near Apollo Hospital"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="address-pincode">Pin Code</label>
                  <input
                    id="address-pincode"
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    placeholder="6-digit PIN code"
                    required
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="address-city">City</label>
                  <input
                    id="address-city"
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="City"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="address-state">State</label>
                  <input
                    id="address-state"
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="State"
                    required
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="address-type-select">Address Type</label>
                  <select
                    id="address-type-select"
                    value={formData.addressType}
                    onChange={(e) => setFormData({ ...formData, addressType: e.target.value })}
                  >
                    <option value="HOME">HOME (Delivery all day)</option>
                    <option value="OFFICE">OFFICE (Delivery 9 AM - 5 PM)</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>
                <div className="form-groupCheckbox" style={{ display: 'flex', alignItems: 'center', marginTop: '1.75rem' }}>
                  <input
                    id="address-default-checkbox"
                    type="checkbox"
                    checked={formData.isDefault}
                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                    style={{ width: 'auto', marginRight: '0.5rem' }}
                  />
                  <label htmlFor="address-default-checkbox" style={{ margin: 0, cursor: 'pointer' }}>Set as default shipping address</label>
                </div>
              </div>

              <div className="form-actions" style={{ marginTop: '1.5rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressBookPage;
