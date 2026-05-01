"use client";

import { Canvas, useFrame, useThree, useLoader } from "@react-three/fiber";
import { OrbitControls, Stars, Html, Line } from "@react-three/drei";
import { useRef, useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";
import { TextureLoader } from "three";

type PlanetType = {
  name: string;
  color: string;
  size: number;
  speed: number;
  radius: number;
  offset: number;
  glow: string;
  projects: string[];
  github?: string;
};

type SelectedType = PlanetType & {
  ref?: any;
};

const planets: PlanetType[] = [
  {
    name: "Mars",
    color: "#c1440e",
    glow: "#ff5500",
    size: 1.0,
    speed: 0.07,
    radius: 12,
    offset: 0.2,
    projects: ["Experience", "Analytics", "Automation"],
    github: "https://github.com/vign11",
  },
  {
    name: "Earth",
    color: "#2d7cff",
    glow: "#00aaff",
    size: 1.45,
    speed: 0.055,
    radius: 18,
    offset: 2.5,
    projects: ["GraphRAG", "Speech-to-Text", "CycleGAN"],
    github: "https://github.com/vign11",
  },
  {
    name: "Saturn",
    color: "#d8c58d",
    glow: "#fff0aa",
    size: 2.0,
    speed: 0.04,
    radius: 27,
    offset: 4.8,
    projects: ["Python", "SQL", "Docker", "Neo4j", "LLMs"],
    github: "https://github.com/vign11",
  },
];

function getTexture(name: string) {
  if (name === "Earth") return "/textures/earth.jpg";
  if (name === "Mars") return "/textures/mars.jpg";
  if (name === "Saturn") return "/textures/saturn.jpg";
  return "/textures/earth.jpg";
}

function Planet({
  data,
  onSelect,
}: {
  data: PlanetType;
  onSelect: (planet: SelectedType) => void;
}) {
  const ref = useRef<any>(null);
  const glowRef = useRef<any>(null);
  const [hovered, setHovered] = useState(false);

  const texture = useLoader(TextureLoader, getTexture(data.name));

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * data.speed + data.offset;

    const x = Math.cos(t) * data.radius;
    const z = Math.sin(t) * data.radius;
    const y = Math.sin(t * 1.8) * 0.35;

    if (ref.current) {
      ref.current.position.set(x, y, z);
      ref.current.rotation.y += 0.0025;
    }

    if (glowRef.current) {
      glowRef.current.position.set(x, y, z);
    }
  });

  return (
    <group>
      <mesh ref={glowRef} scale={1.25}>
        <sphereGeometry args={[data.size, 32, 32]} />
        <meshBasicMaterial
          color={data.glow}
          transparent
          opacity={0.08}
        />
      </mesh>

      <mesh
        ref={ref}
        onClick={() => onSelect({ ...data, ref })}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[data.size, 64, 64]} />
        <meshStandardMaterial
          map={texture}
          roughness={1}
          metalness={0}
          emissive={hovered ? "white" : data.glow}
          emissiveIntensity={hovered ? 0.6 : 0.12}
        />
      </mesh>

      {hovered && (
        <Html center distanceFactor={12}>
          <div className="bg-black/80 text-white px-3 py-1 rounded-xl text-sm whitespace-nowrap">
            {data.name}
          </div>
        </Html>
      )}
    </group>
  );
}

function SaturnRings() {
  const ref = useRef<any>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.04 + 4.8;

    if (ref.current) {
      ref.current.position.x = Math.cos(t) * 27;
      ref.current.position.z = Math.sin(t) * 27;
      ref.current.position.y = Math.sin(t * 1.8) * 0.35;
      ref.current.rotation.x = Math.PI / 2.2;
    }
  });

  return (
    <mesh ref={ref}>
      <ringGeometry args={[2.4, 4.2, 64]} />
      <meshBasicMaterial
        color="#d8c58d"
        transparent
        opacity={0.8}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function Sun({
  onSelect,
}: {
  onSelect: (value: "sun") => void;
}) {
  const ref = useRef<any>(null);
  const texture = useLoader(TextureLoader, "/textures/sun.jpg");
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    const pulse = 1 + Math.sin(clock.elapsedTime * 2) * 0.025;

    if (ref.current) {
      ref.current.scale.set(pulse, pulse, pulse);
      ref.current.rotation.y += 0.001;
    }
  });

  return (
    <group>
      <mesh scale={2.1}>
        <sphereGeometry args={[3.2, 64, 64]} />
        <meshBasicMaterial
          color="#ffaa00"
          transparent
          opacity={0.06}
        />
      </mesh>

      <mesh
        ref={ref}
        onClick={() => onSelect("sun")}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[2.5, 64, 64]} />
        <meshStandardMaterial
          map={texture}
          emissive={hovered ? "#ffffff" : "#ffaa00"}
          emissiveIntensity={hovered ? 3.5 : 2}
        />
      </mesh>

      {hovered && (
        <Html center distanceFactor={12}>
          <div className="bg-black/80 text-white px-3 py-1 rounded-xl text-sm">
            About Me
          </div>
        </Html>
      )}
    </group>
  );
}

function Drone() {
  const ref = useRef<any>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    const earthT = t * 0.055 + 2.5;

    const earthX = Math.cos(earthT) * 18;
    const earthZ = Math.sin(earthT) * 18;
    const earthY = Math.sin(earthT * 1.8) * 0.35;

    const satT = t * 1.8;

    const x = earthX + Math.cos(satT) * 2.7;
    const z = earthZ + Math.sin(satT) * 2.7;
    const y = earthY + Math.sin(satT * 2) * 0.4;

    if (ref.current) {
      ref.current.position.set(x, y, z);
      ref.current.rotation.y += 0.04;
    }
  });

  return (
    <group
      ref={ref}
      onClick={() => window.open("/resume.pdf", "_blank")}
    >
      <mesh rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.6, 1.5, 3]} />
        <meshStandardMaterial
          color="#66ffff"
          emissive="#00ffff"
          emissiveIntensity={2}
        />
      </mesh>
    </group>
  );
}


function CameraRig({
  selected,
  travelling,
}: {
  selected: SelectedType | "sun" | null;
  travelling: boolean;
}) {
  const { camera } = useThree();

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    if (!selected) {
      camera.position.lerp(
        new THREE.Vector3(
          Math.sin(t * 0.04) * 4,
          7,
          38
        ),
        0.02
      );

      camera.lookAt(0, 0, 0);
      return;
    }

    if (selected === "sun") {
      camera.position.lerp(
        new THREE.Vector3(0, 4, travelling ? 18 : 11),
        0.04
      );

      camera.lookAt(0, 0, 0);
      return;
    }

    if (selected.ref?.current) {
      const p = selected.ref.current.position;

      const dist = travelling ? 10 : 5;

      camera.position.lerp(
        new THREE.Vector3(
          p.x + 4,
          p.y + 2,
          p.z + dist
        ),
        0.04
      );

      camera.lookAt(p.x, p.y, p.z);
    }
  });

  return null;
}

function GalaxyBackground() {
  const texture = useLoader(
    TextureLoader,
    "/textures/stars_milky_way.jpg"
  );

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[260, 64, 64]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.BackSide}
        transparent
        opacity={0.78}
      />
    </mesh>
  );
}

function Scene({
  selected,
  setSelected,
  travelling,
}: {
  selected: SelectedType | "sun" | null;
  setSelected: any;
  travelling: boolean;
}) {
  return (
    <>
      <GalaxyBackground />

      <ambientLight intensity={0.8} />
      <pointLight position={[0, 0, 0]} intensity={85} />

      <Stars
        radius={220}
        depth={100}
        count={9000}
        factor={4}
        fade
        speed={1.4}
      />

      <Sun onSelect={setSelected} />

      {planets.map((planet) => (
        <Planet
          key={planet.name}
          data={planet}
          onSelect={setSelected}
        />
      ))}

      <SaturnRings />
      <Drone />


      <CameraRig
        selected={selected}
        travelling={travelling}
      />

      <OrbitControls enablePan={false} />
    </>
  );
}

export default function Home() {
  const [selected, setSelectedState] = useState<
    SelectedType | "sun" | null
  >(null);

  const [travelling, setTravelling] = useState(false);

  const setSelected = (value: any) => {
    setTravelling(true);
    setSelectedState(value);
  };

  useEffect(() => {
    if (selected) {
      const timer = setTimeout(() => {
        setTravelling(false);
      }, 1700);

      return () => clearTimeout(timer);
    }
  }, [selected]);

  return (
    <main className="w-screen h-screen bg-black relative overflow-hidden">
      <Canvas camera={{ position: [0, 7, 38], fov: 55 }}>
        <Scene
          selected={selected}
          setSelected={setSelected}
          travelling={travelling}
        />
      </Canvas>

      <div className="absolute top-4 md:top-6 left-4 md:left-6 text-white z-10">
        <h1 className="text-3xl md:text-5xl font-bold">
          Vignya's Universe
        </h1>

        <p className="text-sm md:text-base text-zinc-300">
          AI Engineer • Data Scientist • Builder
        </p>
      </div>

      <div className="absolute top-4 md:top-6 right-4 md:right-6 text-white bg-white/10 px-3 py-2 rounded-xl text-xs md:text-sm">
        Click on the satellite to view my resume
      </div>

      {!selected && (
        <div className="absolute bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 text-white bg-white/10 px-4 py-2 rounded-xl text-xs md:text-sm whitespace-nowrap">
          Click a planet to travel
        </div>
      )}

      {selected && !travelling && (
        <motion.div
          initial={{ y: 300, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-0 left-0 right-0 bg-zinc-900/92 text-white p-4 md:p-6 rounded-t-3xl border-t border-zinc-700 max-h-[55vh] overflow-y-auto"
        >
          <div className="flex justify-between items-center gap-3">
            <h2 className="text-2xl md:text-3xl font-bold">
              {selected === "sun"
                ? "About Me"
                : selected.name}
            </h2>

            <button
              onClick={() => setSelectedState(null)}
              className="bg-white text-black px-4 py-2 rounded-xl text-sm"
            >
              Back
            </button>
          </div>

          {selected === "sun" ? (
            <div className="mt-5 space-y-3 text-zinc-300">
              <p>
                AI Engineer and Data Scientist focused on building intelligent systems that solve real-world problems.
              </p>

              <p>
                Specialized in GraphRAG, Neo4j knowledge graphs, machine learning, deep learning, and scalable Python solutions.
              </p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-3 gap-3 mt-5">
                {selected.projects.map((item: string) => (
                  <div
                    key={item}
                    className="bg-white/10 p-4 rounded-2xl hover:bg-white/20 transition"
                  >
                    {item}
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <button
                  onClick={() =>
                    window.open(
                      selected.github ||
                        "https://github.com/vign11",
                      "_blank"
                    )
                  }
                  className="bg-white text-black px-4 py-2 rounded-xl text-sm"
                >
                  View GitHub
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </main>
  );
}