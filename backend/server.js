const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

require("dotenv").config();


dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

// Schema extinsă pentru utilizatori – includem câmpurile suplimentare
const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  // Date de profil și progres
  profileImage: { type: String, default: "" }, // poți stoca fie un URL, fie un string base64
  totalCompletedQuests: { type: Number, default: 0 },
  hpBonus: { type: Number, default: 0 },
  damageBonus: { type: Number, default: 0 },
  questProgress: { type: Object, default: {} }, // un obiect în care cheile sunt numele quest-urilor și valorile progresul
  dailyQuests: { type: Array, default: [] },
  weeklyQuests: { type: Array, default: [] },
  dailyResetTime: { type: Date, default: Date.now },
  weeklyResetTime: { type: Date, default: Date.now },
  completedLevels: { type: Array, default: [] },

  age:                 { type: Number, default: null },
  height:              { type: Number, default: null },        // cm
  weight:              { type: Number, default: null },        // kg
  preferences:         { type: [String], default: [] },        // ex. ["vegetarian","low-carb"]
  allergies:           { type: [String], default: [] },        // ex. ["lactate","gluten"]
  healthConditions:    { type: [String], default: [] },        // ex. ["diabet","hipertensiune"]
  fitnessGoal:         { type: String,   default: "" },        // ex. "slăbesc", "masă musculară"
  mealPlan: [{                                             // plan săptămânal
    day:    { type: String },
    meals:  { type: [String] }
  }]
});



const User = mongoose.model("User", userSchema);


const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// –––––– Endpoint Nutriție ––––––
app.post("/nutrition", async (req, res) => {
  try {
    // 1) Verifică token-ul
    const auth = req.header("Authorization") || "";
    const token = auth.replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "Acces interzis" });

    const { id } = jwt.verify(token, process.env.JWT_SECRET);

    // 2) Extrage datele din body
    const {
      age, height, weight,
      preferences, allergies,
      healthConditions, fitnessGoal
    } = req.body;

    // 3) Construiește prompt-ul către AI
    const prompt = `
Ești nutriționist AI. Datele utilizatorului:
- Vârstă: ${age}
- Înălțime: ${height} cm
- Greutate: ${weight} kg
- Preferințe: ${preferences.join(", ")}
- Alergii: ${allergies.join(", ")}
- Afecțiuni: ${healthConditions.join(", ")}
- Obiectiv: ${fitnessGoal}

Generează un plan alimentar pentru o săptămână și răspunde **strict** cu JSON valid, format:
[
  { "day": "Luni",    "meals": ["mic dejun","prânz","cină"] },
  …
]
`.trim();

    // 4) Apelează OpenAI
    const aiResp = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7
    });

    // 5) Extrage şi validează JSON-ul din răspunsul AI
    const raw = aiResp.choices[0].message.content;
    let plan;
    try {
      plan = JSON.parse(raw);
    } catch (parseErr) {
      console.error("❌ JSON_PARSE_ERROR:", raw, parseErr);
      return res
        .status(500)
        .json({ error: "Răspuns AI invalid – nu e JSON valid", raw });
    }

    // 6) Salvează în user și returnează
    const user = await User.findByIdAndUpdate(
      id,
      {
        age, height, weight,
        preferences, allergies,
        healthConditions, fitnessGoal,
        mealPlan: plan
      },
      { new: true }
    ).select("-password");

    res.json({ mealPlan: plan, user });

  } catch (err) {
    console.error("❌ ENDPOINT_ERROR:", err.response?.data || err);
    res.status(500).json({
      error: "Eroare la generarea planului.",
      details: err.message
    });
  }
});


// Endpoint pentru obținerea datelor utilizatorului logat 
app.get("/user", async (req, res) => {
  try {
    const token = req.header("Authorization").replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "Acces interzis!" });

    const verified = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(verified.id).select("-password");
    if (!user) return res.status(404).json({ message: "Utilizatorul nu există!" });

    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Eroare la validarea utilizatorului." });
  }
});

// Endpoint pentru înregistrare
app.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Toate câmpurile sunt obligatorii!" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email-ul este deja folosit!" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, email, password: hashedPassword });
    await user.save();

    res.json({ message: "Utilizator înregistrat cu succes!" });
  } catch (err) {
    console.error("Eroare la înregistrare:", err);
    res.status(500).json({ error: "Eroare la înregistrare." });
  }
});

// Endpoint pentru autentificare
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Toate câmpurile sunt obligatorii!" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Utilizatorul nu există!" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Parolă incorectă!" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });

    // Trimitem în răspuns toate datele relevante din modelul extins
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        username: user.username, 
        email: user.email,
        profileImage: user.profileImage,
        totalCompletedQuests: user.totalCompletedQuests,
        hpBonus: user.hpBonus,
        damageBonus: user.damageBonus,
        questProgress: user.questProgress,
        dailyQuests: user.dailyQuests,
        weeklyQuests: user.weeklyQuests,
        dailyResetTime: user.dailyResetTime,
        weeklyResetTime: user.weeklyResetTime,
        completedLevels: user.completedLevels
      } 
    });
  } catch (err) {
    console.error("Eroare la autentificare:", err);
    res.status(500).json({ error: "Eroare la autentificare." });
  }
});

// Endpoint pentru actualizarea datelor utilizatorului
app.put("/updateUser", async (req, res) => {
  try {
    const token = req.header("Authorization").replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "Acces interzis!" });

    const verified = jwt.verify(token, process.env.JWT_SECRET);
    const updates = req.body;
    
    // Lista câmpurilor permise pentru update
    const allowedUpdates = [
      "profileImage", 
      "totalCompletedQuests", 
      "hpBonus", 
      "damageBonus", 
      "questProgress", 
      "dailyQuests", 
      "weeklyQuests", 
      "dailyResetTime", 
      "weeklyResetTime", 
      "completedLevels"
    ];
    const updateKeys = Object.keys(updates);
    const isValidOperation = updateKeys.every(key => allowedUpdates.includes(key));
    if (!isValidOperation) {
      return res.status(400).json({ message: "Operație de update incorectă!" });
    }

    const user = await User.findById(verified.id);
    if (!user) return res.status(404).json({ message: "Utilizatorul nu există!" });

    updateKeys.forEach(key => {
      user[key] = updates[key];
    });
    await user.save();
    res.json({ message: "Date actualizate", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Eroare la actualizarea datelor." });
  }
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB conectat cu succes");

    
    if (require.main === module) {
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    }
  })
  .catch(err => console.log("Eroare la conectarea la MongoDB:", err));

module.exports = app;
