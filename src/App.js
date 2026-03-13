import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Box, Line } from '@react-three/drei';
import * as THREE from 'three';
import './App.css';

// Sphere Component
function SphereObject({ position, color, label, showLabel, onClick }) {
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current && color === 'red') {
      meshRef.current.rotation.y = state.clock.getElapsedTime();
    }
  });

  return (
    <group position={position}>
      <mesh ref={meshRef} onClick={onClick} castShadow receiveShadow>
        <sphereGeometry args={[0.25, 32, 32]} />
        <meshStandardMaterial
          color={color}
          metalness={0.3}
          roughness={0.4}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </mesh>
      {showLabel && (
        <Text
          position={[0, 0.4, 0]}
          fontSize={0.15}
          color="white"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="black"
        >
          {label}
        </Text>
      )}
    </group>
  );
}

// 3D Grid Cube Component
function GridCube() {
  const gridPoints = useMemo(() => {
    const points = [];
    const size = 3;

    // Create grid lines for each axis
    for (let i = 0; i <= size; i++) {
      for (let j = 0; j <= size; j++) {
        // X-axis lines
        points.push({
          start: [0, i, j],
          end: [size, i, j]
        });
        // Y-axis lines
        points.push({
          start: [i, 0, j],
          end: [i, size, j]
        });
        // Z-axis lines
        points.push({
          start: [i, j, 0],
          end: [i, j, size]
        });
      }
    }
    return points;
  }, []);

  return (
    <group position={[-1.5, -1.5, -1.5]}>
      {gridPoints.map((line, idx) => (
        <Line
          key={idx}
          points={[line.start, line.end]}
          color="#ffffff"
          lineWidth={1}
          opacity={0.3}
          transparent
        />
      ))}
    </group>
  );
}

// 3D Scene Component
function Scene({ spheres, selectedId, onSphereClick, showLabels, resetCamera }) {
  const controlsRef = useRef();

  useEffect(() => {
    if (resetCamera && controlsRef.current) {
      controlsRef.current.reset();
    }
  }, [resetCamera]);

  // Group spheres by position to detect multiples
  const spheresByPosition = useMemo(() => {
    const grouped = {};
    spheres.forEach(sphere => {
      const key = `${sphere.x}_${sphere.y}_${sphere.z}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(sphere);
    });
    return grouped;
  }, [spheres]);

  // Convert grid coordinates to 3D world coordinates
  const gridToWorld = (x, y, z) => [x - 1, y - 1, z - 1];

  return (
    <>
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 5, 5]} intensity={1} castShadow />
      <pointLight position={[-5, -5, -5]} intensity={0.5} />

      <GridCube />

      {spheres.map(sphere => {
        const key = `${sphere.x}_${sphere.y}_${sphere.z}`;
        const hasMultiple = spheresByPosition[key].length > 1;
        let color = 'blue';

        if (sphere.id === selectedId) {
          color = 'red';
        } else if (hasMultiple) {
          color = 'purple';
        }

        return (
          <SphereObject
            key={sphere.id}
            position={gridToWorld(sphere.x, sphere.y, sphere.z)}
            color={color}
            label={sphere.id}
            showLabel={showLabels}
            onClick={() => onSphereClick(sphere)}
          />
        );
      })}

      <OrbitControls
        ref={controlsRef}
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        zoomSpeed={0.8}
        rotateSpeed={0.5}
      />
    </>
  );
}

// Main App Component
function App() {
  const [spheres, setSpheres] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showLabels, setShowLabels] = useState(true);
  const [resetCamera, setResetCamera] = useState(false);
  const [nextId, setNextId] = useState(1);
  const [formData, setFormData] = useState({ x: '', y: '', z: '' });
  const [error, setError] = useState('');

  // Handle keyboard input for moving spheres
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!selectedId) return;

      const sphere = spheres.find(s => s.id === selectedId);
      if (!sphere) return;

      let newPos = { ...sphere };

      switch(e.key.toLowerCase()) {
        case 'w':
          newPos.y = Math.min(2, sphere.y + 1);
          break;
        case 's':
          newPos.y = Math.max(0, sphere.y - 1);
          break;
        case 'a':
          newPos.x = Math.max(0, sphere.x - 1);
          break;
        case 'd':
          newPos.x = Math.min(2, sphere.x + 1);
          break;
        case 'e':
          newPos.z = Math.max(0, sphere.z - 1);
          break;
        case 'q':
          newPos.z = Math.min(2, sphere.z + 1);
          break;
        default:
          return;
      }

      setSpheres(prev => prev.map(s =>
        s.id === selectedId ? newPos : s
      ));
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [selectedId, spheres]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const addSphere = () => {
    const x = parseInt(formData.x);
    const y = parseInt(formData.y);
    const z = parseInt(formData.z);

    // Validation
    if (isNaN(x) || isNaN(y) || isNaN(z)) {
      setError('Please enter valid numbers for all coordinates');
      return;
    }

    if (x < 0 || x > 2 || y < 0 || y > 2 || z < 0 || z > 2) {
      setError('Coordinates must be between 0 and 2');
      return;
    }

    const newSphere = {
      id: `C${String(nextId).padStart(2, '0')}`,
      x, y, z
    };

    setSpheres(prev => [...prev, newSphere]);
    setNextId(prev => prev + 1);
    setFormData({ x: '', y: '', z: '' });
    setError('');
  };

  const handleSphereClick = (sphere) => {
    // Find all spheres at this position
    const spheresAtPos = spheres.filter(s =>
      s.x === sphere.x && s.y === sphere.y && s.z === sphere.z
    );

    // Select the one with lowest index
    if (spheresAtPos.length > 0) {
      const sorted = spheresAtPos.sort((a, b) => {
        const aNum = parseInt(a.id.substring(1));
        const bNum = parseInt(b.id.substring(1));
        return aNum - bNum;
      });
      setSelectedId(sorted[0].id);
    }
  };

  const removeAllSpheres = () => {
    setSpheres([]);
    setSelectedId(null);
    setNextId(1);
  };

  const toggleLabels = () => {
    setShowLabels(prev => !prev);
    setSelectedId(null);
  };

  const handleResetCube = () => {
    setResetCamera(true);
    setSelectedId(null);
    setTimeout(() => setResetCamera(false), 100);
  };

  return (
    <div className="app-container">
      <div className="canvas-wrapper">
        <Canvas
          camera={{ position: [4, 4, 4], fov: 60 }}
          shadows
        >
          <Scene
            spheres={spheres}
            selectedId={selectedId}
            onSphereClick={handleSphereClick}
            showLabels={showLabels}
            resetCamera={resetCamera}
          />
        </Canvas>
      </div>

      <div className="control-panel">
        <h1>3D Cube with Moving Spheres</h1>

        <div className="section">
          <h2>Add Sphere</h2>
          <div className="input-group">
            <input
              type="number"
              name="x"
              placeholder="X (0-2)"
              value={formData.x}
              onChange={handleFormChange}
              min="0"
              max="2"
            />
            <input
              type="number"
              name="y"
              placeholder="Y (0-2)"
              value={formData.y}
              onChange={handleFormChange}
              min="0"
              max="2"
            />
            <input
              type="number"
              name="z"
              placeholder="Z (0-2)"
              value={formData.z}
              onChange={handleFormChange}
              min="0"
              max="2"
            />
          </div>
          {error && <div className="error">{error}</div>}
          <button onClick={addSphere} className="btn btn-primary">
            Add Sphere
          </button>
        </div>

        <div className="section">
          <h2>Controls</h2>
          <button onClick={toggleLabels} className="btn">
            {showLabels ? 'Hide' : 'Show'} Labels
          </button>
          <button onClick={handleResetCube} className="btn">
            Reset Camera
          </button>
          <button onClick={removeAllSpheres} className="btn btn-danger">
            Remove All Spheres
          </button>
        </div>

        <div className="section">
          <h2>Movement Keys</h2>
          <div className="keys-info">
            <div><strong>W</strong> - Move Up</div>
            <div><strong>S</strong> - Move Down</div>
            <div><strong>A</strong> - Move Left</div>
            <div><strong>D</strong> - Move Right</div>
            <div><strong>E</strong> - Move Inward (Z-)</div>
            <div><strong>Q</strong> - Move Outward (Z+)</div>
          </div>
        </div>

        <div className="section">
          <h2>Color Legend</h2>
          <div className="legend">
            <div className="legend-item">
              <span className="color-dot red"></span>
              <span>Selected (moving)</span>
            </div>
            <div className="legend-item">
              <span className="color-dot blue"></span>
              <span>Stationary</span>
            </div>
            <div className="legend-item">
              <span className="color-dot purple"></span>
              <span>Multiple at position</span>
            </div>
          </div>
        </div>

        <div className="section">
          <h2>Spheres ({spheres.length})</h2>
          <div className="sphere-list">
            {spheres.length === 0 ? (
              <p className="empty-state">No spheres added yet</p>
            ) : (
              spheres.map(sphere => (
                <div key={sphere.id} className={`sphere-item ${sphere.id === selectedId ? 'selected' : ''}`}>
                  <span className="sphere-id">{sphere.id}</span>
                  <span className="sphere-coords">({sphere.x}, {sphere.y}, {sphere.z})</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;