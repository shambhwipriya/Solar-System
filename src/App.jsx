import React, { useRef, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Float, Text } from "@react-three/drei";
import * as THREE from "three";

// Planet Component: Handles both revolution (orbit) and axial rotation
const Planet = ({ radius, speed, size, color, name, rotationSpeed, hasRings, onSelect }) => {
  const groupRef = useRef();
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const angleRef = useRef(Math.random() * Math.PI * 2);
  
  // Angle for orbital motion
  useFrame((state, delta) => {
    if (!groupRef.current || !meshRef.current) return;

    // If not hovered, continue the orbit
    if (!hovered) {
      angleRef.current += delta * speed;
    }
    
    // Circular orbital motion formula
    const x = radius * Math.cos(angleRef.current);
    const z = radius * Math.sin(angleRef.current);
    
    // Update planet position
    groupRef.current.position.set(x, 0, z);
    
    // Axial rotation
    meshRef.current.rotation.y += rotationSpeed;
  });

  return (
    <group>
      {/* Visual Orbit Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - 0.1, radius + 0.1, 128]} />
        <meshBasicMaterial color="white" opacity={0.1} transparent side={THREE.DoubleSide} />
      </mesh>

      {/* The Planet Group */}
      <group ref={groupRef}>
        <mesh 
          ref={meshRef}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(name);
          }}
          onPointerOver={() => {
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
        >
          <sphereGeometry args={[size, 32, 32]} />
          <meshStandardMaterial 
            color={color} 
            roughness={0.5} 
            metalness={0.2} 
            emissive={hovered ? color : "black"}
            emissiveIntensity={hovered ? 2 : 0}
          />
          
          {/* Saturn's Rings */}
          {hasRings && (
            <mesh rotation={[Math.PI / 2.5, 0, 0]}>
              <ringGeometry args={[size + 0.5, size + 1.8, 64]} />
              <meshStandardMaterial 
                color={color} 
                opacity={0.5} 
                transparent 
                side={THREE.DoubleSide} 
              />
            </mesh>
          )}
        </mesh>

        {/* Planet Label */}
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
          <Text
            position={[0, size + 1.5, 0]}
            fontSize={0.8}
            color={hovered ? "#ffcc00" : "white"}
            anchorX="center"
            anchorY="middle"
          >
            {name}
          </Text>
        </Float>
      </group>
    </group>
  );
};

// Sun Component: Glowing center point
const Sun = () => {
  return (
    <group>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[4, 64, 64]} />
        <meshStandardMaterial 
          emissive="#ffcc00" 
          emissiveIntensity={10} 
          color="#ffcc00" 
        />
      </mesh>
      {/* Increased intensity significantly for better visibility */}
      <pointLight 
        intensity={10000} 
        distance={200} 
        decay={1.5} 
        color="#ffcc00" 
        position={[0, 0, 0]} 
      />
      <ambientLight intensity={0.2} />
    </group>
  );
};

const SolarSystem = () => {
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [showTimeline, setShowTimeline] = useState(false);
  const [currentLesson, setCurrentLesson] = useState(0);

  // Big Picture History Lessons
  const lessons = [
    {
      title: "The Big Beginning (Past)",
      text: "4.5 billion years ago, everything was just a giant, spinning cloud of dust! The middle got super hot and squashed together to make our Sun.",
    },
    {
      title: "The Stable Era (Present)",
      text: "Right now, the Solar System is in its 'Main Sequence'—a nice, stable time where planets follow quiet paths. It's the best time for life!",
    },
    {
      title: "The Red Giant (Future)",
      text: "In 5 billion years, the Sun will run out of fuel and blow up like a giant red balloon. It will get so big it might swallow Mercury and Venus!",
    },
    {
      title: "The White Dwarf (Final Stage)",
      text: "Finally, the Sun will puff away its outer layers and leave behind a tiny, cold 'White Dwarf'. The Solar System will go dark and quiet.",
    }
  ];

  // Planet Knowledge Data
  const planetFacts = {
    "Mercury": "Smallest planet and closest to the Sun! It has no air, so it's freezing at night but boiling during the day.",
    "Venus": "The hottest planet! Its thick clouds trap heat like a giant greenhouse. It also spins backward compared to others.",
    "Earth": "Our home! The only place we know that has liquid water and life. We call it the 'Blue Marble'.",
    "Mars": "The Red Planet! It has the biggest volcano in the solar system, and people might even live there in the future.",
    "Jupiter": "The King of Planets! It's so big that all other planets could fit inside it. Watch out for its Great Red Spot—a massive storm!",
    "Saturn": "Famous for its beautiful rings made of chunks of ice and rock. It's so light it could float in a giant bathtub!",
    "Uranus": "The Ice Giant! It's unique because it tilts completely on its side, spinning like a rolling ball.",
    "Neptune": "The Windy Planet! It's a deep blue color and has winds that are faster than a jet plane!"
  };

  const didYouKnow = {
    "Mercury": "A year on Mercury is only 88 days long—you'd have a birthday every 3 months! 🎂",
    "Venus": "Venus is the only planet that rotates clockwise. It's the ultimate rebel! 🙃",
    "Earth": "Earth is the only planet in the solar system NOT named after a god. 🌏",
    "Mars": "Mars has blue sunsets! While our sunsets are red, the Red Planet sees blue. 💙",
    "Jupiter": "Jupiter is like Earth's bodyguard—its gravity sucks in dangerous asteroids before they hit us! 🛡️",
    "Saturn": "Saturn’s rings are mostly made of water ice! Some chunks are as tiny as dust, others as big as mountains. 🏔️",
    "Uranus": "Uranus is the coldest planet in the solar system, with temperatures reaching -224°C! 🧊",
    "Neptune": "Neptune has a massive storm called the 'Great Dark Spot' that is as big as the entire Earth! 🌪️"
  };

  // Planet Configuration Data (Scales adjusted for visibility)
  const planets = [
    { name: "Mercury", radius: 10, speed: 0.8, size: 0.6, color: "#999999", rotationSpeed: 0.01 },
    { name: "Venus", radius: 15, speed: 0.6, size: 1.0, color: "#E3BB76", rotationSpeed: 0.005 },
    { name: "Earth", radius: 22, speed: 0.4, size: 1.2, color: "#2271B3", rotationSpeed: 0.02 },
    { name: "Mars", radius: 28, speed: 0.35, size: 0.9, color: "#E27B58", rotationSpeed: 0.018 },
    { name: "Jupiter", radius: 40, speed: 0.2, size: 2.5, color: "#D39C7E", rotationSpeed: 0.04 },
    { name: "Saturn", radius: 55, speed: 0.15, size: 2.0, color: "#C5AB6E", rotationSpeed: 0.035, hasRings: true },
    { name: "Uranus", radius: 70, speed: 0.1, size: 1.6, color: "#BBE1E4", rotationSpeed: 0.03 },
    { name: "Neptune", radius: 85, speed: 0.07, size: 1.5, color: "#6081FF", rotationSpeed: 0.032 },
  ];

  return (
    <div style={{ width: "100%", height: "100vh", position: 'relative', background: '#000', overflow: 'hidden' }}>
      <Canvas 
        shadows 
        camera={{ position: [0, 80, 100], fov: 50 }}
      >
        <color attach="background" args={["#030305"]} />
        <Stars radius={200} depth={50} count={8000} factor={4} saturation={0} fade speed={1} />
        <Sun />
        {planets.map((planet) => (
          <Planet 
            key={planet.name} 
            {...planet} 
            onSelect={(name) => {
              setSelectedPlanet(name);
              setShowTimeline(false); // Close history when looking at a planet
            }} 
          />
        ))}
        <OrbitControls makeDefault />
      </Canvas>

      {/* History Toggle Button */}
      <button 
        onClick={() => {
          setShowTimeline(!showTimeline);
          setSelectedPlanet(null);
        }}
        style={{
          position: 'absolute',
          left: '40px',
          bottom: '100px',
          padding: '12px 24px',
          background: showTimeline ? '#ffcc00' : 'rgba(255, 204, 0, 0.2)',
          color: showTimeline ? 'black' : '#ffcc00',
          border: '1px solid #ffcc00',
          borderRadius: '30px',
          fontWeight: 'bold',
          cursor: 'pointer',
          zIndex: 100,
          fontFamily: "'Outfit', sans-serif"
        }}
      >
        {showTimeline ? 'Close History' : '📜 View System History'}
      </button>

      {/* History / Timeline Panel */}
      {showTimeline && (
        <div style={{
          position: 'absolute',
          right: '40px',
          top: '50%',
          transform: 'translateY(-50%)',
          width: '380px',
          background: 'rgba(5, 5, 5, 0.9)',
          backdropFilter: 'blur(20px)',
          padding: '40px',
          borderRadius: '32px',
          border: '1px solid rgba(255, 204, 0, 0.4)',
          color: 'white',
          fontFamily: "'Outfit', system-ui, sans-serif",
          boxShadow: '0 0 50px rgba(0,0,0,0.8)',
          zIndex: 100,
          animation: 'fadeIn 0.4s ease-out'
        }}>
          <h4 style={{ color: '#ffcc00', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '2px', marginBottom: '10px' }}>
            Story of the Solar System
          </h4>
          <h2 style={{ margin: '0 0 15px 0', fontSize: '28px' }}>{lessons[currentLesson].title}</h2>
          <div style={{ height: '3px', width: '40px', background: '#ffcc00', marginBottom: '20px' }} />
          <p style={{ lineHeight: '1.7', fontSize: '16px', opacity: 0.9 }}>{lessons[currentLesson].text}</p>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px', alignItems: 'center' }}>
            <button 
              onClick={() => setCurrentLesson(Math.max(0, currentLesson - 1))}
              disabled={currentLesson === 0}
              style={{ padding: '8px 16px', background: 'none', border: '1px solid #555', color: 'white', borderRadius: '8px', cursor: currentLesson === 0 ? 'default' : 'pointer', opacity: currentLesson === 0 ? 0.3 : 1 }}
            >
              Prev
            </button>
            <span style={{ fontSize: '13px', opacity: 0.5 }}>Step {currentLesson + 1} of 4</span>
            <button 
              onClick={() => setCurrentLesson(Math.min(lessons.length - 1, currentLesson + 1))}
              disabled={currentLesson === lessons.length - 1}
              style={{ padding: '8px 16px', background: '#ffcc00', border: 'none', color: 'black', fontWeight: 'bold', borderRadius: '8px', cursor: currentLesson === lessons.length - 1 ? 'default' : 'pointer', opacity: currentLesson === lessons.length - 1 ? 0.3 : 1 }}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Planet Detail Hub */}
      {selectedPlanet && (
        <div 
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            right: '40px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '360px',
            background: 'rgba(5, 5, 5, 0.85)',
            backdropFilter: 'blur(20px)',
            padding: '40px',
            borderRadius: '32px',
            border: '1px solid rgba(255, 204, 0, 0.4)',
            color: 'white',
            fontFamily: "'Outfit', system-ui, sans-serif",
            boxShadow: '0 0 50px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 204, 0, 0.1)',
            zIndex: 100,
            transition: 'all 0.3s ease'
          }}
        >
          <button 
            onClick={() => setSelectedPlanet(null)}
            style={{ 
              position: 'absolute', 
              top: '20px', 
              right: '20px', 
              background: 'rgba(255,255,255,0.1)', 
              border: 'none', 
              color: 'white', 
              width: '32px', 
              height: '32px', 
              borderRadius: '50%',
              cursor: 'pointer', 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px' 
            }}
          >
            ✕
          </button>
          <h2 style={{ margin: '0 0 10px 0', fontSize: '32px', color: '#ffcc00', fontWeight: '800', letterSpacing: '1px' }}>
            {selectedPlanet}
          </h2>
          <div style={{ height: '4px', width: '60px', background: '#ffcc00', marginBottom: '30px', borderRadius: '2px' }} />
          <p style={{ lineHeight: '1.7', fontSize: '17px', color: 'rgba(255,255,255,0.95)', margin: 0 }}>
            {planetFacts[selectedPlanet]}
          </p>
          <div style={{ marginTop: '30px', padding: '15px', background: 'rgba(255, 204, 0, 0.1)', borderRadius: '16px', borderLeft: '4px solid #ffcc00' }}>
            <p style={{ fontSize: '11px', color: '#ffcc00', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '5px' }}>
               Did you know?
            </p>
            <p style={{ fontSize: '14px', margin: 0, opacity: 0.9 }}>
              {didYouKnow[selectedPlanet]}
            </p>
          </div>
        </div>
      )}

      {/* Helper Tooltip */}
      {!selectedPlanet && !showTimeline && (
        <div style={{
          position: 'absolute',
          left: '50%',
          bottom: '40px',
          transform: 'translateX(-50%)',
          color: 'white',
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(10px)',
          padding: '12px 24px',
          borderRadius: '40px',
          pointerEvents: 'none',
          fontSize: '15px',
          border: '1px solid rgba(255,255,255,0.2)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <span style={{ fontSize: '20px' }}>🖱️</span>
          <span>Hover to <b>Pause Orbit</b> & Click to <b>Explore Secrets</b></span>
        </div>
      )}

      {/* Header Info */}
      <div style={{ 
        position: 'absolute', 
        top: '40px', 
        left: '40px', 
        color: 'white', 
        pointerEvents: 'none'
      }}>
        <h1 style={{ margin: 0, fontSize: '36px', letterSpacing: '4px', fontWeight: '900', color: '#fff' }}>
          SOLAR SYSTEM
        </h1>
        <p style={{ margin: '8px 0', opacity: 0.5, fontSize: '14px', letterSpacing: '2px', textTransform: 'uppercase' }}>
          Interactive 3D Simulation
        </p>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translate(20px, -50%); }
          to { opacity: 1; transform: translate(0, -50%); }
        }
      `}</style>
    </div>
  );
};

export default function App() {
  return <SolarSystem />;
}
