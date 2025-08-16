'use client'

import { Canvas } from '@react-three/fiber'
import { ARButton, XR } from '@react-three/xr'
import { useEffect, useState } from 'react'
import * as THREE from 'three'
import { getDB } from '../lib/duckdb'

function GeoJsonGeometry({ geometry }: { geometry: any }) {
  if (!geometry) {
    return null;
  }

  const { type, coordinates } = geometry;

  switch (type) {
    case 'Point':
      return (
        <mesh position={[coordinates[0], coordinates[1], 0]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshBasicMaterial color="red" />
        </mesh>
      );
    case 'LineString':
      const linePoints = coordinates.map((p: number[]) => new THREE.Vector3(p[0], p[1], 0));
      const lineGeometry = new THREE.BufferGeometry().setFromPoints(linePoints);
      return (
        <line geometry={lineGeometry}>
          <lineBasicMaterial color="green" />
        </line>
      );
    case 'Polygon':
        const polygonPoints = coordinates[0].map((p: number[]) => new THREE.Vector2(p[0], p[1]));
        const shape = new THREE.Shape(polygonPoints);
        const shapeGeometry = new THREE.ShapeGeometry(shape);
        return (
            <mesh geometry={shapeGeometry} rotation={[-Math.PI / 2, 0, 0]}>
                <meshBasicMaterial color="purple" side={THREE.DoubleSide} />
            </mesh>
        );
    case 'MultiPolygon':
        return (
            <group>
                {coordinates.map((polygon: number[][][], i: number) => {
                    const multiPolygonPoints = polygon[0].map((p: number[]) => new THREE.Vector2(p[0], p[1]));
                    const multiShape = new THREE.Shape(multiPolygonPoints);
                    const multiShapeGeometry = new THREE.ShapeGeometry(multiShape);
                    return (
                        <mesh key={i} geometry={multiShapeGeometry} rotation={[-Math.PI / 2, 0, 0]}>
                            <meshBasicMaterial color="orange" side={THREE.DoubleSide} />
                        </mesh>
                    );
                })}
            </group>
        );
    default:
      console.warn('Unsupported geometry type:', type);
      return null;
  }
}


export default function XRPage() {
  const [geometries, setGeometries] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        // Initialize DuckDB for future use
        await getDB();
        console.log('DuckDB initialized');

        const response = await fetch('/mock_data.json');
        const data = await response.json();
        const geometries = data.features.map((feature: any) => feature.geometry);
        setGeometries(geometries);

      } catch (e) {
        console.error('Error loading data:', e);
      }
    }
    loadData();
  }, []);

  return (
    <>
      <ARButton />
      <Canvas>
        <XR>
          <ambientLight intensity={1.0} />
          <pointLight position={[10, 10, 10]} />

          <group scale={[0.1, 0.1, 0.1]} position={[-8.3, 4.2, -5]}>
            {geometries.map((geom, i) => (
              <GeoJsonGeometry key={i} geometry={geom} />
            ))}
          </group>

        </XR>
      </Canvas>
    </>
  )
}
