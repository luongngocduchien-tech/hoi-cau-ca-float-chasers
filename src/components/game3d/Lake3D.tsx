// Cảnh hồ 3D cho Hội Câu Cá. Chỉ nạp trên trình duyệt (mẹ nó dùng lazy + ClientOnly).
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { useMemo, useRef, useState } from "react";

export type LakePhase = "idle" | "waiting" | "bite" | "fight" | "result";

export type Lake3DProps = {
  phase: LakePhase;
  tension: number;
  progress: number;
  onPull: () => void;
  onRelease: () => void;
};

const PIVOT = [-2.95, 1.15, 2.4] as const;
const FLOAT_FAR = new THREE.Vector3(1.6, 0, -1.2);
const FLOAT_NEAR = new THREE.Vector3(-1.5, 0, 1.7);

const WATER_VERT = /* glsl */ `
uniform float uTime;
varying vec3 vPos;
void main() {
  vec3 p = position;
  float w = sin(p.x * 0.6 + uTime * 1.1) * 0.06
          + sin(p.y * 0.45 - uTime * 0.8) * 0.05
          + sin((p.x + p.y) * 0.25 + uTime * 0.5) * 0.04;
  p.z += w;
  vPos = p;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const WATER_FRAG = /* glsl */ `
uniform float uTime;
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uSun;
varying vec3 vPos;
void main() {
  float w = sin(vPos.x * 0.6 + uTime * 1.1) * 0.5 + sin(vPos.y * 0.45 - uTime * 0.8) * 0.5;
  vec3 col = mix(uDeep, uShallow, smoothstep(-0.7, 0.9, w));
  float glint = pow(max(0.0, sin(vPos.x * 2.2 + uTime * 1.7) * sin(vPos.y * 1.7 - uTime * 1.1)), 6.0);
  col += uSun * glint * 0.35;
  float d = length(vPos.xy);
  col = mix(col, uDeep, smoothstep(14.0, 42.0, d));
  gl_FragColor = vec4(col, 1.0);
}`;

const SKY_VERT = /* glsl */ `
varying vec3 vPos;
void main() {
  vPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const SKY_FRAG = /* glsl */ `
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec3 uSunDir;
varying vec3 vPos;
void main() {
  vec3 dir = normalize(vPos);
  vec3 col = mix(uBottom, uTop, smoothstep(-0.15, 0.6, dir.y));
  float s = pow(max(0.0, dot(dir, normalize(uSunDir))), 22.0);
  col += vec3(1.0, 0.78, 0.45) * s * 0.9;
  gl_FragColor = vec4(col, 1.0);
}`;

/** Ván gỗ cho cầu tàu — vẽ bằng canvas, không tải ảnh từ mạng. */
function plankTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d");
  if (g) {
    g.fillStyle = "#5c4630";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i % 2 ? "#6b5138" : "#54402c";
      g.fillRect(0, i * 26, 128, 24);
      g.fillStyle = "rgba(0,0,0,0.35)";
      g.fillRect(0, i * 26 + 24, 128, 2);
    }
    for (let i = 0; i < 220; i++) {
      g.fillStyle = `rgba(0,0,0,${0.04 + Math.random() * 0.09})`;
      g.fillRect(Math.random() * 128, Math.random() * 128, 12 + Math.random() * 26, 1.5);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

function Lake(props: Lake3DProps) {
  const live = useRef(props);
  live.current = props;

  const rodA = useRef<THREE.Group>(null);
  const rodB = useRef<THREE.Group>(null);
  const floatRef = useRef<THREE.Group>(null);
  const fishRef = useRef<THREE.Group>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const lineRef = useRef<THREE.Line>(null);

  const waterMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color("#0d2b2b") },
          uShallow: { value: new THREE.Color("#2f6a62") },
          uSun: { value: new THREE.Color("#ffd9a0") },
        },
      }),
    [],
  );

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SKY_VERT,
        fragmentShader: SKY_FRAG,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new THREE.Color("#27454f") },
          uBottom: { value: new THREE.Color("#8fae9c") },
          uSunDir: { value: new THREE.Vector3(6, 2.2, -8) },
        },
      }),
    [],
  );

  const wood = useMemo(() => plankTexture(), []);

  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
    return g;
  }, []);
  const lineObj = useMemo(
    () => new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: "#e8f0ee", transparent: true, opacity: 0.75 })),
    [lineGeo],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const { phase, tension, progress } = live.current;
    const uTime = waterMat.uniforms["uTime"];
    if (uTime) uTime.value = t;

    const fighting = phase === "fight";
    const a = 0.28 + tension * 0.22;
    const b = a + 0.3 + tension * 0.85;
    if (rodA.current) rodA.current.rotation.z = -a;
    if (rodB.current) rodB.current.rotation.z = -(b - a);

    const tip = new THREE.Vector3(PIVOT[0], PIVOT[1], PIVOT[2]);
    tip.x += Math.sin(a) * 1.3;
    tip.y += Math.cos(a) * 1.3;
    tip.x += Math.sin(b) * 0.9;
    tip.y += Math.cos(b) * 0.9;

    const floatPos = new THREE.Vector3().lerpVectors(FLOAT_FAR, FLOAT_NEAR, progress);
    if (phase === "idle") {
      floatPos.y = -9;
    } else if (phase === "bite") {
      floatPos.y = -0.22 + Math.sin(t * 18) * 0.05;
    } else if (fighting) {
      floatPos.y = Math.sin(t * 7) * 0.06;
      floatPos.x += Math.sin(t * 3.3) * 0.18;
    } else {
      floatPos.y = Math.sin(t * 1.6) * 0.045;
    }

    if (floatRef.current) {
      floatRef.current.visible = phase !== "idle";
      floatRef.current.position.copy(floatPos);
    }

    if (fishRef.current) {
      fishRef.current.visible = fighting;
      fishRef.current.position.set(floatPos.x + 0.35, -0.18 + progress * 0.1, floatPos.z + 0.25);
      fishRef.current.rotation.y = Math.sin(t * 6) * 0.5;
      fishRef.current.rotation.z = Math.sin(t * 8) * 0.25;
    }

    if (rippleRef.current) {
      const cycle = (t * 0.8) % 1;
      rippleRef.current.visible = phase !== "idle";
      rippleRef.current.position.set(floatPos.x, 0.02, floatPos.z);
      rippleRef.current.scale.setScalar(0.3 + cycle * (fighting || phase === "bite" ? 2.6 : 1.2));
      const m = rippleRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = (1 - cycle) * (fighting || phase === "bite" ? 0.5 : 0.22);
    }

    const sag = fighting ? 0.05 : 0.32;
    const mid = new THREE.Vector3().addVectors(tip, floatPos).multiplyScalar(0.5);
    mid.y -= sag;
    const pos = lineGeo.getAttribute("position") as THREE.BufferAttribute;
    pos.setXYZ(0, tip.x, tip.y, tip.z);
    pos.setXYZ(1, mid.x, mid.y, mid.z);
    pos.setXYZ(2, floatPos.x, floatPos.y, floatPos.z);
    pos.needsUpdate = true;
    if (lineRef.current) lineRef.current.visible = phase !== "idle";

    // giữ dt trong tầm tay để sau này thêm chuyển động phụ
    void dt;
  });

  return (
    <>
      <mesh material={skyMat}>
        <sphereGeometry args={[90, 24, 16]} />
      </mesh>

      <mesh material={waterMat} rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[70, 70, 90, 90]} />
      </mesh>

      {/* núi xa */}
      <mesh position={[-14, 1.6, -26]} scale={[13, 4.6, 13]}>
        <coneGeometry args={[1, 1, 12]} />
        <meshStandardMaterial color="#3f5a55" roughness={1} />
      </mesh>
      <mesh position={[8, 2.4, -32]} scale={[16, 6.5, 16]}>
        <coneGeometry args={[1, 1, 14]} />
        <meshStandardMaterial color="#4d6b66" roughness={1} />
      </mesh>
      <mesh position={[24, 1.2, -20]} scale={[10, 3.4, 10]}>
        <coneGeometry args={[1, 1, 10]} />
        <meshStandardMaterial color="#35524a" roughness={1} />
      </mesh>

      {/* mặt trời mọc */}
      <mesh position={[26, 6, -34]}>
        <sphereGeometry args={[2.6, 20, 16]} />
        <meshBasicMaterial color="#ffd9a0" />
      </mesh>

      {/* cầu tàu */}
      <group position={[-3.4, 0, 2.4]}>
        <mesh position={[0.4, 0.42, 0]}>
          <boxGeometry args={[3.4, 0.16, 2.4]} />
          <meshStandardMaterial map={wood} roughness={0.85} />
        </mesh>
        {[-0.9, 1.4].map((x) =>
          [-0.9, 0.9].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, 0.05, z]}>
              <cylinderGeometry args={[0.09, 0.11, 0.9, 8]} />
              <meshStandardMaterial color="#4a3728" roughness={0.9} />
            </mesh>
          )),
        )}
      </group>

      {/* người câu */}
      <group position={[-3.1, 0, 2.4]}>
        <mesh position={[0, 0.78, 0]}>
          <capsuleGeometry args={[0.2, 0.5, 6, 12]} />
          <meshStandardMaterial color="#3f5c45" roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <meshStandardMaterial color="#d9b38c" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.46, 0]}>
          <coneGeometry args={[0.22, 0.16, 14]} />
          <meshStandardMaterial color="#6c7f5a" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.39, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.03, 16]} />
          <meshStandardMaterial color="#5c6f4c" roughness={0.9} />
        </mesh>
        <mesh position={[0.22, 0.95, 0.1]} rotation={[0, 0, -0.5]}>
          <capsuleGeometry args={[0.06, 0.4, 4, 8]} />
          <meshStandardMaterial color="#3f5c45" roughness={0.8} />
        </mesh>
        <mesh position={[-0.05, 0.25, 0.35]} rotation={[0.2, 0, 0]}>
          <boxGeometry args={[0.5, 0.3, 0.3]} />
          <meshStandardMaterial color="#2a3a30" roughness={0.9} />
        </mesh>
      </group>

      {/* cần câu */}
      <group ref={rodA} position={[PIVOT[0], PIVOT[1], PIVOT[2]]} rotation={[0, 0, -0.3]}>
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.035, 0.022, 1.3, 8]} />
          <meshStandardMaterial color="#8a6a3f" roughness={0.6} />
        </mesh>
        <group ref={rodB} position={[0, 1.3, 0]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.018, 0.006, 0.9, 8]} />
            <meshStandardMaterial color="#c9a66b" roughness={0.5} />
          </mesh>
        </group>
      </group>

      {/* phao */}
      <group ref={floatRef} visible={false}>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.18, 10]} />
          <meshStandardMaterial color="#ff5a3c" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />
          <meshStandardMaterial color="#ffe066" emissive="#ffe066" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* cá */}
      <group ref={fishRef} visible={false}>
        <mesh>
          <sphereGeometry args={[0.28, 14, 10]} />
          <meshStandardMaterial color="#c7a24a" roughness={0.5} metalness={0.15} />
        </mesh>
        <mesh position={[-0.34, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.17, 0.3, 10]} />
          <meshStandardMaterial color="#a9852f" roughness={0.6} />
        </mesh>
      </group>

      {/* vòng sóng */}
      <mesh ref={rippleRef} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.42, 0.5, 28]} />
        <meshBasicMaterial color="#dff3ee" transparent opacity={0.3} />
      </mesh>

      <primitive ref={lineRef} object={lineObj} visible={false} />

      <ambientLight intensity={0.55} />
      <directionalLight position={[26, 10, -20]} intensity={1.5} color="#ffe0b8" />
      <hemisphereLight args={["#a8cfc4", "#1d2a26", 0.5]} />
      <Environment resolution={64}>
        <Lightformer intensity={2.2} position={[6, 3, -8]} scale={[10, 10, 1]} color="#ffd9a0" />
        <Lightformer intensity={1.1} position={[-8, 2, 4]} scale={[12, 6, 1]} color="#7fb2a8" />
        <Lightformer intensity={0.7} position={[0, 8, 0]} scale={[14, 14, 1]} color="#cfe6df" />
      </Environment>
      <OrbitControls
        target={[0, 0.6, 0]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={16}
        minPolarAngle={0.55}
        maxPolarAngle={1.42}
      />
    </>
  );
}

export default function Lake3D(props: Lake3DProps) {
  const [ready, setReady] = useState(false);
  return (
    <div
      className="absolute inset-0"
      data-scene-ready={ready ? "true" : undefined}
      onPointerDown={props.onPull}
      onPointerUp={props.onRelease}
      onPointerLeave={props.onRelease}
      onPointerCancel={props.onRelease}
    >
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: true }}
        camera={{ position: [3.2, 3.4, 9.2], fov: 45 }}
        onCreated={() => setReady(true)}
      >
        <Lake {...props} />
      </Canvas>
    </div>
  );
}
