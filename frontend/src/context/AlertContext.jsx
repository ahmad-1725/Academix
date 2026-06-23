import { createContext, useContext, useState } from "react";
import React from "react";


const AlertContext = createContext();

export const useAlert = () => useContext(AlertContext);

export const AlertProvider = ({ children }) => {

  const [alertConfig, setAlertConfig] = useState({
    message: "",
    onConfirm: null,
    onCancel: null,
    isOpen: false
  });

  const showAlert = ({ message, onConfirm, onCancel }) => {
    setAlertConfig({ message, onConfirm, onCancel, isOpen: true });
  }

  const handleConfirm = () => {
    if (alertConfig.onConfirm) alertConfig.onConfirm();
    setAlertConfig({ ...alertConfig, isOpen: false });
  }

  const handleCancel = () => {
    if (alertConfig.onCancel) alertConfig.onCancel();
    setAlertConfig({ ...alertConfig, isOpen: false });
  }
  return (
    <AlertContext.Provider value={{ showAlert }}>
      {children}
      {alertConfig.isOpen && (
        <div
          className="modal-backdrop d-flex justify-content-center align-items-center"
          style={{
            position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050,
          }}
          onClick={handleCancel} >
          <div className="card p-4" style={{ width: "300px", maxWidth: "90%" }} onClick={(e) => e.stopPropagation()} >
            <p>{alertConfig.message}</p>
            <div className="d-flex justify-content-end mt-3">
              <button className="btn btn-secondary me-2" onClick={handleCancel}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleConfirm}>
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </AlertContext.Provider>
  )
}
