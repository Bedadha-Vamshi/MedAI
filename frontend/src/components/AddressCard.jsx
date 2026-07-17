import React from 'react';

const AddressCard = ({ address, onEdit, onDelete, onSetDefault }) => {
  const typeIcons = {
    HOME: '🏠',
    OFFICE: '🏢',
    OTHER: '📍',
  };

  return (
    <div className={`address-card glassmorphism-card ${address.isDefault ? 'default' : ''}`}>
      <div className="address-header">
        <span className="address-type-badge">
          {typeIcons[address.addressType.toUpperCase()] || '📍'} {address.addressType}
        </span>
        {address.isDefault && <span className="default-address-badge">Default</span>}
      </div>

      <h4 className="address-recipient">{address.fullName}</h4>
      <p className="address-details">
        {address.houseNumber && `${address.houseNumber}, `}
        {address.street}
        {address.landmark && `, near ${address.landmark}`}
      </p>
      <p className="address-city-state">
        {address.city}, {address.state} - {address.postalCode}
      </p>
      <p className="address-phone">📞 {address.phone}</p>

      <div className="address-card-actions">
        {!address.isDefault && (
          <button className="btn-link" onClick={() => onSetDefault(address.id)}>
            Set Default
          </button>
        )}
        <button className="btn-link edit" onClick={() => onEdit(address)}>
          Edit
        </button>
        <button className="btn-link delete" onClick={() => onDelete(address.id)}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default AddressCard;
