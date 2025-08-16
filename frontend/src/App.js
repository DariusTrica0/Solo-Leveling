import { useState, useEffect, useRef } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./App.css";
import DungeonPage from "./components/DungeonPage";
import NutritionPage from "./components/NutritionPage";
import Phaser from "phaser";

function LoginPage({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await axios.post("http://localhost:5000/login", {
        email: email.trim(),
        password: password.trim()
      });
      if (response.data.token && response.data.user) {
        localStorage.setItem("token", response.data.token);
        setUser(response.data.user);
        navigate("/");
      } else {
        setError("Eroare la autentificare.");
      }
    } catch (err) {
      setError("Eroare la autentificare. Verifică datele introduse.");
    }
  };

  return (
    <div className="login-page">
      <h2 className="page-title">Login</h2>
      <div className="ring">
        {/* Cercurile animate cu noile culori */}
        <i style={{ "--clr": "#2C74B3" }}></i>
        <i style={{ "--clr": "#205295" }}></i>
        <i style={{ "--clr": "#144272" }}></i>

        {/* Containerul formularului de login */}
        <div className="login">
          {error && <p className="error">{error}</p>}
          <div className="inputBx">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="inputBx">
            <input
              type="password"
              placeholder="Parolă"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="inputBx">
            <input type="submit" value="Login" onClick={handleLogin} />
          </div>
          <div className="links">
            <Link to="/register">Signup</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      await axios.post("http://localhost:5000/register", { username, email, password });
      setMessage("Înregistrare reușită! Acum te poți autentifica.");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setMessage("Eroare la înregistrare. Încearcă din nou.");
    }
  };

  return (
    <div className="login-page">
      <h2 className="page-title">Înregistrare</h2>
      <div className="ring">
        <i style={{ "--clr": "#2C74B3" }}></i>
        <i style={{ "--clr": "#205295" }}></i>
        <i style={{ "--clr": "#144272" }}></i>
        <div className="login">
          {message && <p className="message">{message}</p>}
          <div className="inputBx">
            <input
              type="text"
              placeholder="Nume utilizator"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="inputBx">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="inputBx">
            <input
              type="password"
              placeholder="Parolă"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="inputBx">
            <input
              type="submit"
              value="Înregistrează-te"
              onClick={handleRegister}
            />
          </div>
          <div className="links">
            <Link to="/login">Autentifică-te</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfilePage({ user, setUser }) {
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(user?.profileImage || "");

  useEffect(() => {
    if (user) {
      setSelectedImage(user.profileImage || "");
    }
  }, [user]);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file && user) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const newImage = reader.result;
        try {
          const token = localStorage.getItem("token");
          const response = await axios.put(
            "http://localhost:5000/updateUser",
            { profileImage: newImage },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          setUser(response.data.user);
          setSelectedImage(response.data.user.profileImage);
        } catch (error) {
          console.error("Eroare la actualizarea imaginii de profil", error);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    navigate("/login");
  };

  return (
    <div className="profile-container">
      <h2>Profil</h2>
      {selectedImage && (
        <img src={selectedImage} alt="Profil" className="profile-image" />
      )}
      <div className="file-upload-container">
        <input
          id="profileFile"
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          style={{ display: "none" }}
        />
        <label htmlFor="profileFile" className="file-upload-button">
          Alege poza de profil
        </label>
      </div>
      <p>
        <strong>Nume utilizator:</strong> {user?.username}
      </p>
      <p>
        <strong>Email:</strong> {user?.email}
      </p>
      <p>
        <strong>Questuri completate:</strong> {user?.totalCompletedQuests}
      </p>
      <Link to="/nutrition">
        <button className="Nutritie" style={{ textDecoration: "none" }}>
          Plan nutrițional
        </button>
      </Link>
      <button className="logout-button" onClick={handleLogout}>
        Logout
      </button>

      <nav className="bottom-nav">
        <Link to="/">Main</Link>
        <Link to="/profile">Profil</Link>
        <Link to="/quests">Questuri</Link>
        <Link to="/dungeon">Dungeon</Link>
      </nav>
    </div>
  );
}

/*aici*/

// Componentă pentru redarea animatiei 
function PlayerIdleAnimation() {
  const gameContainer = useRef(null);

  useEffect(() => {
    const config = {
      type: Phaser.AUTO,
      parent: gameContainer.current,
      width: 300, 
      height: 300,
      transparent: true,
      scene: {
        preload: function() {
          this.load.spritesheet("playerIdle", "/assets/player/Idle.png", {
            frameWidth: 200,
            frameHeight: 200,
          });
        },
        create: function() {
          const centerX = this.cameras.main.width / 2;
          const centerY = this.cameras.main.height / 2;
          this.anims.create({
            key: "playerIdle",
            frames: this.anims.generateFrameNumbers("playerIdle"),
            frameRate: 10,
            repeat: -1,
          });
          const sprite = this.add.sprite(centerX, centerY, "playerIdle").setScale(4);
          sprite.play("playerIdle");
          
        },
      },
    };

    const game = new Phaser.Game(config);
    // Cleanup la demontare
    return () => {
      game.destroy(true);
    };
  }, []);

  return <div ref={gameContainer} className="idle-animation-container"></div>;
}


// Modificarea componentei AppContent
function AppContent({ user, setUser }) {
  const token = localStorage.getItem("token");
  const [hpBonus, setHpBonus] = useState(user?.hpBonus || 0);
  const [damageBonus, setDamageBonus] = useState(user?.damageBonus || 0);
  const [availablePoints, setAvailablePoints] = useState(0);

  useEffect(() => {
    if (user) {
      const totalCompleted = user.totalCompletedQuests || 0;
      const hp = user.hpBonus || 0;
      const dmg = user.damageBonus || 0;
      setAvailablePoints(totalCompleted - (hp + dmg));
      setHpBonus(user.hpBonus || 0);
      setDamageBonus(user.damageBonus || 0);
    }
  }, [user]);

  const upgradeHp = async () => {
    if (availablePoints > 0 && user) {
      const newHpBonus = hpBonus + 1;
      try {
        const response = await axios.put(
          "http://localhost:5000/updateUser",
          { hpBonus: newHpBonus },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setUser(response.data.user);
        setHpBonus(response.data.user.hpBonus);
        setAvailablePoints(
          response.data.user.totalCompletedQuests -
          (response.data.user.hpBonus + response.data.user.damageBonus)
        );
      } catch (error) {
        console.error("Eroare la upgrade HP", error);
      }
    }
  };

  const upgradeDamage = async () => {
    if (availablePoints > 0 && user) {
      const newDamageBonus = damageBonus + 1;
      try {
        const response = await axios.put(
          "http://localhost:5000/updateUser",
          { damageBonus: newDamageBonus },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setUser(response.data.user);
        setDamageBonus(response.data.user.damageBonus);
        setAvailablePoints(
          response.data.user.totalCompletedQuests -
          (response.data.user.hpBonus + response.data.user.damageBonus)
        );
      } catch (error) {
        console.error("Eroare la upgrade Damage", error);
      }
    }
  };

  return (
    <div className="main-container">
      {/* Titlu principal */}
      <h1 className="main-title">Solo Leveling</h1>
      
      {/* Numele de utilizator */}
      {user && <p className="player-name">{user.username}</p>}
      {/* Separator albastru sub numele de utilizator */}
      <hr className="username-divider" />
  
      {/* Componenta pentru animația idle */}
      <PlayerIdleAnimation />
  
      {/* Containerul Upgrade Puncte */}
      <div className="upgrade-panel">
        <h3 className="upgrade-title">Upgrade Puncte</h3>
        <p className="available-points">
          <strong>Puncte disponibile:</strong> {availablePoints}
        </p>
        <div className="upgrade-columns">
          <div className="upgrade-column">
            <p className="stat-title">Damage Bonus: {damageBonus}</p>
            <button 
              className="upgrade-button"
              onClick={upgradeDamage} 
              disabled={availablePoints <= 0}
            >
              Upgrade Damage
            </button>
          </div>
          <div className="upgrade-column">
            <p className="stat-title">HP Bonus: {hpBonus}</p>
            <button 
              className="upgrade-button"
              onClick={upgradeHp} 
              disabled={availablePoints <= 0}
            >
              Upgrade HP
            </button>
          </div>
        </div>
      </div>
  
      {/* Navigație de jos */}
      <nav className="bottom-nav">
        <Link to="/">Main</Link>
        <Link to="/profile">Profil</Link>
        <Link to="/quests">Questuri</Link>
        <Link to="/dungeon">Dungeon</Link>
      </nav>
    </div>
  );
}  


const DAILY_RESET_HOURS = 24;
const WEEKLY_RESET_HOURS = 168;

const dailyExercises = [
  { name: "20 Flotari", target: 20 },
  { name: "7 Tractiuni", target: 7 },
  { name: "20 Fandari", target: 20 },
  { name: "30 Genuflexiuni", target: 30 },
  { name: "10 Burpees", target: 10 },
  { name: "15 Abdomene", target: 15 },
  { name: "1 Minut Plank", target: 1 },
  { name: "10 Ridicări pe vârfuri", target: 10 },
  { name: "20 Jumping Jacks", target: 20 },
  { name: "25 Flotari", target: 25 },
  { name: "10 Ridicări de picioare", target: 10 },
  { name: "15 Mountain Climbers", target: 15 },
  { name: "5 Triceps Dips", target: 5 },
  { name: "10 Flutter Kicks", target: 10 },
  { name: "10 Sit-ups", target: 10 }
];


const weeklyExercises = [
  { name: "100 Flotari", target: 100 },
  { name: "50 Tractiuni", target: 50 },
  { name: "150 Genuflexiuni", target: 150 },
  { name: "5 Minute Plank", target: 5 },
  { name: "75 Burpees", target: 75 },
  { name: "200 Abdomene", target: 200 },
  { name: "300 Jumping Jacks", target: 300 },
  { name: "100 Fandari", target: 100 },
  { name: "8 Minute Alergare", target: 8 },
  { name: "120 Mountain Climbers", target: 120 },
  { name: "50 Genuflexiuni Sarind", target: 50 },
  { name: "60 Triceps Dips", target: 60 },
  { name: "100 Ridicări pe vârfuri", target: 100 },
  { name: "80 Sit-ups", target: 80 },
  { name: "70 Flutter Kicks", target: 70 }
];


function generateRandomQuests(allQuests, count) {
  const shuffled = [...allQuests].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function getTimeRemaining(targetTime) {
  const now = new Date().getTime();
  const difference = targetTime - now;
  if (difference <= 0) return "0h 0m 0s";
  const hours = Math.floor(difference / (1000 * 60 * 60));
  const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((difference % (1000 * 60)) / 1000);
  return `${hours}h ${minutes}m ${seconds}s`;
}

// ----- COMPONENTA PRINCIPALĂ -----
function QuestsPage({ user, setUser }) {
  const token = localStorage.getItem("token");

  // Stări locale pentru quest-uri și progres
  const [dailyQuests, setDailyQuests] = useState(user?.dailyQuests || []);
  const [weeklyQuests, setWeeklyQuests] = useState(user?.weeklyQuests || []);
  const [progress, setProgress] = useState(user?.questProgress || {});
  const [timeLeft, setTimeLeft] = useState({ daily: "0h 0m 0s", weekly: "0h 0m 0s" });

  // Când componenta se montează sau user-ul se schimbă
  useEffect(() => {
    if (!user) return;

    // Dacă dailyQuests e gol, generăm noi quest-uri
    if (user.dailyQuests.length === 0) {
      const newDaily = generateRandomQuests(dailyExercises, 3);
      const newWeekly = generateRandomQuests(weeklyExercises, 5);

      // PUT către /updateUser
      axios.put(
        "http://localhost:5000/updateUser",
        { dailyQuests: newDaily, weeklyQuests: newWeekly },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(res => {
        // Actualizam user-ul din starea principala
        setUser(res.data.user);

        // Actualizam starile locale
        setDailyQuests(res.data.user.dailyQuests);
        setWeeklyQuests(res.data.user.weeklyQuests);
      })
      .catch(err => console.error("Eroare la generarea quest-urilor:", err));
    } else {
      
      setDailyQuests(user.dailyQuests);
      setWeeklyQuests(user.weeklyQuests);
    }

    
    setProgress(user.questProgress || {});

  }, [user, token, setUser]);

  
  useEffect(() => {
    const interval = setInterval(() => {
      if (!user) return;
      const now = Date.now();
      const dailyResetTime = new Date(user.dailyResetTime).getTime();
      const weeklyResetTime = new Date(user.weeklyResetTime).getTime();
  
      // Reset questurile zilnice daca timpul a expirat
      if (now >= dailyResetTime) {
        const newDaily = generateRandomQuests(dailyExercises, 3);
        const newDailyResetTime = new Date(now + DAILY_RESET_HOURS * 3600000);
        // Curatam progresul questurilor zilnice
        const newQuestProgress = { ...user.questProgress };
        dailyExercises.forEach(quest => {
          // Dacă cheia questului există, o stergem
          if (newQuestProgress.hasOwnProperty(quest.name)) {
            delete newQuestProgress[quest.name];
          }
        });
        axios
          .put(
            "http://localhost:5000/updateUser",
            { 
              dailyQuests: newDaily, 
              dailyResetTime: newDailyResetTime,
              questProgress: newQuestProgress
            },
            { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
          )
          .then((res) => {
            setUser(res.data.user);
          })
          .catch((err) =>
            console.error("Eroare la resetarea questurilor zilnice:", err)
          );
      }
  
      
      if (now >= weeklyResetTime) {
        const newWeekly = generateRandomQuests(weeklyExercises, 5);
        const newWeeklyResetTime = new Date(now + WEEKLY_RESET_HOURS * 3600000);
        
        const newQuestProgress = { ...user.questProgress };
        weeklyExercises.forEach(quest => {
          if (newQuestProgress.hasOwnProperty(quest.name)) {
            delete newQuestProgress[quest.name];
          }
        });
        axios
          .put(
            "http://localhost:5000/updateUser",
            { 
              weeklyQuests: newWeekly, 
              weeklyResetTime: newWeeklyResetTime,
              questProgress: newQuestProgress
            },
            { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
          )
          .then((res) => {
            setUser(res.data.user);
          })
          .catch((err) =>
            console.error("Eroare la resetarea questurilor săptămânale:", err)
          );
      }
  
      // Actualizam afisarea timpului rămas
      setTimeLeft({
        daily: getTimeRemaining(dailyResetTime),
        weekly: getTimeRemaining(weeklyResetTime),
      });
    }, 1000);
  
    return () => clearInterval(interval);
  }, [user, setUser]);
  

  // Functie de schimbare progres
  const handleProgressChange = async (questName, value, target) => {
    const updatedProgress = { ...progress, [questName]: value };
    setProgress(updatedProgress);

    try {
      // Facem update la questProgress pe server
      const response = await axios.put(
        "http://localhost:5000/updateUser",
        { questProgress: updatedProgress },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUser(response.data.user);
    } catch (error) {
      console.error("Eroare la actualizarea progresului quest-urilor", error);
    }

    // Dacă tocmai am atins sau depășit target-ul
    if (value >= target && (!progress[questName] || progress[questName] < target)) {
      // Creștem totalCompletedQuests cu 1
      try {
        const newTotal = (user.totalCompletedQuests || 0) + 1;
        const response = await axios.put(
          "http://localhost:5000/updateUser",
          { totalCompletedQuests: newTotal },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setUser(response.data.user);
      } catch (error) {
        console.error("Eroare la actualizarea totalului de quest-uri", error);
      }
    }
  };

  return (
    <div className="quests-container">
      <h2>Questuri</h2>
      <div className="quest-category">
        <h3>Questuri Zilnice</h3>
        <p>Timp rămas: {timeLeft.daily}</p>
        <ul>
          {dailyQuests.map((quest, index) => (
            <li key={index}>
              {progress[quest.name] >= quest.target ? (
                <span>✅ Good job !! ✅</span>
              ) : (
                <>
                  {quest.name}
                  <input
                    type="number"
                    value={progress[quest.name] || ""}
                    onChange={(e) =>
                      handleProgressChange(
                        quest.name,
                        parseInt(e.target.value) || 0,
                        quest.target
                      )
                    }
                  />
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div className="quest-category">
        <h3>Questuri Săptămânale</h3>
        <p>Timp rămas: {timeLeft.weekly}</p>
        <ul>
          {weeklyQuests.map((quest, index) => (
            <li key={index}>
              {progress[quest.name] >= quest.target ? (
                <span>✅ Good job!! ✅</span>
              ) : (
                <>
                  {quest.name}
                  <input
                    type="number"
                    value={progress[quest.name] || ""}
                    onChange={(e) =>
                      handleProgressChange(
                        quest.name,
                        parseInt(e.target.value) || 0,
                        quest.target
                      )
                    }
                  />
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
      <nav className="bottom-nav">
        <Link to="/">Main</Link>
        <Link to="/profile">Profil</Link>
        <Link to="/quests">Questuri</Link>
        <Link to="/dungeon">Dungeon</Link>
      </nav>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      axios
        .get("http://localhost:5000/user", { headers: { Authorization: `Bearer ${token}` } })
        .then(response => setUser(response.data))
        .catch(() => {
          localStorage.removeItem("token");
          setUser(null);
        });
    } else {
      setUser(null);
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage setUser={setUser} />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/profile" element={<ProfilePage user={user} setUser={setUser} />} />
        <Route path="/quests" element={<QuestsPage user={user} setUser={setUser} />} />
        <Route path="/dungeon" element={<DungeonPage user={user} setUser={setUser} />} />
        <Route path="/nutrition" element={<NutritionPage user={user} setUser={setUser} />} />
        <Route path="/*" element={<AppContent user={user} setUser={setUser} />} />
      </Routes>
    </Router>
  );
}

export default App;
