import React, { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../App.css";

export default function DungeonGame({ level, onGameCompletion, user, setUser }) {
  const token = localStorage.getItem("token");
  // Bonusuri: dacă user-ul nu e disponibil, se folosesc valori implicite
  const hpBonus = user?.hpBonus || 0;
  const damageBonus = user?.damageBonus || 0;

  const basePlayerHP = 100 + hpBonus;
  const [playerHP, setPlayerHP] = useState(basePlayerHP);
  const [enemyHP, setEnemyHP] = useState(100 * level);
  const [turn, setTurn] = useState("player");
  const [gameOver, setGameOver] = useState(false);
  const navigate = useNavigate();
  const gameContainer = useRef(null);
  const playerRef = useRef(null);
  const enemyRef = useRef(null);
  
  const playerHPTextRef = useRef(null);
  const enemyHPTextRef = useRef(null);
  
  const isMountedRef = useRef(true);

  // Functie pentru actualizarea nivelurilor finalizate 
  const updateCompletedLevels = async () => {
    try {
      if (!user.completedLevels.includes(level)) {
        const newCompletedLevels = [...user.completedLevels, level].sort((a, b) => a - b);
        const response = await axios.put(
          "http://localhost:5000/updateUser",
          { completedLevels: newCompletedLevels },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        // Actualizează user-ul doar dacă componenta este montată
        if (isMountedRef.current) {
          setUser(response.data.user);
        }
      }
    } catch (error) {
      console.error("Eroare la actualizarea nivelurilor finalizate:", error);
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    // Blocare orientare și verificare landscape
    const lockOrientation = async () => {
      if (window.screen.orientation && window.screen.orientation.lock) {
        try {
          await window.screen.orientation.lock("landscape");
        } catch (error) {
          console.warn("Orientation lock failed", error);
        }
      }
    };
    const checkOrientation = () => {
      if (window.innerHeight > window.innerWidth) {
        alert("Please rotate your device to landscape mode for the best experience.");
      }
    };

    window.addEventListener("resize", checkOrientation);
    checkOrientation();
    lockOrientation();

    const config = {
      type: Phaser.AUTO,
      parent: gameContainer.current,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: window.innerWidth,
        height: window.innerHeight,
      },
      scene: {
        preload: preload,
        create: create,
      },
    };

    const game = new Phaser.Game(config);

    function preload() {
      // Încarcă imaginile de background
      this.load.image("background1", "/assets/background/background_layer_1.png");
      this.load.image("background2", "/assets/background/background_layer_2.png");
      this.load.image("background3", "/assets/background/background_layer_3.png");

      // Încarcă imaginea de ground 
      this.load.image("ground", "/assets/teren_bun_mov.png");

      // Încarcă sprite-urile și animațiile pentru player
      this.load.spritesheet("playerIdle", "/assets/player/Idle.png", { frameWidth: 200, frameHeight: 200 });
      this.load.spritesheet("playerAttack", "/assets/player/Attack1.png", { frameWidth: 200, frameHeight: 200 });
      this.load.spritesheet("playerHit", "/assets/player/Take_hit.png", { frameWidth: 200, frameHeight: 200 });
      this.load.spritesheet("playerDeath", "/assets/player/Death.png", { frameWidth: 200, frameHeight: 200 });
      this.load.spritesheet("playerHeal", "/assets/player/Heal.png", { frameWidth: 200, frameHeight: 200 });

      // Încarcă sprite-urile și animațiile pentru enemy
      this.load.spritesheet("enemyIdle", "/assets/enemy/Idle.png", { frameWidth: 200, frameHeight: 200 });
      this.load.spritesheet("enemyAttack", "/assets/enemy/Attack1.png", { frameWidth: 200, frameHeight: 200 });
      this.load.spritesheet("enemyHit", "/assets/enemy/Take_hit.png", { frameWidth: 200, frameHeight: 200 });
      this.load.spritesheet("enemyDeath", "/assets/enemy/Death.png", { frameWidth: 200, frameHeight: 200 });
    }

    function create() {
      const centerX = this.cameras.main.width / 2;
      const centerY = this.cameras.main.height / 2;
      const baseWidth = 800;
      const scaleFactor = this.cameras.main.width / baseWidth;

      // Adaugă imaginile de background
      this.add.image(centerX, centerY, "background1").setDisplaySize(this.cameras.main.width, this.cameras.main.height);
      this.add.image(centerX, centerY, "background2").setDisplaySize(this.cameras.main.width, this.cameras.main.height);
      this.add.image(centerX, centerY, "background3").setDisplaySize(this.cameras.main.width, this.cameras.main.height);

      // Adaugă ground-ul: poziția drumului
      const groundY = centerY + 180 * scaleFactor;
      this.add.image(centerX, groundY, "ground").setDisplaySize(this.cameras.main.width, 100 * scaleFactor);

      // Poziționează personajele astfel încât să pară că stau pe ground
      const characterY = groundY - 70 * scaleFactor;
      playerRef.current = this.add.sprite(centerX - 200 * scaleFactor, characterY, "playerIdle").setScale(2 * scaleFactor);
      enemyRef.current = this.add.sprite(centerX + 200 * scaleFactor, characterY, "enemyIdle").setScale(2 * scaleFactor);

      // Creează text pentru HP, poziționat deasupra sprite-urilor

      // Animațiile pentru player
      this.anims.create({
        key: "playerIdle",
        frames: this.anims.generateFrameNumbers("playerIdle"),
        frameRate: 10,
        repeat: -1,
      });
      this.anims.create({
        key: "playerAttack",
        frames: this.anims.generateFrameNumbers("playerAttack"),
        frameRate: 10,
      });
      this.anims.create({
        key: "playerHit",
        frames: this.anims.generateFrameNumbers("playerHit"),
        frameRate: 10,
      });
      this.anims.create({
        key: "playerDeath",
        frames: this.anims.generateFrameNumbers("playerDeath"),
        frameRate: 10,
      });
      this.anims.create({
        key: "playerHeal",
        frames: this.anims.generateFrameNumbers("playerHeal"),
        frameRate: 10,
      });

      // Animațiile pentru enemy
      this.anims.create({
        key: "enemyIdle",
        frames: this.anims.generateFrameNumbers("enemyIdle"),
        frameRate: 10,
        repeat: -1,
      });
      this.anims.create({
        key: "enemyAttack",
        frames: this.anims.generateFrameNumbers("enemyAttack"),
        frameRate: 10,
      });
      this.anims.create({
        key: "enemyHit",
        frames: this.anims.generateFrameNumbers("enemyHit"),
        frameRate: 10,
      });
      this.anims.create({
        key: "enemyDeath",
        frames: this.anims.generateFrameNumbers("enemyDeath").reverse(),
        frameRate: 10,
      });

      if (playerRef.current && playerRef.current.active) {
        playerRef.current.play("playerIdle");
      }
      if (enemyRef.current && enemyRef.current.active) {
        enemyRef.current.play("enemyIdle");
      }
    }

    return () => {
      isMountedRef.current = false;
      game.destroy(true);
      window.removeEventListener("resize", checkOrientation);
    };
  }, [level, token, user, setUser, onGameCompletion, damageBonus, basePlayerHP]);

  const handleAttack = () => {
    if (turn !== "player" || gameOver) return;
    const damage = Math.floor(Math.random() * 10) + 5 + damageBonus;
    setTurn("animating");

    if (playerRef.current && playerRef.current.active) {
      playerRef.current.play("playerAttack");
    }
    // După 500ms, revine animația de idle și joacă animația de "hit" la inamic
    setTimeout(() => {
      if (playerRef.current && playerRef.current.active) {
        playerRef.current.play("playerIdle");
      }
      if (enemyRef.current && enemyRef.current.active) {
        enemyRef.current.play("enemyHit");
      }

      // Calculăm imediat HP-ul inamicului
      const computedEnemyHP = Math.max(0, enemyHP - damage);
      setEnemyHP(computedEnemyHP);
      if (enemyHPTextRef.current) {
        enemyHPTextRef.current.setText("Enemy HP: " + computedEnemyHP);
      }

      // După încă 500ms, verificăm dacă inamicul a murit
      setTimeout(async () => {
        if (computedEnemyHP === 0) {
          try {
            await updateCompletedLevels();
          } catch (error) {
            console.error(error);
          }
          setGameOver(true);
          if (onGameCompletion) onGameCompletion(true);
          if (enemyRef.current && enemyRef.current.active) {
            enemyRef.current.play("enemyDeath");
          }
          return;
        } else {
          if (enemyRef.current && enemyRef.current.active) {
            enemyRef.current.play("enemyIdle");
          }
          setTurn("enemy");
          setTimeout(enemyTurn, 1000);
        }
      }, 500);
    }, 500);
  };

  const handleHeal = () => {
    if (turn !== "player" || gameOver) return;
    setTurn("animating");
    const scene = playerRef.current?.scene;
    if (!scene) return;
    const healSprite = scene.add
      .sprite(playerRef.current.x, playerRef.current.y, "playerHeal")
      .setScale(0.5);
    healSprite.setDepth(playerRef.current.depth + 1);
    healSprite.play("playerHeal");

    healSprite.on("animationcomplete", () => {
      const computedPlayerHP = Math.min(basePlayerHP, playerHP + 15);
      setPlayerHP(computedPlayerHP);
      if (playerHPTextRef.current) {
        playerHPTextRef.current.setText("Player HP: " + computedPlayerHP);
      }
      healSprite.destroy();
      if (playerRef.current && playerRef.current.active) {
        playerRef.current.play("playerIdle");
      }
      setTurn("enemy");
      setTimeout(enemyTurn, 1000);
    });
  };

  const enemyTurn = () => {
    if (gameOver) return;
    const damage = Math.floor(Math.random() * 10) + 5;
    if (enemyRef.current && enemyRef.current.active) {
      enemyRef.current.play("enemyAttack");
    }
    setTimeout(() => {
      if (enemyRef.current && enemyRef.current.active) {
        enemyRef.current.play("enemyIdle");
      }
      if (playerRef.current && playerRef.current.active) {
        playerRef.current.play("playerHit");
      }
      const computedPlayerHP = Math.max(0, playerHP - damage);
      setPlayerHP(computedPlayerHP);
      if (playerHPTextRef.current) {
        playerHPTextRef.current.setText("Player HP: " + computedPlayerHP);
      }

      setTimeout(async () => {
        if (computedPlayerHP === 0) {
          setGameOver(true);
          // În cazul în care jucătorul pierde, nu actualizăm completedLevels
          if (onGameCompletion) onGameCompletion(false);
          return;
        } else {
          if (playerRef.current && playerRef.current.active) {
            playerRef.current.play("playerIdle");
          }
          setTurn("player");
        }
      }, 500);
    }, 500);
  };

  return (
    <div className="game-wrapper">
      <div ref={gameContainer} className="game-canvas"></div>
      {}
      <div className="hp player-hp">Player HP: {playerHP}</div>
      <div className="hp enemy-hp">Enemy HP: {enemyHP}</div>
      <div className="controls">
        <button className="game-button" onClick={handleAttack}>
          Attack
        </button>
        <button className="game-button" onClick={handleHeal}>
          Heal
        </button>
      </div>
    </div>
  );
}
