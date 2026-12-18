import { useEffect, useRef } from 'react'
import { Camera, Mesh, PlaneGeometry, ShaderMaterial, Vector2, WebGLRenderer } from 'three'
import type { TimerState } from '@/features/timer/utils/engine'
import common from './nebula-common.glsl?raw'
import butterfly from './butterfly.glsl?raw'
import bloom from './nebula.glsl?raw'
import crescent from './crescent.glsl?raw'

const shaders = { nebula: bloom, crescent, butterfly }

type Props = Pick<TimerState, 'status' | 'mode'> & { pulse: number; variant: keyof typeof shaders }

export default function Nebula({ status, mode, pulse, variant }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const launch = useRef(0)
  const timer = useRef({ status, mode, pulse })

  useEffect(() => {
    if (status === 'running' && timer.current.status !== status) launch.current = Date.now()
    timer.current = { status, mode, pulse }
  }, [status, mode, pulse])

  useEffect(() => {
    const surface = canvas.current!
    const context = surface.getContext('webgl2', { alpha: true, antialias: false })
    if (!context) {
      surface.hidden = true
      return
    }

    const renderer = new WebGLRenderer({ canvas: surface, context, alpha: true })
    const uniforms = {
      aspect: { value: 1 }, mobile: { value: 0 }, time: { value: 0 },
      breaks: { value: new Vector2() }, flash: { value: 0 }, wave: { value: 0 },
    }
    const material = new ShaderMaterial({
      uniforms,
      fragmentShader: common + shaders[variant],
      vertexShader: `
        varying vec2 coord;
        void main() {
          coord = uv;
          gl_Position = vec4(position.xy, 0., 1.);
        }
      `,
    })
    const quad = new Mesh(new PlaneGeometry(2, 2), material)
    const camera = new Camera()
    const resize = new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = surface
      if (!width || !height) return
      const scale = Math.min(devicePixelRatio, 1.5, Math.sqrt(1400000 / (width * height)))
      renderer.setSize(width * scale, height * scale, false)
      uniforms.aspect.value = width / height
      uniforms.mobile.value = width <= 900 ? 1 : 0
    })
    resize.observe(surface)

    let last = 0
    let frame = 0
    let visible = false
    function draw(now: number) {
      frame = requestAnimationFrame(draw)
      if (now - last < 1000 / 30) return
      const { status, mode, pulse } = timer.current
      const speed = status === 'running' ? .85 : status === 'paused' ? .07 : .32
      const delta = Math.min(.1, (now - last) / 1000)
      uniforms.time.value += delta * speed
      const tint = uniforms.breaks.value
      const blend = 1 - Math.exp(-delta * 3)
      tint.x += (Number(mode === 'shortBreak') - tint.x) * blend
      tint.y += (Number(mode === 'longBreak') - tint.y) * blend
      last = now
      const stamp = Date.now()
      uniforms.flash.value = Math.max(0, 1 - (stamp - launch.current) / 1350)
      uniforms.wave.value = Math.min(1, Math.max(0, (stamp - pulse) / 2000))
      renderer.render(quad, camera)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden && !context.isContextLost()) frame = requestAnimationFrame(draw)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(surface)
    surface.addEventListener('webglcontextlost', sync)
    surface.addEventListener('webglcontextrestored', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
      surface.removeEventListener('webglcontextlost', sync)
      surface.removeEventListener('webglcontextrestored', sync)
      observer.disconnect()
      resize.disconnect()
      material.dispose()
      quad.geometry.dispose()
      renderer.dispose()
    }
  }, [variant])

  return <canvas ref={canvas} className="absolute inset-0 size-full" />
}
