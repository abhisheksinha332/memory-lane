import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles, Stars } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(_error: Error, _info: ErrorInfo) { /* CSS sky remains visible as a fallback. */ }
  render() { return this.state.failed ? null : this.props.children }
}

function Moon() {
  return (
    <Float speed={0.55} rotationIntensity={0.04} floatIntensity={0.22}>
      <group position={[7, 4.5, -7]} scale={0.78}>
        <mesh>
          <sphereGeometry args={[1.55, 48, 48]} />
          <meshStandardMaterial color="#fae8e1" emissive="#e5b9c4" emissiveIntensity={0.55} roughness={0.82} />
        </mesh>
        <mesh scale={1.12}>
          <sphereGeometry args={[1.55, 32, 32]} />
          <meshBasicMaterial color="#ff9ec8" transparent opacity={0.075} />
        </mesh>
        <mesh rotation={[0.5, 0.2, -0.3]}>
          <torusGeometry args={[1.95, 0.012, 8, 100]} />
          <meshBasicMaterial color="#f3c3a0" transparent opacity={0.6} />
        </mesh>
      </group>
    </Float>
  )
}

function SoftCloud({ position, tint }: { position: [number, number, number], tint: string }) {
  const puffs: [number, number, number, number][] = [
    [-1.15, 0, 0, 0.72], [-0.5, 0.2, 0, 0.9], [0.15, 0.08, 0, 0.75], [0.82, 0.1, 0, 0.58],
  ]
  return <group position={position}>
    {puffs.map(([x, y, z, size], index) => <mesh key={index} position={[x, y, z]} scale={[size, size * 0.48, size * 0.42]}>
      <sphereGeometry args={[1, 16, 12]} />
      <meshBasicMaterial color={tint} transparent opacity={0.12} depthWrite={false} />
    </mesh>)}
  </group>
}

function CameraDrift() {
  useFrame(({ camera, clock }) => {
    camera.position.x = Math.sin(clock.elapsedTime * 0.08) * 0.16
    camera.position.y = Math.cos(clock.elapsedTime * 0.06) * 0.1
    camera.lookAt(0, 0, 0)
  })
  return null
}

function Sky({ compact, showMoon }: { compact: boolean, showMoon: boolean }) {
  return (
    <>
      <color attach="background" args={['#0b1026']} />
      <fog attach="fog" args={['#0b1026', 12, 36]} />
      <ambientLight intensity={0.72} />
      <pointLight position={[4, 3, 1]} color="#ffb9d6" intensity={30} distance={18} />
      <pointLight position={[-5, -3, -2]} color="#9b83ff" intensity={12} distance={20} />
      <CameraDrift />
      <Stars radius={70} depth={40} count={compact ? 520 : 1250} factor={2.1} saturation={0.32} fade speed={0.32} />
      <Sparkles count={compact ? 30 : 70} scale={[20, 12, 12]} size={2.3} speed={0.18} opacity={0.42} color="#ffd88a" />
      {showMoon && <Moon />}
      <Float speed={0.42} rotationIntensity={0.1} floatIntensity={0.18}><SoftCloud position={[-7, -3.7, -8]} tint="#765788" /></Float>
      <Float speed={0.35} rotationIntensity={0.08} floatIntensity={0.15}><SoftCloud position={[7.5, -4.3, -9]} tint="#59466f" /></Float>
    </>
  )
}

export function NightSky({ showMoon, staticMode }: { showMoon: boolean, staticMode?: boolean }) {
  const reducedMotion = useReducedMotion()
  const compact = typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches
  return (
    <div className="sky-layer" aria-hidden="true">
      <div className="sky-css-fallback" />
      <SceneBoundary>
        <Canvas camera={{ position: [0, 0, 12], fov: 48 }} dpr={compact ? [1, 1.1] : [1, 1.35]} frameloop={reducedMotion || staticMode ? 'demand' : 'always'} gl={{ alpha: false, antialias: false }}>
          <Sky compact={compact} showMoon={showMoon} />
        </Canvas>
      </SceneBoundary>
    </div>
  )
}
