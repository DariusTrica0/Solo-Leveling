const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => {
    console.log("Conectat la MongoDB, rulăm migrarea...");
    return migrate();
  })
  .catch(err => {
    console.error("Eroare la conectarea la MongoDB:", err);
  });

// Definim un model generic (strict: false) pentru a putea face update la toate câmpurile
const userSchema = new mongoose.Schema({}, { strict: false });
const User = mongoose.model("User", userSchema, "users");

async function migrate() {
  try {
    const result = await User.updateMany({}, {
      $set: { 
        profileImage: "",
        totalCompletedQuests: 0,
        hpBonus: 0,
        damageBonus: 0,
        questProgress: {},
        dailyQuests: [],
        weeklyQuests: [],
        dailyResetTime: new Date(),
        weeklyResetTime: new Date(),
        completedLevels: [],
        // ─── nutrition fields ─────────────────────────
        age: null,
        height: null,
        weight: null,
        preferences: [],
        allergies: [],
        healthConditions: [],
        fitnessGoal: "",
        mealPlan: []
      }
    });
    console.log("Migrarea s-a efectuat cu succes:", result);
  } catch (error) {
    console.error("Eroare la migrare:", error);
  } finally {
    mongoose.disconnect();
  }
}
