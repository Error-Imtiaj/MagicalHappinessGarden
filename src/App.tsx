import { Canvas, ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { Float, Html, Sparkles, Stars } from "@react-three/drei";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";

const flowerMessages = [
  "You deserve beautiful things, not just on special days, but every day.",
  "Even the smallest smile can make a day brighter.",
  "Never underestimate how wonderful you are.",
  "Take your time. You don’t have to figure everything out today.",
  "May life surprise you with countless little reasons to smile.",
];

const happinessMessages = [
  "Today is another chance for something beautiful.",
  "Your smile is worth protecting.",
  "Don’t forget to be kind to yourself.",
  "Even cloudy skies have their own beauty.",
  "You’re doing better than you think.",
  "Small steps are still progress.",
  "May something unexpectedly wonderful happen today.",
  "Your gentle heart is one of your strengths.",
  "Rest is part of growing, too.",
  "Good things can arrive in quiet ways.",
  "There is no wrong pace for becoming yourself.",
  "A peaceful moment is never a wasted one.",
  "You bring something meaningful to the world.",
  "Let today be soft around the edges.",
  "There are still lovely moments waiting to find you.",
];

const wishes = [
  "May a small joy find you when you least expect it.",
  "May your path feel lighter and your hope grow brighter.",
  "May today leave a little golden memory behind.",
  "May you notice how far you’ve already come.",
  "May calm find you, even in the middle of a busy day.",
  "May something ordinary become unexpectedly wonderful.",
];

type ModalContent = {
  eyebrow: string;
  title: string;
  body: string;
  kind?: "door" | "wish" | "chest";
} | null;

const specialFlowers = [
  { position: [-3.8, 0.1, 1.2], color: "#F5BDD1", accent: "#FFF4E5" },
  { position: [3.6, 0.1, -1], color: "#C8A2E8", accent: "#F8D88B" },
  { position: [-4.8, 0.1, -4], color: "#F7D5E2", accent: "#FFFFFF" },
  { position: [4.7, 0.1, -5], color: "#E7D9F5", accent: "#F5BDD1" },
  { position: [0.4, 0.1, -7.1], color: "#FFF4E5", accent: "#C8A2E8" },
] as const;

function CameraRig({ entered }: { entered: boolean }) {
  const { camera, pointer } = useThree();

  useEffect(() => {
    if (entered) {
      gsap.to(camera.position, {
        x: 0,
        y: 2.8,
        z: 9,
        duration: 2.6,
        ease: "power3.inOut",
      });
    }
  }, [camera, entered]);

  useFrame((state, delta) => {
    const maxScroll = Math.max(document.body.scrollHeight - window.innerHeight, 1);
    const scroll = entered ? window.scrollY / maxScroll : 0;
    const targetX = pointer.x * 0.8 + Math.sin(scroll * Math.PI * 2) * 1.2;
    const targetY = 2.8 + pointer.y * 0.28 + scroll * 0.8;
    const targetZ = 9 - scroll * 7;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 2, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 1.4, delta);
    camera.lookAt(0, 1.1, -3.5 - scroll * 4);
    state.scene.fog &&
      ((state.scene.fog as THREE.Fog).density = 0.035 + scroll * 0.005);
  });
  return null;
}

function Flower({
  position,
  color,
  accent,
  scale = 1,
  onClick,
  special = false,
}: {
  position: readonly [number, number, number];
  color: string;
  accent: string;
  scale?: number;
  onClick?: () => void;
  special?: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!group.current) return;
    group.current.rotation.z =
      Math.sin(state.clock.elapsedTime * 1.25 + position[0]) * 0.045;
    const target = hovered ? scale * 1.18 : scale;
    group.current.scale.lerp(new THREE.Vector3(target, target, target), 0.08);
  });

  const petals = Array.from({ length: 7 }, (_, i) => {
    const angle = (i / 7) * Math.PI * 2;
    return (
      <mesh
        key={i}
        position={[Math.cos(angle) * 0.22, 1.02, Math.sin(angle) * 0.22]}
        rotation={[Math.PI / 2, angle, 0]}
        castShadow
      >
        <sphereGeometry args={[0.21, 10, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={special ? color : "#000000"}
          emissiveIntensity={special ? (hovered ? 1.2 : 0.28) : 0}
          roughness={0.65}
        />
      </mesh>
    );
  });

  return (
    <group
      ref={group}
      position={[...position]}
      onClick={(event: ThreeEvent<MouseEvent>) => {
        event.stopPropagation();
        onClick?.();
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "default";
      }}
    >
      <mesh position={[0, 0.48, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.045, 0.95, 7]} />
        <meshStandardMaterial color="#7BAA83" />
      </mesh>
      {petals}
      <mesh position={[0, 1.03, 0]} castShadow>
        <sphereGeometry args={[0.16, 12, 10]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={special ? 0.5 : 0.08}
        />
      </mesh>
      {special && hovered && (
        <Html center position={[0, 1.55, 0]} distanceFactor={9}>
          <span className="world-label">Discover</span>
        </Html>
      )}
    </group>
  );
}

function Butterfly({
  onClick,
}: {
  onClick: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const leftWing = useRef<THREE.Mesh>(null);
  const rightWing = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const t = state.clock.elapsedTime * 0.48;
    if (!group.current || !leftWing.current || !rightWing.current) return;
    group.current.position.set(
      Math.sin(t * 1.7) * 4,
      2.2 + Math.sin(t * 3) * 0.65,
      -2.5 + Math.cos(t * 1.3) * 3.3,
    );
    group.current.rotation.y = -t * 1.7;
    const flap = Math.sin(t * 18) * 0.72;
    leftWing.current.rotation.y = flap;
    rightWing.current.rotation.y = -flap;
  });

  return (
    <group
      ref={group}
      scale={hovered ? 1.25 : 1}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "default";
      }}
    >
      <Sparkles count={12} scale={1.8} size={3} color="#F8D88B" speed={0.4} />
      <mesh ref={leftWing} position={[-0.22, 0, 0]}>
        <sphereGeometry args={[0.38, 12, 8]} />
        <meshStandardMaterial
          color="#C8A2E8"
          emissive="#C8A2E8"
          emissiveIntensity={0.7}
          transparent
          opacity={0.86}
        />
      </mesh>
      <mesh ref={rightWing} position={[0.22, 0, 0]}>
        <sphereGeometry args={[0.38, 12, 8]} />
        <meshStandardMaterial
          color="#F5BDD1"
          emissive="#F5BDD1"
          emissiveIntensity={0.7}
          transparent
          opacity={0.86}
        />
      </mesh>
      <mesh scale={[0.18, 0.46, 0.18]}>
        <sphereGeometry args={[0.35, 10, 8]} />
        <meshStandardMaterial color="#382A4D" />
      </mesh>
    </group>
  );
}

function WishingTree({ onClick }: { onClick: () => void }) {
  const petals = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        x: ((i * 47) % 100) / 25 - 2,
        y: 2.2 + ((i * 31) % 100) / 42,
        z: ((i * 67) % 100) / 28 - 1.8,
        s: 0.09 + (i % 4) * 0.025,
      })),
    [],
  );
  return (
    <group
      position={[-5.5, 0, -8.5]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "default")}
    >
      <mesh position={[0, 1.7, 0]} castShadow>
        <cylinderGeometry args={[0.33, 0.7, 3.5, 9]} />
        <meshStandardMaterial color="#61465C" roughness={0.9} />
      </mesh>
      {[[-0.8, 3.1, 0], [0.7, 3.35, 0], [0, 4, 0], [-1.2, 3.8, -0.2], [1.25, 3.8, 0.2]].map(
        (p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <sphereGeometry args={[1.25, 16, 12]} />
            <meshStandardMaterial
              color={i % 2 ? "#F5BDD1" : "#F7D5E2"}
              emissive="#C8A2E8"
              emissiveIntensity={0.15}
              roughness={0.8}
            />
          </mesh>
        ),
      )}
      {petals.map((p, i) => (
        <mesh key={i} position={[p.x, p.y, p.z]} scale={p.s}>
          <sphereGeometry args={[1, 7, 6]} />
          <meshBasicMaterial color={i % 2 ? "#FFFFFF" : "#F5BDD1"} />
        </mesh>
      ))}
      <pointLight position={[0, 0.6, 0]} color="#F8D88B" intensity={4} distance={5} />
    </group>
  );
}

function SecretDoor({ onClick }: { onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <group
      position={[6.4, 0, -8.7]}
      rotation={[0, -0.25, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "default";
      }}
    >
      <mesh position={[0, 1.25, 0]}>
        <boxGeometry args={[1.5, 2.5, 0.18]} />
        <meshStandardMaterial color="#694B45" roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.48, 0]}>
        <sphereGeometry args={[0.76, 18, 10, 0, Math.PI]} />
        <meshStandardMaterial color="#694B45" />
      </mesh>
      <mesh position={[0.42, 1.2, 0.14]}>
        <sphereGeometry args={[0.08, 10, 8]} />
        <meshStandardMaterial
          color="#F8D88B"
          emissive="#F8D88B"
          emissiveIntensity={hovered ? 5 : 2}
        />
      </mesh>
      <Sparkles count={18} scale={[2.5, 3, 1]} color="#F8D88B" size={3} />
      {hovered && (
        <Html center position={[0, 3.25, 0]} distanceFactor={10}>
          <span className="world-label">Psst… a secret</span>
        </Html>
      )}
    </group>
  );
}

function Gazebo() {
  return (
    <group position={[0, 0, -11]}>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[2.1, 2.3, 0.35, 10]} />
        <meshStandardMaterial color="#E7D9F5" />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.75, 1.7, Math.sin(a) * 1.75]}>
            <cylinderGeometry args={[0.07, 0.09, 3, 8]} />
            <meshStandardMaterial color="#FFF4E5" />
          </mesh>
        );
      })}
      <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 8, 0]}>
        <coneGeometry args={[2.6, 1.3, 8]} />
        <meshStandardMaterial
          color="#C8A2E8"
          emissive="#C8A2E8"
          emissiveIntensity={0.2}
        />
      </mesh>
      <pointLight position={[0, 2, 0]} color="#F8D88B" intensity={6} distance={9} />
    </group>
  );
}

function ShootingStar({ onClick }: { onClick: () => void }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const cycle = (state.clock.elapsedTime % 14) / 14;
    ref.current.position.set(10 - cycle * 22, 8 - cycle * 3, -10);
    ref.current.visible = cycle < 0.38;
  });
  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "default")}
    >
      <mesh>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshBasicMaterial color="#FFF4E5" />
      </mesh>
      <mesh position={[0.55, 0.1, 0]} rotation={[0, 0, -0.15]}>
        <cylinderGeometry args={[0.015, 0.12, 1.2, 6]} />
        <meshBasicMaterial color="#F8D88B" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

function GardenWorld({
  entered,
  openFlower,
  openButterfly,
  openTree,
  openDoor,
  discover,
  onSecretFlower,
}: {
  entered: boolean;
  openFlower: (index: number) => void;
  openButterfly: () => void;
  openTree: () => void;
  openDoor: () => void;
  discover: (name: string, message: string) => void;
  onSecretFlower: () => void;
}) {
  const fieldFlowers = useMemo(
    () =>
      Array.from({ length: 52 }, (_, i) => ({
        position: [
          ((i * 37) % 100) / 8 - 6.3,
          0,
          -((i * 61) % 100) / 7.5 + 2,
        ] as [number, number, number],
        color: ["#F5BDD1", "#C8A2E8", "#FFFFFF", "#E7D9F5"][i % 4],
        scale: 0.48 + (i % 5) * 0.07,
      })),
    [],
  );

  return (
    <>
      <color attach="background" args={["#171326"]} />
      <fogExp2 attach="fog" args={["#28203F", 0.035]} />
      <ambientLight intensity={0.55} color="#E7D9F5" />
      <directionalLight
        position={[4, 9, 4]}
        intensity={1.8}
        color="#FFF4E5"
        castShadow
      />
      <pointLight position={[-5, 4, 1]} color="#C8A2E8" intensity={5} distance={14} />
      <CameraRig entered={entered} />
      <Stars radius={40} depth={30} count={850} factor={2} fade speed={0.25} />
      <Sparkles count={90} scale={[16, 8, 18]} size={2} color="#F8D88B" speed={0.25} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 32, 30, 30]} />
        <meshStandardMaterial color="#243D33" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -4.5]}>
        <planeGeometry args={[2.2, 15]} />
        <meshStandardMaterial color="#896F62" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.2, 0.04, -3]}>
        <circleGeometry args={[2.15, 40]} />
        <meshStandardMaterial
          color="#526A8B"
          emissive="#C8A2E8"
          emissiveIntensity={0.12}
          metalness={0.35}
          roughness={0.2}
        />
      </mesh>
      <Gazebo />
      {fieldFlowers.map((flower, i) => (
        <Flower key={i} {...flower} accent="#F8D88B" />
      ))}
      {specialFlowers.map((flower, i) => (
        <Flower
          key={`special-${i}`}
          {...flower}
          scale={1.15}
          special
          onClick={() => openFlower(i)}
        />
      ))}
      <Flower
        position={[6, 0.15, -2.7]}
        color="#A8C9A5"
        accent="#F8D88B"
        special
        scale={1.05}
        onClick={onSecretFlower}
      />
      <Butterfly onClick={openButterfly} />
      <WishingTree onClick={openTree} />
      <SecretDoor onClick={openDoor} />
      <ShootingStar
        onClick={() =>
          discover("shooting-star", "A new beginning can arrive as quietly as starlight.")
        }
      />
      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
        <mesh
          position={[-6.6, 3.6, -3.5]}
          onClick={(e) => {
            e.stopPropagation();
            discover(
              "hidden-star",
              "Some people make ordinary days feel a little brighter.",
            );
          }}
          onPointerOver={() => (document.body.style.cursor = "pointer")}
          onPointerOut={() => (document.body.style.cursor = "default")}
        >
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial
            color="#F8D88B"
            emissive="#F8D88B"
            emissiveIntensity={4}
          />
        </mesh>
      </Float>
    </>
  );
}

function Icon({
  name,
  size = 20,
}: {
  name: "sound" | "muted" | "menu" | "close" | "sparkle";
  size?: number;
}) {
  const paths = {
    sound: (
      <>
        <path d="M11 5 6.7 8.5H3v7h3.7L11 19V5Z" />
        <path d="M15 9.5c1.2 1.5 1.2 3.5 0 5M18 7c2.7 3 2.7 7 0 10" />
      </>
    ),
    muted: (
      <>
        <path d="M11 5 6.7 8.5H3v7h3.7L11 19V5Z" />
        <path d="m16 10 5 5m0-5-5 5" />
      </>
    ),
    menu: (
      <>
        <path d="M5 8h14M5 12h14M5 16h14" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    sparkle: (
      <>
        <path d="M12 2c0 6-3 10-9 10 6 0 9 4 9 10 0-6 3-10 9-10-6 0-9-4-9-10Z" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function GlassCard({
  eyebrow,
  title,
  children,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  align?: "left" | "center";
}) {
  return (
    <motion.div
      className={`glass-card ${align === "center" ? "text-center" : ""}`}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.4 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {children}
    </motion.div>
  );
}

function App() {
  const [entered, setEntered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [volume, setVolume] = useState(0.22);
  const [modal, setModal] = useState<ModalContent>(null);
  const [secrets, setSecrets] = useState<Set<string>>(new Set());
  const [secretFlowerClicks, setSecretFlowerClicks] = useState(0);
  const [butterflyClicks, setButterflyClicks] = useState(0);
  const [magicBurst, setMagicBurst] = useState(0);
  const audio = useRef<{
    ctx: AudioContext;
    gain: GainNode;
    oscillators: OscillatorNode[];
    timer: number;
    step: number;
  } | null>(null);

  const randomItem = <T,>(items: T[]) =>
    items[Math.floor(Math.random() * items.length)];

  const chime = useCallback(() => {
    if (!soundOn || !audio.current) return;
    const { ctx, gain } = audio.current;
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(990, ctx.currentTime + 0.35);
    noteGain.gain.setValueAtTime(0.08, ctx.currentTime);
    noteGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.connect(noteGain).connect(gain);
    osc.start();
    osc.stop(ctx.currentTime + 0.8);
  }, [soundOn]);

  const startSound = useCallback(() => {
    if (!audio.current) {
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.gain.value = volume;
      gain.connect(ctx.destination);

      const musicBus = ctx.createGain();
      musicBus.gain.value = 0.72;
      musicBus.connect(gain);

      const delay = ctx.createDelay(1);
      const delayGain = ctx.createGain();
      const delayFilter = ctx.createBiquadFilter();
      delay.delayTime.value = 0.42;
      delayGain.gain.value = 0.16;
      delayFilter.type = "lowpass";
      delayFilter.frequency.value = 1800;
      delay.connect(delayGain).connect(delayFilter).connect(musicBus);

      const oscillators = [130.81, 196, 261.63].map((frequency, index) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = index === 0 ? "triangle" : "sine";
        osc.frequency.value = frequency;
        osc.detune.value = index * 3 - 3;
        oscGain.gain.value = index === 0 ? 0.012 : 0.009;
        filter.type = "lowpass";
        filter.frequency.value = 700 + index * 180;
        osc.connect(filter).connect(oscGain).connect(musicBus);
        osc.start();
        return osc;
      });

      const breezeBuffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const breezeData = breezeBuffer.getChannelData(0);
      let smoothedNoise = 0;
      for (let i = 0; i < breezeData.length; i += 1) {
        smoothedNoise = smoothedNoise * 0.985 + (Math.random() * 2 - 1) * 0.015;
        breezeData[i] = smoothedNoise;
      }
      const breeze = ctx.createBufferSource();
      const breezeFilter = ctx.createBiquadFilter();
      const breezeGain = ctx.createGain();
      breeze.buffer = breezeBuffer;
      breeze.loop = true;
      breezeFilter.type = "lowpass";
      breezeFilter.frequency.value = 520;
      breezeGain.gain.value = 0.018;
      breeze.connect(breezeFilter).connect(breezeGain).connect(musicBus);
      breeze.start();

      const progression = [
        [261.63, 329.63, 392, 493.88],
        [220, 261.63, 329.63, 392],
        [174.61, 220, 261.63, 329.63],
        [196, 261.63, 293.66, 392],
      ];
      const melody = [659.25, 587.33, 523.25, 493.88, 440, 523.25, 392, 493.88];
      const soundtrack = { ctx, gain, oscillators, timer: 0, step: 0 };

      const playTone = (frequency: number, start: number, duration: number, level: number) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = "sine";
        osc.frequency.setValueAtTime(frequency, start);
        osc.detune.setValueAtTime(Math.random() * 4 - 2, start);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2300, start);
        filter.frequency.exponentialRampToValueAtTime(750, start + duration);
        noteGain.gain.setValueAtTime(0.0001, start);
        noteGain.gain.exponentialRampToValueAtTime(level, start + 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(filter).connect(noteGain);
        noteGain.connect(musicBus);
        noteGain.connect(delay);
        osc.start(start);
        osc.stop(start + duration + 0.1);
      };

      const playPhrase = () => {
        const now = ctx.currentTime + 0.05;
        const chord = progression[soundtrack.step % progression.length];
        chord.forEach((frequency, index) => {
          playTone(frequency, now + index * 0.06, 4.8, index === 0 ? 0.026 : 0.018);
        });
        playTone(
          melody[soundtrack.step % melody.length],
          now + 0.65,
          2.4,
          0.022,
        );
        soundtrack.step += 1;
      };

      playPhrase();
      soundtrack.timer = window.setInterval(playPhrase, 4200);
      audio.current = soundtrack;
    } else {
      audio.current.ctx.resume();
      audio.current.gain.gain.setTargetAtTime(volume, audio.current.ctx.currentTime, 0.2);
    }
    setSoundOn(true);
  }, [volume]);

  const toggleSound = () => {
    if (!soundOn) startSound();
    else {
      audio.current?.gain.gain.setTargetAtTime(
        0,
        audio.current.ctx.currentTime,
        0.2,
      );
      setSoundOn(false);
    }
  };

  useEffect(() => {
    if (audio.current && soundOn) {
      audio.current.gain.gain.setTargetAtTime(
        volume,
        audio.current.ctx.currentTime,
        0.1,
      );
    }
  }, [volume, soundOn]);

  useEffect(
    () => () => {
      if (!audio.current) return;
      window.clearInterval(audio.current.timer);
      audio.current.oscillators.forEach((oscillator) => oscillator.stop());
      audio.current.ctx.close();
    },
    [],
  );

  const discover = useCallback(
    (name: string, message: string) => {
      setSecrets((current) => new Set(current).add(name));
      setModal({ eyebrow: "Secret discovered", title: "A little hidden light", body: message });
      setMagicBurst((value) => value + 1);
      chime();
    },
    [chime],
  );

  useEffect(() => {
    const sequence = [
      "ArrowUp",
      "ArrowUp",
      "ArrowDown",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "ArrowLeft",
      "ArrowRight",
    ];
    let index = 0;
    const onKey = (event: KeyboardEvent) => {
      index = event.key === sequence[index] ? index + 1 : 0;
      if (index === sequence.length) {
        discover(
          "konami",
          "Secret unlocked! Sending you an extra dose of happiness.",
        );
        index = 0;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [discover]);

  const enterGarden = () => {
    setEntered(true);
    startSound();
    window.setTimeout(() => document.getElementById("garden")?.scrollIntoView(), 900);
  };

  const navigate = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  const openFlower = (index: number) => {
    setModal({
      eyebrow: `Flower of kindness · 0${index + 1}`,
      title: "A bloom with something to say",
      body: flowerMessages[index],
    });
    chime();
  };

  const openButterfly = () => {
    const count = butterflyClicks + 1;
    setButterflyClicks(count);
    setModal({
      eyebrow: "Butterfly of wishes",
      title: "Here’s a little wish for you…",
      body:
        count >= 3
          ? "Some beautiful things are worth discovering slowly."
          : "May your difficult days become lighter, your happy moments become longer, and your future become brighter.",
      kind: "wish",
    });
    if (count >= 3) setSecrets((current) => new Set(current).add("butterfly-trail"));
    setMagicBurst((value) => value + 1);
    chime();
  };

  const onSecretFlower = () => {
    const count = secretFlowerClicks + 1;
    setSecretFlowerClicks(count);
    if (count >= 3) {
      discover(
        "secret-flower",
        "You found something special. Just like the little things that make life beautiful.",
      );
    }
  };

  const restart = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => setEntered(false), 650);
    setModal(null);
  };

  return (
    <main>
      <div className="canvas-wrap" aria-label="An interactive magical garden">
        <Canvas
          camera={{ position: [0, 3.3, 15], fov: 46 }}
          dpr={[1, 1.7]}
          shadows
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            <GardenWorld
              entered={entered}
              openFlower={openFlower}
              openButterfly={openButterfly}
              openTree={() =>
                setModal({
                  eyebrow: "The wishing tree",
                  title: "A Tree Full of Good Wishes",
                  body: randomItem(wishes),
                  kind: "wish",
                })
              }
              openDoor={() => {
                setModal({
                  eyebrow: "The secret garden",
                  title: "You found a little secret!",
                  body: "Sometimes the most beautiful surprises are hidden in unexpected places.",
                  kind: "door",
                });
                chime();
              }}
              discover={discover}
              onSecretFlower={onSecretFlower}
            />
          </Suspense>
        </Canvas>
      </div>

      <AnimatePresence>
        {!entered && (
          <motion.section
            className="intro"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.08, filter: "blur(14px)" }}
            transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }}
          >
            <div className="moon" />
            <div className="intro-vignette" />
            <motion.div
              className="intro-content"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.4 }}
            >
              <p className="eyebrow">A little place of magic</p>
              <h1>Welcome to Your<br /><em>Happy Place</em></h1>
              <p className="intro-copy">
                Somewhere between dreams and flowers, there’s a little world waiting for you.
              </p>
              <button className="primary-button magnetic" onClick={enterGarden}>
                Enter the Garden <Icon name="sparkle" size={17} />
              </button>
              <p className="enter-hint">Best explored slowly · sound is optional</p>
            </motion.div>
            <div className="hill hill-one" />
            <div className="hill hill-two" />
          </motion.section>
        )}
      </AnimatePresence>

      {entered && (
        <>
          <header className="topbar">
            <button className="brand" onClick={() => navigate("garden")}>
              <span className="brand-mark">G</span>
              <span>The Garden of Happiness</span>
            </button>
            <div className="top-actions">
              <div className="secret-count" title="Hidden discoveries">
                <Icon name="sparkle" size={15} />
                <span>{secrets.size}/5</span>
              </div>
              <div className="sound-control">
                <button
                  className="icon-button"
                  onClick={toggleSound}
                  aria-label={soundOn ? "Mute ambient sound" : "Turn on ambient sound"}
                >
                  <Icon name={soundOn ? "sound" : "muted"} />
                </button>
                <input
                  aria-label="Volume"
                  type="range"
                  min="0"
                  max="0.5"
                  step="0.01"
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                />
              </div>
              <button
                className="icon-button"
                onClick={() => setMenuOpen((value) => !value)}
                aria-label="Open navigation"
              >
                <Icon name={menuOpen ? "close" : "menu"} />
              </button>
            </div>
          </header>

          <AnimatePresence>
            {menuOpen && (
              <motion.nav
                className="garden-nav"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
              >
                {["Garden", "Flowers", "Wishes", "Secrets", "Happiness"].map((item) => (
                  <button key={item} onClick={() => navigate(item.toLowerCase())}>
                    {item}
                  </button>
                ))}
              </motion.nav>
            )}
          </AnimatePresence>

          <div className="chapters">
            <section id="garden" className="chapter chapter-right">
              <GlassCard eyebrow="Welcome, wanderer" title="Take a little moment for yourself.">
                <p>
                  There’s beauty in the smallest things. Sometimes all you need is a peaceful
                  moment and a reason to smile.
                </p>
                <button className="text-button" onClick={() => navigate("flowers")}>
                  Explore the Garden <span>→</span>
                </button>
              </GlassCard>
            </section>

            <section id="flowers" className="chapter chapter-left">
              <GlassCard eyebrow="Five quiet discoveries" title="The Flowers of Kindness">
                <p>
                  Look around the field for the flowers with a gentle glow. Each one keeps a
                  message just for this moment.
                </p>
                <div className="chapter-progress">
                  {specialFlowers.map((_, i) => (
                    <button key={i} onClick={() => openFlower(i)} aria-label={`Open flower ${i + 1}`}>
                      {String(i + 1).padStart(2, "0")}
                    </button>
                  ))}
                </div>
              </GlassCard>
            </section>

            <section id="wishes" className="chapter chapter-right">
              <GlassCard eyebrow="Follow the little butterfly…" title="A Wish on Lavender Wings">
                <p>
                  It’s weaving a glowing path through the garden. Catch it gently, or visit the
                  blossom tree for another kind of wish.
                </p>
                <button className="text-button" onClick={openButterfly}>
                  Make a wish <span>→</span>
                </button>
              </GlassCard>
            </section>

            <section id="secrets" className="chapter chapter-left sparse-card">
              <GlassCard eyebrow="Look beyond the obvious" title="The garden keeps secrets.">
                <p>
                  A glimmer in the sky. A flower that asks for patience. A tiny door hidden behind
                  old vines. Curiosity is the key.
                </p>
                <p className="tiny-note">Discovered {secrets.size} of 5 hidden surprises</p>
              </GlassCard>
            </section>

            <section id="happiness" className="chapter chapter-center">
              <GlassCard
                eyebrow="A pocket-sized universe"
                title="Need a Little Happiness?"
                align="center"
              >
                <div className="magic-orb" key={magicBurst}>
                  <div className="orb-core">
                    <Icon name="sparkle" size={36} />
                  </div>
                  <i /><i /><i />
                </div>
                <p>Tap the magical star and let the universe send you a little reminder.</p>
                <button
                  className="primary-button"
                  onClick={() => {
                    setModal({
                      eyebrow: "A little reminder",
                      title: "This one found you",
                      body: randomItem(happinessMessages),
                    });
                    setMagicBurst((value) => value + 1);
                    chime();
                  }}
                >
                  Send Me Happiness <Icon name="sparkle" size={16} />
                </button>
              </GlassCard>
            </section>

            <section id="finale" className="chapter chapter-center finale">
              <motion.div
                className="final-copy"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ amount: 0.6 }}
                transition={{ duration: 1.4 }}
              >
                <p className="eyebrow">Before you leave…</p>
                <h2>Keep Blooming.<br />Keep Shining.<br /><em>Keep Smiling.</em></h2>
                <p>
                  Remember that you deserve kindness, happiness, beautiful moments, and all the
                  little things that make life wonderful.
                </p>
                <button className="primary-button" onClick={restart}>
                  Visit the Garden Again
                </button>
                <small>Everyone deserves a little garden where happiness can bloom.</small>
              </motion.div>
            </section>
          </div>
        </>
      )}

      <AnimatePresence>
        {modal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={() => setModal(null)}
          >
            <motion.div
              className="message-modal"
              initial={{ opacity: 0, y: 32, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ type: "spring", damping: 24, stiffness: 220 }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="modal-glow" />
              <button className="modal-close" onClick={() => setModal(null)} aria-label="Close">
                <Icon name="close" />
              </button>
              <div className="modal-sparkle"><Icon name="sparkle" size={30} /></div>
              <p className="eyebrow">{modal.eyebrow}</p>
              <h2>{modal.title}</h2>
              <p>{modal.body}</p>
              {modal.kind === "wish" && (
                <button
                  className="text-button centered"
                  onClick={() => setModal({ ...modal, body: randomItem(wishes) })}
                >
                  Make Another Wish <span>↗</span>
                </button>
              )}
              {modal.kind === "door" && (
                <button
                  className="treasure"
                  onClick={() => {
                    setModal({
                      eyebrow: "The treasure inside",
                      title: "A handful of lovely truths",
                      body: randomItem([
                        "Your presence matters more than you know.",
                        "The kindness you share keeps growing in places you may never see.",
                        "You are allowed to feel proud of the quiet victories.",
                      ]),
                      kind: "chest",
                    });
                    chime();
                  }}
                >
                  <span className="chest-lid" />
                  <span className="chest-base" />
                  <small>Open the glowing chest</small>
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {magicBurst > 0 && (
          <motion.div
            key={magicBurst}
            className="screen-sparkles"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1.8 }}
          >
            {Array.from({ length: 22 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    "--x": `${(i * 47) % 100}vw`,
                    "--y": `${(i * 71) % 100}vh`,
                    "--d": `${(i % 7) * 0.08}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default App;
