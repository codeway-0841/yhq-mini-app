import { useEffect, useRef } from 'react'
import type { FoilMaterialPreset } from '../config/achievement-foil'

interface BadgeFoilShaderProps {
  badgeUrl: string
  preset: FoilMaterialPreset
  unlocked: boolean
  /** Jonli 3D burilish burchaklari (gradusda) — re-rendersiz 60fps ref */
  rotRef: React.MutableRefObject<{ x: number; y: number }>
  onReady?: () => void
  onFallback?: () => void
}

function hexToRgb01(hex: string): [number, number, number] {
  let c = hex.replace('#', '')
  if (c.length === 3) c = c.split('').map((x) => x + x).join('')
  const n = parseInt(c, 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

/**
 * Procreate 3D Gold Foil (Metallic: 100%, Roughness: 0–10%) PBR Fragment Shader.
 * Asl nishon rasmining shaffof silueti va ranglarini 100% saqlagan holda:
 *  - Sobel yordamida nishonning bo'rtma qirralari (normal map) hisoblanadi
 *  - Yorug' / metallik hududlarga GGX specular + Fresnel + anizotropik jilo beriladi
 *  - Mat (qoramtir) joylar sokin qoladi — haqiqiy zarqog'oz kontrasti hosil bo'ladi
 */
const FRAG_SRC = `
precision mediump float;
varying vec2 vUv;

uniform sampler2D uTex;
uniform vec2 uTexel;
uniform vec2 uTilt;          // (rotY_norm, rotX_norm) in [-1..1]
uniform vec3 uFoilColor;     // #D4AF37 (yoki tier metall rangi)
uniform vec3 uFoilHighlight; // #FFF6C8
uniform vec3 uFoilDark;      // #7A5B14
uniform float uRoughness;    // 0.06..0.14
uniform float uIridescence;  // mythic uchun
uniform float uUnlocked;

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

void main() {
  vec4 base = texture2D(uTex, vUv);
  if (base.a < 0.02) discard;

  // Qulflangan holat: sokin monoxrom mat
  if (uUnlocked < 0.5) {
    float g = luma(base.rgb) * 0.85;
    gl_FragColor = vec4(vec3(g), base.a * 0.42);
    return;
  }

  // 1) Nishon bo'rtmalaridan Sobel normal xaritasi
  float hL = luma(texture2D(uTex, vUv - vec2(uTexel.x, 0.0)).rgb);
  float hR = luma(texture2D(uTex, vUv + vec2(uTexel.x, 0.0)).rgb);
  float hU = luma(texture2D(uTex, vUv - vec2(0.0, uTexel.y)).rgb);
  float hD = luma(texture2D(uTex, vUv + vec2(0.0, uTexel.y)).rgb);
  float dx = (hR - hL) * 2.4;
  float dy = (hD - hU) * 2.4;
  vec3 N = normalize(vec3(-dx, -dy, 1.0));

  // 2) Karta 3D qiyshayishiga bog'liq ko'rish va yorug'lik vektorlari
  vec3 V = normalize(vec3(uTilt.x * 0.85, -uTilt.y * 0.75, 1.0));
  vec3 L1 = normalize(vec3(-0.55 - uTilt.x * 1.35, 0.65 + uTilt.y * 1.15, 1.15));
  vec3 L2 = normalize(vec3(0.75 - uTilt.x * 0.9, -0.45 + uTilt.y * 0.8, 0.95));

  // 3) Per-pixel metallik maska: yorug' va bo'rtma qirralar yuqori metallik,
  //    to'q mat joylar sokin qoladi (Procreate mat+foil kontrasti)
  float lum = luma(base.rgb);
  float edgeStrength = clamp(length(vec2(dx, dy)) * 1.4, 0.0, 1.0);
  float metallicMask = clamp(smoothstep(0.24, 0.78, lum) * 0.75 + edgeStrength * 0.55, 0.0, 1.0);

  // 4) GGX-uslubidagi keskin specular jilo (Roughness 0.06–0.14)
  float shininess = mix(42.0, 18.0, clamp(uRoughness * 5.0, 0.0, 1.0));
  vec3 H1 = normalize(L1 + V);
  vec3 H2 = normalize(L2 + V);
  float spec1 = pow(max(dot(N, H1), 0.0), shininess);
  float spec2 = pow(max(dot(N, H2), 0.0), shininess * 0.65);

  // 5) Nishon ustidan o'tuvchi anizotropik zarqog'oz chizig'i (tilt bilan siljiydi)
  float diag = (vUv.x * 0.82 + vUv.y * 0.48) - (0.65 + uTilt.x * 0.55 - uTilt.y * 0.35);
  float foilBand = exp(-diag * diag * 38.0);
  float fineGlint = exp(-diag * diag * 180.0);

  // Qiyshayish kuchayganda yaltirash keskinroq yonadi (Procreate 3D effekti)
  float tiltEnergy = clamp(length(uTilt) * 1.35, 0.18, 1.0);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);

  // 6) Yakuniy metallik rang qo'shilishi
  vec3 foilTint = mix(uFoilColor, uFoilHighlight, clamp(spec1 * 1.2 + fineGlint, 0.0, 1.0));
  if (uIridescence > 0.05) {
    float phase = (vUv.x * 3.5 + vUv.y * 2.0 + uTilt.x * 4.5);
    vec3 irid = 0.5 + 0.5 * cos(phase + vec3(0.0, 2.1, 4.2));
    foilTint = mix(foilTint, irid * 1.15, uIridescence * 0.45 * (foilBand + fresnel));
  }

  // Qiyshaymagan burchakda bir oz chuqurroq metallik kontrast, yorug'likda yorqin jilo
  vec3 color = base.rgb;
  color = mix(color, color * mix(vec3(0.92), uFoilDark + 0.55, 0.25), metallicMask * (1.0 - tiltEnergy) * 0.22);

  float totalSpec = (spec1 * 0.85 + spec2 * 0.32 + foilBand * 0.55 * tiltEnergy + fineGlint * 0.65 * tiltEnergy) * metallicMask;
  color += foilTint * totalSpec * 0.92;
  color += uFoilHighlight * fresnel * metallicMask * 0.24 * tiltEnergy;

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), base.a);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type)
  if (!sh) return null
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh)
    return null
  }
  return sh
}

export default function BadgeFoilShader({
  badgeUrl,
  preset,
  unlocked,
  rotRef,
  onReady,
  onFallback,
}: BadgeFoilShaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let gl: WebGLRenderingContext | null = null
    try {
      gl = canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: false,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      gl = null
    }

    if (!gl) {
      onFallback?.()
      return
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs)
      if (fs) gl.deleteShader(fs)
      onFallback?.()
      return
    }

    const program = gl.createProgram()
    if (!program) {
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      onFallback?.()
      return
    }

    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      onFallback?.()
      return
    }

    gl.useProgram(program)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    )
    const aPos = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uTex = gl.getUniformLocation(program, 'uTex')
    const uTexel = gl.getUniformLocation(program, 'uTexel')
    const uTilt = gl.getUniformLocation(program, 'uTilt')
    const uFoilColor = gl.getUniformLocation(program, 'uFoilColor')
    const uFoilHighlight = gl.getUniformLocation(program, 'uFoilHighlight')
    const uFoilDark = gl.getUniformLocation(program, 'uFoilDark')
    const uRoughness = gl.getUniformLocation(program, 'uRoughness')
    const uIridescence = gl.getUniformLocation(program, 'uIridescence')
    const uUnlocked = gl.getUniformLocation(program, 'uUnlocked')

    const foilRgb = hexToRgb01(preset.foilHex)
    const hiRgb = hexToRgb01(preset.foilHighlightHex)
    const darkRgb = hexToRgb01(preset.foilDarkHex)

    gl.uniform3fv(uFoilColor, foilRgb)
    gl.uniform3fv(uFoilHighlight, hiRgb)
    gl.uniform3fv(uFoilDark, darkRgb)
    gl.uniform1f(uRoughness, preset.roughness)
    gl.uniform1f(uIridescence, preset.iridescence)
    gl.uniform1f(uUnlocked, unlocked ? 1.0 : 0.0)

    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(0, 0, 0, 0)

    let disposed = false
    let texReady = false
    let rafId = 0

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const sizeW = Math.round((canvas.clientWidth || 216) * dpr)
    const sizeH = Math.round((canvas.clientHeight || 224) * dpr)
    canvas.width = sizeW
    canvas.height = sizeH
    gl.viewport(0, 0, sizeW, sizeH)

    const renderFrame = () => {
      if (disposed || !gl) return
      rafId = requestAnimationFrame(renderFrame)
      if (!texReady || document.hidden) return

      const rx = rotRef.current.x / 22
      const ry = rotRef.current.y / 32
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform2f(uTilt, ry, rx)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (disposed || !gl) return
      try {
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
        gl.uniform1i(uTex, 0)
        gl.uniform2f(uTexel, 1 / Math.max(1, img.naturalWidth), 1 / Math.max(1, img.naturalHeight))
        texReady = true
        onReady?.()
        rafId = requestAnimationFrame(renderFrame)
      } catch {
        // Cross-origin CORS cheklovi bo'lsa toza <img> fallbackga o'tamiz
        onFallback?.()
      }
    }
    img.onerror = () => {
      if (!disposed) onFallback?.()
    }
    img.src = badgeUrl

    return () => {
      disposed = true
      cancelAnimationFrame(rafId)
      if (gl) {
        gl.deleteTexture(texture)
        gl.deleteBuffer(buf)
        gl.deleteProgram(program)
        gl.deleteShader(vs)
        gl.deleteShader(fs)
      }
    }
  }, [badgeUrl, preset, unlocked, rotRef, onReady, onFallback])

  return <canvas ref={canvasRef} className="w-full h-full object-contain pointer-events-none select-none" />
}
