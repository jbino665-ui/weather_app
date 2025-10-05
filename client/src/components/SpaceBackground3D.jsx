import React, { useEffect, useRef } from 'react';

const SpaceBackground3D = () => {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: null, y: null });
  const animationFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let stars = [];
    let planets = [];
    let shootingStars = [];
    let nebulaClouds = [];
    let geometricParticles = [];
    let particleConnection = null;
    let gridWave = null;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Star class with 3D depth
    class Star {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.z = Math.random() * 1000; // Depth
        this.size = Math.random() * 2 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.2;
        this.speedY = (Math.random() - 0.5) * 0.2;
        this.opacity = Math.random() * 0.5 + 0.3;
        this.twinkleSpeed = Math.random() * 0.02 + 0.005;
        this.twinklePhase = Math.random() * Math.PI * 2;
        this.baseOpacity = this.opacity;
        // Color variety: white, cyan, blue, purple
        const colors = [
          '255, 255, 255',
          '22, 211, 238',
          '100, 150, 255',
          '200, 150, 255'
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update(mouseX, mouseY) {
        // Parallax effect based on depth
        const depthFactor = 1 - this.z / 1000;
        
        // Drift movement
        this.x += this.speedX * depthFactor;
        this.y += this.speedY * depthFactor;

        // Mouse parallax
        if (mouseX !== null && mouseY !== null) {
          const centerX = canvas.width / 2;
          const centerY = canvas.height / 2;
          const mouseOffsetX = (mouseX - centerX) * 0.01 * depthFactor;
          const mouseOffsetY = (mouseY - centerY) * 0.01 * depthFactor;
          this.x -= mouseOffsetX;
          this.y -= mouseOffsetY;
        }

        // Wrap around edges
        if (this.x > canvas.width) this.x = 0;
        if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        if (this.y < 0) this.y = canvas.height;

        // Twinkle effect
        this.twinklePhase += this.twinkleSpeed;
        this.opacity = this.baseOpacity + Math.sin(this.twinklePhase) * 0.3;
      }

      draw() {
        const depthFactor = 1 - this.z / 1000;
        const size = this.size * depthFactor;
        const opacity = this.opacity * depthFactor;

        ctx.fillStyle = `rgba(${this.color}, ${opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
        ctx.fill();

        // Add glow for closer stars
        if (depthFactor > 0.7 && size > 1) {
          ctx.shadowBlur = 5 * depthFactor;
          ctx.shadowColor = `rgba(${this.color}, ${opacity * 0.8})`;
          ctx.beginPath();
          ctx.arc(this.x, this.y, size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }
    }

    // Planet class
    class Planet {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 40 + 20;
        this.speedX = (Math.random() - 0.5) * 0.1;
        this.speedY = (Math.random() - 0.5) * 0.1;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.01;
        
        // Planet colors
        const planetTypes = [
          { color1: '#1e3a8a', color2: '#3b82f6', glow: '59, 130, 246' }, // Blue
          { color1: '#7c2d12', color2: '#ea580c', glow: '234, 88, 12' }, // Orange
          { color1: '#4c1d95', color2: '#8b5cf6', glow: '139, 92, 246' }, // Purple
          { color1: '#134e4a', color2: '#14b8a6', glow: '20, 184, 166' }, // Teal
        ];
        this.type = planetTypes[Math.floor(Math.random() * planetTypes.length)];
      }

      update(mouseX, mouseY) {
        this.x += this.speedX;
        this.y += this.speedY;
        this.rotation += this.rotationSpeed;

        // Mouse parallax
        if (mouseX !== null && mouseY !== null) {
          const centerX = canvas.width / 2;
          const centerY = canvas.height / 2;
          const mouseOffsetX = (mouseX - centerX) * 0.005;
          const mouseOffsetY = (mouseY - centerY) * 0.005;
          this.x -= mouseOffsetX;
          this.y -= mouseOffsetY;
        }

        // Wrap around edges
        if (this.x > canvas.width + this.size) this.x = -this.size;
        if (this.x < -this.size) this.x = canvas.width + this.size;
        if (this.y > canvas.height + this.size) this.y = -this.size;
        if (this.y < -this.size) this.y = canvas.height + this.size;
      }

      draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Planet glow
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size * 1.5);
        gradient.addColorStop(0, `rgba(${this.type.glow}, 0.1)`);
        gradient.addColorStop(0.5, `rgba(${this.type.glow}, 0.05)`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Planet body
        const planetGradient = ctx.createRadialGradient(
          -this.size * 0.3, -this.size * 0.3, 0,
          0, 0, this.size
        );
        planetGradient.addColorStop(0, this.type.color2);
        planetGradient.addColorStop(1, this.type.color1);
        ctx.fillStyle = planetGradient;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();

        // Planet details (stripes/bands)
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = this.type.color1;
        ctx.lineWidth = 2;
        for (let i = -this.size; i < this.size; i += this.size / 3) {
          ctx.beginPath();
          ctx.ellipse(0, i, this.size * 0.9, this.size * 0.1, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        ctx.restore();
      }
    }

    // Shooting Star class
    class ShootingStar {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height * 0.5; // Top half
        this.length = Math.random() * 80 + 40;
        this.speed = Math.random() * 10 + 5;
        this.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.5;
        this.opacity = 1;
        this.life = 1;
      }

      update() {
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;
        this.life -= 0.01;
        this.opacity = this.life;

        if (this.life <= 0 || this.x > canvas.width || this.y > canvas.height) {
          // Small chance to respawn
          if (Math.random() < 0.001) {
            this.reset();
          }
        }
      }

      draw() {
        if (this.life <= 0) return;

        const gradient = ctx.createLinearGradient(
          this.x, this.y,
          this.x - Math.cos(this.angle) * this.length,
          this.y - Math.sin(this.angle) * this.length
        );
        gradient.addColorStop(0, `rgba(255, 255, 255, ${this.opacity})`);
        gradient.addColorStop(0.5, `rgba(22, 211, 238, ${this.opacity * 0.5})`);
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(
          this.x - Math.cos(this.angle) * this.length,
          this.y - Math.sin(this.angle) * this.length
        );
        ctx.stroke();
      }
    }

    // Nebula Cloud class
    class NebulaCloud {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 300 + 200;
        this.speedX = (Math.random() - 0.5) * 0.05;
        this.speedY = (Math.random() - 0.5) * 0.05;
        this.opacity = Math.random() * 0.1 + 0.05;
        this.pulseSpeed = Math.random() * 0.01 + 0.005;
        this.pulsePhase = Math.random() * Math.PI * 2;
        
        // Nebula colors
        const colors = [
          ['138, 43, 226', '75, 0, 130'], // Purple
          ['0, 100, 200', '0, 50, 150'], // Blue
          ['200, 50, 100', '150, 0, 50'], // Pink
          ['0, 150, 150', '0, 100, 100'], // Cyan
        ];
        this.colors = colors[Math.floor(Math.random() * colors.length)];
      }

      update(mouseX, mouseY) {
        this.x += this.speedX;
        this.y += this.speedY;
        this.pulsePhase += this.pulseSpeed;

        // Mouse parallax (slower than stars)
        if (mouseX !== null && mouseY !== null) {
          const centerX = canvas.width / 2;
          const centerY = canvas.height / 2;
          const mouseOffsetX = (mouseX - centerX) * 0.002;
          const mouseOffsetY = (mouseY - centerY) * 0.002;
          this.x -= mouseOffsetX;
          this.y -= mouseOffsetY;
        }

        // Wrap around edges
        if (this.x > canvas.width + this.size) this.x = -this.size;
        if (this.x < -this.size) this.x = canvas.width + this.size;
        if (this.y > canvas.height + this.size) this.y = -this.size;
        if (this.y < -this.size) this.y = canvas.height + this.size;
      }

      draw() {
        const pulseOpacity = this.opacity + Math.sin(this.pulsePhase) * 0.02;

        // Multiple gradient layers for nebula effect
        for (let i = 0; i < 3; i++) {
          const offset = i * 30;
          const gradient = ctx.createRadialGradient(
            this.x + offset, this.y + offset, 0,
            this.x + offset, this.y + offset, this.size
          );
          gradient.addColorStop(0, `rgba(${this.colors[0]}, ${pulseOpacity})`);
          gradient.addColorStop(0.5, `rgba(${this.colors[1]}, ${pulseOpacity * 0.5})`);
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(this.x + offset, this.y + offset, this.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 3D Geometric Particle class (NEW!)
    class GeometricParticle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.z = Math.random() * 1000;
        this.size = Math.random() * 15 + 5;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        this.speedZ = (Math.random() - 0.5) * 2;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.05;
        this.type = Math.floor(Math.random() * 3); // 0: cube, 1: pyramid, 2: diamond
        this.opacity = Math.random() * 0.3 + 0.2;
        const colors = ['22, 211, 238', '139, 92, 246', '236, 72, 153'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update(mouseX, mouseY) {
        const depthFactor = 1 - this.z / 1000;
        this.x += this.speedX * depthFactor;
        this.y += this.speedY * depthFactor;
        this.z += this.speedZ;
        this.rotation += this.rotationSpeed;

        // Mouse interaction
        if (mouseX !== null && mouseY !== null) {
          const dx = mouseX - this.x;
          const dy = mouseY - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 150) {
            this.x -= dx * 0.01;
            this.y -= dy * 0.01;
          }
        }

        // Wrap depth
        if (this.z > 1000) this.z = 0;
        if (this.z < 0) this.z = 1000;

        // Wrap edges
        if (this.x > canvas.width) this.x = 0;
        if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        if (this.y < 0) this.y = canvas.height;
      }

      draw() {
        const depthFactor = 1 - this.z / 1000;
        const size = this.size * depthFactor;
        const opacity = this.opacity * depthFactor;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.globalAlpha = opacity;

        if (this.type === 0) {
          // Cube wireframe
          ctx.strokeStyle = `rgba(${this.color}, ${opacity})`;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(-size / 2, -size / 2, size, size);
          ctx.strokeRect(-size / 3, -size / 3, size * 0.66, size * 0.66);
          ctx.beginPath();
          ctx.moveTo(-size / 2, -size / 2);
          ctx.lineTo(-size / 3, -size / 3);
          ctx.moveTo(size / 2, -size / 2);
          ctx.lineTo(size / 3, -size / 3);
          ctx.moveTo(-size / 2, size / 2);
          ctx.lineTo(-size / 3, size / 3);
          ctx.moveTo(size / 2, size / 2);
          ctx.lineTo(size / 3, size / 3);
          ctx.stroke();
        } else if (this.type === 1) {
          // Pyramid
          ctx.strokeStyle = `rgba(${this.color}, ${opacity})`;
          ctx.fillStyle = `rgba(${this.color}, ${opacity * 0.3})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -size);
          ctx.lineTo(-size / 2, size / 2);
          ctx.lineTo(size / 2, size / 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // Diamond
          ctx.strokeStyle = `rgba(${this.color}, ${opacity})`;
          ctx.fillStyle = `rgba(${this.color}, ${opacity * 0.3})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -size);
          ctx.lineTo(size / 2, 0);
          ctx.lineTo(0, size);
          ctx.lineTo(-size / 2, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    // Particle Connection class (NEW!)
    class ParticleConnection {
      constructor(particles) {
        this.particles = particles;
        this.maxDistance = 150;
      }

      draw() {
        for (let i = 0; i < this.particles.length; i++) {
          for (let j = i + 1; j < this.particles.length; j++) {
            const dx = this.particles[i].x - this.particles[j].x;
            const dy = this.particles[i].y - this.particles[j].y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < this.maxDistance) {
              const opacity = (1 - distance / this.maxDistance) * 0.15;
              ctx.strokeStyle = `rgba(22, 211, 238, ${opacity})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(this.particles[i].x, this.particles[i].y);
              ctx.lineTo(this.particles[j].x, this.particles[j].y);
              ctx.stroke();
            }
          }
        }
      }
    }

    // 3D Grid Wave class (NEW!)
    class GridWave {
      constructor() {
        this.time = 0;
        this.gridSize = 50;
        this.amplitude = 20;
        this.frequency = 0.02;
      }

      update() {
        this.time += 0.02;
      }

      draw() {
        ctx.save();
        ctx.globalAlpha = 0.1;
        ctx.strokeStyle = 'rgba(22, 211, 238, 0.3)';
        ctx.lineWidth = 1;

        // Draw horizontal grid lines with wave effect
        for (let y = 0; y < canvas.height; y += this.gridSize) {
          ctx.beginPath();
          for (let x = 0; x < canvas.width; x += 5) {
            const wave = Math.sin(x * this.frequency + this.time) * this.amplitude;
            const yPos = y + wave + Math.sin(this.time + y * 0.01) * 10;
            if (x === 0) {
              ctx.moveTo(x, yPos);
            } else {
              ctx.lineTo(x, yPos);
            }
          }
          ctx.stroke();
        }

        // Draw vertical grid lines with wave effect
        for (let x = 0; x < canvas.width; x += this.gridSize) {
          ctx.beginPath();
          for (let y = 0; y < canvas.height; y += 5) {
            const wave = Math.sin(y * this.frequency + this.time) * this.amplitude;
            const xPos = x + wave + Math.cos(this.time + x * 0.01) * 10;
            if (y === 0) {
              ctx.moveTo(xPos, y);
            } else {
              ctx.lineTo(xPos, y);
            }
          }
          ctx.stroke();
        }

        ctx.restore();
      }
    }

    // Create nebula clouds (background layer)
    for (let i = 0; i < 5; i++) {
      nebulaClouds.push(new NebulaCloud());
    }

    // Create stars with depth
    const starCount = Math.floor((canvas.width * canvas.height) / 5000);
    for (let i = 0; i < starCount; i++) {
      stars.push(new Star());
    }

    // Create planets
    for (let i = 0; i < 4; i++) {
      planets.push(new Planet());
    }

    // Create shooting stars
    for (let i = 0; i < 3; i++) {
      shootingStars.push(new ShootingStar());
    }

    // Create geometric particles (NEW!)
    for (let i = 0; i < 20; i++) {
      geometricParticles.push(new GeometricParticle());
    }

    // Create particle connection system (NEW!)
    particleConnection = new ParticleConnection(geometricParticles);

    // Create grid wave (NEW!)
    gridWave = new GridWave();

    // Animation loop
    const animate = () => {
      // Clear canvas with deep space color
      ctx.fillStyle = 'rgba(5, 10, 20, 0.3)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw 3D grid wave (background layer - NEW!)
      if (gridWave) {
        gridWave.update();
        gridWave.draw();
      }

      // Draw nebula clouds (background)
      nebulaClouds.forEach(cloud => {
        cloud.update(mouseRef.current.x, mouseRef.current.y);
        cloud.draw();
      });

      // Draw stars (sorted by depth for proper layering)
      stars.sort((a, b) => b.z - a.z);
      stars.forEach(star => {
        star.update(mouseRef.current.x, mouseRef.current.y);
        star.draw();
      });

      // Draw geometric particles (NEW!)
      geometricParticles.forEach(particle => {
        particle.update(mouseRef.current.x, mouseRef.current.y);
        particle.draw();
      });

      // Draw particle connections (NEW!)
      if (particleConnection) {
        particleConnection.draw();
      }

      // Draw planets
      planets.forEach(planet => {
        planet.update(mouseRef.current.x, mouseRef.current.y);
        planet.draw();
      });

      // Draw shooting stars (foreground)
      shootingStars.forEach(star => {
        star.update();
        star.draw();
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Mouse move handler
    const handleMouseMove = (e) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouseRef.current.x = null;
      mouseRef.current.y = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    // Cleanup
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ 
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        pointerEvents: 'none',
        background: 'linear-gradient(to bottom, #000000, #0a0e1a, #0a1628)'
      }}
    />
  );
};

export default SpaceBackground3D;