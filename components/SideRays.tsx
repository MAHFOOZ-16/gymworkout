"use client";

import { useEffect, useRef, useState } from "react";

type Origin = "top-right" | "top-left" | "bottom-right" | "bottom-left";

type SideRaysProps = {
  speed?: number;
  rayColor1?: string;
  rayColor2?: string;
  intensity?: number;
  spread?: number;
  origin?: Origin;
  tilt?: number;
  saturation?: number;
  blend?: number;
  falloff?: number;
  opacity?: number;
  className?: string;
};

type Rgb = [number, number, number];

type UniformName =
  | "iTime"
  | "iResolution"
  | "iSpeed"
  | "iRayColor1"
  | "iRayColor2"
  | "iIntensity"
  | "iSpread"
  | "iFlipX"
  | "iFlipY"
  | "iTilt"
  | "iSaturation"
  | "iBlend"
  | "iFalloff"
  | "iOpacity";

type UniformLocations = Record<UniformName, WebGLUniformLocation | null>;

type Runtime = {
  animationId: number | null;
  buffer: WebGLBuffer | null;
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  resize: () => void;
  uniforms: UniformLocations;
};

const VERTEX_SHADER = `
attribute vec2 position;

void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform float iTime;
uniform vec2 iResolution;
uniform float iSpeed;
uniform vec3 iRayColor1;
uniform vec3 iRayColor2;
uniform float iIntensity;
uniform float iSpread;
uniform float iFlipX;
uniform float iFlipY;
uniform float iTilt;
uniform float iSaturation;
uniform float iBlend;
uniform float iFalloff;
uniform float iOpacity;

float rayStrength(vec2 raySource, vec2 rayRefDirection, vec2 coord, float seedA, float seedB, float speed) {
  vec2 sourceToCoord = coord - raySource;
  float cosAngle = dot(normalize(sourceToCoord), rayRefDirection);
  return clamp(
    (0.45 + 0.15 * sin(cosAngle * seedA + iTime * speed)) +
    (0.3 + 0.2 * cos(-cosAngle * seedB + iTime * speed)),
    0.0, 1.0) *
    clamp((iResolution.x - length(sourceToCoord)) / iResolution.x, 0.5, 1.0);
}

void main() {
  vec2 fragCoord = gl_FragCoord.xy;
  if (iFlipX > 0.5) fragCoord.x = iResolution.x - fragCoord.x;
  if (iFlipY > 0.5) fragCoord.y = iResolution.y - fragCoord.y;

  vec2 coord = vec2(fragCoord.x, iResolution.y - fragCoord.y);
  vec2 rayPos = vec2(iResolution.x * 1.1, -0.5 * iResolution.y);

  float tiltRad = iTilt * 3.14159265 / 180.0;
  float cs = cos(tiltRad);
  float sn = sin(tiltRad);
  vec2 rel = coord - rayPos;
  vec2 tiltedCoord = vec2(rel.x * cs - rel.y * sn, rel.x * sn + rel.y * cs) + rayPos;

  float halfSpread = iSpread * 0.275;
  vec2 rayRefDir1 = normalize(vec2(cos(0.785398 + halfSpread), sin(0.785398 + halfSpread)));
  vec2 rayRefDir2 = normalize(vec2(cos(0.785398 - halfSpread), sin(0.785398 - halfSpread)));

  vec4 rays1 = vec4(iRayColor1, 1.0) * rayStrength(rayPos, rayRefDir1, tiltedCoord, 36.2214, 21.11349, iSpeed);
  vec4 rays2 = vec4(iRayColor2, 1.0) * rayStrength(rayPos, rayRefDir2, tiltedCoord, 22.3991, 18.0234, iSpeed * 0.2);

  vec4 color = rays1 * (1.0 - iBlend) * 0.9 + rays2 * iBlend * 0.9;

  float distanceToLight = length(fragCoord.xy - vec2(rayPos.x, iResolution.y - rayPos.y)) / iResolution.y;
  float brightness = iIntensity * 0.4 / pow(max(distanceToLight, 0.001), iFalloff);
  color.rgb *= brightness;

  float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
  color.rgb = mix(vec3(gray), color.rgb, iSaturation);

  color.a = max(color.r, max(color.g, color.b)) * iOpacity;
  gl_FragColor = color;
}
`;

const UNIFORM_NAMES: UniformName[] = [
  "iTime",
  "iResolution",
  "iSpeed",
  "iRayColor1",
  "iRayColor2",
  "iIntensity",
  "iSpread",
  "iFlipX",
  "iFlipY",
  "iTilt",
  "iSaturation",
  "iBlend",
  "iFalloff",
  "iOpacity",
];

function hexToRgb(hex: string): Rgb {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return match
    ? [Number.parseInt(match[1], 16) / 255, Number.parseInt(match[2], 16) / 255, Number.parseInt(match[3], 16) / 255]
    : [1, 1, 1];
}

function originToFlip(origin: Origin): [number, number] {
  switch (origin) {
    case "top-left":
      return [1, 0];
    case "bottom-right":
      return [0, 1];
    case "bottom-left":
      return [1, 1];
    case "top-right":
    default:
      return [0, 0];
  }
}

function createShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl: WebGLRenderingContext) {
  const vertex = createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertex || !fragment) return null;

  const program = gl.createProgram();
  if (!program) return null;

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

function getUniformLocations(gl: WebGLRenderingContext, program: WebGLProgram): UniformLocations {
  return UNIFORM_NAMES.reduce((locations, name) => {
    locations[name] = gl.getUniformLocation(program, name);
    return locations;
  }, {} as UniformLocations);
}

function applyProps(
  gl: WebGLRenderingContext,
  uniforms: UniformLocations,
  props: Required<Omit<SideRaysProps, "className">>,
) {
  const [flipX, flipY] = originToFlip(props.origin);
  const color1 = hexToRgb(props.rayColor1);
  const color2 = hexToRgb(props.rayColor2);

  gl.uniform1f(uniforms.iSpeed, props.speed);
  gl.uniform3f(uniforms.iRayColor1, color1[0], color1[1], color1[2]);
  gl.uniform3f(uniforms.iRayColor2, color2[0], color2[1], color2[2]);
  gl.uniform1f(uniforms.iIntensity, props.intensity);
  gl.uniform1f(uniforms.iSpread, props.spread);
  gl.uniform1f(uniforms.iFlipX, flipX);
  gl.uniform1f(uniforms.iFlipY, flipY);
  gl.uniform1f(uniforms.iTilt, props.tilt);
  gl.uniform1f(uniforms.iSaturation, props.saturation);
  gl.uniform1f(uniforms.iBlend, props.blend);
  gl.uniform1f(uniforms.iFalloff, props.falloff);
  gl.uniform1f(uniforms.iOpacity, props.opacity);
}

export default function SideRays({
  speed = 2.5,
  rayColor1 = "#EAB308",
  rayColor2 = "#96c8ff",
  intensity = 2,
  spread = 2,
  origin = "top-right",
  tilt = 0,
  saturation = 1.5,
  blend = 0.75,
  falloff = 1.6,
  opacity = 1,
  className = "",
}: SideRaysProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const runtimeRef = useRef<Runtime | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  const props = {
    speed,
    rayColor1,
    rayColor2,
    intensity,
    spread,
    origin,
    tilt,
    saturation,
    blend,
    falloff,
    opacity,
  };

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const initialize = () => {
      if (disposed || !containerRef.current) return;

      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";

      const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        premultipliedAlpha: true,
        stencil: false,
      });
      const program = gl ? createProgram(gl) : null;
      if (!gl || !program) return;

      const buffer = gl.createBuffer();
      const positionLocation = gl.getAttribLocation(program, "position");
      const uniforms = getUniformLocations(gl, program);

      while (container.firstChild) {
        container.removeChild(container.firstChild);
      }
      container.appendChild(canvas);

      gl.useProgram(program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
      applyProps(gl, uniforms, props);

      const resize = () => {
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.max(1, container.clientWidth);
        const height = Math.max(1, container.clientHeight);
        canvas.width = Math.floor(width * pixelRatio);
        canvas.height = Math.floor(height * pixelRatio);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uniforms.iResolution, canvas.width, canvas.height);
      };

      const render = (time: number) => {
        const runtime = runtimeRef.current;
        if (!runtime) return;
        runtime.gl.clear(runtime.gl.COLOR_BUFFER_BIT);
        runtime.gl.uniform1f(runtime.uniforms.iTime, reducedMotion ? 0 : time * 0.001);
        runtime.gl.drawArrays(runtime.gl.TRIANGLES, 0, 3);
        runtime.animationId = reducedMotion ? null : window.requestAnimationFrame(render);
      };

      const runtime: Runtime = {
        animationId: null,
        buffer,
        canvas,
        gl,
        program,
        resize,
        uniforms,
      };
      runtimeRef.current = runtime;

      window.addEventListener("resize", resize);
      resize();
      render(0);
    };

    const timer = window.setTimeout(initialize, 10);

    return () => {
      disposed = true;
      window.clearTimeout(timer);

      const runtime = runtimeRef.current;
      if (!runtime) return;

      window.removeEventListener("resize", runtime.resize);
      if (runtime.animationId) window.cancelAnimationFrame(runtime.animationId);
      runtime.gl.deleteBuffer(runtime.buffer);
      runtime.gl.deleteProgram(runtime.program);
      if (runtime.canvas.parentNode) runtime.canvas.parentNode.removeChild(runtime.canvas);
      runtimeRef.current = null;
    };
  }, [isVisible]);

  useEffect(() => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    runtime.gl.useProgram(runtime.program);
    applyProps(runtime.gl, runtime.uniforms, props);
  }, [speed, rayColor1, rayColor2, intensity, spread, origin, tilt, saturation, blend, falloff, opacity]);

  return <div ref={containerRef} className={`side-rays-container ${className}`.trim()} aria-hidden="true" />;
}
