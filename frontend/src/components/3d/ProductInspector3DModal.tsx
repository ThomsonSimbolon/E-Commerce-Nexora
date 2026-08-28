import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { X, ShoppingCart, Sparkles, Sun, ShieldCheck, Check } from 'lucide-react';

interface ProductInspectorProps {
  product: any;
  onClose: () => void;
  onAddToCart: (variantId: string, qty: number) => void;
}

export const ProductInspector3DModal: React.FC<ProductInspectorProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const canvasRef = useRef<HTMLDivElement | null>(null);

  const [selectedVariant, setSelectedVariant] = useState<any>(
    product?.variants?.[0] || { id: 'v1', name: 'Default', price_adjustment: 0 }
  );
  const [activeColor, setActiveColor] = useState<string>('#00f2fe');
  const [metallic, setMetallic] = useState<number>(0.8);
  const [roughness, setRoughness] = useState<number>(0.2);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [added, setAdded] = useState<boolean>(false);

  const materialRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useEffect(() => {
    const container = canvasRef.current;
    if (!container) return;

    // Scene setup
    const scene = new THREE.Scene();
    const width = container.clientWidth;
    const height = container.clientHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 1.2, 5.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
    scene.add(ambientLight);

    const light1 = new THREE.PointLight(0x00f2fe, 3, 15);
    light1.position.set(3, 4, 3);
    scene.add(light1);

    const light2 = new THREE.PointLight(0xf43f5e, 2, 15);
    light2.position.set(-3, -2, 2);
    scene.add(light2);

    // Dynamic Product Mesh creation depending on category/slug
    const group = new THREE.Group();

    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(activeColor),
      metalness: metallic,
      roughness: roughness,
      wireframe: wireframe,
    });
    materialRef.current = mat;

    if (product?.slug?.includes('smartwatch') || product?.slug?.includes('aeroglide')) {
      // 3D Smartwatch mesh geometry
      const bodyGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.35, 32);
      const body = new THREE.Mesh(bodyGeo, mat);
      body.rotation.x = Math.PI / 6;
      group.add(body);

      const screenGeo = new THREE.CylinderGeometry(1.05, 1.05, 0.36, 32);
      const screenMat = new THREE.MeshBasicMaterial({ color: 0x060913 });
      const screen = new THREE.Mesh(screenGeo, screenMat);
      screen.rotation.x = Math.PI / 6;
      group.add(screen);

      const strapGeo = new THREE.TorusGeometry(1.6, 0.18, 16, 32, Math.PI * 0.8);
      const strapMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
      const strap = new THREE.Mesh(strapGeo, strapMat);
      strap.rotation.y = Math.PI / 2;
      group.add(strap);
    } else if (product?.slug?.includes('vr') || product?.slug?.includes('quantumsphere')) {
      // 3D VR Headset geometry
      const visorGeo = new THREE.BoxGeometry(2.4, 1.2, 1.4);
      const visor = new THREE.Mesh(visorGeo, mat);
      group.add(visor);

      const strapGeo = new THREE.TorusGeometry(1.5, 0.1, 16, 32);
      const strapMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
      const strap = new THREE.Mesh(strapGeo, strapMat);
      strap.rotation.x = Math.PI / 2;
      group.add(strap);
    } else {
      // Default Cyber Orb / Headphones 3D Model
      const sphereGeo = new THREE.IcosahedronGeometry(1.5, 3);
      const orb = new THREE.Mesh(sphereGeo, mat);
      group.add(orb);

      const ringGeo = new THREE.TorusGeometry(2.1, 0.08, 16, 48);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f2fe });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 3;
      group.add(ring);
    }

    scene.add(group);

    // Mouse Drag Rotation
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      group.rotation.y += deltaX * 0.01;
      group.rotation.x += deltaY * 0.01;

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const onMouseUp = () => { isDragging = false; };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Render loop
    let animId: number;
    const animate = () => {
      if (!isDragging) {
        group.rotation.y += 0.005;
      }
      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      cancelAnimationFrame(animId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [product]);

  // Sync material settings
  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.color.set(activeColor);
      materialRef.current.metalness = metallic;
      materialRef.current.roughness = roughness;
      materialRef.current.wireframe = wireframe;
      materialRef.current.needsUpdate = true;
    }
  }, [activeColor, metallic, roughness, wireframe]);

  const handleAdd = () => {
    onAddToCart(selectedVariant.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const finalPrice = (Number(product.price) || 0) + (Number(selectedVariant.price_adjustment) || 0);

  return (
    <div className="modal-overlay">
      <div
        className="glass-panel-glow inspector-grid inspector-modal-content"
        style={{
          width: '95%',
          maxWidth: '1050px',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            background: '#f1f5f9',
            border: '1px solid #cbd5e1',
            color: '#0f172a',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            cursor: 'pointer',
            zIndex: 10,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
          }}
        >
          <X size={20} />
        </button>

        {/* 3D WebGL Inspector Canvas (Left Side) */}
        <div style={{ position: 'relative', height: '100%', minHeight: '450px', background: '#0f172a', borderRadius: '16px 0 0 16px', overflow: 'hidden' }}>
          <div ref={canvasRef} style={{ width: '100%', height: '100%', cursor: 'grab' }} />

          <div
            className="badge badge-cyan"
            style={{ position: 'absolute', top: '16px', left: '16px' }}
          >
            <ShieldCheck size={14} /> Drag to rotate 360°
          </div>

          {/* 3D Controls Bar */}
          <div
            className="glass-panel"
            style={{
              position: 'absolute',
              bottom: '16px',
              left: '16px',
              right: '16px',
              padding: '12px',
              fontSize: '0.8rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Color Mesh:</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                {['#ea580c', '#facc15', '#f43f5e', '#10b981', '#ffffff'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setActiveColor(c)}
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      backgroundColor: c,
                      border: activeColor === c ? '2px solid #0f172a' : '1px solid #cbd5e1',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sun size={14} color="var(--text-muted)" />
              <span>Metallic: {Math.round(metallic * 100)}%</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={metallic}
                onChange={(e) => setMetallic(parseFloat(e.target.value))}
                style={{ flex: 1, accentColor: '#ea580c' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={14} color="var(--text-muted)" />
              <span>Roughness: {Math.round(roughness * 100)}%</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={roughness}
                onChange={(e) => setRoughness(parseFloat(e.target.value))}
                style={{ flex: 1, accentColor: '#facc15' }}
              />
            </div>

            <button
              className="btn-secondary"
              onClick={() => setWireframe(!wireframe)}
              style={{ width: '100%', padding: '6px', fontSize: '0.75rem' }}
            >
              <Sparkles size={12} /> {wireframe ? 'Disable Wireframe' : 'Toggle 3D Wireframe'}
            </button>
          </div>
        </div>

        {/* Product Details & Purchase Form (Right Side) */}
        <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <span className="badge badge-purple">{product?.category?.name || '3D Product'}</span>
              <span className="badge badge-amber">★ {product?.avg_rating || 4.9}</span>
            </div>

            <h2 style={{ fontSize: '1.8rem', color: 'var(--text-main)', marginBottom: '12px' }}>
              {product?.name}
            </h2>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '24px' }}>
              {product?.description}
            </p>

            {/* Price Display */}
            <div style={{ marginBottom: '24px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block' }}>PRICE</span>
              <span className="text-gradient" style={{ fontSize: '2.2rem', fontWeight: 800 }}>
                Rp {finalPrice.toLocaleString('id-ID')}
              </span>
            </div>

            {/* Variants Selector */}
            {product?.variants && product.variants.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-sub)', fontWeight: 600, display: 'block', marginBottom: '8px' }}>
                  SELECT VARIANT:
                </label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {product.variants.map((v: any) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariant(v)}
                      className={selectedVariant?.id === v.id ? 'btn-primary' : 'btn-secondary'}
                      style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                    >
                      {v.name} {v.price_adjustment > 0 ? `(+Rp ${Number(v.price_adjustment).toLocaleString('id-ID')})` : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              className="btn-glow-cyan"
              onClick={handleAdd}
              style={{ flex: 1, padding: '14px', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {added ? <Check size={18} /> : <ShoppingCart size={18} />}
              {added ? 'Added to Cart!' : 'Add to Cart (3D Order)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
