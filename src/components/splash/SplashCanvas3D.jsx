import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import {
  buildGalaxyAttributes,
  buildMorphAttributes,
  galaxyFragmentShader,
  galaxyVertexShader,
  morphFragmentShader,
  morphVertexShader,
  waveFragmentShader,
  waveVertexShader,
} from "./splashShaders";

/* ---------- 1. Spiral Galaxy Particle Field ---------- */
function ParticleGalaxy({ count, animRef }) {
  const matRef = useRef(null);

  const { positions, scales, phases, colors } = useMemo(
    () => buildGalaxyAttributes(count),
    [count]
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: {
        value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 1,
      },
      uWarp: { value: 0 },
      uIntroFade: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    matRef.current.uniforms.uIntroFade.value = animRef.current.galaxyFade;
    matRef.current.uniforms.uWarp.value = animRef.current.warp;
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScale"
          count={count}
          array={scales}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aPhase"
          count={count}
          array={phases}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aColor"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={galaxyVertexShader}
        fragmentShader={galaxyFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* ---------- 2. Volumetric Soft Light Rays ---------- */
function SoftLightRays({ animRef }) {
  const groupRef = useRef(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.z += delta * 0.08;
    const s = 0.8 + animRef.current.galaxyFade * 0.35 + animRef.current.portalScale * 0.2;
    groupRef.current.scale.setScalar(s);
  });

  return (
    <group ref={groupRef} position={[0, 0.1, -2.5]}>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} rotation={[0, 0, (i * Math.PI) / 4]}>
          <planeGeometry args={[0.9, 10]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? "#087F75" : "#FF4FA3"}
            transparent
            opacity={0.055}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- 3. Realistic 3D Butterflies with Trails ---------- */
function createButterflyWingGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.18, 0.28, 0.55, 0.36, 0.52, 0.1);
  shape.bezierCurveTo(0.5, -0.06, 0.24, -0.1, 0.08, -0.04);
  shape.bezierCurveTo(0.32, -0.12, 0.38, -0.34, 0.18, -0.36);
  shape.bezierCurveTo(0.05, -0.37, 0.02, -0.16, 0, -0.04);
  return new THREE.ShapeGeometry(shape, 14);
}

function SingleButterfly({ curve, speedOffset, isCameraHero, animRef, wingGeo }) {
  const rootRef = useRef(null);
  const leftWingRef = useRef(null);
  const rightWingRef = useRef(null);
  const trailRef = useRef(null);
  const burstRef = useRef(null);

  const trailPoints = useMemo(() => new Float32Array(24 * 3), []);

  useFrame((state) => {
    const progress = animRef.current.butterflyProgress;
    if (!rootRef.current) return;

    if (progress <= 0.01) {
      rootRef.current.visible = false;
      return;
    }

    const t = Math.min(1, (progress * (1 + speedOffset * 0.25)) % 1.05);
    const point = curve.getPointAt(Math.min(0.999, t));
    const lookTarget = curve.getPointAt(Math.min(0.999, t + 0.015));

    // Camera hero butterfly flies close and bursts into particles
    if (isCameraHero && progress > 0.72) {
      const fadeOut = Math.max(0, 1 - (progress - 0.72) * 4.5);
      rootRef.current.visible = fadeOut > 0.02;
      if (burstRef.current) {
        burstRef.current.visible = true;
        const burstScale = 1 + (progress - 0.72) * 6;
        burstRef.current.scale.setScalar(burstScale);
        burstRef.current.position.copy(point);
      }
    } else {
      rootRef.current.visible = true;
      if (burstRef.current) burstRef.current.visible = false;
    }

    rootRef.current.position.copy(point);
    rootRef.current.lookAt(lookTarget);

    // Natural wing flap
    const elapsed = state.clock.getElapsedTime();
    const flap = Math.sin(elapsed * 14 + speedOffset * 8) * 0.82;
    if (leftWingRef.current && rightWingRef.current) {
      leftWingRef.current.rotation.y = flap;
      rightWingRef.current.rotation.y = -flap;
    }

    // Update glowing trail behind butterfly
    if (trailRef.current) {
      const attr = trailRef.current.geometry.attributes.position;
      for (let i = 23; i > 0; i--) {
        attr.array[i * 3] = attr.array[(i - 1) * 3];
        attr.array[i * 3 + 1] = attr.array[(i - 1) * 3 + 1];
        attr.array[i * 3 + 2] = attr.array[(i - 1) * 3 + 2];
      }
      attr.array[0] = point.x;
      attr.array[1] = point.y;
      attr.array[2] = point.z;
      attr.needsUpdate = true;
    }
  });

  return (
    <>
      <group ref={rootRef} scale={0.42}>
        {/* Body */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.025, 0.28, 4, 8]} />
          <meshStandardMaterial color="#FFB8D8" emissive="#FF4FA3" emissiveIntensity={1.1} />
        </mesh>
        {/* Right Wing */}
        <mesh ref={rightWingRef} geometry={wingGeo}>
          <meshStandardMaterial
            color="#FF4FA3"
            emissive="#FF4FA3"
            emissiveIntensity={1.3}
            metalness={0.45}
            roughness={0.2}
            transparent
            opacity={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Left Wing (mirrored) */}
        <mesh ref={leftWingRef} geometry={wingGeo} scale={[-1, 1, 1]}>
          <meshStandardMaterial
            color="#54E8D2"
            emissive="#087F75"
            emissiveIntensity={1.25}
            metalness={0.45}
            roughness={0.2}
            transparent
            opacity={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Glowing Particle Trail */}
      <points ref={trailRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={24}
            array={trailPoints}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color={isCameraHero ? "#FF4FA3" : "#54E8D2"}
          size={0.075}
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Camera-approach burst */}
      {isCameraHero && (
        <group ref={burstRef} visible={false}>
          <Sparkles count={36} scale={1.2} size={3} color="#FF4FA3" speed={1.5} />
          <Sparkles count={24} scale={1.0} size={2.4} color="#54E8D2" speed={1.2} />
        </group>
      )}
    </>
  );
}

function Butterflies3D({ animRef, isMobile }) {
  const wingGeo = useMemo(() => createButterflyWingGeometry(), []);

  const curves = useMemo(() => {
    return [
      {
        isCameraHero: true,
        speedOffset: 0.1,
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-4.2, -1.2, -2.0),
          new THREE.Vector3(-1.8, 0.9, 0.8),
          new THREE.Vector3(0.4, 0.5, 2.8),
          new THREE.Vector3(0.15, 0.25, 5.1),
        ]),
      },
      {
        isCameraHero: false,
        speedOffset: 0.35,
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(4.2, 1.4, -1.5),
          new THREE.Vector3(1.9, 1.7, 1.2),
          new THREE.Vector3(-1.5, 1.2, 1.8),
          new THREE.Vector3(-3.2, -0.4, 0.2),
        ]),
      },
      {
        isCameraHero: false,
        speedOffset: 0.55,
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-3.5, 2.0, -1.0),
          new THREE.Vector3(-0.6, -1.1, 1.5),
          new THREE.Vector3(2.2, -0.8, 1.4),
          new THREE.Vector3(3.4, 1.2, -0.5),
        ]),
      },
      {
        isCameraHero: false,
        speedOffset: 0.8,
        curve: new THREE.CatmullRomCurve3([
          new THREE.Vector3(2.6, -2.0, -1.2),
          new THREE.Vector3(1.6, 0.5, 2.1),
          new THREE.Vector3(-0.9, 1.6, 1.6),
          new THREE.Vector3(-2.8, 0.8, -1.0),
        ]),
      },
    ];
  }, []);

  const activeCurves = isMobile ? curves.slice(0, 2) : curves;

  return (
    <group>
      {activeCurves.map((c, idx) => (
        <SingleButterfly
          key={idx}
          curve={c.curve}
          speedOffset={c.speedOffset}
          isCameraHero={c.isCameraHero}
          animRef={animRef}
          wingGeo={wingGeo}
        />
      ))}
    </group>
  );
}

/* ---------- 4. 3D Blooming Flowers -> Particle Dissolve ---------- */
function createPetalGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.18, 0.18, 0.22, 0.52, 0, 0.72);
  shape.bezierCurveTo(-0.22, 0.52, -0.18, 0.18, 0, 0);
  return new THREE.ShapeGeometry(shape, 12);
}

function FlowerCluster({ position, animRef, petalGeo, phase }) {
  const groupRef = useRef(null);
  const petalsRef = useRef([]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const bloom = animRef.current.flowerBloom;
    const dissolve = animRef.current.flowerDissolve;

    const scale = bloom * (1 - dissolve * 0.92);
    groupRef.current.visible = scale > 0.02;
    groupRef.current.scale.setScalar(scale * 0.75);

    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.z = t * 0.25 + phase;
    groupRef.current.position.y = position[1] + Math.sin(t + phase) * 0.12;

    // Natural 3D petal unfolding + inward spiral during dissolve
    petalsRef.current.forEach((p, idx) => {
      if (!p) return;
      p.rotation.x = 1.2 - bloom * 0.85 + dissolve * 0.45;
      p.position.z = dissolve * (0.2 + idx * 0.04);
    });
  });

  return (
    <group ref={groupRef} position={position}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
          <mesh
            ref={(el) => {
              petalsRef.current[i] = el;
            }}
            geometry={petalGeo}
          >
            <meshStandardMaterial
              color={i % 2 === 0 ? "#FF4FA3" : "#FFB8D8"}
              emissive="#FF4FA3"
              emissiveIntensity={0.9}
              roughness={0.25}
              transparent
              opacity={0.86}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
      <mesh>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#54E8D2" emissive="#54E8D2" emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}

function BloomingFlowers3D({ animRef }) {
  const petalGeo = useMemo(() => createPetalGeometry(), []);

  return (
    <group>
      <FlowerCluster position={[-2.6, -0.7, 0.3]} animRef={animRef} petalGeo={petalGeo} phase={0} />
      <FlowerCluster position={[2.6, 0.65, 0.2]} animRef={animRef} petalGeo={petalGeo} phase={1.7} />
      <FlowerCluster position={[0.1, -1.45, 0.8]} animRef={animRef} petalGeo={petalGeo} phase={3.1} />
    </group>
  );
}

/* ---------- 5. Particle-Morphed IS Logo + Emerald Sphere + Orbital Rings ---------- */
function ISLogoAssembly({ morphCount, animRef, isMobile }) {
  const morphMatRef = useRef(null);
  const sphereGroupRef = useRef(null);
  const sphereRef = useRef(null);
  const ringPinkRef = useRef(null);
  const ringCyanRef = useRef(null);

  const { startPositions, targetPositions, colors, phases } = useMemo(
    () => buildMorphAttributes(morphCount),
    [morphCount]
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uScatter: { value: 0 },
      uOpacity: { value: 0 },
      uPixelRatio: {
        value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 1,
      },
    }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (morphMatRef.current) {
      morphMatRef.current.uniforms.uTime.value = t;
      morphMatRef.current.uniforms.uMorph.value = animRef.current.logoMorph;
      morphMatRef.current.uniforms.uScatter.value = animRef.current.warp;
      morphMatRef.current.uniforms.uOpacity.value = animRef.current.logoOpacity;
    }

    if (sphereGroupRef.current) {
      const s = animRef.current.sphereScale * animRef.current.portalScale;
      sphereGroupRef.current.scale.setScalar(Math.max(0.001, s));
      sphereGroupRef.current.visible = s > 0.01;
    }

    if (sphereRef.current) {
      sphereRef.current.rotation.y += delta * 0.3;
    }
    if (ringPinkRef.current) {
      ringPinkRef.current.rotation.z += delta * 0.72;
      ringPinkRef.current.rotation.x = 1.08 + Math.sin(t * 0.65) * 0.16;
    }
    if (ringCyanRef.current) {
      ringCyanRef.current.rotation.z -= delta * 0.56;
      ringCyanRef.current.rotation.y = 0.85 + Math.cos(t * 0.55) * 0.18;
    }
  });

  return (
    <group position={[0, 0.25, 0]}>
      {/* Particle-morphing IS monogram */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={morphCount}
            array={startPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aTarget"
            count={morphCount}
            array={targetPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aColor"
            count={morphCount}
            array={colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aPhase"
            count={morphCount}
            array={phases}
            itemSize={1}
          />
        </bufferGeometry>
        <shaderMaterial
          ref={morphMatRef}
          vertexShader={morphVertexShader}
          fragmentShader={morphFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Reflective Emerald Glass Sphere + Dual Neon Orbital Rings */}
      <group ref={sphereGroupRef}>
        <mesh ref={sphereRef}>
          <sphereGeometry args={[1.65, isMobile ? 32 : 56, isMobile ? 32 : 56]} />
          <meshPhysicalMaterial
            color="#063B32"
            emissive="#087F75"
            emissiveIntensity={0.42}
            roughness={0.1}
            metalness={0.22}
            transmission={isMobile ? 0.35 : 0.68}
            thickness={1.5}
            clearcoat={1}
            clearcoatRoughness={0.06}
            transparent
            opacity={0.72}
          />
        </mesh>

        {/* Inner Emerald Geometric Lattice */}
        <mesh scale={1.67}>
          <icosahedronGeometry args={[1, 2]} />
          <meshBasicMaterial color="#54E8D2" wireframe transparent opacity={0.09} />
        </mesh>

        {/* Neon Pink Orbital Ring */}
        <mesh ref={ringPinkRef} rotation={[1.08, 0.4, 0]}>
          <torusGeometry args={[2.22, 0.036, 18, 110]} />
          <meshStandardMaterial
            color="#FF4FA3"
            emissive="#FF4FA3"
            emissiveIntensity={1.8}
            roughness={0.15}
          />
        </mesh>

        {/* Cyan-Emerald Orbital Ring */}
        <mesh ref={ringCyanRef} rotation={[-0.9, 0.65, 0.2]}>
          <torusGeometry args={[2.52, 0.028, 18, 110]} />
          <meshStandardMaterial
            color="#54E8D2"
            emissive="#54E8D2"
            emissiveIntensity={1.6}
            roughness={0.15}
          />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- 6. Dual Energy Wave Collision ---------- */
function EnergyWaves({ animRef }) {
  const emeraldMatRef = useRef(null);
  const pinkMatRef = useRef(null);

  const emeraldUniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uColorInner: { value: new THREE.Color("#54E8D2") },
      uColorOuter: { value: new THREE.Color("#087F75") },
    }),
    []
  );

  const pinkUniforms = useMemo(
    () => ({
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uColorInner: { value: new THREE.Color("#FFB8D8") },
      uColorOuter: { value: new THREE.Color("#FF4FA3") },
    }),
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (emeraldMatRef.current) {
      emeraldMatRef.current.uniforms.uProgress.value = animRef.current.waveProgress;
      emeraldMatRef.current.uniforms.uTime.value = t;
    }
    if (pinkMatRef.current) {
      pinkMatRef.current.uniforms.uProgress.value = Math.max(
        0,
        animRef.current.waveProgress - 0.1
      );
      pinkMatRef.current.uniforms.uTime.value = t;
    }
  });

  return (
    <group position={[0, 0.25, -0.2]}>
      <mesh>
        <planeGeometry args={[9, 9]} />
        <shaderMaterial
          ref={emeraldMatRef}
          vertexShader={waveVertexShader}
          fragmentShader={waveFragmentShader}
          uniforms={emeraldUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh rotation={[0.45, 0.3, 0]}>
        <planeGeometry args={[8.5, 8.5]} />
        <shaderMaterial
          ref={pinkMatRef}
          vertexShader={waveVertexShader}
          fragmentShader={waveFragmentShader}
          uniforms={pinkUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/* ---------- 7. Reflective 3D Platform ---------- */
function ReflectivePlatform({ isMobile }) {
  return (
    <group position={[0, -2.05, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.4, 64]} />
        {isMobile ? (
          <meshStandardMaterial color="#031B19" metalness={0.85} roughness={0.22} />
        ) : (
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={32}
            roughness={0.35}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#031B19"
            metalness={0.75}
          />
        )}
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <torusGeometry args={[3.15, 0.024, 16, 100]} />
        <meshStandardMaterial color="#FF4FA3" emissive="#FF4FA3" emissiveIntensity={1.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <torusGeometry args={[2.3, 0.018, 16, 100]} />
        <meshStandardMaterial color="#54E8D2" emissive="#54E8D2" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

/* ---------- 8. Cinematic Camera Rig ---------- */
function CameraRig({ animRef }) {
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const camZ = animRef.current.cameraZ;
    const shake = animRef.current.cameraShake;

    state.camera.position.x =
      Math.sin(t * 0.45) * 0.28 + (Math.random() - 0.5) * shake;
    state.camera.position.y =
      0.22 + Math.cos(t * 0.35) * 0.14 + (Math.random() - 0.5) * shake;
    state.camera.position.z = camZ;
    state.camera.lookAt(0, 0.2, 0);
  });

  return null;
}

export default function SplashCanvas3D({ animRef, isMobile, onCanvasCreated }) {
  const galaxyCount = isMobile ? 900 : 2400;
  const morphCount = isMobile ? 650 : 1500;

  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0.22, 6.8], fov: 46 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      onCreated={onCanvasCreated}
    >
      <ambientLight intensity={0.6} />
      <pointLight position={[4, 4, 5]} color="#FF4FA3" intensity={5} />
      <pointLight position={[-4, -2, 5]} color="#54E8D2" intensity={5} />
      <spotLight position={[0, 6, 3]} color="#FFB8D8" intensity={3.2} angle={0.65} />

      <Suspense fallback={null}>
        <CameraRig animRef={animRef} />
        <ParticleGalaxy count={galaxyCount} animRef={animRef} />
        <SoftLightRays animRef={animRef} />
        <Butterflies3D animRef={animRef} isMobile={isMobile} />
        <BloomingFlowers3D animRef={animRef} />
        <ISLogoAssembly
          morphCount={morphCount}
          animRef={animRef}
          isMobile={isMobile}
        />
        <EnergyWaves animRef={animRef} />
        <ReflectivePlatform isMobile={isMobile} />
      </Suspense>
    </Canvas>
  );
}
