import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

const FLOORS = 5
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (t) => t * t * (3 - 2 * t)

/* ---------- One floor ---------- */
function Floor({ index, setRef }) {
  return (
    <group ref={(el) => setRef(el, index)} position={[0, index * 1.1, 0]}>
      {/* slab */}
      <mesh position={[0, 0.075, 0]}>
        <boxGeometry args={[6, 0.15, 3]} />
        <meshStandardMaterial color="#f4f1e8" roughness={0.6} />
      </mesh>
      {/* body */}
      <mesh position={[0, 0.65, -0.1]}>
        <boxGeometry args={[5.6, 0.95, 2.6]} />
        <meshStandardMaterial color="#e6e0d2" roughness={0.8} />
      </mesh>
      {/* glass strip */}
      <mesh position={[0.4, 0.65, 1.22]}>
        <boxGeometry args={[3.6, 0.55, 0.05]} />
        <meshStandardMaterial color="#8cc3d9" metalness={0.7} roughness={0.15} />
      </mesh>
      {/* wood accent */}
      <mesh position={[-2, 0.62, 1.3]}>
        <boxGeometry args={[1.3, 0.95, 0.25]} />
        <meshStandardMaterial color="#7a5238" roughness={0.7} />
      </mesh>
      {/* balcony rail */}
      <mesh position={[2.3, 0.4, 1.45]}>
        <boxGeometry args={[1.2, 0.4, 0.04]} />
        <meshStandardMaterial color="#b9e0ee" transparent opacity={0.55} metalness={0.5} />
      </mesh>
    </group>
  )
}

/* ---------- Building + ground + trees ---------- */
function Building({ progress }) {
  const group = useRef()
  const floors = useRef([])
  const roof = useRef()
  const { size } = useThree()

  const trees = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2
        const r = 5 + (i % 3) * 0.8
        return { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.6 + (i % 4) * 0.15 }
      }),
    []
  )

  useFrame(() => {
    const p = progress.current
    const desktop = size.width > 1024
    group.current.position.x = THREE.MathUtils.lerp(group.current.position.x, desktop ? 2.4 : 0, 0.08)
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, -0.7 + p * 1.5, 0.08)

    floors.current.forEach((f, i) => {
      if (!f) return
      const t = smooth(clamp((p - i * 0.07) / 0.14))
      f.scale.y = Math.max(t, 0.001)
      f.visible = t > 0.001
    })
    if (roof.current) {
      const t = smooth(clamp((p - 0.4) / 0.12))
      roof.current.scale.setScalar(Math.max(t, 0.001))
    }
  })

  return (
    <group ref={group}>
      {Array.from({ length: FLOORS }).map((_, i) => (
        <Floor key={i} index={i} setRef={(el, idx) => (floors.current[idx] = el)} />
      ))}

      {/* roof pergola */}
      <group ref={roof} position={[0, FLOORS * 1.1 + 0.05, 0]}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[4, 0.08, 2.2]} />
          <meshStandardMaterial color="#7a5238" />
        </mesh>
        {[-1.8, 1.8].map((x) => (
          <mesh key={x} position={[x, 0.2, 0]}>
            <boxGeometry args={[0.08, 0.4, 2.2]} />
            <meshStandardMaterial color="#5a3b28" />
          </mesh>
        ))}
      </group>

      {/* lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[9, 64]} />
        <meshStandardMaterial color="#2f7d3b" roughness={1} />
      </mesh>

      {/* trees */}
      {trees.map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]} scale={t.s}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 0.8, 8]} />
            <meshStandardMaterial color="#5a3b28" />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <icosahedronGeometry args={[0.6, 1]} />
            <meshStandardMaterial color={i % 2 ? '#3f9a4d' : '#2f7d3b'} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------- Floating leaves ---------- */
function Leaves({ count = 60 }) {
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: (Math.random() - 0.5) * 18,
        y: Math.random() * 12,
        z: (Math.random() - 0.5) * 12,
        speed: 0.15 + Math.random() * 0.3,
        rot: Math.random() * 6,
        sway: Math.random() * 2,
      })),
    [count]
  )

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    seeds.forEach((s, i) => {
      const y = 12 - ((s.y + t * s.speed) % 12)
      dummy.position.set(s.x + Math.sin(t * 0.6 + s.sway) * 0.6, y, s.z)
      dummy.rotation.set(t * 0.5 + s.rot, t * 0.7 + s.rot, t * 0.3)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[null, null, count]}>
      <planeGeometry args={[0.2, 0.34]} />
      <meshStandardMaterial color="#4cae5c" side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

/* ---------- Camera path + lights ---------- */
function Rig({ progress }) {
  const { camera } = useThree()
  const light = useRef()
  const look = useRef(new THREE.Vector3())
  const warm = useMemo(() => new THREE.Color('#ffd9a0'), [])
  const day = useMemo(() => new THREE.Color('#ffffff'), [])

  useFrame(() => {
    const p = progress.current
    // camera: low-left -> front -> high aerial
    const tx = THREE.MathUtils.lerp(-6, 1, smooth(clamp(p / 0.5))) + (p > 0.5 ? (p - 0.5) * -6 : 0)
    const ty = THREE.MathUtils.lerp(2.2, 4, smooth(clamp(p / 0.5))) + (p > 0.5 ? (p - 0.5) * 14 : 0)
    const tz = 11 - p * 3
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, tx, 0.07)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, ty, 0.07)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, tz, 0.07)
    look.current.lerp(new THREE.Vector3(1.2, 2.5 + p * 1.2, 0), 0.08)
    camera.lookAt(look.current)

    if (light.current) light.current.color.lerpColors(day, warm, clamp((p - 0.7) / 0.3))
  })

  return <directionalLight ref={light} position={[6, 10, 6]} intensity={2} />
}

export default function HeroScene({ progress }) {
  return (
    <Canvas
      className="!absolute inset-0"
      camera={{ position: [-6, 2.2, 11], fov: 42 }}
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true }}
    >
      <hemisphereLight args={['#bfe6ff', '#2f7d3b', 0.9]} />
      <Rig progress={progress} />
      <Building progress={progress} />
      <Leaves />
    </Canvas>
  )
}