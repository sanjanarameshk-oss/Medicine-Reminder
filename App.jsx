import React, { useState, useEffect, useRef } from "react";
import "./index.css";

function App() {
  const [medicines, setMedicines] = useState(() => {
    return JSON.parse(localStorage.getItem("medicines")) || [];
  });

  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  const alarmRef = useRef(null);
  const notifiedRef = useRef(new Set());

  useEffect(() => {
    localStorage.setItem("medicines", JSON.stringify(medicines));
  }, [medicines]);

  // Play alarm sound
  const playAlarm = () => {
    try {
      const audioContext = new (
        window.AudioContext || window.webkitAudioContext
      )();

      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      gain.gain.value = 0.3;

      oscillator.start();

      alarmRef.current = { oscillator, audioContext };
    } catch (error) {
      console.log("Alarm could not play", error);
    }
  };

  // Stop alarm
  const stopAlarm = () => {
    if (alarmRef.current) {
      alarmRef.current.oscillator.stop();
      alarmRef.current.audioContext.close();
      alarmRef.current = null;
    }
  };

  // Check medicine reminder time
  useEffect(() => {
    const checkReminder = () => {
      const now = new Date();
      const currentDate = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
      ].join("-");

      const currentTime = [
        String(now.getHours()).padStart(2, "0"),
        String(now.getMinutes()).padStart(2, "0")
      ].join(":");

      medicines.forEach((medicine) => {
        const key = `${medicine.id}-${currentDate}`;

        if (
          medicine.date === currentDate &&
          medicine.time === currentTime &&
          !notifiedRef.current.has(key)
        ) {
          notifiedRef.current.add(key);

          if ("Notification" in window &&
              Notification.permission === "granted") {
            new Notification("💊 Medicine Reminder", {
              body: `Time to take ${medicine.name} - ${medicine.dosage}`,
              icon: "/favicon.ico"
            });
          }

          playAlarm();
        }
      });
    };

    const interval = setInterval(checkReminder, 1000);

    return () => clearInterval(interval);
  }, [medicines]);

  // Add medicine
  const addMedicine = async (e) => {
    e.preventDefault();

    if (!name || !dosage || !date || !time) {
      alert("Please fill all fields");
      return;
    }

    if (new Date(`${date}T${time}:00`) < new Date()) {
      alert("Please select a future date and time");
      return;
    }

    if ("Notification" in window &&
        Notification.permission === "default") {
      await Notification.requestPermission();
    }

    const newMedicine = {
      id: Date.now(),
      name,
      dosage,
      date,
      time
    };

    setMedicines((previous) => [...previous, newMedicine]);

    setName("");
    setDosage("");
    setDate("");
    setTime("");

    alert("Medicine reminder added successfully!");
  };

  // Delete medicine
  const deleteMedicine = (id) => {
    setMedicines((previous) =>
      previous.filter((medicine) => medicine.id !== id)
    );
  };

  return (
    <div className="app">
      <header>
        <h1>💊 Medicine Reminder</h1>
        <p>Never forget to take your medicines on time!</p>
      </header>

      <div className="container">
        <div className="form-box">
          <h2>Add New Medicine</h2>

          <form onSubmit={addMedicine}>
            <label>Medicine Name</label>
            <input
              type="text"
              placeholder="Enter medicine name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label>Dosage</label>
            <input
              type="text"
              placeholder="Example: 1 tablet"
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
            />

            <label>Reminder Date</label>
            <input
              type="date"
              value={date}
              min={new Date().toLocaleDateString("en-CA")}
              onChange={(e) => setDate(e.target.value)}
            />

            <label>Reminder Time</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />

            <button type="submit">Add Reminder</button>
          </form>
        </div>

        <div className="medicine-box">
          <h2>My Medicine Reminders</h2>

          {medicines.length === 0 ? (
            <p className="empty">No medicines added yet.</p>
          ) : (
            medicines.map((medicine) => (
              <div className="medicine-card" key={medicine.id}>
                <h3>💊 {medicine.name}</h3>
                <p>Dosage: {medicine.dosage}</p>
                <p>📅 Date: {medicine.date}</p>
                <p>⏰ Time: {medicine.time}</p>

                <button
                  className="delete-btn"
                  onClick={() => deleteMedicine(medicine.id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {alarmRef.current && (
        <div className="alarm-popup">
          <h2>🔔 Time to take your medicine!</h2>
          <p>Your medicine reminder is due.</p>
          <button onClick={stopAlarm}>Stop Alarm</button>
        </div>
      )}
    </div>
  );
}

export default App;