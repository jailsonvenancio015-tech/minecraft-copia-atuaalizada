/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import type { SkinArmModel } from '../../types/game.ts';
import { generatePresetSkinDataUrl, PRESET_SKINS } from '../skin.ts';

function setBoxSkinUvs(
  geo: THREE.BoxGeometry,
  texX: number,
  texY: number,
  w: number,
  h: number,
  d: number,
  flipX = false,
): void {
  const tw = 64;
  const th = 64;

  // Map pixel rect [x, y, pw, ph] (y from top) to Three.js UV rect [u0, v0, u1, v1]
  const rect = (x: number, y: number, pw: number, ph: number): [number, number, number, number] => {
    const u0 = x / tw;
    const u1 = (x + pw) / tw;
    const v1 = 1 - y / th;
    const v0 = 1 - (y + ph) / th;
    return flipX ? [u1, v0, u0, v1] : [u0, v0, u1, v1];
  };

  // Minecraft skin box net layout:
  // Top:    (texX + d, texY, w, d)
  // Bottom: (texX + d + w, texY, w, d)
  // Right:  (texX, texY + d, d, h)
  // Front:  (texX + d, texY + d, w, h)
  // Left:   (texX + d + w, texY + d, d, h)
  // Back:   (texX + d + w + d, texY + d, w, h)
  // Three.js BoxGeometry face order: 0:+X (viewer's right / player's left), 1:-X, 2:+Y, 3:-Y, 4:+Z (front), 5:-Z (back)
  const faces: [number, number, number, number][] = [
    flipX ? rect(texX, texY + d, d, h) : rect(texX + d + w, texY + d, d, h), // +X
    flipX ? rect(texX + d + w, texY + d, d, h) : rect(texX, texY + d, d, h), // -X
    rect(texX + d, texY, w, d),                                              // +Y top
    rect(texX + d + w, texY, w, d),                                          // -Y bottom
    rect(texX + d, texY + d, w, h),                                          // +Z front
    rect(texX + d + w + d, texY + d, w, h),                                  // -Z back
  ];

  const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
  const arr = uvAttr.array as Float32Array;
  for (let f = 0; f < 6; f++) {
    const [u0, v0, u1, v1] = faces[f];
    const base = f * 8;
    // BoxGeometry vertices per face: top-left, top-right, bottom-left, bottom-right
    arr[base + 0] = u0; arr[base + 1] = v1;
    arr[base + 2] = u1; arr[base + 3] = v1;
    arr[base + 4] = u0; arr[base + 5] = v0;
    arr[base + 6] = u1; arr[base + 7] = v0;
  }
  uvAttr.needsUpdate = true;
}

export class PlayerAvatar {
  public readonly root = new THREE.Group();
  public readonly bodyGroup = new THREE.Group();
  public readonly headPivot = new THREE.Group();
  public readonly rightArmPivot = new THREE.Group();
  public readonly leftArmPivot = new THREE.Group();
  public readonly rightLegPivot = new THREE.Group();
  public readonly leftLegPivot = new THREE.Group();

  private innerMat: THREE.MeshStandardMaterial;
  private outerMat: THREE.MeshStandardMaterial;
  private texture: THREE.Texture | null = null;
  private nametagSprite: THREE.Sprite | null = null;
  private currentSkinUrl = '';
  private currentModel: SkinArmModel = 'classic';
  private walkPhase = 0;
  private disposed = false;

  private armMeshes: THREE.Mesh[] = [];
  private allGeos: THREE.BufferGeometry[] = [];

  constructor(options: {
    skinDataUrl?: string;
    skinModel?: SkinArmModel;
    name?: string;
    handle?: string;
    showNametag?: boolean;
    scale?: number;
  } = {}) {
    // 1 pixel = 1/16 world unit when scale = 1 -> total height 32px = 2.0m; default scale 1.75 fits 3.5u in V55 (BLOCK_SIZE=2)
    const scale = options.scale ?? 1.75;
    this.root.scale.setScalar(scale);

    this.innerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.04,
      alphaTest: 0.5,
    });
    this.outerMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.72,
      metalness: 0.04,
      transparent: true,
      alphaTest: 0.1,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    this.bodyGroup.position.set(0, 0, 0);
    this.root.add(this.bodyGroup);

    const px = 1 / 16;

    // Head pivot at neck y = 24px
    this.headPivot.position.set(0, 24 * px, 0);
    const headGeo = new THREE.BoxGeometry(8 * px, 8 * px, 8 * px);
    setBoxSkinUvs(headGeo, 0, 0, 8, 8, 8);
    headGeo.translate(0, 4 * px, 0);
    const headMesh = new THREE.Mesh(headGeo, this.innerMat);
    headMesh.castShadow = true;

    const hatGeo = new THREE.BoxGeometry(8.6 * px, 8.6 * px, 8.6 * px);
    setBoxSkinUvs(hatGeo, 32, 0, 8, 8, 8);
    hatGeo.translate(0, 4 * px, 0);
    const hatMesh = new THREE.Mesh(hatGeo, this.outerMat);
    this.headPivot.add(headMesh, hatMesh);
    this.bodyGroup.add(this.headPivot);
    this.allGeos.push(headGeo, hatGeo);

    // Torso: y 12..24px
    const torsoGeo = new THREE.BoxGeometry(8 * px, 12 * px, 4 * px);
    setBoxSkinUvs(torsoGeo, 16, 16, 8, 12, 4);
    const torsoMesh = new THREE.Mesh(torsoGeo, this.innerMat);
    torsoMesh.position.set(0, 18 * px, 0);
    torsoMesh.castShadow = true;

    const jacketGeo = new THREE.BoxGeometry(8.45 * px, 12.45 * px, 4.45 * px);
    setBoxSkinUvs(jacketGeo, 16, 32, 8, 12, 4);
    const jacketMesh = new THREE.Mesh(jacketGeo, this.outerMat);
    jacketMesh.position.set(0, 18 * px, 0);
    this.bodyGroup.add(torsoMesh, jacketMesh);
    this.allGeos.push(torsoGeo, jacketGeo);

    // Right Leg (x = -2px, y pivot = 12px)
    this.rightLegPivot.position.set(-2 * px, 12 * px, 0);
    const rLegGeo = new THREE.BoxGeometry(4 * px, 12 * px, 4 * px);
    setBoxSkinUvs(rLegGeo, 0, 16, 4, 12, 4);
    rLegGeo.translate(0, -6 * px, 0);
    const rLegMesh = new THREE.Mesh(rLegGeo, this.innerMat);
    rLegMesh.castShadow = true;

    const rPantGeo = new THREE.BoxGeometry(4.4 * px, 12.4 * px, 4.4 * px);
    setBoxSkinUvs(rPantGeo, 0, 32, 4, 12, 4);
    rPantGeo.translate(0, -6 * px, 0);
    const rPantMesh = new THREE.Mesh(rPantGeo, this.outerMat);
    this.rightLegPivot.add(rLegMesh, rPantMesh);

    // Left Leg (x = +2px, y pivot = 12px)
    this.leftLegPivot.position.set(2 * px, 12 * px, 0);
    const lLegGeo = new THREE.BoxGeometry(4 * px, 12 * px, 4 * px);
    setBoxSkinUvs(lLegGeo, 16, 48, 4, 12, 4);
    lLegGeo.translate(0, -6 * px, 0);
    const lLegMesh = new THREE.Mesh(lLegGeo, this.innerMat);
    lLegMesh.castShadow = true;

    const lPantGeo = new THREE.BoxGeometry(4.4 * px, 12.4 * px, 4.4 * px);
    setBoxSkinUvs(lPantGeo, 0, 48, 4, 12, 4);
    lPantGeo.translate(0, -6 * px, 0);
    const lPantMesh = new THREE.Mesh(lPantGeo, this.outerMat);
    this.leftLegPivot.add(lLegMesh, lPantMesh);

    this.bodyGroup.add(this.rightLegPivot, this.leftLegPivot);
    this.allGeos.push(rLegGeo, rPantGeo, lLegGeo, lPantGeo);

    this.bodyGroup.add(this.rightArmPivot, this.leftArmPivot);
    this.rebuildArms(options.skinModel || 'classic');

    if (options.showNametag && options.name) {
      this.setNametag(options.name, options.handle || '');
    }

    const skinUrl = options.skinDataUrl || generatePresetSkinDataUrl(PRESET_SKINS[0]);
    this.setSkin(skinUrl, options.skinModel || 'classic');
  }

  private rebuildArms(model: SkinArmModel): void {
    this.currentModel = model;
    for (const m of this.armMeshes) {
      m.parent?.remove(m);
      m.geometry.dispose();
    }
    this.armMeshes = [];

    const px = 1 / 16;
    const armW = model === 'slim' ? 3 : 4;
    const armX = model === 'slim' ? 5.5 * px : 6 * px;

    this.rightArmPivot.position.set(-armX, 22 * px, 0);
    this.leftArmPivot.position.set(armX, 22 * px, 0);

    const rArmGeo = new THREE.BoxGeometry(armW * px, 12 * px, 4 * px);
    setBoxSkinUvs(rArmGeo, 40, 16, armW, 12, 4);
    rArmGeo.translate(0, -4 * px, 0);
    const rArmMesh = new THREE.Mesh(rArmGeo, this.innerMat);
    rArmMesh.castShadow = true;

    const rSleeveGeo = new THREE.BoxGeometry((armW + 0.4) * px, 12.4 * px, 4.4 * px);
    setBoxSkinUvs(rSleeveGeo, 40, 32, armW, 12, 4);
    rSleeveGeo.translate(0, -4 * px, 0);
    const rSleeveMesh = new THREE.Mesh(rSleeveGeo, this.outerMat);
    this.rightArmPivot.add(rArmMesh, rSleeveMesh);

    const lArmGeo = new THREE.BoxGeometry(armW * px, 12 * px, 4 * px);
    setBoxSkinUvs(lArmGeo, 32, 48, armW, 12, 4);
    lArmGeo.translate(0, -4 * px, 0);
    const lArmMesh = new THREE.Mesh(lArmGeo, this.innerMat);
    lArmMesh.castShadow = true;

    const lSleeveGeo = new THREE.BoxGeometry((armW + 0.4) * px, 12.4 * px, 4.4 * px);
    setBoxSkinUvs(lSleeveGeo, 48, 48, armW, 12, 4);
    lSleeveGeo.translate(0, -4 * px, 0);
    const lSleeveMesh = new THREE.Mesh(lSleeveGeo, this.outerMat);
    this.leftArmPivot.add(lArmMesh, lSleeveMesh);

    this.armMeshes.push(rArmMesh, rSleeveMesh, lArmMesh, lSleeveMesh);
  }

  setSkin(skinDataUrl: string, model?: SkinArmModel): void {
    const nextModel = model || this.currentModel;
    if (nextModel !== this.currentModel) {
      this.rebuildArms(nextModel);
    }
    const targetUrl = skinDataUrl || generatePresetSkinDataUrl(PRESET_SKINS[0]);
    if (targetUrl === this.currentSkinUrl && this.texture) return;
    this.currentSkinUrl = targetUrl;

    if (typeof Image === 'undefined') return;
    const img = new Image();
    img.onload = () => {
      if (this.disposed) return;
      const tex = new THREE.Texture(img);
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;

      if (this.texture) this.texture.dispose();
      this.texture = tex;
      this.innerMat.map = tex;
      this.outerMat.map = tex;
      this.innerMat.needsUpdate = true;
      this.outerMat.needsUpdate = true;
    };
    img.src = targetUrl;
  }

  setNametag(name: string, handle: string): void {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const label = handle ? `${name} (@${handle})` : name;
    ctx.font = 'bold 42px "Courier New", monospace';
    const w = Math.min(490, Math.max(140, ctx.measureText(label).width + 44));
    const x = (512 - w) / 2;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
    ctx.fillRect(x, 26, w, 74);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, 26, w, 74);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#111111';
    ctx.fillText(label, 258, 66);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, 256, 63);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    if (this.nametagSprite) {
      (this.nametagSprite.material as THREE.SpriteMaterial).map?.dispose();
      (this.nametagSprite.material as THREE.SpriteMaterial).dispose();
      this.root.remove(this.nametagSprite);
    }

    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false });
    const spr = new THREE.Sprite(mat);
    spr.position.set(0, 2.38, 0);
    spr.scale.set(2.2, 0.55, 1);
    this.nametagSprite = spr;
    this.root.add(spr);
  }

  animate(dt: number, params: {
    speed: number;
    yaw: number;
    pitch: number;
    crouching: boolean;
    flying: boolean;
    swingProgress: number; // 0..1
    idleSway?: number;
  }): void {
    const moveFactor = Math.min(1.3, params.speed / 8.5);
    this.walkPhase += dt * (2.5 + moveFactor * 9.5);

    const limbAmp = moveFactor > 0.05 ? Math.min(0.85, moveFactor * 0.72) : 0;
    const idleArm = Math.sin(this.walkPhase * 0.6) * (params.idleSway ?? 0.04);

    // Three.js camera looks down -Z, avatar's front face is +Z, so align body yaw cleanly
    this.root.rotation.y = params.yaw + Math.PI;
    this.headPivot.rotation.x = THREE.MathUtils.clamp(-params.pitch, -1.1, 1.1);

    const swingWave = Math.sin(this.walkPhase);
    let rArmX = -swingWave * limbAmp + idleArm;
    if (params.swingProgress > 0) {
      const s = Math.sin(params.swingProgress * Math.PI);
      rArmX -= s * 1.45;
    }

    this.rightArmPivot.rotation.x = rArmX;
    this.leftArmPivot.rotation.x = swingWave * limbAmp - idleArm;
    this.rightArmPivot.rotation.z = params.flying ? -0.25 : 0.03;
    this.leftArmPivot.rotation.z = params.flying ? 0.25 : -0.03;

    if (params.flying) {
      this.rightLegPivot.rotation.x = -0.18 + swingWave * limbAmp * 0.25;
      this.leftLegPivot.rotation.x = 0.12 - swingWave * limbAmp * 0.25;
    } else {
      this.rightLegPivot.rotation.x = swingWave * limbAmp;
      this.leftLegPivot.rotation.x = -swingWave * limbAmp;
    }

    if (params.crouching) {
      this.bodyGroup.position.y = -0.14;
      this.bodyGroup.rotation.x = 0.28;
      this.headPivot.rotation.x -= 0.22;
    } else {
      this.bodyGroup.position.y = 0;
      this.bodyGroup.rotation.x = 0;
    }
  }

  dispose(): void {
    this.disposed = true;
    for (const g of this.allGeos) g.dispose();
    for (const m of this.armMeshes) m.geometry.dispose();
    this.texture?.dispose();
    this.innerMat.dispose();
    this.outerMat.dispose();
    if (this.nametagSprite) {
      (this.nametagSprite.material as THREE.SpriteMaterial).map?.dispose();
      (this.nametagSprite.material as THREE.SpriteMaterial).dispose();
    }
  }
}
