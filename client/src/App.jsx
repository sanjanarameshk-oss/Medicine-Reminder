import React, { useState } from "react";
import "./index.css";

function App() {
  const [medicineName, setMedicineName] = useState("");
  const [medicineTime, setMedicineTime] = useState("");
  const [medicines, setMedicines] = useState([]);

  const addMedicine = (e) => {
    e.preventDefault();

    const newMedicine = {
      id: Date.now(),
      name: medicineName,
      time: medicineTime,
    };

    setMedicines([...medicines, newMedicine]);
    setMedicineName("");
    setMedicineTime("");
  };

  const deleteMedicine = (id) => {
    setMedicines(
      medicines.filter((medicine) => medicine.id !== id)
    );
  };

  return (
    <div className="container">
      <h1>💊 Medicine Reminder</h1>
      <p>Never forget your medicines!</p>

      <form onSubmit={addMedicine}>
        <input
          type="text"
          placeholder="Enter Medicine Name"
          value={medicineName}
          onChange={(e) => setMedicineName(e.target.value)}
          required
        />

        <input
          type="time"
          value={medicineTime}
          onChange={(e) => setMedicineTime(e.target.value)}
          required
        />

        <button type="submit">Add Medicine</button>
      </form>

      <h2>My Medicines</h2>

      {medicines.length === 0 ? (
        <p>No medicines added yet.</p>
      ) : (
        medicines.map((medicine) => (
          <div className="medicine" key={medicine.id}>
            <span>
              {medicine.name} - {medicine.time}
            </span>

            <button
              type="button"
              onClick={() => deleteMedicine(medicine.id)}
            >
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default App;