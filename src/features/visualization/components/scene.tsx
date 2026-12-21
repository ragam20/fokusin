import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sparkles } from '@react-three/drei'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Color, Group, MathUtils, MeshBasicMaterial } from 'three'
import { selectAccent, useStore } from '@/app/store'
import type { Props } from './reactor'

type SceneProps = Props & { visible: boolean; fail: () => void }

// The orthographic scene uses the same 500-unit height as the dial.
function Orbit({ status, mode, fail, progress }: SceneProps) {
  const tilt = useRef<Group>(null)
  const rotor = useRef<Group>(null)
  const satellites = useRef<Group>(null)
  const speed = useRef(0)
  const canvas = useThree((s) => s.gl.domElement)
  const height = useThree((s) => s.viewport.height)
  const particles = height < 400 ? 65 : 140
  const accent = useStore(selectAccent)
  const light = useMemo(() => new MeshBasicMaterial({
    color: accent, blending: AdditiveBlending, transparent: true, depthWrite: false,
  }), [])
  const target = useMemo(() => new Color(accent), [accent])
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', fail)
    return () => {
      canvas.removeEventListener('webglcontextlost', fail)
      light.dispose()
    }
  }, [canvas, fail, light])

  useFrame(({ pointer }, delta) => {
    if (!rotor.current || !tilt.current || !satellites.current) return
    const dt = Math.min(delta, 0.06)
    const energy = status === 'running' ? 1 : status === 'paused' ? 0 : 0.38
    const pace = mode === 'focus' ? 1 : mode === 'shortBreak' ? 0.6 : 0.35
    speed.current = MathUtils.damp(speed.current, energy * pace, 5, dt)
    rotor.current.rotation.z += dt * speed.current * 0.14
    satellites.current.rotation.z -= dt * speed.current * 0.32
    const rotation = tilt.current.rotation
    rotation.x = MathUtils.damp(rotation.x, -pointer.y * 0.15, 4, dt)
    rotation.y = MathUtils.damp(rotation.y, pointer.x * 0.15, 4, dt)
    light.color.lerp(target, 1 - Math.exp(-8 * dt))
    light.opacity = 0.38 + speed.current * 0.38 + (1 - progress) * 0.2
  })

  return (
    <group ref={tilt} scale={height / 500}>
      <group ref={rotor}>
        {[0, 1, 2].map((index) => (
          <group key={index} rotation-z={index * Math.PI * 2 / 3}>
            <mesh material={light}>
              <torusGeometry args={[232, 1.1, 6, 64, 0.52]} />
            </mesh>
            <mesh position={[232, 0, 0]} material={light}>
              <octahedronGeometry args={[4]} />
            </mesh>
          </group>
        ))}
        <Sparkles key={particles} count={particles} size={520} scale={[700, 420, 75]}
          speed={status === 'running' ? 0.22 : 0.04} color={target} opacity={0.8} />
      </group>
      <group rotation-z={-0.28}>
        <group rotation-x={1.13}>
          <mesh>
            <torusGeometry args={[315, 0.6, 5, 160]} />
            <meshBasicMaterial color={target} transparent opacity={0.36} />
          </mesh>
          <group ref={satellites}>
            {[0, Math.PI].map((angle) => (
              <group key={angle} rotation-z={angle}>
                <mesh material={light}>
                  <torusGeometry args={[315, 1.3, 6, 56, 0.52]} />
                </mesh>
                <mesh position={[315, 0, 0]}>
                  <sphereGeometry args={[3.2, 12, 8]} />
                  <meshBasicMaterial color="white" />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  )
}

export default function Scene(props: SceneProps) {
  return (
    <Canvas
      className="pointer-events-auto absolute! inset-0 size-full text-accent [&_canvas]:touch-pan-y! [&>div]:touch-pan-y!"
      orthographic
      camera={{ position: [0, 0, 1000], far: 2000 }}
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      frameloop={props.visible ? 'always' : 'never'}
    >
      <Orbit {...props} />
    </Canvas>
  )
}
