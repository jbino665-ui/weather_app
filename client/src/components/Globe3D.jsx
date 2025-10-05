import React, { useRef, useEffect, useState, useMemo } from 'react';
import * as THREE from 'three';

const Globe3D = ({ onLocationSelect, selectedLocation }) => {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const globeRef = useRef(null);
  const animationFrameRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const isHoveredRef = useRef(false);
  const selectedMarkerRef = useRef(null);
  const dataLinesRef = useRef([]);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(
      45,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 2.5;
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Create Earth globe with low-poly aesthetic
    const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
    
    // Earth material with texture-like appearance
    const earthMaterial = new THREE.MeshPhongMaterial({
      color: 0x1a4d7a,
      emissive: 0x112233,
      specular: 0x333333,
      shininess: 5,
      wireframe: false,
    });

    const globe = new THREE.Mesh(sphereGeometry, earthMaterial);
    scene.add(globe);
    globeRef.current = globe;

    // Add wireframe overlay for low-poly effect
    const wireframeGeometry = new THREE.SphereGeometry(1.001, 24, 24);
    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0x16d9ee,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const wireframe = new THREE.Mesh(wireframeGeometry, wireframeMaterial);
    globe.add(wireframe);

    // Add atmospheric glow
    const glowGeometry = new THREE.SphereGeometry(1.1, 32, 32);
    const glowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        c: { value: 0.3 },
        p: { value: 3.5 },
        glowColor: { value: new THREE.Color(0x16d9ee) },
        viewVector: { value: camera.position }
      },
      vertexShader: `
        uniform vec3 viewVector;
        varying float intensity;
        void main() {
          vec3 vNormal = normalize(normalMatrix * normal);
          vec3 vNormel = normalize(normalMatrix * viewVector);
          intensity = pow(0.7 - dot(vNormal, vNormel), 3.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying float intensity;
        void main() {
          vec3 glow = glowColor * intensity;
          gl_FragColor = vec4(glow, intensity * 0.5);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    scene.add(glow);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 3, 5);
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0x16d9ee, 0.5);
    pointLight.position.set(-5, 0, 0);
    scene.add(pointLight);

    // Raycaster for click detection
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // Handle window resize
    const handleResize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // Handle mouse move
    const handleMouseMove = (event) => {
      const rect = containerRef.current.getBoundingClientRect();
      mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handleMouseEnter = () => {
      isHoveredRef.current = true;
    };

    const handleMouseLeave = () => {
      isHoveredRef.current = false;
    };

    // Handle click
    const handleClick = (event) => {
      const rect = containerRef.current.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(globe);

      if (intersects.length > 0) {
        const point = intersects[0].point;
        
        // Convert 3D point to lat/lon
        const lat = Math.asin(point.y / 1) * (180 / Math.PI);
        const lon = Math.atan2(point.x, point.z) * (180 / Math.PI);

        // Remove old marker
        if (selectedMarkerRef.current) {
          globe.remove(selectedMarkerRef.current);
        }

        // Add new marker
        const markerGeometry = new THREE.SphereGeometry(0.02, 16, 16);
        const markerMaterial = new THREE.MeshBasicMaterial({ 
          color: 0xff6b35,
          emissive: 0xff6b35,
          emissiveIntensity: 0.5
        });
        const marker = new THREE.Mesh(markerGeometry, markerMaterial);
        marker.position.copy(point.normalize().multiplyScalar(1.01));
        globe.add(marker);
        selectedMarkerRef.current = marker;

        // Add pulsing ring effect
        const ringGeometry = new THREE.RingGeometry(0.03, 0.05, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({ 
          color: 0x16d9ee, 
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.6
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.lookAt(point);
        ring.position.copy(point.normalize().multiplyScalar(1.011));
        marker.add(ring);

        // Create data sweep lines
        createDataLines(point);

        // Call callback
        onLocationSelect(lat, lon);
      }
    };

    // Create animated data lines
    const createDataLines = (targetPoint) => {
      // Remove old lines
      dataLinesRef.current.forEach(line => {
        globe.remove(line);
        line.geometry.dispose();
        line.material.dispose();
      });
      dataLinesRef.current = [];

      // Create multiple sweeping lines
      for (let i = 0; i < 5; i++) {
        const points = [];
        const segments = 50;
        
        for (let j = 0; j <= segments; j++) {
          const t = j / segments;
          const angle = t * Math.PI * 2 + (i * Math.PI * 2 / 5);
          const radius = 1.005;
          
          points.push(new THREE.Vector3(
            Math.cos(angle) * radius * Math.cos(t * Math.PI),
            Math.sin(t * Math.PI) * radius,
            Math.sin(angle) * radius * Math.cos(t * Math.PI)
          ));
        }

        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points);
        const lineMaterial = new THREE.LineBasicMaterial({ 
          color: 0x16d9ee,
          transparent: true,
          opacity: 0.4,
          linewidth: 2
        });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        line.userData.phase = i * 0.2;
        globe.add(line);
        dataLinesRef.current.push(line);
      }
    };

    containerRef.current.addEventListener('mousemove', handleMouseMove);
    containerRef.current.addEventListener('mouseenter', handleMouseEnter);
    containerRef.current.addEventListener('mouseleave', handleMouseLeave);
    containerRef.current.addEventListener('click', handleClick);

    // Animation loop
    let rotationSpeed = 0.001;
    const animate = () => {
      // Rotate globe (pause on hover)
      if (!isHoveredRef.current) {
        globe.rotation.y += rotationSpeed;
      }

      // Animate data lines
      dataLinesRef.current.forEach((line, i) => {
        if (line.material.opacity > 0) {
          line.material.opacity -= 0.005;
          line.rotation.y += 0.02;
        }
      });

      // Animate marker pulse
      if (selectedMarkerRef.current) {
        const ring = selectedMarkerRef.current.children[0];
        if (ring) {
          const scale = 1 + Math.sin(Date.now() * 0.003) * 0.3;
          ring.scale.set(scale, scale, 1);
        }
      }

      renderer.render(scene, camera);
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (containerRef.current) {
        containerRef.current.removeEventListener('mousemove', handleMouseMove);
        containerRef.current.removeEventListener('mouseenter', handleMouseEnter);
        containerRef.current.removeEventListener('mouseleave', handleMouseLeave);
        containerRef.current.removeEventListener('click', handleClick);
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
      
      // Dispose of resources
      sphereGeometry.dispose();
      earthMaterial.dispose();
      wireframeGeometry.dispose();
      wireframeMaterial.dispose();
      glowGeometry.dispose();
      glowMaterial.dispose();
      dataLinesRef.current.forEach(line => {
        line.geometry.dispose();
        line.material.dispose();
      });
    };
  }, [onLocationSelect]);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full rounded-xl overflow-hidden cursor-pointer"
      style={{ minHeight: '500px' }}
    />
  );
};

export default Globe3D;
