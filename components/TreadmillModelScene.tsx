"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type TreadmillModelSceneProps = {
  modelUrl?: string | null;
  speed: string;
  incline: string;
};

export function TreadmillModelScene({ modelUrl, speed, incline }: TreadmillModelSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState(modelUrl ? "Loading rigged athlete..." : "Rigged athlete optional");
  const speedValue = getRangeAverage(speed, 5.5);
  const inclineValue = getRangeAverage(incline, 9);
  const cadence = Math.round(92 + speedValue * 4);
  const climbRate = Math.max(1, Math.round((speedValue * 1000 * (inclineValue / 100)) / 60));
  const gradeLabel = `${inclineValue.toFixed(1)}% deck`;
  const speedLabel = `${speedValue.toFixed(1)} km/h`;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#07080c");

    const camera = new THREE.PerspectiveCamera(34, mount.clientWidth / mount.clientHeight, 0.1, 60);
    camera.position.set(4.2, 2.35, 3.6);
    camera.lookAt(0, 0.72, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight("#ffffff", "#111318", 1.65));
    const key = new THREE.DirectionalLight("#ffffff", 2.2);
    key.position.set(-3, 5, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight("#9fb5ff", 1.4);
    rim.position.set(4, 2, -3);
    scene.add(rim);

    const treadmill = new THREE.Group();
    treadmill.rotation.x = THREE.MathUtils.degToRad(-inclineValue * 0.58);
    scene.add(treadmill);

    const beltTexture = makeBeltTexture();
    beltTexture.wrapS = THREE.RepeatWrapping;
    beltTexture.wrapT = THREE.RepeatWrapping;
    beltTexture.repeat.set(1, 7);

    const belt = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 4.7, 1, 1),
      new THREE.MeshStandardMaterial({
        color: "#111318",
        map: beltTexture,
        metalness: 0.1,
        roughness: 0.58,
        side: THREE.DoubleSide,
      }),
    );
    belt.rotation.x = -Math.PI / 2;
    belt.position.y = 0.045;
    treadmill.add(belt);

    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(1.86, 0.12, 4.95),
      new THREE.MeshStandardMaterial({ color: "#1a1d25", metalness: 0.18, roughness: 0.52 }),
    );
    deck.position.y = -0.07;
    treadmill.add(deck);

    const sideMaterial = new THREE.MeshStandardMaterial({ color: "#2a2f3b", metalness: 0.2, roughness: 0.44 });
    [-0.98, 0.98].forEach((x) => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 4.95), sideMaterial);
      side.position.set(x, 0.07, 0);
      treadmill.add(side);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 2.55), sideMaterial);
      rail.position.set(x, 0.92, 0.42);
      rail.rotation.x = THREE.MathUtils.degToRad(-9);
      treadmill.add(rail);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.08), sideMaterial);
      post.position.set(x, 0.52, 1.72);
      treadmill.add(post);
    });

    const consoleBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.7, 0.12),
      new THREE.MeshStandardMaterial({ color: "#20242e", metalness: 0.18, roughness: 0.5 }),
    );
    consoleBase.position.set(0, 1.2, 1.96);
    consoleBase.rotation.x = THREE.MathUtils.degToRad(9);
    scene.add(consoleBase);

    let mixer: THREE.AnimationMixer | null = null;
    let athlete: THREE.Object3D | null = null;
    let disposed = false;

    if (modelUrl?.toLowerCase().endsWith(".glb") || modelUrl?.toLowerCase().endsWith(".gltf")) {
      new GLTFLoader().load(
        modelUrl,
        (gltf) => {
          if (disposed) return;
          const object = gltf.scene;
          const box = new THREE.Box3().setFromObject(object);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const scale = 1.82 / Math.max(size.y, 0.001);
          object.scale.setScalar(scale);
          object.position.set(-center.x * scale, -box.min.y * scale + 0.08, -center.z * scale + 0.18);
          object.rotation.y = THREE.MathUtils.degToRad(-4);
          object.userData.baseY = object.position.y;
          scene.add(object);
          athlete = object;
          if (gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(object);
            mixer.clipAction(gltf.animations[0]).play();
          }
          setStatus("Rigged athlete loaded");
        },
        undefined,
        () => setStatus("Rigged athlete could not load"),
      );
    }

    const resize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener("resize", resize);

    let frameId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const delta = clock.getDelta();
      const elapsed = clock.elapsedTime;
      beltTexture.offset.y -= speedValue * 0.0027;
      mixer?.update(delta);
      if (athlete) athlete.position.y = (athlete.userData.baseY as number) + Math.sin(elapsed * 4.8) * 0.004;
      camera.position.x = 4.2 + Math.sin(elapsed * 0.45) * 0.08;
      camera.lookAt(0, 0.72, 0);
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    };
    animate();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      beltTexture.dispose();
      renderer.dispose();
    };
  }, [inclineValue, modelUrl, speedValue]);

  return (
    <div className="treadmill-scene">
      <div ref={mountRef} className="h-full min-h-[280px] w-full" />
      <div className="scene-instrument-panel" aria-label="Treadmill prescription">
        <div>
          <span>Speed</span>
          <strong>{speedLabel}</strong>
        </div>
        <div>
          <span>Deck height</span>
          <strong>{gradeLabel}</strong>
        </div>
        <div>
          <span>Cadence</span>
          <strong>{cadence} spm</strong>
        </div>
        <div>
          <span>Climb rate</span>
          <strong>~{climbRate} m/min</strong>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap gap-2">
        <span className="badge bg-[var(--bg)]">Clean treadmill context</span>
        <span className="badge bg-[var(--bg)]">{status}</span>
      </div>
    </div>
  );
}

function makeBeltTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);
  ctx.fillStyle = "#111318";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < canvas.height; y += 16) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fillRect(0, y, canvas.width, 2);
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  ctx.fillRect(18, 0, 2, canvas.height);
  ctx.fillRect(canvas.width - 20, 0, 2, canvas.height);
  return new THREE.CanvasTexture(canvas);
}

function getRangeAverage(value: string, fallback: number) {
  const matches = value.match(/[0-9.]+/g)?.map(Number).filter(Number.isFinite) ?? [];
  if (matches.length === 0) return fallback;
  return matches.reduce((sum, item) => sum + item, 0) / matches.length;
}
