import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2 } from "three";

type Point = [number, number];
type Station = { base: Vector2; fluid: Vector2 };

// Each corner has the same stations in both poses. The initial shape retains
// its architectural cuts; the final pose rounds the lobes and opens the waist.
const contours: Point[][] = [
  [[303,0],[373,0],[394.25,21.25],[394.25,50],[373,73],[394.25,96],[394.25,124.75],[373,146],[303,146],[281.75,124.75],[281.75,96],[303,73],[281.75,50],[281.75,21.25]],
  [[323,20],[311,32],[311,40],[338,57],[365,40],[365,32],[353,20]],
  [[338,89],[311,106],[311,114],[323,126],[353,126],[365,114],[365,106]],
];

function stations(points: Point[]): Station[] {
  const result: Station[] = [];
  const vectors = points.map(([x,y]) => new Vector2(x,y));
  for (let i = 0; i < vectors.length; i++) {
    const vertex = vectors[i];
    const previous = vectors[(i + vectors.length - 1) % vectors.length];
    const next = vectors[(i + 1) % vectors.length];
    const start = previous.clone().lerp(vertex, .63);
    const end = vertex.clone().lerp(next, .37);
    for (let j = 0; j < 16; j++) {
      const t = j / 16;
      const straight = t < .5 ? start.clone().lerp(vertex, t * 2) : vertex.clone().lerp(end, t * 2 - 1);
      const curve = start.clone().multiplyScalar((1-t)**2)
        .addScaledVector(vertex, 2*t*(1-t)).addScaledVector(end, t*t);
      // A tiny initial curvature preserves cap triangulation at the stations
      // that become the rounded boundary during the morph.
      result.push({ base: straight.lerp(curve, .015), fluid: curve });
    }
    const nextStart = vertex.clone().lerp(next, .63);
    for (let j = 0; j < 6; j++) {
      const point = end.clone().lerp(nextStart, j / 6);
      result.push({ base: point, fluid: point.clone() });
    }
  }
  for (const station of result) {
    const y = station.fluid.y - 73;
    const waist = 1 - .42 * Math.exp(-((y / 20) ** 2));
    station.fluid.set(338 + (station.fluid.x - 338) * .80 * waist, 73 + y * 1.12);
  }
  return result;
}

const rings = contours.map(stations);

export function fluidAmount(turn: number) {
  const t = Math.min(1, Math.max(0, (turn - .08) / .84));
  return t*t*(3-2*t);
}

export function eightPath(amount: number) {
  return rings.map(ring => ring.map((p,i) => {
    const x = p.base.x + (p.fluid.x-p.base.x)*amount;
    const y = p.base.y + (p.fluid.y-p.base.y)*amount;
    return `${i ? "L" : "M"}${x.toFixed(3)} ${y.toFixed(3)}`;
  }).join(" ") + " Z").join(" ");
}

// The cap and bevel share vertices at every contour station. Explicit
// matching rings keep both ends of the morph watertight and smooth.
export function eightGeometry() {
  const loops = rings.map(ring => {
    const points = ring.slice();
    const area = ShapeUtils.area(points.map(p=>p.base));
    const outer = ring === rings[0];
    if ((area > 0) !== outer) points.reverse();
    return points;
  });
  const count = loops.flat().length;
  const positions: number[] = [], targets: number[] = [];
  const normals: number[] = [], targetNormals: number[] = [];
  const sections: { offset: number; z: number; side: number; front: number }[] = [];
  for (let i=0;i<=10;i++) {
    const a=i*Math.PI/20;
    sections.push({offset:2.5*Math.sin(a),z:-3.6*Math.cos(a),side:Math.sin(a),front:-Math.cos(a)});
  }
  for (let i=0;i<=10;i++) {
    const a=i*Math.PI/20;
    sections.push({offset:2.5*Math.cos(a),z:12+3.6*Math.sin(a),side:Math.cos(a),front:Math.sin(a)});
  }
  for (const section of sections) {
    for (const loop of loops) {
      for (let i=0;i<loop.length;i++) {
        for (const [key,position,normal] of [
          ["base",positions,normals],["fluid",targets,targetNormals],
        ] as const) {
          const previous=loop[(i+loop.length-1)%loop.length][key];
          const next=loop[(i+1)%loop.length][key];
          const tangent=next.clone().sub(previous).normalize();
          const outward=new Vector2(tangent.y,-tangent.x);
          const point=loop[i][key];
          position.push(point.x+section.offset*outward.x,point.y+section.offset*outward.y,section.z);
          normal.push(section.side*outward.x,section.side*outward.y,section.front);
        }
      }
    }
  }
  const faces = ShapeUtils.triangulateShape(loops[0].map(p=>p.base),loops.slice(1).map(loop=>loop.map(p=>p.base)));
  const indices: number[] = [];
  // SVG coordinates are flipped in y and z by the model, preserving winding.
  for (const [a,b,c] of faces) {
    indices.push(c,b,a);
    const end=(sections.length-1)*count;
    indices.push(end+a,end+b,end+c);
  }
  for (let section=0;section<sections.length-1;section++) {
    let start=0;
    for (const loop of loops) {
      for (let i=0;i<loop.length;i++) {
        const j=(i+1)%loop.length;
        const a=section*count+start+i,b=section*count+start+j;
        const c=(section+1)*count+start+i,d=(section+1)*count+start+j;
        indices.push(a,b,c,b,d,c);
      }
      start+=loop.length;
    }
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute("position",new BufferAttribute(new Float32Array(positions),3));
  geometry.setAttribute("normal",new BufferAttribute(new Float32Array(normals),3));
  geometry.setIndex(indices);
  geometry.morphAttributes.position=[new BufferAttribute(new Float32Array(targets),3)];
  geometry.morphAttributes.normal=[new BufferAttribute(new Float32Array(targetNormals),3)];
  return geometry;
}

// A changing concave waist needs its cap tessellation to follow the current
// silhouette. Keep the same vertices, bevel rings and Mesh throughout.
const lastCap = new WeakMap<BufferGeometry, number>();
export function updateEightCap(geometry: BufferGeometry, amount: number) {
  if (lastCap.get(geometry) === amount) return;
  lastCap.set(geometry, amount);
  const base = geometry.getAttribute("position");
  const target = geometry.morphAttributes.position![0];
  let offset = 0;
  const loops = rings.map(ring => {
    const points = ring.map(() => {
      const i = offset++;
      return new Vector2(
        base.getX(i)+(target.getX(i)-base.getX(i))*amount,
        base.getY(i)+(target.getY(i)-base.getY(i))*amount);
    });
    return points;
  });
  const count = offset;
  const faces = ShapeUtils.triangulateShape(loops[0], loops.slice(1));
  const capSlots = (count + 2*(loops.length-1) - 2)*6;
  const index = geometry.getIndex()!;
  for (let i=0;i<capSlots;i++) index.setX(i,0);
  const end = base.count-count;
  const points = loops.flat();
  faces.forEach(([a,b,c],i) => {
    const cross = (points[b].x-points[a].x)*(points[c].y-points[a].y)
      -(points[b].y-points[a].y)*(points[c].x-points[a].x);
    const front = cross > 0 ? [a,b,c] : [c,b,a];
    front.forEach((vertex,j) => {
      index.setX(i*6+j,vertex);
      index.setX(i*6+3+j,end+front[2-j]);
    });
  });
  index.needsUpdate = true;
}
