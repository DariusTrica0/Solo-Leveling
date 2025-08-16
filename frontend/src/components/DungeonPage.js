import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import DungeonGame from "./DungeonGame";

export default function DungeonPage({ user, setUser }) {
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [completedLevels, setCompletedLevels] = useState([]);
  const containerRef = useRef(null);
  const [levelFocus, setLevelFocus] = useState({});

  useEffect(() => {
    if (user) {
      setCompletedLevels(user.completedLevels || []);
    }
  }, [user]);

  useEffect(() => {
    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const containerRect = container.getBoundingClientRect();
      const centerY = containerRect.top + containerRect.height / 2;

      const newFocus = {};
      const items = container.querySelectorAll(".level-item");

      items.forEach((item, idx) => {
        const rect = item.getBoundingClientRect();
        const distance = Math.abs(centerY - (rect.top + rect.height / 2));
        const maxDistance = containerRect.height / 2;
        const opacity = 1 - Math.min(distance / maxDistance, 1);
        const scale = 1 - Math.min(distance / maxDistance, 0.2);
        newFocus[idx + 1] = { opacity, scale };
      });

      setLevelFocus(newFocus);
    };

    const container = containerRef.current;
    if (container) {
      handleScroll();
      container.addEventListener("scroll", handleScroll);
    }

    return () => container?.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLevelSelect = (level) => {
    setSelectedLevel(level);
  };

  const handleGameCompletion = () => {
    setSelectedLevel(null);
  };

  if (selectedLevel) {
    return (
      <DungeonGame
        level={selectedLevel}
        onGameCompletion={handleGameCompletion}
        user={user}
        setUser={setUser}
      />
    );
  }

  return (
    <div className="dungeon-page">
      <h1 className="text-center">Selectează Nivelul</h1>
      <div className="scroll-wrapper">
        <div className="levels-container" ref={containerRef}>
          {Array.from({ length: 10 }, (_, i) => {
            const level = i + 1;
            const isUnlocked = level === 1 || completedLevels.includes(level - 1);
            const focusStyle = levelFocus[level] || { opacity: 0.5, scale: 0.9 };
            const isFocused = focusStyle.opacity > 0.95;

            return (
              <button
                key={level}
                className={`level-item ${isFocused ? "focused" : ""}`}
                onClick={() => isUnlocked && handleLevelSelect(level)}
                disabled={!isUnlocked}
                style={{
                  opacity: focusStyle.opacity,
                  transform: `scale(${focusStyle.scale})`,
                }}
              >
                Nivel {level} {completedLevels.includes(level) ? "✅" : ""}
              </button>
            );
          })}
        </div>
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
