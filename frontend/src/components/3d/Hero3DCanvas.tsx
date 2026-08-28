import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Eye, RotateCw, Sparkles, ShieldCheck } from 'lucide-react';

interface Hero3DProps {
  onInspectClick?: () => void;
}

export const Hero3DCanvas: React.FC<Hero3DProps> = ({ onInspectClick }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeColor, setActiveColor] = useState<string>('#ea580c'); // Blaze Orange default
  const [isWireframe, setIsWireframe] = useState<boolean>(false);
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(true);

  // References for Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const headphoneMeshRef = useRef<THREE.Group | null>(null);
  const materialsRef = useRef<THREE.MeshStandardMaterial[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene Setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    const getResponsiveCameraZ = (w: number) => (w < 640 ? 9.2 : w < 1024 ? 8.6 : 8.0);
    camera.position.set(0, 0, getResponsiveCameraZ(width));

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);

    // 4. Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.6);
    scene.add(ambientLight);

    // Warm Energetic Orange Point Light
    const cyanLight = new THREE.PointLight(0xea580c, 2.5, 20);
    cyanLight.position.set(4, 3, 4);
    scene.add(cyanLight);

    // Magenta Rose Point Light
    const magentaLight = new THREE.PointLight(0xe11d48, 2.0, 20);
    magentaLight.position.set(-4, -2, 3);
    scene.add(magentaLight);

    // Top Key Light
    const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
    dirLight.position.set(2, 6, 5);
    scene.add(dirLight);

    // 5. Build Procedural Cyber Headphone 3D Mesh Group
    const headphoneGroup = new THREE.Group();
    headphoneMeshRef.current = headphoneGroup;
    materialsRef.current = [];

    // Base Material
    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(activeColor),
      metalness: 0.8,
      roughness: 0.2,
      wireframe: isWireframe,
    });
    materialsRef.current.push(bodyMat);

    const cushionMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#334155'),
      metalness: 0.1,
      roughness: 0.8,
    });

    const glowRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#facc15'),
      wireframe: false,
    });

    // Ear Cups (Left & Right Torus/Cylinder)
    const cupGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.45, 32);
    const leftCup = new THREE.Mesh(cupGeo, bodyMat);
    leftCup.rotation.z = Math.PI / 2;
    leftCup.position.set(-1.8, 0, 0);
    headphoneGroup.add(leftCup);

    const rightCup = new THREE.Mesh(cupGeo, bodyMat);
    rightCup.rotation.z = Math.PI / 2;
    rightCup.position.set(1.8, 0, 0);
    headphoneGroup.add(rightCup);

    // Ear Cushions
    const cushionGeo = new THREE.TorusGeometry(1.0, 0.22, 16, 32);
    const leftCushion = new THREE.Mesh(cushionGeo, cushionMat);
    leftCushion.rotation.y = Math.PI / 2;
    leftCushion.position.set(-1.6, 0, 0);
    headphoneGroup.add(leftCushion);

    const rightCushion = new THREE.Mesh(cushionGeo, cushionMat);
    rightCushion.rotation.y = Math.PI / 2;
    rightCushion.position.set(1.6, 0, 0);
    headphoneGroup.add(rightCushion);

    // LED Glow Rings on cups
    const ringGeo = new THREE.TorusGeometry(0.85, 0.05, 16, 32);
    const leftRing = new THREE.Mesh(ringGeo, glowRingMat);
    leftRing.rotation.y = Math.PI / 2;
    leftRing.position.set(-2.03, 0, 0);
    headphoneGroup.add(leftRing);

    const rightRing = new THREE.Mesh(ringGeo, glowRingMat);
    rightRing.rotation.y = Math.PI / 2;
    rightRing.position.set(2.03, 0, 0);
    headphoneGroup.add(rightRing);

    // Headband Arc (Torus segment)
    const headbandGeo = new THREE.TorusGeometry(1.85, 0.15, 16, 48, Math.PI);
    const headband = new THREE.Mesh(headbandGeo, bodyMat);
    headband.rotation.z = 0;
    headband.position.set(0, 0.2, 0);
    headphoneGroup.add(headband);

    // Headband Padding
    const padGeo = new THREE.TorusGeometry(1.78, 0.12, 16, 32, Math.PI * 0.6);
    const pad = new THREE.Mesh(padGeo, cushionMat);
    pad.rotation.z = Math.PI * 0.2;
    pad.position.set(0, 0.25, 0);
    headphoneGroup.add(pad);

    scene.add(headphoneGroup);

    // 6. Orbital Particle Cloud around the Model
    const particlesGeo = new THREE.BufferGeometry();
    const particleCount = 80;
    const posArray = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      const radius = 2.8 + Math.random() * 1.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      posArray[i] = radius * Math.sin(phi) * Math.cos(theta);
      posArray[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
      posArray[i + 2] = radius * Math.cos(phi);
    }
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMat = new THREE.PointsMaterial({
      size: 0.04,
      color: 0x818cf8,
      transparent: true,
      opacity: 0.6,
    });
    const particlePoints = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particlePoints);

    // 7. Mouse Interaction Rotation Tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    container.addEventListener('mousemove', handleMouseMove);

    // 8. Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsedTime = clock.getElapsedTime();

      if (headphoneGroup) {
        if (isAutoRotating) {
          headphoneGroup.rotation.y += 0.008;
          headphoneGroup.position.y = 0.85 + Math.sin(elapsedTime * 1.5) * 0.08;
        } else {
          headphoneGroup.position.y = 0.85;
        }

        // Smooth Mouse Parallax
        targetX = mouseX * 0.4;
        targetY = mouseY * 0.4;
        headphoneGroup.rotation.x += (targetY - headphoneGroup.rotation.x) * 0.05;
        headphoneGroup.rotation.z += (-targetX * 0.5 - headphoneGroup.rotation.z) * 0.05;
      }

      particlePoints.rotation.y = elapsedTime * 0.05;

      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    // 9. Resize Listener
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.position.set(0, 0, getResponsiveCameraZ(w));
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isAutoRotating]);

  // Handle live color material change
  useEffect(() => {
    if (materialsRef.current.length > 0) {
      materialsRef.current[0].color.set(activeColor);
      materialsRef.current[0].wireframe = isWireframe;
      materialsRef.current[0].needsUpdate = true;
    }
  }, [activeColor, isWireframe]);

  return (
    <div className="hero-canvas-inner" style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* 3D WebGL Canvas Container */}
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          cursor: 'grab',
        }}
      />

      {/* Floating 3D Control Panel Overlay */}
      <div
        className="glass-panel hero-3d-controls"
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '10px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          zIndex: 10,
          maxWidth: '92%',
          flexWrap: 'wrap',
        }}
      >
        {/* Color Switches */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>COLOR:</span>
          {[
            { name: 'Blaze Orange', hex: '#ea580c' },
            { name: 'Solar Gold', hex: '#facc15' },
            { name: 'Rose Metallic', hex: '#e11d48' },
            { name: 'Obsidian Slate', hex: '#1e293b' },
          ].map((c) => (
            <button
              key={c.hex}
              onClick={() => setActiveColor(c.hex)}
              title={c.name}
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: c.hex,
                border: activeColor === c.hex ? '2px solid #0f172a' : '1px solid #cbd5e1',
                cursor: 'pointer',
                boxShadow: activeColor === c.hex ? `0 0 8px ${c.hex}` : 'none',
                transition: 'all 0.2s ease',
              }}
            />
          ))}
        </div>

        <div className="nav-desktop" style={{ width: '1px', height: '20px', backgroundColor: '#e2e8f0' }} />

        {/* Wireframe Toggle */}
        <button
          className="btn-secondary"
          onClick={() => setIsWireframe(!isWireframe)}
          style={{ padding: '5px 10px', fontSize: '0.78rem' }}
        >
          <Sparkles size={13} color={isWireframe ? '#ea580c' : 'var(--text-muted)'} />
          {isWireframe ? 'Mesh' : 'Wireframe'}
        </button>

        {/* Rotation Toggle */}
        <button
          className="btn-secondary"
          onClick={() => setIsAutoRotating(!isAutoRotating)}
          style={{ padding: '5px 10px', fontSize: '0.78rem' }}
        >
          <RotateCw size={13} color={isAutoRotating ? '#ea580c' : 'var(--text-muted)'} />
          {isAutoRotating ? 'Pause' : 'Spin'}
        </button>

        {/* Inspect Button */}
        {onInspectClick && (
          <button
            className="btn-glow-cyan"
            onClick={onInspectClick}
            style={{ padding: '5px 12px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
          >
            <Eye size={13} />
            Inspect
          </button>
        )}
      </div>

      {/* 3D Badge Overlay */}
      <div
        className="badge badge-cyan"
        style={{
          position: 'absolute',
          top: '14px',
          right: '14px',
          backdropFilter: 'blur(10px)',
          fontSize: '0.75rem',
        }}
      >
        <ShieldCheck size={13} /> 3D WebGL
      </div>
    </div>
  );
};
