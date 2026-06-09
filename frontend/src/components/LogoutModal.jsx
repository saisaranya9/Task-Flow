import React from 'react';

const LogoutModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content logout-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Confirm Logout</h2>
        </div>
        <p className="logout-modal-message">
          Are you sure you want to log out of your account?
        </p>
        <div className="modal-footer logout-modal-footer">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="btn btn-danger">
            Yes
          </button>
        </div>
      </div>
    </div>
  );
};

export default LogoutModal;
