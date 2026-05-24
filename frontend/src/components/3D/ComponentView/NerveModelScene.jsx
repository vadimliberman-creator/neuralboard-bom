import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { getStatusColor } from '../../../utils/colorSystem';

// --- Procedural Nerve Component ---

const NerveStrand = ({ start, end, color, speed = 1, offset = 0 }) => {
    const materialRef = useRef();

    // Create a curve for the tube
    const curve = useMemo(() => {
        const mid1 = start.clone().lerp(end, 0.33).add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(2));
        const mid2 = start.clone().lerp(end, 0.66).add(new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(2));
        return new THREE.CatmullRomCurve3([start, mid1, mid2, end]);
    }, [start, end]);

    useFrame((state) => {
        if (materialRef.current) {
            // Animate dash offset to simulate flow
            materialRef.current.uniforms.time.value = state.clock.getElapsedTime() * speed + offset;
        }
    });

    // Custom Shader Material for "Flowing Energy"
    const shaderMaterial = useMemo(() => {
        return new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                color: { value: new THREE.Color(color) }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform vec3 color;
                varying vec2 vUv;
                void main() {
                    float dash = sin(vUv.x * 20.0 - time * 5.0);
                    float glow = smoothstep(0.8, 1.0, dash) + 0.2; // Base glow + pulse
                    gl_FragColor = vec4(color * glow, glow);
                }
            `,
            transparent: true,
            blending: THREE.AdditiveBlending,
        });
    }, [color]);

    return (
        <mesh>
            <tubeGeometry args={[curve, 64, 0.05, 8, false]} />
            <primitive object={shaderMaterial} ref={materialRef} attach="material" />
        </mesh>
    );
};

const BrainCore = ({ statusColor }) => {
    const meshRef = useRef();

    useFrame((state) => {
        if (meshRef.current) {
            const t = state.clock.getElapsedTime();
            meshRef.current.scale.setScalar(1 + Math.sin(t * 2) * 0.05); // Pulsing
            meshRef.current.rotation.y += 0.01;
        }
    });

    return (
        <mesh ref={meshRef}>
            <icosahedronGeometry args={[1, 4]} />
            <meshStandardMaterial
                color={statusColor}
                emissive={statusColor}
                emissiveIntensity={1.5}
                roughness={0.2}
                metalness={0.8}
                wireframe={true}
            />
            <pointLight distance={5} intensity={5} color={statusColor} />
        </mesh>
    );
};

const NerveSystem = ({ status }) => {
    const color = getStatusColor(status);

    // Generate random nerve paths radiating from center
    const nerves = useMemo(() => {
        const paths = [];
        for (let i = 0; i < 30; i++) {
            const angle = (i / 30) * Math.PI * 2;
            const yAngle = Math.random() * Math.PI;
            const start = new THREE.Vector3(0, 0, 0); // Start at core
            const end = new THREE.Vector3(
                Math.sin(angle) * Math.sin(yAngle) * 4,
                Math.cos(yAngle) * 4,
                Math.cos(angle) * Math.sin(yAngle) * 4
            );
            paths.push({ start, end, speed: 0.5 + Math.random(), offset: Math.random() * 10 });
        }
        return paths;
    }, []);

    return (
        <group>
            <BrainCore statusColor={color} />
            {nerves.map((n, i) => (
                <NerveStrand
                    key={i}
                    start={n.start}
                    end={n.end}
                    color={color}
                    speed={n.speed}
                    offset={n.offset}
                />
            ))}
        </group>
    );
};

const NerveModelScene = ({ status = "ACTIVE" }) => {
    return (
        <div className="w-full h-full relative">
            <Canvas>
                <PerspectiveCamera makeDefault position={[0, 0, 8]} />
                <ambientLight intensity={0.2} />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

                <NerveSystem status={status} />

                <OrbitControls enableZoom={true} autoRotate autoRotateSpeed={0.5} />
            </Canvas>
        </div>
    );
};

export default NerveModelScene;
