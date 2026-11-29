import Head from 'next/head'
import { useState, useEffect, useRef } from 'react'

export default function Home() {
  const [isWikiOpen, setIsWikiOpen] = useState(false)
  const [hoveredAnimal, setHoveredAnimal] = useState("")
  const [username, setUsername] = useState("")
  const [isPlaying, setIsPlaying] = useState(false)
  const [playerPosition, setPlayerPosition] = useState({ x: 1500, y: 1000 })
  const [playerRotation, setPlayerRotation] = useState(0)
  const [isSwimFrame, setIsSwimFrame] = useState(false);
  
  const mousePos = useRef({ x: 0, y: 0 })
  const viewRef = useRef(null)
  const homeMusicRef = useRef(null);
useEffect(() => {
  if (!isPlaying) return;

  const preloadSacabambaspis = new Image();
  preloadSacabambaspis.src = "/sacabambaspis-swim.png";

  const preloadCephalaspis = new Image();
  preloadCephalaspis.src = "/cephalaspis-swim.png";

  const preloadPikaia = new Image();
  preloadPikaia.src = "/pikaia-swim.png";

  const preloadStethacanthus = new Image();
  preloadStethacanthus.src = "/stethacanthus-swim.png";

  const preloadDunkleosteus = new Image();
  preloadDunkleosteus.src = "/dunkleosteus-swim.png";

  const preloadGhoul = new Image();
  preloadGhoul.src = "/ghoul-swim.png";

  const swimTimer = setInterval(() => {
    setIsSwimFrame((prev) => !prev);
  }, 500);

  return () => clearInterval(swimTimer);
}, [isPlaying]);
  
useEffect(() => {
  if (!homeMusicRef.current) {
    const audio = new Audio("/5934911399264256.wav");
    audio.loop = true;
    audio.volume = 0.35;
    homeMusicRef.current = audio;
  }

  const audio = homeMusicRef.current;

  if (isPlaying) {
    audio.pause();
    audio.currentTime = 0;
    return;
  }

  const startMusic = () => {
    audio
      .play()
      .then(() => {
        window.removeEventListener("pointerdown", startMusic);
        window.removeEventListener("keydown", startMusic);
      })
      .catch(() => {});
  };

  startMusic();
  window.addEventListener("pointerdown", startMusic);
  window.addEventListener("keydown", startMusic);

  return () => {
    window.removeEventListener("pointerdown", startMusic);
    window.removeEventListener("keydown", startMusic);
    audio.pause();
  };
}, [isPlaying]);
  const [score, setScore] = useState(0)
  const [foodPellets, setFoodPellets] = useState([])
  const [propsList, setPropsList] = useState({ 
  kelp: [],
  trex: null,
  bigRock: null, 
  bigClam: null, 
  reefRock: null 
})
  const [boostBars, setBoostBars] = useState(3)
  const [foodEatenCount, setFoodEatenCount] = useState(0)
  const [isBoosting, setIsBoosting] = useState(false)
  const [isAbilityActive, setIsAbilityActive] = useState(false)
  const [isDunkAbilityActive, setIsDunkAbilityActive] = useState(false);
  const [abilityBoostsUsed, setAbilityBoostsUsed] = useState(0)
  const [clamMeats, setClamMeats] = useState([])
  const [isClanOpen, setIsClanOpen] = useState(false)
  
const [knightiaNpcs, setKnightiaNpcs] = useState([
  { id: 1, spawnX: 1400, spawnY: 800, x: 1400, y: 800, angle: 0,   speed: 9, scale: 38, hp: 50, maxHp: 50, lastHit: 0 },
  { id: 2, spawnX: 1450, spawnY: 820, x: 1450, y: 820, angle: 90,  speed: 9, scale: 38, hp: 50, maxHp: 50, lastHit: 0 },
  { id: 3, spawnX: 1380, spawnY: 780, x: 1380, y: 780, angle: 180, speed: 9, scale: 38, hp: 50, maxHp: 50, lastHit: 0 },
  { id: 4, spawnX: 1420, spawnY: 840, x: 1420, y: 840, angle: 270, speed: 9, scale: 38, hp: 50, maxHp: 50, lastHit: 0 },
  { id: 5, spawnX: 1460, spawnY: 790, x: 1460, y: 790, angle: 45,  speed: 9, scale: 38, hp: 50, maxHp: 50, lastHit: 0 },
  { id: 6, spawnX: 1390, spawnY: 830, x: 1390, y: 830, angle: 135, speed: 9, scale: 38, hp: 50, maxHp: 50, lastHit: 0 },
  { id: 7, spawnX: 1430, spawnY: 810, x: 1430, y: 810, angle: 210, speed: 9, scale: 38, hp: 50, maxHp: 50, lastHit: 0 },
]);

// --- KNIGHTIA MOVEMENT & COLLISION ---
useEffect(() => {
  if (!isPlaying) return;

  const interval = setInterval(() => {
    setKnightiaNpcs(prevNpcs =>
      prevNpcs.map(npc => {
        let newAngle = npc.angle;

        //  direction change chance to 3% per tick (much smoother, natural swims)
        if (Math.random() < 0.03) {
          // rotation: nudge angle by -45, 0, or +45 degrees instead of snapping randomly
          const turns = [-45, 0, 45];
          const turnChoice = turns[Math.floor(Math.random() * turns.length)];
          newAngle = (npc.angle + turnChoice + 360) % 360;
        }

        const rad = (newAngle * Math.PI) / 180;
        let nextX = npc.x + Math.cos(rad) * npc.speed;
        let nextY = npc.y + Math.sin(rad) * npc.speed;

        // Tether: Return toward spawn if swimming too far (150px)
        const distFromSpawn = Math.hypot(nextX - npc.spawnX, nextY - npc.spawnY);
        if (distFromSpawn > 150) {
          // Calculate heading back to spawn point
          newAngle = (Math.atan2(npc.spawnY - npc.y, npc.spawnX - npc.x) * 180) / Math.PI;
          if (newAngle < 0) newAngle += 360;
          
          const returnRad = (newAngle * Math.PI) / 180;
          nextX = npc.x + Math.cos(returnRad) * npc.speed;
          nextY = npc.y + Math.sin(returnRad) * npc.speed;
        }

        // hitbox collision against player (knightia)
        setPlayerPosition(prevPlayer => {
          const distToPlayer = Math.hypot(prevPlayer.x - nextX, prevPlayer.y - nextY);
          if (distToPlayer < 25) {
            const pushAngle = Math.atan2(prevPlayer.y - nextY, prevPlayer.x - nextX);
            return {
              x: prevPlayer.x + Math.cos(pushAngle) * 4,
              y: prevPlayer.y + Math.sin(pushAngle) * 4
            };
          }
          return prevPlayer;
        });

        return { ...npc, x: nextX, y: nextY, angle: newAngle };
      })
    );
  }, 50);

  return () => clearInterval(interval);
}, [isPlaying]);
  
  //  automatically fetches permanently saved clan on load
  const [activeClan, setActiveClan] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('prehistooio_clan') || ""
    }
    return ""
  })      
  
  const [clanInputTemp, setClanInputTemp] = useState("") 
const evoTiers = [
  { name: "𝐏𝐢𝐤𝐚𝐢𝐚 𝐆𝐫𝐚𝐜𝐥𝐢𝐞𝐧𝐬 (Next up: Apex 2 2.4k)", minScore: 0, scale: 75, file: "/pikaia.png" },                                      // Index 0 (Starts at 0 points)
  { name: "𝐒𝐚𝐜𝐚𝐛𝐚𝐦𝐛𝐚𝐬𝐩𝐢𝐬 𝐉𝐚𝐧𝐯𝐢𝐞𝐫𝐢 (Next up: Apex 3, 4.2k)", minScore: 2400, scale: 78, file: "/sacabambaspis.png" },                     // Index 1 (Unlocked at 2400)
  { name: "𝐂𝐞𝐥𝐩𝐡𝐚𝐥𝐚𝐬𝐩𝐢𝐬 𝐋𝐲𝐞𝐥𝐥𝐢 (Next up: Stethacanthus 6.6k)", minScore: 4200, scale: 110, file: "/cephalaspis.png" },                        // Index 2 (Unlocked at 4200)
  { name: "𝐒𝐭𝐞𝐭𝐡𝐚𝐜𝐚𝐧𝐭𝐡𝐮𝐬 𝐀𝐥𝐭𝐨𝐧𝐞𝐧𝐬𝐢𝐬 (Next up: Dunkleosteus 9.9k)", minScore: 6600, scale: 115, file: "/Stethacanthus-Altonensis.png" }, // Index 3 (Unlocked at 6600)
  { name: "𝐃𝐮𝐧𝐤𝐥𝐞𝐨𝐬𝐞𝐭𝐮𝐬 𝐓𝐞𝐫𝐫𝐞𝐥𝐥𝐢 (Next up: Helicoprion 21k)", minScore: 9900, scale: 150, file: "/dunkleosteus.png" },                       // Index 4 (Unlocked at 9900)
  { name: "𝐇𝐞𝐥𝐢𝐜𝐨𝐩𝐫𝐢𝐨𝐧 𝐁𝐞𝐬𝐬𝐨𝐧𝐨𝐰𝐢 (Next up: Squalicorax 30k)", minScore: 21000, scale: 170, file: "/helicoprion-bes.png" },                     // Index 5 (Unlocked at 21000)
  { name: "𝐒𝐪𝐮𝐚𝐥𝐢𝐜𝐨𝐫𝐚𝐱 𝐏𝐫𝐢𝐬𝐭𝐨𝐝𝐨𝐧𝐭𝐮𝐬 (Next up: Crassidens 38k)", minScore: 30000, scale: 179, file: "/crow-shark-pris.png" },            // Index 6 (Unlocked at 30000) (size is techincally 173 but the file looked too small so it is now 179)
  { name: "𝐂𝐫𝐞𝐭𝐨𝐝𝐮𝐬 𝐂𝐫𝐚𝐬𝐬𝐢𝐝𝐞𝐧𝐬 (Next up: Megalodon 46k)", minScore: 38500, scale: 180, file: "/crassidens.png" },
]
  const [activeTierIndex, setActiveTierIndex] = useState(0)
const [pendingEvolutionIndex, setPendingEvolutionIndex] = useState(null)
  const [isChatOpen, setIsChatOpen] = useState(true) //  Add this line right here
  const [chatInput, setChatInput] = useState("")
  const [chatMessages, setChatMessages] = useState([
    { user: "System", text: "Welcome to the Tropical sea, waters here are calm (Press E to activate animal ability)", colorCode: "#00FFFF" }
  ])
  const slots = [
  "Otodus Megalodon was a colossal prehistoric mackrel shark that was the apex predator of it's cenozoic oceans. Being around 80ft long or 24m", 
  "Dunkleosteus Terrelli was a huge armoured placoderm fish from the Devonian period that was an apex predator of the seas", 
  "Sacabambaspis Janvieri was a primitive fish from the Ordovician using no jaws, rather it used sucktion.", 
  "Pikaia Gracliens was one of the earliest cordates from the Cambrian Explosion (ancestor of reptiles mammals and more.)", 
  "Cephalaspis Lyelli is a Armoured fish from the late Silurian to early Devonian specializing in having electrical sensory system to locate food.", 
  "Helicoprion Bessonowi was not a shark, rather a type of ratfish. With a unique buzzsaw jaw used for slicing prey.", 
  "Stethacanthus Altonensis also known as the Anvil shark. Getting that name from it's unique anvil protruding rom it's head", 
  "Squalicorax Pristodontus is a giant mackrel shark from the Cretaceous (Western interior Seaway) being larger than the Great white of modern day. It battled with of the other predators of the Seaway including Mosasaurus, Tylosaurus, Xiphactinus and more",
  "Cretodus Crassidens was a tremendous prehistoric lamniform shark of the Late Cretaceous, featuring multiple robust, thick teeth adapted for crushing prey."
]
const slotPositions = [
  // lifted slightly higher to 9.5%, shifted right to 5.5%
  { t: "9.5%", l: "5.5%" }, 
  { t: "9.5%", l: "19%" }, 
  { t: "9.5%", l: "32.5%" }, 
  { t: "9.5%", l: "46%" }, 
  { t: "9.5%", l: "59.5%" }, 
  { t: "9.5%", l: "73%" }, 
  
  // lifted to 39.5%, matching top row spacing
  { t: "39.5%", l: "5.5%" }, 
  { t: "39.5%", l: "19%" }, 
  { t: "39.5%", l: "32.5%" }
]
const detectTextColor = (targetString) => {
  const cleanStr = (targetString || "").toUpperCase()

  //  orangeeee color
  if (cleanStr.includes("(ORANGE)")) return '#FF8B28';
    
    //  (clan checker) only triggers gold if a crew is registered and matches
    if (activeClan) {
      const matchTag = `[${activeClan.toUpperCase()}]`
      if (cleanStr.includes(matchTag)) {
        return "#FFD700" //  Approved Golden Yellow
      }
    }

    // standard modifiers fallback
    if (cleanStr.includes("(RED)")) return "#ff4d4d" 
    if (cleanStr.includes("(BLUE)")) return "#3b82f6" 
    if (cleanStr.includes("(GREEN)")) return "#00FF1A" 
    if (cleanStr.includes("(CYAN)")) return "#00ffff" 
    if (cleanStr.includes("(PURPLE)")) return "#a855f7" 
    if (cleanStr.includes("(GREY)") || cleanStr.includes("(GRAY)")) return "#9ca3af" 
    if (cleanStr.includes("(BLACK)")) return "#000000" 
    if (cleanStr.includes("(PINK)")) return "#FFC0CB"

    return "#FFFFFF" 
  } 
//  CHAT & NAME TEXT REPLACEMENT keeps text clean and safe
const cleanTags = (str) => {
  if (!str) return ""
  let result = str
  const targets = ["(RED)", "(BLUE)", "(GREEN)", "(CYAN)", "(PURPLE)", "(GREY)", "(GRAY)", "(ORANGE)", "(BLACK)"]
  
  for (let i = 0; i < targets.length; i++) {
    let upper = result.toUpperCase()
    let idx = upper.indexOf(targets[i])
    while (idx !== -1) {
      result = result.substring(0, idx) + result.substring(idx + targets[i].length)
      upper = result.toUpperCase()
      idx = upper.indexOf(targets[i])
    }
  }

  // this line is here to send the cleaned text back to the game
  return result
}

  const handleSendChat = (e) => { 
    e.preventDefault() 
    if (!chatInput.trim()) return 
    
    //  dynamically matches colors to whoever sent it
    let messageColor = detectTextColor(chatInput) 
    if (messageColor === "#FFFFFF") messageColor = detectTextColor(username) 
    
    const cleanMessage = cleanTags(chatInput)
    if (!cleanMessage) return

    setChatMessages((p) => [...p, { 
      user: username || "Guest", 
      text: cleanMessage, 
      colorCode: messageColor 
    }]) 
    setChatInput("") 
  } 

  const getRandomCoord = () => ({ x: Math.floor(Math.random() * 2800) + 100, y: Math.floor(Math.random() * 1650) + 100 })

  useEffect(() => { 
    if (!isPlaying) return 
    const pellets = [] 
    for (let c = 0; c < 8; c++) {
      const cx = Math.floor(Math.random() * 3400) + 200, cy = Math.floor(Math.random() * 2600) + 200
      for (let i = 0; i < 6; i++) pellets.push({ id: "s_" + c + "_" + i, x: cx + (Math.random() * 120 - 60), y: cy + (Math.random() * 120 - 60), isEaten: false, value: 100, src: "/food.png" }) 
    } 
    for (let c = 0; c < 4; c++) { 
      const cx = Math.floor(Math.random() * 3400) + 200, cy = Math.floor(Math.random() * 2600) + 200
      for (let i = 0; i < 4; i++) pellets.push({ id: "p_" + c + "_" + i, x: cx + (Math.random() * 120 - 60), y: cy + (Math.random() * 120 - 60), isEaten: false, value: 120, src: "/ocean-food.png" }) 
    } 
    setFoodPellets(pellets) 
setPropsList({
  kelp: [
    { x: 600, y: 1740, h: 230, type: 'kelp' },
    { x: 1050, y: 1740, h: 85, type: 'white-brain-coral' },
    { x: 1200, y: 1740, h: 85, type: 'coral' },
    { x: 1350, y: 1740, h: 180, type: 'golden-brain-coral' },
    { x: 1800, y: 1740, h: 85, type: 'cyan-anemone' },
    { x: 2250, y: 1740, h: 85, type: 'starfish-rock-purple' },
    { x: 2400, y: 1740, h: 230, type: 'kelp' }
  ],
  trex: { x: 900, y: 1765, w: 110 },
  bigRock: { x: 2100, y: 1755, w: 160 },
  bigClam: { x: 1500, y: 1740, w: 170 },
  reefRock: { x: 2800, y: 1750, w: 320 }
})
  }, [isPlaying]) 

  // now featuring secret apex interceptors for the ghoul
  useEffect(() => { 
    if (!isPlaying) return 
    
    //  GATING: if the player is a secret ghoul hard-lock their growth forever
    const isSecretGhoul = (username || "").toUpperCase().replace(/\s/g, "").includes("(GHOUL)");
    if (isSecretGhoul) {
      if (pendingEvolutionIndex !== null) setPendingEvolutionIndex(null); // instantly clears out any accidental alerts
      return; //  force exits the hook early so no evolutionary level-ups can ever process
    }

    // standard progression checkpoints for normal fish apexes
if (activeTierIndex === 0 && score >= 2400) {
  if (pendingEvolutionIndex !== 1) setPendingEvolutionIndex(1) // Pikaia (0) -> Sacabambaspis (1)
} else if (activeTierIndex === 1 && score >= 4200) {
  if (pendingEvolutionIndex !== 2) setPendingEvolutionIndex(2) // Sacabambaspis (1) -> Cephalaspis (2)
} else if (activeTierIndex === 2 && score >= 6600) {
  if (pendingEvolutionIndex !== 3) setPendingEvolutionIndex(3) // Cephalaspis (2) -> Stethacanthus altonensis (3)
} else if (activeTierIndex === 3 && score >= 9900) {
  if (pendingEvolutionIndex !== 4) setPendingEvolutionIndex(4) // Stethacanthus (3) -> Dunkleosteus (4)
} else if (activeTierIndex === 4 && score >= 21000) {
  if (pendingEvolutionIndex !== 5) setPendingEvolutionIndex(5) // Dunkleosteus (4) -> Helicoprion (5)
} else if (activeTierIndex === 5 && score >= 30000) {
  if (pendingEvolutionIndex !== 6) setPendingEvolutionIndex(6) // Helicoprion (5) -> Squalicorax (6)
 } else if (activeTierIndex === 6 && score >= 38500) {
    if (pendingEvolutionIndex !== 7) setPendingEvolutionIndex(7); // Squalicorax (6) -> Cretodus (7)
}
  }, [score, activeTierIndex, isPlaying, username, pendingEvolutionIndex]) //  Added username monitoring to track the secret name check!

  //  ticks every 4 seconds to spawn up to 5 max meat inside the clam shell
  useEffect(() => {
    if (!isPlaying) {
      setClamMeats([])
      return
    }
    const meatTimer = setInterval(() => {
      setClamMeats((currentMeats) => {
        const activeCount = currentMeats.filter(m => !m.isEaten).length
        if (activeCount >= 5) return currentMeats 

        const clamCenterX = 1500
        const clamBaseY = 1740
        const randomXOffset = Math.floor(Math.random() * 80) - 40     
        const randomYOffset = -(Math.floor(Math.random() * 45) + 15)  

        const newMeat = {
          id: "meat_" + Date.now(),
          x: clamCenterX + randomXOffset,
          y: clamBaseY + randomYOffset,
          isEaten: false
        }
        return [...currentMeats, newMeat]
      })
    }, 4000)
    return () => clearInterval(meatTimer)
  }, [isPlaying])

//  PRIMARY GAME ENGINE LOOP CZE
  useEffect(() => {
    if (!isPlaying) return

    const mm = (e) => { 
      if (!viewRef.current) return 
      const rect = viewRef.current.getBoundingClientRect() 
      mousePos.current = { x: e.clientX - rect.left - (rect.width / 2), y: e.clientY - rect.top - (rect.height / 2) } 
    } 
const triggerBoost = () => {
  if (isBoosting || boostBars < 1) return;

  setIsBoosting(true);
  setBoostBars((prev) => Math.max(0, prev - 1));

  setTimeout(() => {
    setIsBoosting(false);
  }, 600);
};

const handleKeyDown = (e) => {
  if (e.repeat) return; // ignores key repeat events when holding down keys

  if (e.key.toLowerCase() === 'e' || e.code === 'Space') {
    if (e.code === 'Space') e.preventDefault();

    if (boostBars < 1) return;

    // apex 1 ability (speed Surge)
    if (activeTierIndex === 1) {
      if (isAbilityActive) return;
      setIsAbilityActive(true);
      setBoostBars((prev) => Math.max(0, prev - 1));
      setTimeout(() => { setIsAbilityActive(false); }, 5000);
      return;
    }

    // apex 5 ability (not dunk)
    if (activeTierIndex === 2) {
      if (isAbilityActive) return;
      setIsAbilityActive(true);
      setBoostBars((prev) => Math.max(0, prev - 1));
      setTimeout(() => { setIsAbilityActive(false); }, 6000);
      return;
    }

// dunkleosteus ability 4 apex
if (activeTierIndex === 4) {
  if (isDunkAbilityActive) return;
  setIsDunkAbilityActive(true);
  setBoostBars((prev) => Math.max(0, prev - 1));
  setTimeout(() => { setIsDunkAbilityActive(false); }, 5000);
  return;
}

    // apex 5 Ability (helicoprion buzzsaw)
    if (activeTierIndex === 5) {
      if (isAbilityActive) return;
      setIsAbilityActive(true);
      setBoostBars((prev) => Math.max(0, prev - 1));
      setTimeout(() => { setIsAbilityActive(false); }, 5000);
      return;
    }

    // normal boost for tier 1 / animals without special active timers
    triggerBoost();
  }
};

const handleKeyUp = (e) => {
  // key release no longer overrides boost timers
};

    const tick = setInterval(() => {
      let cx = playerPosition.x, cy = playerPosition.y
      
      setPlayerPosition((p) => {
        const rad = Math.atan2(mousePos.current.y, mousePos.current.x)
        const dist = Math.sqrt(mousePos.current.x ** 2 + mousePos.current.y ** 2)
        
        let maxSpeed = 4.8
        if (isAbilityActive && activeTierIndex !== 2) maxSpeed = 7.0 
        
        let spd = dist > 25 ? Math.min(dist * 0.035, maxSpeed) : 0


if (isBoosting) {
    spd = isAbilityActive ? 23 : 18;
}

        const dx = Math.cos(rad) * spd, dy = Math.sin(rad) * spd
        if (spd > 0) setPlayerRotation(rad * (180 / Math.PI) + 90)
        // invisible wall code (down here)
        
   cx = Math.max(50, Math.min(3750, p.x + dx))
   cy = Math.max(50, Math.min(1715, p.y + dy))
        return { x: cx, y: cy }
      })

// hardcore scarce food Respawning (Tiny clumps & solitary dots)
      setFoodPellets((current) => {
        let active = current.filter(f => !f.isEaten);
        
        //  scan your immediate area (within 400 pixels)
        const localFood = active.filter(f => Math.sqrt((cx - f.x) ** 2 + (cy - f.y) ** 2) < 400);

        //  only spawn if the local area is practically starved (fewer than 2 food left)
        if (localFood.length < 2) {
        const spawnGroupX = Math.max(200, Math.min(3600, cx + (Math.random() * 600 - 300)));
        const spawnGroupY = Math.max(200, Math.min(2800, cy + (Math.random() * 500 - 250)));
          
          //  spawn size: 60% chance for a single/double dot 40% chance for a tiny clump
          const spawnChance = Math.random();
          let itemsToSpawn = 1; 
          
          if (spawnChance > 0.8) {
            itemsToSpawn = 3; // tiny clump maximum size
          } else if (spawnChance > 0.4) {
            itemsToSpawn = 2; // double dot
          }

          for (let i = 0; i < itemsToSpawn; i++) {
            const isOcean = Math.random() > 0.7; // Llwered rare food chance too
            active.push({
              id: "scarce_spawn_" + Date.now() + "_" + i + "_" + Math.random(),
              x: spawnGroupX + (Math.random() * 60 - 30), // tighter spreading
              y: spawnGroupY + (Math.random() * 60 - 30),
              isEaten: false,
              value: isOcean ? 120 : 100,
              src: isOcean ? "/ocean-food.png" : "/food.png"
            });
          }
        }

        // 3. low absolute map threshold (only tops up global space if completely stripped)
        if (active.length < 15) {
          const gx = Math.floor(Math.random() * 2950) + 200;
          const gy = Math.floor(Math.random() * 2600) + 200;
          active.push({
            id: "global_safety_" + Date.now() + "_" + Math.random(),
            x: gx,
            y: gy,
            isEaten: false,
            value: 100,
            src: "/food.png"
          });
        }

        //  hit/eating detector
        return active.map((f) => {
          if (Math.sqrt((cx - f.x) ** 2 + (cy - f.y) ** 2) < 30) {
            setScore((s) => s + f.value);
            setFoodEatenCount((pr) => {
              const nxt = pr + 1;
              if (nxt >= 5) {
                setBoostBars((b) => Math.min(3, b + 1));
                return 0;
              }
              return nxt;
            });
            return { ...f, isEaten: true };
          }
          return f;
        });
      });

      // clam meat loop
      setClamMeats((prev) => prev.map((m) => {
        if (m.isEaten) return m
        if (Math.sqrt((cx - m.x) ** 2 + (cy - m.y) ** 2) < 35) {
          setScore((s) => s + 205)
          setFoodEatenCount((pr) => {
            const nxt = pr + 1
            if (nxt >= 5) {
              setBoostBars((b) => Math.min(3, b + 1))
              return 0
            }
            return nxt
          })
          return { ...m, isEaten: true }
        }
        return m
      }))

    }, 1000 / 60)

window.addEventListener('mousemove', mm);
window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', handleKeyUp); 

return () => {
  window.removeEventListener('mousemove', mm);
  window.removeEventListener('keydown', handleKeyDown);
  window.removeEventListener('keyup', handleKeyUp); 
  clearInterval(tick);
};
  }, [isPlaying, playerPosition, isBoosting, isAbilityActive, activeTierIndex, boostBars])
  return (
    <div style={{ textAlign: 'center', padding: '2rem', color: '#FFFFFF', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', backgroundImage: "url('/ocean-background-4.png')", backgroundSize: 'cover', backgroundPosition: 'bottom center', backgroundRepeat: 'no-repeat', backgroundAttachment: 'fixed', position: 'relative', overflowX: 'hidden', userSelect: 'none' }}>
      <Head><title>Prehistoo.io</title><link rel="icon" href="/icon.png?v=1" type="image/png" /></Head>
  <style dangerouslySetInnerHTML={{__html: `@import url('https://googleapis.com');.ocean-title{font-family:'Rye',serif!important}.ocean-sub{font-family:'Rye',serif!important}.wiki-img{position:fixed;right:0px;top:50%;transform:translateY(-50%);width:220px;cursor:pointer;z-index:100;filter:drop-shadow(-5px 5px 10px rgba(0,0,0,0.3))}.wiki-panel{width:850px;background-color: transparent;border:6px solid #2a437a;border-radius:28px;padding:2rem;position:relative}.close-btn{background-color:#ff4d4d;color:white;border:none;padding:0.5rem 1rem;border-radius:8px;font-weight:bold;cursor:pointer;position:absolute;top:1.5rem;right:1.5rem;z-index:120}.grid-container{position:relative;width:100%;margin-top:1.5rem}.grid-img{width:100%;display:block;border-radius:16px}.slot-over{position:absolute;cursor:pointer;border-radius:14px;transition:all 0.15s;border:3px solid transparent!important;background-color:transparent!important;background:transparent!important}.slot-over:hover{border-color:#00FFFF!important;background:rgba(0,255,26,0.08)!important;box-shadow:0 0 15px #00FF1A}.hud-banner{margin-top:1.5rem;background:#2a437a;padding:1rem;border-radius:16px;min-height:60px;display:flex;justify-content:center;align-items:center;border:3px solid rgba(255,255,255,0.15)}.launch-form{display:flex;flex-direction:column;align-items:center;gap:1.2rem;margin-top:1rem;z-index:50}.input-wrap{position:relative;width:320px}.play-btn{background:none;border:none;cursor:pointer;width:180px;filter:drop-shadow(0 5px 10px rgba(0,0,0,0.3))}.field-text{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:80%;background:transparent;border:none;outline:none;color:#333333;font-size:1.1rem;text-align:center;font-weight:bold}.arena-viewport{width:960px;height:600px;background:#0b355e;border:8px solid #2a437a;border-radius:24px;position:relative;overflow:hidden;cursor:crosshair;box-shadow:0 20px 40px rgba(0,0,0,0.5)}.infinite-ocean-world{position:absolute;width:3800px;height:3000px;background-color:#03517dff;border:2px solid rgba(255,255,255,0.4);box-sizing:border-box;transition:transform 0.1s ease-out}.leave-btn{position:absolute;top:15px;background:#ff4d4d;border:2px solid white;color:white;padding:0.5rem 1rem;font-weight:bold;border-radius:8px;cursor:pointer;z-index:200}.player-fish-sprite{width:100%!important;height:auto!important;display:block!important;background:transparent!important;background-color:transparent!important;mix-blend-mode:normal!important}.custom-food-sprite-pellet{position:absolute;width:20px;height:auto;transform:translate(-50%,-50%);background:transparent!important}.chat-container-hud{position:absolute;bottom:15px;left:15px;width:250px;height:160px;background:rgba(42, 67, 122, 0.85);border:3px solid #2a437a;border-radius:12px;display:flex;flex-direction:column;padding:8px;z-index:150;box-shadow:0 4px 15px rgba(0,0,0,0.3)}.chat-scroll-view{flex-grow:1;overflow-y:auto;text-align:left;font-family:sans-serif;font-size:0.8rem;margin-bottom:6px;padding-right:4px}.chat-msg-row{margin-bottom:4px;line-height:1.3;word-break:break-word}.chat-input-bar-inner{width:100%;background-color:#104E8B;border:1px solid rgba(255,255,255,0.3);border-radius:6px;padding:4px 8px;color:white;font-size:0.8rem;outline:none}.chat-input-bar-inner:focus{border-color:#00FF1A}.gravel-seafloor-bed{position:absolute;bottom:0px;left:0px;width:3800px;height:260px;background-color:#fff2ccff;border-top:8px solid #ffecb6ff;box-shadow:inset 0 10px 20px rgba(0,0,0,0.0);z-index:30}.scrolling-kelp-prop{position:absolute;transform:translate(-50%,-100%);transform-origin:bottom center;width:38px;z-index:25;pointer-events:none;background:transparent!important}.scrolling-volcano-prop{position:absolute;transform:translate(-50%,-100%);z-index:28;pointer-events:none;background:transparent!important}.scrolling-rock-prop{position:absolute;transform:translate(-50%,-100%);z-index:27;pointer-events:none;background:transparent!important}.hud-boost-ammunition-deck{position:absolute;top:85px;right:20px;display:flex;flex-direction:column-reverse;gap:6px;width:18px;height:auto;background:rgba(0,0,0,0.4);padding:6px 4px;border-radius:6px;border:1px solid rgba(255,255,255,0.15);z-index:190}.individual-energy-slice{width:100%;height:32px;border-radius:3px;border:1px solid rgba(0,0,0,0.6);transition:background-color 0.15s ease-out,box-shadow 0.15s}@keyframes ambientFloatOne{0%{transform:translateY(110vh) translateX(0px) rotate(0deg);opacity:0}10%{opacity:0.4}90%{opacity:0.4}100%{transform:translateY(-20vh) translateX(70px) rotate(360deg);opacity:0}}@keyframes ambientFloatTwo{0%{transform:translateY(110vh) translateX(0px) rotate(0deg);opacity:0}15%{opacity:0.3}85%{opacity:0.3}100%{transform:translateY(-20vh) translateX(-50px) rotate(-180deg);opacity:0}}.lobby-critter-one{position:fixed;left:12%;width:55px;height:auto;pointer-events:none;z-index:5;animation:ambientFloatOne 16s linear infinite}.lobby-critter-two{position:fixed;right:15%;width:45px;height:auto;pointer-events:none;z-index:5;animation:ambientFloatTwo 22s linear infinite}.evolution-prompt-clickable-hud-box{position:absolute;top:15px;left:50%;transform:translateX(-50%);width:140px;height:110px;z-index:180;cursor:pointer;pointer-events:auto;transition:transform 0.15s ease-out}.evolution-prompt-clickable-hud-box:hover{transform:translateX(-50%) scale(1.05);filter:drop-shadow(0 0 10px #00FFFF)}.evolution-preview-avatar-inside-hud{position:absolute;top:48%;left:50%;transform:translate(-50%,-50%);width:48px;height:auto;z-index:185;pointer-events:none}`}} />
      {isPlaying ? (
        <div 
          className="arena-viewport" 
          ref={viewRef} 
          onClick={() => {
            if (boostBars < 1 || isBoosting) return
            setIsBoosting(true)
            setBoostBars((b) => Math.max(0, b - 1))
            setTimeout(() => { setIsBoosting(false) }, 320)
          }}
        >
<div style={{ position: 'fixed', top: '12px', left: '15px', fontFamily: 'sans-serif', fontSize: '0.75rem', opacity: 0.8, pointerEvents: 'none', zIndex: 9999 }}>
  <strong style={{ fontSize: '0.8rem', letterSpacing: '0.5px' }}>TROPICAL SEA v1.0</strong><br />
  <span style={{ fontSize: '0.95rem', color: '#00FF1A', fontWeight: 'bold' }}>XP: {score}</span><br />
  <span style={{ fontSize: '0.7rem', color: '#FFD000', textTransform: 'uppercase', opacity: 0.9 }}>SPECIES: {username && username.replace(/\s+/g, '').toUpperCase().includes("(GHOUL)") ? "UNKNOWN" : (evoTiers[activeTierIndex]?.name || "Unknown").toUpperCase()}</span>
  <span style={{ fontSize: '0.7rem', color: '#00E5FF', textTransform: 'uppercase', opacity: 0.9, display: 'block' }}>BIOME: CORAL BASIN</span>
</div>
          <button className="leave-btn" style={{ right: '20px' }} onClick={() => { setIsPlaying(false); setScore(0); setActiveTierIndex(0); setPendingEvolutionIndex(null); setIsAbilityActive(false); }}>Leave Map</button>

        {pendingEvolutionIndex !== null && (
            <div
  className="evolution-prompt-clickable-hud-box" 
  style={{ background: 'transparent' }} 
  onClick={(e) => { e.stopPropagation(); setActiveTierIndex(pendingEvolutionIndex); setPendingEvolutionIndex(null); setChatMessages(p => [...p, { user: "System", text: `🧬 Evovled into ${evoTiers[pendingEvolutionIndex].name}!`, colorCode: "#00FF1A" }]); }}
>
              <img src="/new-animal-evolu.png" style={{ width: '100%' }} alt="frame" />
              <img src={evoTiers[pendingEvolutionIndex].file} className="evolution-preview-avatar-inside-hud" onError={(e) => { e.target.src = "/prehistoric-skeleton.png" }} alt="avatar" />
              <span style={{ position: 'absolute', bottom: '8px', left: '50%', transform: 'translateX(-50%)', fontFamily: 'sans-serif', fontSize: '0.55rem', fontWeight: 'bold', color: '#00FF1A', whiteSpace: 'nowrap' }}>CLICK TO EVOLVE</span>
            </div>
          )}

          <div className="hud-boost-ammunition-deck">
            <div className="individual-energy-slice" style={{ backgroundColor: boostBars >= 1 ? '#00FF1A' : 'rgba(255,255,255,0.12)', boxShadow: boostBars >= 1 ? '0 0 8px #00FF1A' : 'none' }} />
            <div className="individual-energy-slice" style={{ backgroundColor: boostBars >= 2 ? '#00FF1A' : 'rgba(255,255,255,0.12)', boxShadow: boostBars >= 2 ? '0 0 8px #00FF1A' : 'none' }} />
            <div className="individual-energy-slice" style={{ backgroundColor: boostBars >= 3 ? '#00FF1A' : 'rgba(255,255,255,0.12)', boxShadow: boostBars >= 3 ? '0 0 8px #00FF1A' : 'none' }} />
          </div>

{/* dynamic hud chat system */}
          {isChatOpen ? (
            <div className="chat-container-hud" onClick={(e) => e.stopPropagation()}>
              {/* close button on top left */}
              <button 
                onClick={() => setIsChatOpen(false)}
                style={{ position: 'absolute', top: '5px', left: '5px', background: '#ff4d4d', color: 'white', border: 'none', borderRadius: '4px', fontSize: '0.65rem', padding: '2px 6px', cursor: 'pointer', fontWeight: 'bold', zIndex: 160 }}
              >
                X
              </button>
              
              <div className="chat-scroll-view" style={{ marginTop: '20px' }}>
                {chatMessages.map((m, i) => (
<div key={i} className="chat-msg-row" style={{ color: (m.colorCode === '#FFFFFF' || !m.colorCode) ? '#FFFFFF' : m.colorCode }}>
    <strong style={{ 
        color: detectTextColor(m.user) !== '#FFFFFF' 
            ? detectTextColor(m.user) 
            : m.user === "System" 
                ? "#00FF1A" 
                : (m.user.startsWith('[') || m.user.includes(']')) 
                    ? "#FFD700" 
                    : "#FFFFFF" 
    }}>{m.user}: </strong>
    {m.text}
</div>
                ))}
              </div>
              <form onSubmit={handleSendChat}>
                <input type="text" className="chat-input-bar-inner" placeholder="Press Enter to type in chat..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} maxLength={45} />
              </form>
            </div>
          ) : (
            /* Small Open Chat Button in Bottom Left Corner */
            <button 
              onClick={(e) => { e.stopPropagation(); setIsChatOpen(true); }}
              style={{ position: 'absolute', bottom: '15px', left: '15px', background: 'rgba(42, 67, 122, 0.9)', border: '2px solid #2a437a', color: '#00FF1A', borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem', fontWeight: 'bold', cursor: 'pointer', zIndex: 150, boxShadow: '0 4px 10px rgba(0,0,0,0.3)' }}
            >
              💬 Open Chat
            </button>
          )}
          
          <div className="infinite-ocean-world" style={{ transform: 'translate(' + (480 - playerPosition.x) + 'px, ' + (300 - playerPosition.y) + 'px)' }}>
            <div className="gravel-seafloor-bed" />
            
{propsList.kelp && propsList.kelp.map((k, idx) => {
  if (!k) return null;

  // identify prop category
const isCoral = k.type === 'coral' || k.type === 'cyan-anemone' || k.type === 'white-brain-coral' || k.type === 'golden-brain-coral' || k.type === 'starfish-rock-purple';

// (similar to white-brain-coral)
const anchorAdjustment = 
  k.type === 'white-brain-coral' || k.type === 'golden-brain-coral' ? 35 :
  (isCoral ? 12 : 42);

  // position and image path 
  const finalTopY = (k.y || 1740) + anchorAdjustment;
  const imageSrc = k.type === 'coral' ? '/brain-coral.png' : `/${k.type || 'kelp'}.png`;

  return (
    <img
      key={idx}
      src={imageSrc}
      alt="prop"
      style={{
        position: 'absolute',
        top: `${finalTopY}px`,
        left: `${k.x}px`,
        height: k.type === 'cyan-anemone' ? 'auto' : (k.h ? `${k.h}px` : '85px'),
        width: k.type === 'cyan-anemone' ? `${k.h}px` : (isCoral ? 'auto' : '38px'),
        zIndex: isCoral ? 26 : 25,
        transform: 'translate(-50%, -100%)',
        pointerEvents: 'none',
        background: 'transparent',
      }}
      onError={(e) => {
        e.currentTarget.style.display = 'none';
      }}
    />
  );
})}

{/* KNIGHTIA NPCS (hatt you are the goat bro) */}
{knightiaNpcs.map(npc => (
  <img
    key={npc.id}
    src="/knightia.png"
    alt="Knightia NPC"
    style={{
      position: 'absolute',
      left: `${npc.x}px`,
      top: `${npc.y}px`,
      width: `${npc.scale}px`,
      transform: `translate(-50%, -50%) rotate(${npc.angle + 90}deg)`, // +90 aligns upward sprite with movement angle
      pointerEvents: 'none',
      zIndex: 5,
      backgroundColor: 'transparent', 
      background: 'none',
      transition: 'transform 0.1s ease-out'
    }}
  />
))}

            {propsList.trex && <img src="/trex-head.png" alt="trexhead" className="scrolling-trex-prop" style={{ top: propsList.trex.y, left: propsList.trex.x, width: propsList.trex.w }} onError={(e) => { e.target.style.display = 'none' }} />}
            {propsList.bigRock && <img src="/big-rock.png" alt="rock" className="scrolling-rock-prop" style={{ top: propsList.bigRock.y + 25, left: propsList.bigRock.x, width: propsList.bigRock.w }} onError={(e) => { e.target.style.display = 'none' }} />}
{propsList.reefRock && (
  <img 
    src="/reef-rock-2.png" 
    alt="reef-rock" 
    className="scrolling-rock-prop" 
    style={{ 
      position: 'absolute',
      top: propsList.reefRock.y + 25,
      left: propsList.reefRock.x, 
      width: propsList.reefRock.w 
    }} 
  />
)}

{propsList.kelp.map((k, idx) => {
  const isCoral = k.type === 'coral' || k.type === 'cyan-anemone' || k.type === 'white-brain-coral';
  const anchorAdjustment = isCoral ? 12 : 42;
  const finalTopY = k.y + anchorAdjustment;

  return (
    <img
      key={idx}
src={
  k.type === 'coral'
    ? "/brain-coral.png"
    : k.type === 'cyan-anemone'
    ? "/cyan-anemone.png"
    : k.type === 'white-brain-coral'
    ? "/white-brain-coral4.png"
    : k.type === 'golden-brain-coral'
    ? "/golden-brain-coral.png"
    : "/kelp.png"
}
      alt="prop"
      style={{
        position: 'absolute',
        top: finalTopY,
        left: k.x,
        height: isCoral ? '85px' : k.h,
        width: isCoral ? 'auto' : 'auto',
        zIndex: isCoral ? 26 : 25,
      }}
    />
  );
})}
            {propsList.bigClam && <img src="/big-clam-2.png?v=2" alt="clam" style={{ position: 'absolute', top: propsList.bigClam.y + 12, left: propsList.bigClam.x, width: propsList.bigClam.w, transform: 'translate(-50%, -100%)', zIndex: 26, pointerEvents: 'none', background: 'transparent' }} onError={(e) => { e.currentTarget.style.display = 'none' }} />}
            {foodPellets.map((p) => !p.isEaten && <img key={p.id} src={p.src || "/food.png"} alt="food" className="custom-food-sprite-pellet" style={{ top: p.y, left: p.x }} onError={(e) => { e.target.src = "/food.png" }} />)}
            
            {clamMeats.map((m) => !m.isEaten && (
              <img 
                key={m.id} 
                src="/meat.png" 
                alt="meat" 
                style={{ 
                  position: 'absolute', 
                  top: m.y, 
                  left: m.x, 
                  width: '28px', 
                  height: 'auto', 
                  transform: 'translate(-50%, -50%)', 
                  zIndex: 27, 
                  pointerEvents: 'none',
                  backgroundColor: 'transparent',
                  background: 'transparent',
                  display: 'block'
                }} 
                onError={(e) => { e.currentTarget.style.display = 'none' }} 
              />
            ))}

           <div style={{ position: 'absolute', top: Math.round(playerPosition.y), left: Math.round(playerPosition.x), transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', width: evoTiers[activeTierIndex]?.scale + 'px', pointerEvents: 'none', background: 'transparent', backgroundColor: 'transparent' }}>
              <span style={{ background: 'transparent', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 'bold', fontFamily: 'sans-serif', marginBottom: '8px', border: 'none' + (detectTextColor(username) !== '#FFFFFF' ? detectTextColor(username) : '#00FF1A'), color: detectTextColor(username), whiteSpace: 'nowrap' }}>{username || "Guest"}</span>
              <div style={{ width: '100%', position: 'relative', transform: 'rotate(' + playerRotation + 'deg)', transition: 'transform 0s linear', background: 'transparent', backgroundColor: 'transparent' }}>
<img
src={
username && username.toUpperCase().replace(/\s/g, "").includes("(GHOUL)")
  ? (isSwimFrame ? "/ghoul-swim.png" : "/ghoul.png")
    : isSwimFrame && evoTiers[activeTierIndex]?.file === "/sacabambaspis.png"
      ? "/sacabambaspis-swim.png"
      : isSwimFrame && evoTiers[activeTierIndex]?.file === "/cephalaspis.png"
        ? "/cephalaspis-swim.png"
        : isSwimFrame && evoTiers[activeTierIndex]?.file === "/pikaia.png"
        ? "/pikaia-swim.png"
        : isSwimFrame && evoTiers[activeTierIndex]?.file === "/Stethacanthus-Altonensis.png"
        ? "/stethacanthus-swim.png"
        : isSwimFrame && evoTiers[activeTierIndex]?.file === "/dunkleosteus.png"
        ? "/dunkleosteus-swim.png"
        : isSwimFrame && evoTiers[activeTierIndex]?.file === "/ghoul.png"
        ? "/ghoul-swim.png"
        : evoTiers[activeTierIndex]?.file
}
  alt="fish"
  className="player-fish-sprite"
  onError={(e) => {
    e.target.src = "/prehistoric-skeleton.png";
  }}
/>

{/*  sacabambaspis Ability Layer (Index 2) */}
{isAbilityActive && activeTierIndex === 1 && (
  <img 
    src="/sacabambas-ability.png" 
    alt="Speed Surge Active" 
    style={{ position: 'absolute', top: '-65px', left: '50%', transform: 'translateX(-50%)', width: '60px', height: 'auto', background: 'transparent', pointerEvents: 'none' }} 
    onError={(e) => { e.target.src = "/prehistoric-skeleton.png" }} 
  />
)}

      {/* dunkleosteus Ability Layer (Index 4) */}
{isDunkAbilityActive && activeTierIndex === 4 && (
  <img
    src="/dunk-ability.png"
    alt="Dunkleosteus Ability"
    style={{
      position: 'absolute',
      top: '-38px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '90px',
      height: 'auto',
      backgroundColor: 'transparent',
      background: 'transparent',
      pointerEvents: 'none'
    }}
    onError={(e) => { e.target.src = "/prehistoric-skeleton.png"; }}
  />
)}

{/* helicoprion Ability Layer (Index 6) */}
{isAbilityActive && activeTierIndex === 5 && (
  <img
    src="/helicoprion-ability.png"
    alt="Buzzsaw jaw"
    style={{
      position: 'absolute',
      top: '-55px', // adjusted to align near the mouth
      left: '50%',
      transform: 'translateX(-50%)',
      width: '140px', // bumped up from 60px
      height: 'auto',
      backgroundColor: 'transparent',
      background: 'transparent',
      pointerEvents: 'none'
    }}
    onError={(e) => { e.target.src = "/prehistoric-skeleton.png"; }}
  />
)}

{/*  cephalaspis Ability Layer (Index 3) */}
{isAbilityActive && activeTierIndex === 2 && (
  <img 
    src="/cephalas-ability.png" 
    alt="Armored Guard Active" 
    style={{ position: 'absolute', top: '-65px', left: '50%', transform: 'translateX(-50%)', width: '60px', height: 'auto', backgroundColor: 'transparent', background: 'transparent', pointerEvents: 'none' }} 
    onError={(e) => { e.target.src = "/prehistoric-skeleton.png" }} 
  />
)}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
<img
  src="/trilobite.png?v=8"
  className="lobby-critter-one"
  onError={(e) => { e.target.src = "/prehistoric-skeleton.png?v=8" }}
  alt="critter"
  style={{ imageRendering: 'auto', width: '70px', height: 'auto' }}
/>
<img 
  src="/ammonite.png?v=4" 
  className="lobby-critter-two" 
  onError={(e) => { e.target.src = "/prehistoric-skeleton.png?v=4" }} 
  alt="critter" 
  style={{ imageRendering: 'auto', width: '70px', height: 'auto' }}
/>
          <img src="/leaderboard-tophat.png" alt="Leaderboard" style={{ position: 'fixed', left: '25px', top: '50%', transform: 'translateY(-50%)', width: '240px', zIndex: 100 }} />
          <img 
            src="/clan-button-two.png" 
            alt="Clan Button" 
            style={{ position: 'fixed', left: '25px', top: '22%', width: '240px', cursor: 'pointer', zIndex: 100 }} 
            onClick={() => setIsClanOpen(true)} 
          />
   {/* FIXED MAIN MENU UPDATE BANNER W */}
<div style={{ 
  display: 'flex', 
  justifyContent: 'center', 
  marginBottom: '15px',
  width: '100%'
}}>
  <div style={{
    background: 'transparent', 
    border: '2px solid #3b5998', 
    borderRadius: '16px',
    padding: '10px 20px',
    textAlign: 'center',
    boxShadow: '0 4px 15px rgba(0,0,0,0.4)',
    width: '220px'
  }}>
    <h3 style={{ color: '#ffffff', margin: '0 0 2px 0', fontSize: '1rem', fontWeight: 'bold', fontFamily: 'sans-serif' }}>
      New update!
    </h3>
    <p style={{ color: '#00FF1A', margin: 0, fontSize: '0.9rem', fontWeight: 'bold', fontFamily: 'sans-serif' }}>
      - Refreshed home screen
    </p>
  </div>
</div>

{/* EXISTING WIKI BUTTON */}
<img src="/wiki-button-2.png" alt="Wiki" className="wiki-img" onClick={() => setIsWikiOpen(true)} />

          <div onClick={() => setIsWikiOpen(false)} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.6)', display: isWikiOpen ? 'flex' : 'none', justifyContent: 'center', alignItems: 'center', zIndex: 105 }}>
            <div className="wiki-panel" onClick={(e) => e.stopPropagation()}><button className="close-btn" onClick={() => setIsWikiOpen(false)}>Close X</button><h2 className="ocean-title" style={{ fontSize: '2.2rem', textAlign: 'left', margin: '0' }}>Animal Wiki</h2><div className="grid-container"><img src="/AnimalGrid-2.png" alt="Grid" className="grid-img" />{slots.map((s, i) => <div key={i} className="slot-over" style={{ top: slotPositions[i].t, left: slotPositions[i].l, width: "10.5%", height: "28%" }} onMouseEnter={() => setHoveredAnimal(slots[i])} onMouseLeave={() => setHoveredAnimal("")} />)}</div><div className="hud-banner"><p style={{ margin: 0, fontFamily: 'sans-serif', fontSize: '1.3rem', fontWeight: 'bold', color: hoveredAnimal ? '#00FF1A' : '#fff' }}>{hoveredAnimal || "Hover over a creature to learn info"}</p></div></div>
          </div>
          
          <div onClick={() => setIsClanOpen(false)} style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.65)', display: isClanOpen ? 'flex' : 'none', justifyContent: 'center', alignItems: 'center', zIndex: 110 }}> 
            <div className="wiki-panel" onClick={(e) => e.stopPropagation()} style={{ width: '650px', padding: '0', background: 'transparent', border: 'none' }}>
              <button className="close-btn" style={{ top: '1rem', right: '1rem' }} onClick={() => setIsClanOpen(false)}>Close X</button>
              <div style={{ position: 'relative', width: '100%' }}>

                <img src="/clan-selection-2.png" alt="Clan Selection Panel" style={{ width: '100%', display: 'block', borderRadius: '24px' }} />
                <form onSubmit={(e) => {
                  e.preventDefault();
                  if (!clanInputTemp.trim() || activeClan) return;
                  const savedName = clanInputTemp.trim().toUpperCase();
                  if (typeof window !== 'undefined') {
                    localStorage.setItem('prehistooio_clan', savedName);
                  }
                  setActiveClan(savedName);
                  setIsClanOpen(false);
                }} style={{ position: 'absolute', bottom: '15%', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', width: '70%' }}>
                  <input 
                    type="text" 
                    className="field-text" 
                    value={activeClan ? activeClan : clanInputTemp} 
                    onChange={(e) => setClanInputTemp(e.target.value)} 
                    maxLength={10} 
                    disabled={activeClan !== ""} 
                    placeholder={activeClan ? `Active Clan: ${activeClan}` : "Type clan name..."} 
                    style={{ position: 'static', transform: 'none', width: '85%', background: '#fff', border: '3px solid #2a437a', borderRadius: '12px', padding: '10px', fontSize: '1.2rem', textAlign: 'center', fontWeight: 'bold', color: '#333' }} 
                  />
                  <button type="submit" disabled={activeClan !== ""} style={{ background: 'none', border: 'none', cursor: activeClan ? 'not-allowed' : 'pointer', width: '130px', height: '45px' }}>
                    <div style={{ display: 'none' }}>Form</div>
                  </button>
                </form>
              </div>
            </div> 
          </div>

          <main style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10 }}>
                    <img 
  src="/prehistoo-titlee.png" 
  alt="Prehistooio" 
  style={{ 
    maxWidth: '600px', 
    width: '80%', 
    height: 'auto', 
    marginBottom: '0.5rem' 
  }} 
/>
            <p className="ocean-sub" style={{ fontSize: '1.1rem', opacity: '0.8', marginBottom: '1.5rem' }}>Made by Polentacze - Inspired by Deeeepio</p>
            <img src="/prehistoric-skeleton.png" alt="Skeleton" style={{ width: '160px', marginBottom: '1.5rem', borderRadius: '12px' }} onError={(e) => { e.target.src = "/deep-prehistoo.png" }} />
            <p className="ocean-sub" style={{ fontSize: '1.4rem', fontWeight: '500', marginBottom: '0.5rem' }}>Pronounced Pre-His-too Dot io</p>
<form 
  className="launch-form" 
  style={{ 
    background: 'transparent', 
    boxShadow: 'none',
    display: 'flex',          //  
    flexDirection: 'row',     //  
    alignItems: 'center',     //  
    justifyContent: 'center', //  
    gap: '12px'               //  
  }} 
  onSubmit={(e) => { e.preventDefault(); setIsPlaying(true); }}
>
  <div style={{ position: 'relative', width: '280px' }}>
    <img src="/input-box.png" alt="Input field" style={{ width: '100%' }} />
    <input 
      type="text" 
      className="field-text" 
      placeholder="Enter Username..." 
      value={username} 
      onChange={(e) => setUsername(e.target.value)} 
    />
  </div>

  <button type="submit" className="play-btn" style={{ margin: 0, width: '160px' }}>
    <img src="/play-button.png" alt="Play Button" style={{ width: '100%' }} />
  </button>
</form>
          </main>
        </>
      )}
    </div>
  )
}

// end of prehistoo code for now //
