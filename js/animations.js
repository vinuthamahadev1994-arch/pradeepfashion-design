/* ==========================================================================
   PRADEEP FASHION — Luxury 3D Motion & Visual Engine
   GSAP ScrollTrigger (Parallax + Staggered Image Reveals)
   Smooth 3D Tilt + Specular Glare (Gallery & Cards)
   Lightweight Three.js 3D Silk-Motes Canvas (Hero Only)
   ========================================================================== */
(function () {
  "use strict";

  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* ---------- 1. Smooth 3D Tilt + Specular Glare (Desktop Fine Pointer) ---------- */
  function init3DTilt() {
    if (prefersReduced || !isFinePointer) return;
    var selectors = ".gallery-item, .product-card, .silhouette-card, .cargo-card, .value-card, .info-card";
    var cards = document.querySelectorAll(selectors);
    if (!cards.length) return;

    cards.forEach(function (card) {
      var isGallery = card.classList.contains("gallery-item");
      var maxTilt = isGallery ? 6.5 : 5;
      var rafId = null;
      var targetRX = 0, targetRY = 0, curRX = 0, curRY = 0;
      var hovering = false;

      function animate() {
        curRX += (targetRX - curRX) * 0.16;
        curRY += (targetRY - curRY) * 0.16;

        if (!hovering && Math.abs(curRX) < 0.05 && Math.abs(curRY) < 0.05) {
          card.style.transform = "";
          card.classList.remove("is-tilting");
          rafId = null;
          return;
        }

        var lift = hovering ? -5 : 0;
        card.style.transform =
          "perspective(1000px) translate3d(0," + lift + "px,0) rotateX(" +
          curRX.toFixed(2) + "deg) rotateY(" + curRY.toFixed(2) + "deg)";
        rafId = requestAnimationFrame(animate);
      }

      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        targetRX = (0.5 - py) * maxTilt * 2;
        targetRY = (px - 0.5) * maxTilt * 2;
        card.style.setProperty("--glare-x", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--glare-y", (py * 100).toFixed(1) + "%");
        if (!hovering) {
          hovering = true;
          card.classList.add("is-tilting");
        }
        if (!rafId) rafId = requestAnimationFrame(animate);
      });

      card.addEventListener("mouseleave", function () {
        hovering = false;
        targetRX = 0;
        targetRY = 0;
        if (!rafId) rafId = requestAnimationFrame(animate);
      });
    });
  }

  /* ---------- 2. GSAP ScrollTrigger Parallax & Image Reveals ---------- */
  function initGSAP() {
    if (prefersReduced || typeof window.gsap === "undefined") return;
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

    // Subtle Hero Typography Entrance
    var heroChildren = document.querySelectorAll(".hero-desktop .hero-inner > *");
    if (heroChildren.length) {
      gsap.fromTo(
        heroChildren,
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.1, ease: "power3.out", delay: 0.15, clearProps: "transform" }
      );
    }

    if (!ScrollTrigger) return;

    // 3D Parallax on Desktop Hero Background
    var heroDesktop = document.querySelector(".hero-desktop");
    var heroCarousel = document.querySelector(".hero-desktop .carousel");
    if (heroDesktop && heroCarousel && window.innerWidth >= 768) {
      gsap.to(heroCarousel, {
        yPercent: 14,
        scale: 1.07,
        ease: "none",
        scrollTrigger: {
          trigger: heroDesktop,
          start: "top top",
          end: "bottom top",
          scrub: 0.6
        }
      });
    }

    // 3D Parallax on About Portrait Frame
    var aboutPhoto = document.querySelector(".about-photo");
    if (aboutPhoto && window.innerWidth >= 768) {
      gsap.fromTo(
        aboutPhoto,
        { y: 24, rotateX: 3 },
        {
          y: -24,
          rotateX: -2,
          ease: "none",
          scrollTrigger: {
            trigger: aboutPhoto,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.7
          }
        }
      );
    }

    // Parallax on Floating Decorative Elements
    document.querySelectorAll("[data-parallax]").forEach(function (el) {
      var speed = parseFloat(el.getAttribute("data-parallax")) || 30;
      gsap.to(el, {
        y: speed,
        ease: "none",
        scrollTrigger: {
          trigger: el.parentElement || el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8
        }
      });
    });

    // Staggered Image & Card Reveal Animations on Scroll
    var batchTargets = document.querySelectorAll(".gallery-item, .silhouette-card, .product-card");
    if (batchTargets.length) {
      // Only animate initially visible items; hidden filtered cards stay clean
      var visibleTargets = Array.prototype.slice.call(batchTargets).filter(function (el) {
        return !el.hidden;
      });

      gsap.set(visibleTargets, { opacity: 0, y: 24, scale: 0.96 });

      ScrollTrigger.batch(visibleTargets, {
        start: "top 92%",
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            stagger: 0.055,
            ease: "power3.out",
            clearProps: "transform,opacity"
          });
        }
      });

      // Ensure filtered cards on collections/home reveal cleanly if previously hidden
      document.querySelectorAll(".chip[data-cat]").forEach(function (chip) {
        chip.addEventListener("click", function () {
          setTimeout(function () {
            document.querySelectorAll(".product-card:not([hidden])").forEach(function (card) {
              if (parseFloat(getComputedStyle(card).opacity) < 0.9) {
                gsap.to(card, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "power2.out", clearProps: "transform,opacity" });
              }
            });
            ScrollTrigger.refresh();
          }, 40);
        });
      });
    }
  }

  /* ---------- 3. Lightweight Three.js Hero 3D Silk-Motes Canvas ---------- */
  function initHeroThreeJS() {
    if (prefersReduced || window.innerWidth < 768 || typeof window.THREE === "undefined") return;
    var canvas = document.getElementById("hero3dCanvas");
    if (!canvas) return;

    var THREE = window.THREE;
    var container = canvas.parentElement;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch (err) {
      return;
    }

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 100);
    camera.position.z = 16;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(container.clientWidth, container.clientHeight, false);

    // Generate soft circular glow sprite in memory (zero network requests)
    var spriteCanvas = document.createElement("canvas");
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    var ctx = spriteCanvas.getContext("2d");
    var grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.35, "rgba(255,255,255,0.65)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    var spriteTexture = new THREE.CanvasTexture(spriteCanvas);

    // Yellow-Orange Saffron Marigold Palette Motes
    var palette = [
      new THREE.Color(0xFDE047),
      new THREE.Color(0xFBBF24),
      new THREE.Color(0xF59E0B),
      new THREE.Color(0xF97316),
      new THREE.Color(0xEA580C),
      new THREE.Color(0xFFFBEB)
    ];

    var count = 88;
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    var speeds = new Float32Array(count);

    for (var i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      var c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
      speeds[i] = 0.25 + Math.random() * 0.55;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    var mat = new THREE.PointsMaterial({
      size: 0.42,
      map: spriteTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    var points = new THREE.Points(geo, mat);
    scene.add(points);

    // Subtle 3D Silk Ribbon Wave (gold-magenta hairline in 3D space)
    var ribbonGeo = new THREE.PlaneGeometry(24, 3.2, 32, 4);
    var ribbonMat = new THREE.MeshBasicMaterial({
      color: 0xF7B519,
      wireframe: true,
      transparent: true,
      opacity: 0.11
    });
    var ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    ribbon.position.set(2, -1.8, -3);
    ribbon.rotation.x = -0.35;
    scene.add(ribbon);
    var baseRibbonPos = ribbonGeo.attributes.position.array.slice();

    var mouseX = 0, mouseY = 0;
    container.addEventListener("mousemove", function (e) {
      var r = container.getBoundingClientRect();
      mouseX = ((e.clientX - r.left) / r.width - 0.5) * 1.4;
      mouseY = ((e.clientY - r.top) / r.height - 0.5) * 0.9;
    }, { passive: true });

    var running = true;
    var raf = null;
    var clock = new THREE.Clock();

    function renderLoop() {
      if (!running) { raf = null; return; }
      var t = clock.getElapsedTime();

      // Gentle upward silk-mote drift
      var posArr = geo.attributes.position.array;
      for (var j = 0; j < count; j++) {
        posArr[j * 3 + 1] += speeds[j] * 0.008;
        posArr[j * 3] += Math.sin(t * 0.4 + j) * 0.0025;
        if (posArr[j * 3 + 1] > 7.5) posArr[j * 3 + 1] = -7.5;
      }
      geo.attributes.position.needsUpdate = true;

      // Subtle flowing silk wave on the 3D ribbon
      var rArr = ribbonGeo.attributes.position.array;
      for (var k = 0; k < rArr.length; k += 3) {
        var bx = baseRibbonPos[k];
        var by = baseRibbonPos[k + 1];
        rArr[k + 2] = Math.sin(bx * 0.35 + t * 0.9) * 0.65 + Math.cos(by * 0.8 + t * 0.6) * 0.25;
      }
      ribbonGeo.attributes.position.needsUpdate = true;

      // Smooth camera parallax toward cursor
      camera.position.x += (mouseX - camera.position.x) * 0.04;
      camera.position.y += (-mouseY - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      raf = requestAnimationFrame(renderLoop);
    }

    // Pause WebGL automatically when hero is scrolled out of view
    if ("IntersectionObserver" in window) {
      var heroIO = new IntersectionObserver(function (entries) {
        running = entries[0].isIntersecting && !document.hidden;
        if (running && !raf) renderLoop();
      }, { threshold: 0.05 });
      heroIO.observe(container);
    }

    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running && !raf) renderLoop();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth < 768) {
        running = false;
        return;
      }
      var w = container.clientWidth;
      var h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }, { passive: true });

    renderLoop();
  }

  function boot() {
    init3DTilt();
    initGSAP();
    initHeroThreeJS();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
