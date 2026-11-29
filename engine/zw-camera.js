/* ZsRoom Reimagined · engine/zw-camera.js
 * Smooth player-follow camera (Stardew-style): dead zone, gentle look-ahead,
 * frame-rate independent exponential smoothing, zoom, and bounds clamping.
 *
 * World coordinates: 1 unit = 1 plate pixel, origin top-left of the map.
 * Screen (logical) coordinates: the canvas logical viewport, viewW × viewH.
 * screen = (world - cam.topLeft) × zoom
 */
(function(){
  'use strict';
  const ZW = window.ZW;
  const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

  class Camera {
    constructor(){
      this.cx = 0; this.cy = 0;            // camera centre in world units
      this.zoom = 1; this.targetZoom = 1;
      this.minZoom = 0.5; this.maxZoom = 3;
      this.viewW = 1536; this.viewH = 1024; // logical viewport
      this.bounds = null;                  // {x,y,w,h} in world units
      this.deadzone = {w: 0.18, h: 0.16};  // fraction of the visible area
      this.lerp = 6;                       // per second
      this.zoomLerp = 8;
      this.lookAhead = 48;                 // world units in the walking direction
      this.look = {x: 0, y: 0};
      this.mode = 'follow';                // 'follow' | 'fixed'
    }
    configure(cfg, isMobile){
      cfg = cfg || {};
      this.mode = cfg.mode || 'follow';
      const z = cfg.zoom || {};
      this.targetZoom = this.zoom = typeof z === 'number' ? z : (isMobile ? (z.mobile || z.default || 1) : (z.default || 1));
      this.minZoom = cfg.minZoom || 0.5; this.maxZoom = cfg.maxZoom || 3;
      if (cfg.deadzone) this.deadzone = cfg.deadzone;
      if (cfg.lerp) this.lerp = cfg.lerp;
      if (cfg.lookAhead != null) this.lookAhead = cfg.lookAhead;
      this.bounds = cfg.bounds ? {x: cfg.bounds[0], y: cfg.bounds[1], w: cfg.bounds[2], h: cfg.bounds[3]} : null;
    }
    get visW(){ return this.viewW / this.zoom; }
    get visH(){ return this.viewH / this.zoom; }
    get x(){ return this.cx - this.visW / 2; }
    get y(){ return this.cy - this.visH / 2; }
    setZoom(z){ this.targetZoom = Math.max(this.minZoom, Math.min(this.maxZoom, z)); }
    clamp(){
      const b = this.bounds; if (!b) return;
      const hw = this.visW / 2, hh = this.visH / 2;
      this.cx = this.visW >= b.w ? b.x + b.w / 2 : Math.max(b.x + hw, Math.min(b.x + b.w - hw, this.cx));
      this.cy = this.visH >= b.h ? b.y + b.h / 2 : Math.max(b.y + hh, Math.min(b.y + b.h - hh, this.cy));
    }
    snap(tx, ty){ this.cx = tx; this.cy = ty; this.look = {x: 0, y: 0}; this.zoom = this.targetZoom; this.clamp(); }
    /** vx,vy: the target's current velocity (world units/s) for look-ahead. */
    follow(tx, ty, dt, vx = 0, vy = 0){
      this.zoom += (this.targetZoom - this.zoom) * ease(this.zoomLerp, dt);
      if (this.mode === 'fixed') { this.clamp(); return; }
      const sp = Math.hypot(vx, vy);
      const lx = sp > 1 ? vx / sp * this.lookAhead : 0, ly = sp > 1 ? vy / sp * this.lookAhead * 0.6 : 0;
      this.look.x += (lx - this.look.x) * ease(2.2, dt);
      this.look.y += (ly - this.look.y) * ease(2.2, dt);
      const gx = tx + this.look.x, gy = ty + this.look.y;
      const dzw = this.visW * this.deadzone.w / 2, dzh = this.visH * this.deadzone.h / 2;
      let wantX = this.cx, wantY = this.cy;
      if (gx < this.cx - dzw) wantX = gx + dzw; else if (gx > this.cx + dzw) wantX = gx - dzw;
      if (gy < this.cy - dzh) wantY = gy + dzh; else if (gy > this.cy + dzh) wantY = gy - dzh;
      const k = ease(this.lerp, dt);
      this.cx += (wantX - this.cx) * k; this.cy += (wantY - this.cy) * k;
      this.clamp();
    }
    worldToScreen(x, y){ return {x: (x - this.x) * this.zoom, y: (y - this.y) * this.zoom}; }
    screenToWorld(x, y){ return {x: x / this.zoom + this.x, y: y / this.zoom + this.y}; }
    visible(){ return {x: this.x, y: this.y, w: this.visW, h: this.visH}; }
  }
  ZW.Camera = Camera;
})();
