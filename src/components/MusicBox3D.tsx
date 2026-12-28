"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/* ───────────────────────────────────────────────────────────────────────────
   HỘP NHẠC — CẶP ĐÔI 3D XOAY 360°

   Hộp là tranh màu nước 2D (music-box.webp), đứng yên. Cô dâu chú rể là mô
   hình 3D (couple.glb, bộ Waltz) vẽ bằng three.js lên một canvas nền trong
   suốt đặt đúng chỗ đĩa than. Camera trực giao nhìn từ +Z, chếch xuống 14,1°;
   cả khung vuông của hộp ứng với 3,847 đơn vị, tâm xoay chiếu vào 45,45% ×
   65,31% của hộp. Các số này lấy từ HUONG-DAN.md của bộ Waltz.

   three.js (≈150 KB) và mô hình (1,8 MB) chỉ tải khi khách cuộn gần tới phần
   Cảm ơn, và chỉ vẽ khi hộp đang trong màn hình. Không có WebGL hoặc tải lỗi
   thì hiện ảnh tĩnh poster (hộp + cặp đôi). Giảm chuyển động: vẽ một khung
   đứng yên.
   ─────────────────────────────────────────────────────────────────────────── */

const VIEW = 3.847;
/** Canvas nằm trong khung vuông của hộp (tỉ lệ 0–1). */
const BOX = { left: 0.25111, top: 0.13556, width: 0.40889, height: 0.60667 };
const PIVOT = { x: 0.4545, y: 0.6531 };
const TILT = (14.1 * Math.PI) / 180;
/** Giây cho một vòng xoay. */
const TURN_S = 12;

export function MusicBox3D() {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<"wait" | "live" | "fallback">("wait");

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    let disposed = false;
    let cleanup = () => {};

    const start = async () => {
      try {
        const THREE = await import("three");
        const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
        if (disposed) return;

        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        const scene = new THREE.Scene();
        scene.add(new THREE.HemisphereLight(0xfffdf8, 0xd9d2c6, 2.3));
        const sun = new THREE.DirectionalLight(0xfff8ee, 1.1);
        sun.position.set(-0.38, 0.77, 0.51);
        scene.add(sun);

        // Khung nhìn tính theo tâm khung vuông của hộp
        const camera = new THREE.OrthographicCamera(
          (BOX.left - 0.5) * VIEW,
          (BOX.left + BOX.width - 0.5) * VIEW,
          (0.5 - BOX.top) * VIEW,
          (0.5 - BOX.top - BOX.height) * VIEW,
          0.1,
          40,
        );
        camera.rotation.x = -TILT;
        const up = new THREE.Vector3(0, Math.cos(TILT), -Math.sin(TILT));
        const back = new THREE.Vector3(0, Math.sin(TILT), Math.cos(TILT));
        const sx = (PIVOT.x - 0.5) * VIEW;
        const sy = (0.5 - PIVOT.y) * VIEW;
        camera.position
          .set(-sx, 0, 0)
          .addScaledVector(up, -sy)
          .addScaledVector(back, 12);

        const gltf = await new GLTFLoader().loadAsync("/waltz/couple.glb");
        if (disposed) {
          renderer.dispose();
          return;
        }
        scene.add(gltf.scene);
        const table = gltf.scene.getObjectByName("Turntable") ?? gltf.scene;

        const size = () => {
          const { clientWidth: w, clientHeight: h } = canvas;
          if (w && h) renderer.setSize(w, h, false);
        };
        size();
        const resize = new ResizeObserver(size);
        resize.observe(canvas);

        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let raf = 0;
        let visible = false;
        let angle = 0;
        let last = 0;
        const draw = (now: number) => {
          const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
          last = now;
          angle += (dt / TURN_S) * Math.PI * 2;
          table.rotation.y = angle;
          renderer.render(scene, camera);
          if (visible && !still) raf = requestAnimationFrame(draw);
        };
        renderer.render(scene, camera);
        setState("live");

        const watch = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          cancelAnimationFrame(raf);
          last = 0;
          if (visible) raf = requestAnimationFrame(draw);
        });
        watch.observe(root);

        cleanup = () => {
          cancelAnimationFrame(raf);
          watch.disconnect();
          resize.disconnect();
          gltf.scene.traverse((o) => {
            const mesh = o as import("three").Mesh;
            mesh.geometry?.dispose();
            const m = mesh.material;
            (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => x.dispose());
          });
          renderer.dispose();
          renderer.forceContextLoss();
        };
      } catch {
        if (!disposed) setState("fallback");
      }
    };

    // Tải trước khi khách cuộn tới, đủ sớm để cặp đôi đã đứng sẵn trên đĩa.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        start();
      },
      { rootMargin: "900px 0px" },
    );
    near.observe(root);

    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, []);

  const fallback = state === "fallback";
  return (
    <div
      ref={rootRef}
      className="ty-stage"
      role="img"
      aria-label="Cô dâu chú rể ôm nhau xoay trên đĩa than của hộp nhạc"
    >
      <Image
        src={fallback ? "/waltz/poster.webp" : "/waltz/music-box.webp"}
        alt=""
        width={720}
        height={720}
        sizes="240px"
        className="ty-stage-art"
      />
      {!fallback && (
        <canvas ref={canvasRef} className={`ty-couple${state === "live" ? " is-live" : ""}`} />
      )}
    </div>
  );
}
