// src/components/NutritionPage.js

import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function NutritionPage({ user, setUser }) {
  const nav = useNavigate();

  // 1. State-ul formularului, initializat cu datele existente ale utilizatorului
  const [form, setForm] = useState({
    age: user?.age ?? "",
    height: user?.height ?? "",
    weight: user?.weight ?? "",
    preferences: Array.isArray(user?.preferences)
      ? user.preferences.join(", ")
      : "",
    allergies: Array.isArray(user?.allergies)
      ? user.allergies.join(",")
      : "",
    healthConditions: Array.isArray(user?.healthConditions)
      ? user.healthConditions.join(",")
      : "",
    fitnessGoal: user?.fitnessGoal ?? ""
  });

  // State-ul planului alimentar  
  const [plan, setPlan] = useState([]);

  //  Populează planul dacă exist deja în baza de date
  useEffect(() => {
    if (user?.mealPlan && Array.isArray(user.mealPlan) && user.mealPlan.length > 0) {
      setPlan(user.mealPlan);
    }
  }, [user]);

  //  Așteaptă datele utilizatorului
  if (!user) {
    return <div>Se încarcă datele utilizatorului…</div>;
  }

  //  Actualizează state-ul la fiecare tastare
  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  // Trimite datele la server → AI și salvează în baza de date
  const handleSubmit = async () => {
    const token = localStorage.getItem("token");
    const payload = {
      age: +form.age,
      height: +form.height,
      weight: +form.weight,
      preferences: form.preferences.split(",").map(s => s.trim()),
      allergies: form.allergies.split(",").map(s => s.trim()),
      healthConditions: form.healthConditions
        .split(",")
        .map(s => s.trim()),
      fitnessGoal: form.fitnessGoal
    };
    try {
      const resp = await axios.post(
        "http://localhost:5000/nutrition",
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPlan(resp.data.mealPlan);
      setUser(resp.data.user);
    } catch (error) {
      console.error("Eroare la generarea planului nutritiv", error);
    }
  };

  return (
    <div className="main-container">
      <h2>Plan Nutrițional Personalizat</h2>

      <form onSubmit={e => { e.preventDefault(); handleSubmit(); }}>
        <label>
          Vârstă:
          <input
            type="number"
            name="age"
            value={form.age}
            onChange={handleChange}
          />
        </label>
        <br/>

        <label>
          Înălțime (cm):
          <input
            type="number"
            name="height"
            value={form.height}
            onChange={handleChange}
          />
        </label>
        <br/>

        <label>
          Greutate (kg):
          <input
            type="number"
            name="weight"
            value={form.weight}
            onChange={handleChange}
          />
        </label>
        <br/>

        <label>
          Preferințe (separate prin “,”):
          <input
            type="text"
            name="preferences"
            value={form.preferences}
            onChange={handleChange}
          />
        </label>
        <br/>

        <label>
          Alergii:
          <input
            type="text"
            name="allergies"
            value={form.allergies}
            onChange={handleChange}
          />
        </label>
        <br/>

        <label>
          Afecțiuni:
          <input
            type="text"
            name="healthConditions"
            value={form.healthConditions}
            onChange={handleChange}
          />
        </label>
        <br/>

        <label>
          Obiectiv (slăbesc, masă musculară etc):
          <input
            type="text"
            name="fitnessGoal"
            value={form.fitnessGoal}
            onChange={handleChange}
          />
        </label>
        <br/><br/>

        <button type="submit">Generează plan</button>
      </form>

      {plan.length > 0 && (
        <div className="plan-container">
          {plan.map(d => (
            <div key={d.day}>
              <h4>{d.day}</h4>
              <ul>
                {d.meals.map((m, i) => {
                  let label = "";
                  if (i === 0) label = "Mic dejun:";
                  else if (i === 1) label = "Prânz:";
                  else if (i === 2) label = "Cină:";
                  return (
                    <li key={i}>
                      <strong>{label}</strong> {m}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}

      <button onClick={() => nav(-1)} style={{ marginTop: 20 }}>
        Înapoi
      </button>
    </div>
  );
}

