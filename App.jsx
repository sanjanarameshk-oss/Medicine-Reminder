
import { useState } from "react";
import "./index.css";

function App() {
  const [name, setName] = useState("");
  const [time, setTime] = useState("");
  const [medicines, setMedicines] = useState([]);

  const addMedicine = (e) => {
    e.preventDefault();

    setMedicines([
      ...medicines,
      { name, time }
    ]);

    setName("");
    setTime("");
  };

  const deleteMedicine = (index) => {
    setMedicines(
      medicines.filter((_, i) => i !== index)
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
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
        />

        <button type="submit">Add Medicine</button>
      </form>

      <h2>My Medicines</h2>

      {medicines.length === 0 && (
        <p>No medicines added yet.</p>
      )}

      {medicines.map((medicine, index) => (
        <div className="medicine" key={index}>
          <span>
            {medicine.name} - {medicine.time}
          </span>

          <button onClick={() => deleteMedicine(index)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;
