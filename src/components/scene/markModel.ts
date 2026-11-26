import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { eightPivot, frame, type WordmarkMotion } from "./composition";
import { letters, type markGlyphs } from "./markPaths";
import { eightGeometry, updateEightCap } from "./fluidEight";

// Radiance from a black studio with broad white softboxes and violet strips.
// The curved bevels pick up the panels at different angles.
function studioEnvironment() {
  const width = 256, height = 128;
  const data = new Float32Array(width * height * 4);
  const panels = [
    { u: .66, v: .69, w: .18, h: .095, rgb: [2.6, 1.65, 3.8] },
    { u: .76, v: .57, w: .19, h: .033, rgb: [1.1, .64, 1.9] },
    { u: .49, v: .52, w: .042, h: .24, rgb: [2.8, 2.1, 4.2] },
    { u: .93, v: .47, w: .05, h: .21, rgb: [1.8, 1.1, 3.0] },
    { u: .72, v: .36, w: .23, h: .073, rgb: [3.6, 2.1, 1.45] },
  ];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      data.set([.020, .012, .031, 1], index);
      for (const p of panels) {
        const du = Math.abs((x + .5) / width - p.u);
        const dx = Math.min(du, 1 - du) / p.w;
        const dy = ((y + .5) / height - p.v) / p.h;
        const power = Math.exp(-(dx ** 4) - dy ** 4);
        for (let c = 0; c < 3; c++) data[index + c] += power * p.rgb[c];
      }
    }
  }
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  return texture;
}

export function mountMark(canvas: HTMLCanvasElement, glyphs: ReturnType<typeof markGlyphs>, motion: WordmarkMotion) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, depth: true, premultipliedAlpha: true });
  if (!gl) return;
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  const environment = studioEnvironment();
  scene.environment = environment;
  const camera = new THREE.OrthographicCamera(0, frame.width, 0, -frame.height, .1, 500);
  camera.position.z = 250;

  // N and H: Glossy space-black to deep lavender lacquer
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true, metalness: .89, roughness: .19,
    clearcoat: .92, clearcoatRoughness: .14, envMapIntensity: 1.18,
  });

  // 8: Glossy Sunrise orange (#ff925a) lacquer
  const eightMaterial = material.clone();
  eightMaterial.color.set("#fff2e6");
  eightMaterial.emissive.set("#ff925a");
  eightMaterial.emissiveIntensity = 0;

  // Trace the actual counter bevels in glyph space. Both the angle and
  // radiance are scroll-sampled, so reversing restores the same highlight.
  const energy = { value: 0 };
  for (const coat of [material, eightMaterial]) {
    const eight = coat === eightMaterial;
    coat.customProgramCacheKey = () => eight ? "eight-sunrise-lacquer" : "letter-lacquer";
    coat.onBeforeCompile = shader => {
      shader.vertexShader = "varying vec3 vGlyph;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", "#include <begin_vertex>\n vGlyph = position;");
      shader.fragmentShader = "varying vec3 vGlyph;\n" + shader.fragmentShader.replace(
        "#include <tonemapping_fragment>", `
        float heightTone = smoothstep(.04,.79, (${eight ? "73." : "0."} - vGlyph.y) / 146.);
        gl_FragColor.rgb *= mix(${eight ? "vec3(.85,.61,.49),vec3(1.04,.99,.95)" : "vec3(.12,.13,.22),vec3(.87,.81,.96)"},heightTone);
        #include <tonemapping_fragment>`);
      if (!eight) return;
      shader.uniforms.uEnergyProgress = energy;
      shader.fragmentShader = "uniform float uEnergyProgress;\n" + shader.fragmentShader.replace(
        "#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        vec2 q = vec2(vGlyph.x + 3.25, abs(vGlyph.y + 2.5) - 36.5);
        float ring = abs(length(q / vec2(27.0, 19.5)) - 1.0);
        float phase = atan(q.y, q.x) / 6.2831853;
        float sweep = pow(max(0., cos(6.2831853 * (phase - uEnergyProgress * 2.3))), 10.);
        float on = smoothstep(.10, .42, uEnergyProgress);
        float settle = 1. - smoothstep(.62, .78, uEnergyProgress);
        totalEmissiveRadiance += vec3(1., .32, .10) * (1.-smoothstep(.055,.145,ring))
          * on * (.012 + .31 * sweep * settle) * smoothstep(-2.,2.,vGlyph.z);
        `);
    };
  }
  scene.add(motion.root);
  const depth = 12, bevelDepth = 3.6;
  const loader = new SVGLoader();

  // Deep lavender lacquer palette for N and H
  const dark = new THREE.Color("#080910"), royal = new THREE.Color("#785aa6"), neon = new THREE.Color("#ae92ce");

  // Sunrise orange palette for 8
  const burntUmber = new THREE.Color("#472218"), copper = new THREE.Color("#eb7949"), sunrise = new THREE.Color("#ff925a");

  const color = new THREE.Color();
  const meshes = glyphs.map(({ name, d, bevel, depthOffset }) => {
    const path = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths[0];
    const shapes = typeof (path as { toShapes?: (isCCW: boolean) => THREE.Shape[] }).toShapes === "function"
      ? (path as { toShapes: (isCCW: boolean) => THREE.Shape[] }).toShapes(true)
      : SVGLoader.createShapes(path);
    const morphing = name === "eight" && d === letters.eight;
    const solid = morphing ? eightGeometry() : new THREE.ExtrudeGeometry(shapes, {
      depth, curveSegments: 12, bevelEnabled: true,
      bevelSize: bevel, bevelThickness: bevelDepth, bevelSegments: 8,
    });
    if (!morphing) solid.deleteAttribute("normal");
    solid.deleteAttribute("uv");
    solid.clearGroups();
    const geometry = morphing ? solid : mergeVertices(solid);
    if (!morphing) solid.dispose();
    const positions = geometry.getAttribute("position");
    // Rake the extrusion about its middle to reveal its return faces in the
    // orthographic view. Equal offsets keep the 8 centered in projection.
    for (let i = 0; i < positions.count; i++) {
      const side = 2 * THREE.MathUtils.clamp(positions.getZ(i) / depth, 0, 1) - 1;
      positions.setXY(i, positions.getX(i) + side * depthOffset.x, positions.getY(i) + side * depthOffset.y);
      const target = geometry.morphAttributes.position?.[0];
      if (target) target.setXY(i,target.getX(i)+side*depthOffset.x,target.getY(i)+side*depthOffset.y);
    }
    if (!morphing) geometry.computeVertexNormals();
    const normals = geometry.getAttribute("normal");
    const colors = new Float32Array(positions.count * 3);
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
      const tone = THREE.MathUtils.clamp((y + .14 * x) / 185, 0, 1);
      // A shallow crown across the broad cap produces a single raking
      // reflection. The bevel keeps its own rounded geometric normals.
      if (Math.abs(z + bevelDepth) < .001) {
        const crownX = name === "eight" ? .28 * (x - eightPivot.x) / 62 : .19 * (x - (name === "N" ? 72 : 205)) / 68;
        normals.setXYZ(i, -.085 + crownX, .39 - .76 * tone, -1);
        if (morphing) geometry.morphAttributes.normal?.[0].setXYZ(i,-.085+crownX,.39-.76*tone,-1);
      }
      if (name === "eight") {
        if (tone < 0.42) {
          color.copy(burntUmber).lerp(copper, tone / 0.42);
        } else {
          color.copy(copper).lerp(sunrise, Math.pow((tone - 0.42) / 0.58, 1.25));
        }
        if (z >= 0) color.multiplyScalar(.46);
      } else {
        if (tone < 0.42) {
          color.copy(dark).lerp(royal, tone / 0.42);
        } else {
          color.copy(royal).lerp(neon, Math.pow((tone - 0.42) / 0.58, 1.35));
        }
        if (z >= 0) color.multiplyScalar(.42);
      }
      color.toArray(colors, 3 * i);
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const pivot = name === "eight" ? eightPivot : { x: 0, y: 0 };
    geometry.translate(-pivot.x, -pivot.y, 0);
    geometry.scale(1, -1, -1);
    if (morphing) {
      const target=geometry.morphAttributes.position![0], normal=geometry.morphAttributes.normal![0];
      for(let i=0;i<target.count;i++) {
        target.setXYZ(i,target.getX(i)-pivot.x,-(target.getY(i)-pivot.y),-target.getZ(i));
        normal.setXYZ(i,normal.getX(i),-normal.getY(i),-normal.getZ(i));
      }
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
    }
    // Look at the rounded back cap after changing from SVG to stage axes.
    const mesh = new THREE.Mesh(geometry, name === "eight" ? eightMaterial : material);
    mesh.name = name;
    if (name === "eight") {
      motion.eight.add(mesh);
      motion.bindGrip(geometry);
    } else motion.letters.add(mesh);
    return mesh;
  });

  function draw() {
    if (gl!.isContextLost()) return;
    energy.value = motion.progress;
    eightMaterial.emissiveIntensity = .006 * motion.pulse + .004 * Math.sin(2 * motion.angle);
    const eight = meshes.find(mesh => mesh.name === "eight");
    if (eight?.morphTargetInfluences) {
      eight.morphTargetInfluences[0] = motion.morph;
      updateEightCap(eight.geometry,motion.morph);
    }
    renderer.render(scene, camera);
  }
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75, Math.sqrt(2300000 / (rect.width * rect.height))));
    renderer.setSize(rect.width, rect.height, false);
    draw();
  }
  const resize = new ResizeObserver(resizeCanvas);
  resize.observe(canvas);
  canvas.addEventListener("webglcontextrestored", resizeCanvas);
  resizeCanvas();
  return { draw, dispose() {
    resize.disconnect();
    canvas.removeEventListener("webglcontextrestored", resizeCanvas);
    for (const mesh of meshes) { mesh.removeFromParent(); mesh.geometry.dispose(); }
    motion.root.removeFromParent();
    eightMaterial.dispose();
    material.dispose();
    environment.dispose();
    renderer.dispose();
  } };
}
