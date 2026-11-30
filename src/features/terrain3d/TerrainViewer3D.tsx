import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { DemGridData } from '../../shared/types/simulation';

interface Props {
  demData: DemGridData;
  colorMode: 'elevation' | 'slope' | 'depression';
  verticalExaggeration: number;
  showWireframe: boolean;
  showFlowOverlay: boolean;
}

export const TerrainViewer3D: React.FC<Props> = ({
  demData,
  colorMode,
  verticalExaggeration,
  showWireframe,
  showFlowOverlay,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
  const wireframeRef = useRef<THREE.LineSegments | null>(null);
  const flowOverlayRef = useRef<THREE.LineSegments | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a'); // Slate 900
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, -90, 80);
    camera.up.set(0, 0, 1);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    rendererRef.current = renderer;

    containerRef.current.replaceChildren(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(50, -50, 100);
    scene.add(dirLight);

    // Grid Helpers / Compass Axis
    const axesHelper = new THREE.AxesHelper(20);
    axesHelper.position.set(-45, -45, -5);
    scene.add(axesHelper);

    // Mouse Interaction (Orbiting / Zoom / Pan)
    let isMouseDown = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let theta = 0;
    let phi = Math.PI / 4;
    let radius = 120;

    const updateCamera = () => {
      camera.position.x = radius * Math.sin(phi) * Math.sin(theta);
      camera.position.y = -radius * Math.sin(phi) * Math.cos(theta);
      camera.position.z = radius * Math.cos(phi);
      camera.lookAt(0, 0, 0);
    };
    updateCamera();

    const onMouseDown = (e: MouseEvent) => {
      isMouseDown = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isMouseDown) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      theta -= deltaX * 0.01;
      phi = Math.max(0.1, Math.min(Math.PI / 2 - 0.05, phi + deltaY * 0.01));
      updateCamera();
    };

    const onMouseUp = () => {
      isMouseDown = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      radius = Math.max(30, Math.min(250, radius + e.deltaY * 0.08));
      updateCamera();
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('wheel', onWheel);

    // Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  // Update Terrain Geometry and Material when demData, colorMode, verticalExaggeration, wireframe change
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    // Remove previous mesh
    if (meshRef.current) {
      scene.remove(meshRef.current);
      meshRef.current.geometry.dispose();
      (meshRef.current.material as THREE.Material).dispose();
      meshRef.current = null;
    }
    if (wireframeRef.current) {
      scene.remove(wireframeRef.current);
      wireframeRef.current.geometry.dispose();
      (wireframeRef.current.material as THREE.Material).dispose();
      wireframeRef.current = null;
    }
    if (flowOverlayRef.current) {
      scene.remove(flowOverlayRef.current);
      flowOverlayRef.current.geometry.dispose();
      (flowOverlayRef.current.material as THREE.Material).dispose();
      flowOverlayRef.current = null;
    }

    const size = 128;
    const terrainWidth = 80;
    const terrainHeight = 80;
    const geometry = new THREE.PlaneGeometry(terrainWidth, terrainHeight, size - 1, size - 1);

    const positions = geometry.attributes.position.array as Float32Array;
    const colors = new Float32Array(positions.length);

    const minElev = demData.min_elevation;
    const maxElev = demData.max_elevation;
    const range = Math.max(1, maxElev - minElev);

    for (let i = 0, y = 0; y < size; y++) {
      for (let x = 0; x < size; x++, i++) {
        const elev = demData.elevation_grid[y]?.[x] ?? minElev;
        const slope = demData.slope_grid[y]?.[x] ?? 5;
        const isDep = demData.depression_mask[y]?.[x] ?? false;

        // PlaneGeometry vertex index in position array
        const vertIndex = i * 3;
        // Apply elevation to Z axis with vertical exaggeration
        const normZ = (elev - minElev) / range;
        positions[vertIndex + 2] = normZ * 20 * (verticalExaggeration / 2);

        // Coloring
        const color = new THREE.Color();
        if (colorMode === 'slope') {
          // 0 deg green -> 15 deg yellow -> 30 deg red
          const t = Math.min(1, Math.max(0, slope / 30));
          if (t < 0.5) color.lerpColors(new THREE.Color('#10b981'), new THREE.Color('#f59e0b'), t * 2);
          else color.lerpColors(new THREE.Color('#f59e0b'), new THREE.Color('#ef4444'), (t - 0.5) * 2);
        } else if (colorMode === 'depression') {
          if (isDep) color.set('#2563eb'); // Blue for accumulation depressions
          else color.set('#94a3b8');
        } else {
          // Hypsometric tinting: Blue -> Green -> Yellow -> Orange -> Red
          if (normZ < 0.25) color.lerpColors(new THREE.Color('#1d4ed8'), new THREE.Color('#059669'), normZ * 4);
          else if (normZ < 0.5) color.lerpColors(new THREE.Color('#059669'), new THREE.Color('#eab308'), (normZ - 0.25) * 4);
          else if (normZ < 0.75) color.lerpColors(new THREE.Color('#eab308'), new THREE.Color('#ea580c'), (normZ - 0.5) * 4);
          else color.lerpColors(new THREE.Color('#ea580c'), new THREE.Color('#dc2626'), (normZ - 0.75) * 4);
        }

        colors[vertIndex] = color.r;
        colors[vertIndex + 1] = color.g;
        colors[vertIndex + 2] = color.b;
      }
    }

    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.8,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    meshRef.current = mesh;

    // Wireframe overlay
    if (showWireframe) {
      const wireframeGeometry = new THREE.WireframeGeometry(geometry);
      const wireframeMat = new THREE.LineBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.15,
      });
      const wireframe = new THREE.LineSegments(wireframeGeometry, wireframeMat);
      scene.add(wireframe);
      wireframeRef.current = wireframe;
    }

    // Flow routes 3D overlay (RF-02.10, RF-05.10)
    if (showFlowOverlay) {
      const linePositions: number[] = [];
      for (let y = 1; y < size - 1; y += 4) {
        for (let x = 1; x < size - 1; x += 4) {
          const elev = demData.elevation_grid[y][x];
          const nextElev = demData.elevation_grid[y + 1][x];
          if (nextElev < elev) {
            // Draw mini segment down the gradient
            const p1x = ((x / size) - 0.5) * terrainWidth;
            const p1y = -((y / size) - 0.5) * terrainHeight;
            const p1z = ((elev - minElev) / range) * 20 * (verticalExaggeration / 2) + 0.3;

            const p2x = ((x / size) - 0.5) * terrainWidth;
            const p2y = -(((y + 1) / size) - 0.5) * terrainHeight;
            const p2z = ((nextElev - minElev) / range) * 20 * (verticalExaggeration / 2) + 0.3;

            linePositions.push(p1x, p1y, p1z, p2x, p2y, p2z);
          }
        }
      }
      const flowGeom = new THREE.BufferGeometry();
      flowGeom.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      const flowMat = new THREE.LineBasicMaterial({ color: '#38bdf8', linewidth: 2 });
      const flowSegments = new THREE.LineSegments(flowGeom, flowMat);
      scene.add(flowSegments);
      flowOverlayRef.current = flowSegments;
    }
  }, [demData, colorMode, verticalExaggeration, showWireframe, showFlowOverlay]);

  return <div ref={containerRef} className="w-full h-[560px] cursor-grab active:cursor-grabbing" />;
};
