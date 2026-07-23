import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone as cloneSkeleton } from "three/addons/utils/SkeletonUtils.js";

const COLORS = {
  asphalt: 0x536273,
  asphaltEdge: 0x3f4c5a,
  concrete: 0xcbd2d8,
  concreteEdge: 0xaab5c0,
  lane: 0xf6df6c,
  crosswalk: 0xf4f6f8,
  hardened: 0x14a6a0,
  hardenedDark: 0x087a76,
  sign: 0xf0a52b,
  danger: 0xd83679,
  grass: 0x7ebf89,
  glass: 0x80b9d5,
  bike: 0x3b9f6b,
  busBlue: 0x2877c7,
  walk: 0x7de2a5,
  stop: 0xff5d5d,
  building: [0xb0bfd0, 0xcdd4dc, 0xa7b7c8, 0xd8c1ad, 0x9ab1ba],
};

const vehicleFiles = [
  "sedan.glb",
  "taxi.glb",
  "delivery.glb",
  "truck.glb",
  "suv.glb",
  "van.glb",
  "ambulance.glb",
  "firetruck.glb",
];
const characterFiles = [
  "character-a.glb",
  "character-b.glb",
  "character-c.glb",
  "character-d.glb",
  "character-e.glb",
  "character-f.glb",
  "character-g.glb",
  "character-h.glb",
];

function material(color, roughness = 0.78, metalness = 0.02) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function box(w, h, d, color, x = 0, y = h / 2, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(radius, height, color, x, y, z, radialSegments = 16) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, radialSegments),
    material(color),
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function lineBetween(a, b, color, opacity = 1) {
  const geometry = new THREE.BufferGeometry().setFromPoints([a, b]);
  const line = new THREE.Line(
    geometry,
    new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }),
  );
  line.renderOrder = 9;
  return line;
}

function addWindowGrid(building, width, height, depth) {
  const windowMat = material(COLORS.glass, 0.22, 0.1);
  for (let y = 2.2; y < height - 0.8; y += 2.1) {
    for (let x = -width / 2 + 1.3; x < width / 2 - 0.6; x += 2) {
      const window = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.9), windowMat);
      window.position.set(x, y, depth / 2 + 0.012);
      building.add(window);
    }
  }
}

function makeBuilding(width, height, depth, color) {
  const group = new THREE.Group();
  const body = box(width, height, depth, color, 0, height / 2, 0);
  group.add(body);
  addWindowGrid(group, width, height, depth);
  const roof = box(width * 0.38, 0.45, depth * 0.36, 0x7c8998, 0, height + 0.225, 0);
  group.add(roof);
  return group;
}

function makeTree(x, z) {
  const tree = new THREE.Group();
  tree.add(cylinder(0.16, 1.2, 0x7a563a, 0, 0.6, 0, 10));
  const crown = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.78, 1),
    material(0x68ad76),
  );
  crown.position.y = 1.65;
  crown.castShadow = true;
  tree.add(crown);
  tree.position.set(x, 0.33, z);
  return tree;
}

function makeStreetlight(x, z, rotation = 0) {
  const light = new THREE.Group();
  light.add(cylinder(0.08, 3.5, 0x4d5866, 0, 1.75, 0, 10));
  const arm = box(0.08, 0.08, 0.95, 0x4d5866, 0, 3.42, 0.43);
  light.add(arm);
  const lamp = box(0.28, 0.13, 0.38, 0xf8df7d, 0, 3.37, 0.86);
  lamp.material = new THREE.MeshStandardMaterial({
    color: 0xffe3a0,
    emissive: 0xffcc66,
    emissiveIntensity: 0,
    roughness: 0.4,
  });
  light.add(lamp);
  const glow = new THREE.PointLight(0xffcf78, 0, 13, 1.8);
  glow.position.set(0, 3.28, 0.82);
  glow.castShadow = false;
  light.add(glow);
  light.userData.streetlight = { lamp, glow };
  light.position.set(x, 0.32, z);
  light.rotation.y = rotation;
  return light;
}

function makeTrafficSignal(x, z, rotation = 0) {
  const signal = new THREE.Group();
  signal.add(cylinder(0.075, 3.3, 0x3f4a56, 0, 1.65, 0, 10));
  signal.add(box(0.12, 0.12, 1.25, 0x3f4a56, 0, 3.15, 0.58));
  const housing = box(0.42, 1.18, 0.4, 0x25313d, 0, 2.82, 1.16);
  signal.add(housing);
  const lamps = {};
  [
    ["red", COLORS.stop, 3.18],
    ["amber", 0xffbd3f, 2.84],
    ["green", COLORS.walk, 2.5],
  ].forEach(([name, color, y]) => {
    const lens = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 12, 8),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: name === "green" ? 1.6 : 0.05,
      }),
    );
    lens.position.set(0, y, 1.38);
    signal.add(lens);
    lamps[name] = lens;
  });
  signal.userData.signal = { lamps, axis: Math.abs(Math.sin(rotation)) > 0.5 ? "avenue" : "cross" };
  signal.position.set(x, 0.32, z);
  signal.rotation.y = rotation;
  return signal;
}

function makeBusStop(x, z, rotation = 0) {
  const stop = new THREE.Group();
  const frame = material(0x617487, 0.45, 0.22);
  stop.add(cylinder(0.07, 2.55, 0x617487, -1.35, 1.28, 0, 10));
  stop.add(cylinder(0.07, 2.55, 0x617487, 1.35, 1.28, 0, 10));
  const roof = box(3.15, 0.14, 1.15, 0x7b91a5, 0, 2.5, 0);
  roof.material = frame;
  stop.add(roof);
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xa7d8ea,
    transparent: true,
    opacity: 0.38,
    roughness: 0.1,
  });
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.75, 0.06), glassMat);
  back.position.set(0, 1.48, 0.45);
  stop.add(back);
  stop.add(box(2.1, 0.18, 0.45, 0x476071, 0, 0.75, 0.12));
  const sign = box(0.55, 0.7, 0.08, 0x2f78be, -1.33, 2.12, -0.1);
  stop.add(sign);
  const route = box(0.26, 0.08, 0.04, 0xffffff, -1.33, 2.12, -0.15);
  stop.add(route);
  stop.position.set(x, 0.52, z);
  stop.rotation.y = rotation;
  return stop;
}

function makeBus(color = COLORS.busBlue) {
  const bus = new THREE.Group();
  bus.add(box(2.25, 1.15, 7.6, color, 0, 1.0, 0));
  bus.add(box(2.12, 0.7, 7.25, 0xe8edf1, 0, 1.85, 0));
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x75a9c5,
    emissive: 0x15344d,
    emissiveIntensity: 0.05,
    roughness: 0.22,
  });
  for (let z = -2.7; z <= 2.7; z += 1.35) {
    const windowLeft = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.46), glassMat);
    windowLeft.position.set(-1.066, 1.9, z);
    windowLeft.rotation.y = -Math.PI / 2;
    bus.add(windowLeft);
    const windowRight = windowLeft.clone();
    windowRight.position.x = 1.066;
    windowRight.rotation.y = Math.PI / 2;
    bus.add(windowRight);
  }
  for (const z of [-2.45, 2.45]) {
    for (const x of [-1.08, 1.08]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 0.18, 14),
        material(0x1c2229),
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.52, z);
      bus.add(wheel);
    }
  }
  bus.userData.baseLength = 7.6;
  return bus;
}

function makeBike(electric = false, color = 0xe55e47) {
  const bike = new THREE.Group();
  const tireMat = material(0x1e252d, 0.7, 0.08);
  for (const z of [-0.68, 0.68]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.055, 8, 18), tireMat);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(0, 0.42, z);
    bike.add(wheel);
  }
  const frameMat = material(color, 0.35, 0.35);
  const tubes = [
    [[0, 0.46, -0.55], [0, 0.82, 0]],
    [[0, 0.82, 0], [0, 0.46, 0.55]],
    [[0, 0.46, -0.55], [0, 0.46, 0.55]],
  ];
  tubes.forEach(([a, b]) => {
    const start = new THREE.Vector3(...a);
    const end = new THREE.Vector3(...b);
    const length = start.distanceTo(end);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, length, 8), frameMat);
    tube.position.copy(start).lerp(end, 0.5);
    tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
    bike.add(tube);
  });
  if (electric) {
    bike.add(box(0.23, 0.28, 0.44, 0x394858, 0, 0.57, 0.08));
  }
  const rider = makeProceduralPedestrian(electric ? 0xf0a52b : color);
  rider.scale.setScalar(0.82);
  rider.position.set(0, 0.5, 0);
  rider.rotation.x = -0.12;
  bike.add(rider);
  bike.userData.electric = electric;
  return bike;
}

function makeDog(color = 0x9b6a42) {
  const dog = new THREE.Group();
  dog.add(box(0.35, 0.38, 0.7, color, 0, 0.36, 0));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), material(color));
  head.position.set(0, 0.58, 0.43);
  dog.add(head);
  for (const [x, z] of [[-0.12, -0.22], [0.12, -0.22], [-0.12, 0.23], [0.12, 0.23]]) {
    dog.add(box(0.08, 0.34, 0.08, color, x, 0.17, z));
  }
  const tail = box(0.07, 0.07, 0.48, color, 0, 0.52, -0.52);
  tail.rotation.x = -0.5;
  dog.add(tail);
  return dog;
}

function makeStroller() {
  const stroller = new THREE.Group();
  stroller.add(box(0.62, 0.52, 0.88, 0x567a9d, 0, 0.62, 0));
  const canopy = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    material(0x405f7e),
  );
  canopy.position.set(0, 0.88, -0.18);
  stroller.add(canopy);
  for (const x of [-0.34, 0.34]) {
    for (const z of [-0.28, 0.32]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 10), material(0x1f2830));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.18, z);
      stroller.add(wheel);
    }
  }
  const handle = box(0.5, 0.06, 0.06, 0x394858, 0, 1.12, -0.48);
  stroller.add(handle);
  return stroller;
}

function makeSign(x, z, rotation = 0, letter = "P") {
  const sign = new THREE.Group();
  sign.add(cylinder(0.055, 2.25, 0x6f7883, 0, 1.125, 0, 10));
  const plate = box(0.58, 0.78, 0.08, 0xffffff, 0, 2.05, 0);
  plate.material = material(0xffffff);
  sign.add(plate);
  const slash = box(0.07, 0.65, 0.07, COLORS.danger, 0, 2.05, 0.052);
  slash.rotation.z = Math.PI / 4;
  sign.add(slash);
  const marker = box(0.2, 0.06, 0.04, letter === "P" ? COLORS.sign : COLORS.hardened, 0, 1.72, 0.06);
  sign.add(marker);
  sign.position.set(x, 0.33, z);
  sign.rotation.y = rotation;
  return sign;
}

function makeHydrant(x, z) {
  const hydrant = new THREE.Group();
  const bodyMat = material(0xd23c3c, 0.55, 0.15);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.62, 10), bodyMat);
  body.position.y = 0.31;
  body.castShadow = true;
  body.receiveShadow = true;
  hydrant.add(body);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), bodyMat);
  cap.position.y = 0.66;
  cap.castShadow = true;
  hydrant.add(cap);
  for (const rx of [-0.17, 0.17]) {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 8), bodyMat);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.set(rx, 0.4, 0);
    hydrant.add(nozzle);
  }
  hydrant.position.set(x, 0.32, z);
  return hydrant;
}

function makeCurbRamp(x, z, rotation = 0) {
  const ramp = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 1.0), material(0xd9a441, 0.85, 0.05));
  pad.position.set(0, 0.3, 0.42);
  pad.rotation.x = -0.32;
  pad.castShadow = true;
  pad.receiveShadow = true;
  ramp.add(pad);
  ramp.add(box(1.5, 0.42, 0.12, COLORS.concrete, 0, 0.21, 0.9));
  ramp.position.set(x, 0, z);
  ramp.rotation.y = rotation;
  return ramp;
}

function addCurbRamps(group) {
  const ramps = [
    [-6.3, -8.3, 0],
    [6.3, -8.3, 0],
    [-6.3, 8.3, Math.PI],
    [6.3, 8.3, Math.PI],
    [-8.3, -6.3, Math.PI / 2],
    [-8.3, 6.3, Math.PI / 2],
    [8.3, -6.3, -Math.PI / 2],
    [8.3, 6.3, -Math.PI / 2],
  ];
  for (const [x, z, rotation] of ramps) group.add(makeCurbRamp(x, z, rotation));
}

function makePlanter(x, z, rotation = 0) {
  const group = new THREE.Group();
  const shell = box(1.3, 0.65, 0.72, COLORS.hardenedDark, 0, 0.325, 0);
  group.add(shell);
  const soil = box(1.12, 0.08, 0.56, 0x5e493a, 0, 0.69, 0);
  group.add(soil);
  for (let i = -1; i <= 1; i += 1) {
    const shrub = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.25, 1),
      material(i === 0 ? 0x75bd65 : 0x4f9e65),
    );
    shrub.position.set(i * 0.34, 0.93, 0);
    shrub.castShadow = true;
    group.add(shrub);
  }
  group.position.set(x, 0.31, z);
  group.rotation.y = rotation;
  return group;
}

function makeProceduralVehicle(type = "car", color = 0x296fb7) {
  const group = new THREE.Group();
  const length = type === "truck" ? 4.8 : 3.2;
  const height = type === "truck" ? 2.4 : 1.35;
  group.add(box(1.65, 0.55, length, color, 0, 0.65, 0));
  group.add(
    box(
      type === "truck" ? 1.58 : 1.4,
      height - 0.55,
      type === "truck" ? length * 0.62 : length * 0.52,
      type === "truck" ? 0xe4e7ea : 0x94c8df,
      0,
      0.75 + (height - 0.55) / 2,
      type === "truck" ? 0.5 : -0.05,
    ),
  );
  for (const z of [-length * 0.31, length * 0.31]) {
    for (const x of [-0.83, 0.83]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12),
        material(0x1e252d),
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.35, z);
      wheel.castShadow = true;
      group.add(wheel);
    }
  }
  group.userData.baseLength = length;
  return group;
}

function makeProceduralPedestrian(color = 0xe05f45) {
  const group = new THREE.Group();
  const torso = box(0.46, 0.82, 0.3, color, 0, 1.1, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), material(0xd8a378));
  head.position.y = 1.75;
  head.castShadow = true;
  group.add(torso, head);
  group.add(box(0.15, 0.75, 0.18, 0x253a55, -0.13, 0.39, 0));
  group.add(box(0.15, 0.75, 0.18, 0x253a55, 0.13, 0.39, 0));
  return group;
}

function normalizeModel(object, targetSize, axis = "y") {
  const bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3());
  const source = Math.max(size[axis] || 0, 0.001);
  const scale = targetSize / source;
  object.scale.multiplyScalar(scale);
  const scaledBounds = new THREE.Box3().setFromObject(object);
  const center = scaledBounds.getCenter(new THREE.Vector3());
  object.position.x -= center.x;
  object.position.z -= center.z;
  object.position.y -= scaledBounds.min.y;
  object.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return object;
}

function loadGLTF(loader, url) {
  return new Promise((resolve, reject) => loader.load(url, resolve, undefined, reject));
}

function addRoadMarkings(group) {
  const markingMaterial = new THREE.MeshBasicMaterial({ color: COLORS.lane });
  const whiteMaterial = new THREE.MeshBasicMaterial({ color: 0xf4f6f8 });
  const bikeMaterial = new THREE.MeshBasicMaterial({ color: COLORS.bike, transparent: true, opacity: 0.88 });

  // The east-west avenue is one-way: bike lane, floating parking, and two travel lanes.
  const bikeLane = new THREE.Mesh(new THREE.PlaneGeometry(35, 1.75), bikeMaterial);
  bikeLane.rotation.x = -Math.PI / 2;
  bikeLane.position.set(0, 0.505, -5.35);
  group.add(bikeLane);

  for (const z of [-4.35, -2.35, 1.55]) {
    const divider = new THREE.Mesh(new THREE.PlaneGeometry(35, 0.12), whiteMaterial);
    divider.rotation.x = -Math.PI / 2;
    divider.position.set(0, 0.512, z);
    group.add(divider);
  }

  // Bike symbols and one-way arrows make the street hierarchy readable from above.
  for (const x of [-13, 11]) {
    const bikeMark = new THREE.Group();
    for (const offset of [-0.28, 0.28]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.045, 8, 16), whiteMaterial);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(offset, 0, 0);
      bikeMark.add(ring);
    }
    const frame = box(0.07, 0.07, 0.65, 0xffffff, 0, 0.03, 0);
    frame.rotation.z = Math.PI / 2;
    bikeMark.add(frame);
    bikeMark.rotation.y = Math.PI / 2;
    bikeMark.position.set(x, 0.53, -5.35);
    group.add(bikeMark);
  }

  for (let i = -15; i <= 15; i += 3.2) {
    if (Math.abs(i) < 7.4) continue;
    const dashA = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 1.4), markingMaterial);
    dashA.rotation.x = -Math.PI / 2;
    dashA.position.set(0, 0.49, i);
    group.add(dashA);
    const dashB = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.14), markingMaterial);
    dashB.rotation.x = -Math.PI / 2;
    dashB.position.set(i, 0.515, 0.05);
    group.add(dashB);
  }

  const crosswalkMat = new THREE.MeshBasicMaterial({ color: COLORS.crosswalk });
  for (let i = -4; i <= 4; i += 1) {
    const stripeTop = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 3.7), crosswalkMat);
    stripeTop.rotation.x = -Math.PI / 2;
    stripeTop.position.set(i, 0.52, -8.05);
    group.add(stripeTop);
    const stripeBottom = stripeTop.clone();
    stripeBottom.position.z = 8.05;
    group.add(stripeBottom);

    const stripeLeft = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 0.55), crosswalkMat);
    stripeLeft.rotation.x = -Math.PI / 2;
    stripeLeft.position.set(-6.3, 0.522, i);
    group.add(stripeLeft);
    const stripeRight = stripeLeft.clone();
    stripeRight.position.x = 6.3;
    group.add(stripeRight);
  }
}

function addCornerTreatment(group, treatment) {
  if (treatment === "none") return;
  const hardened = treatment === "hardened";
  const corners = [
    [-6.15, -8.0, 0],
    [6.15, -8.0, Math.PI / 2],
    [-6.15, 8.0, -Math.PI / 2],
    [6.15, 8.0, Math.PI],
  ];

  for (const [x, z, rotation] of corners) {
    const paint = box(3.1, 0.08, 2.7, hardened ? COLORS.hardened : COLORS.sign, x, 0.52, z);
    paint.material.transparent = true;
    paint.material.opacity = 0.84;
    group.add(paint);
    if (hardened) {
      group.add(makePlanter(x, z, rotation));
      for (let i = -1; i <= 1; i += 1) {
        const bx = x + (Math.abs(x) > Math.abs(z) ? 0 : i * 0.7);
        const bz = z + (Math.abs(x) > Math.abs(z) ? i * 0.7 : 0);
        group.add(cylinder(0.12, 0.9, 0x3d6870, bx, 0.77, bz, 12));
      }
    } else {
      group.add(makeSign(x + Math.sign(x) * 0.65, z + Math.sign(z) * 0.65, rotation));
    }
  }
}

function buildIntersection(centerX, centerZ, treatment) {
  const group = new THREE.Group();
  const hardened = treatment === "hardened";
  group.position.set(centerX, 0, centerZ);
  group.userData.treatment = treatment;

  group.add(box(38, 0.32, 35, 0x9dbb9e, 0, 0.16, 0));
  group.add(box(38, 0.18, 14, COLORS.asphalt, 0, 0.41, 0));
  group.add(box(10, 0.18, 35, COLORS.asphalt, 0, 0.42, 0));

  const corners = [
    [-12.25, -12.1],
    [12.25, -12.1],
    [-12.25, 12.1],
    [12.25, 12.1],
  ];
  for (const [x, z] of corners) {
    group.add(box(14.5, 0.42, 9.0, COLORS.concrete, x, 0.42, z));
  }

  addRoadMarkings(group);
  addCornerTreatment(group, treatment);
  addCurbRamps(group);
  group.add(makeHydrant(-9.2, -11.2));
  group.add(makeHydrant(9.2, 11.2));

  const buildingData = [
    [-14.1, -13.5, 8.7, 7.4, 6.2],
    [14.1, -13.4, 7.8, 10.5, 6.0],
    [-14.1, 13.5, 8.3, 12.0, 5.9],
    [14.2, 13.5, 8.0, 8.5, 6.0],
  ];
  buildingData.forEach(([x, z, w, h, d], i) => {
    const building = makeBuilding(w, h, d, COLORS.building[(i + (hardened ? 0 : 2)) % COLORS.building.length]);
    building.position.set(x, 0.65, z);
    if (z < 0) building.rotation.y = Math.PI;
    group.add(building);
  });

  for (const [x, z] of [[-8.1, -11.5], [8.2, -11.4], [-8.1, 11.5], [8.1, 11.4]]) {
    group.add(makeTree(x, z));
  }
  group.add(makeStreetlight(-7.2, -8.7, Math.PI));
  group.add(makeStreetlight(7.2, 8.7, 0));
  group.add(makeStreetlight(-7.2, 8.7, Math.PI / 2));
  group.add(makeStreetlight(7.2, -8.7, -Math.PI / 2));
  group.add(makeTrafficSignal(-6.8, -8.35, Math.PI));
  group.add(makeTrafficSignal(6.8, 8.35, 0));
  group.add(makeTrafficSignal(-6.8, 8.35, Math.PI / 2));
  group.add(makeTrafficSignal(6.8, -8.35, -Math.PI / 2));
  group.add(makeBusStop(10.3, 9.4, Math.PI));

  return group;
}

function createAssetVehicle(prototype, fallbackType, color) {
  if (!prototype) return makeProceduralVehicle(fallbackType, color);
  const model = prototype.clone(true);
  normalizeModel(model, fallbackType === "truck" ? 4.7 : 3.2, "z");
  model.rotation.y = Math.PI;
  return model;
}

function createAssetPedestrian(gltf, color) {
  if (!gltf) return { object: makeProceduralPedestrian(color), mixer: null };
  const object = cloneSkeleton(gltf.scene);
  normalizeModel(object, 1.75, "y");
  const mixer = new THREE.AnimationMixer(object);
  const clip = gltf.animations.find((item) => /walk/i.test(item.name)) || gltf.animations[0];
  if (clip) mixer.clipAction(clip).play();
  return { object, mixer };
}

export async function createCityScene(container, initialState, onMetrics, onProgress = () => {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdce7f2);
  // Fog range is tuned to the actual camera-to-site depth span of the four-site
  // layout (~87-197 units away at this camera position) so it only softens the
  // far background rather than washing out any of the four intersections.
  scene.fog = new THREE.Fog(0xdce7f2, 180, 260);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.prepend(renderer.domElement);

  const camera = new THREE.OrthographicCamera(-55, 55, 42, -42, 0.1, 300);
  const defaultCameraPosition = new THREE.Vector3(82, 78, 92);
  camera.position.copy(defaultCameraPosition);
  camera.lookAt(0, 0, 0);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minZoom = 0.65;
  controls.maxZoom = 2.2;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.target.set(0, 1.5, 0);

  const hemisphere = new THREE.HemisphereLight(0xf2f8ff, 0x53687b, 2.0);
  scene.add(hemisphere);
  const sun = new THREE.DirectionalLight(0xfff3d9, 3.2);
  sun.position.set(-35, 55, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -75;
  sun.shadow.camera.right = 75;
  sun.shadow.camera.top = 55;
  sun.shadow.camera.bottom = -55;
  scene.add(sun);

  const ground = box(115, 0.3, 96, 0xa9c5ad, 0, -0.15, 0);
  ground.receiveShadow = true;
  scene.add(ground);

  const sites = [
    { id: "A", centerX: -25, centerZ: -23, treatment: "hardened" },
    { id: "B", centerX: 25, centerZ: -23, treatment: "sign-only" },
    { id: "C", centerX: -25, centerZ: 23, treatment: "none" },
    { id: "D", centerX: 25, centerZ: 23, treatment: "none" },
  ];
  for (const site of sites) scene.add(buildIntersection(site.centerX, site.centerZ, site.treatment));

  scene.add(box(1.3, 0.45, 92, 0xf1f5f8, 0, 0.15, 0));
  scene.add(box(112, 0.45, 1.3, 0xf1f5f8, 0, 0.15, 0));
  for (let z = -43; z <= 43; z += 4) scene.add(cylinder(0.08, 1.2, 0x7891a5, 0, 0.9, z, 10));

  onProgress("Loading local Kenney vehicles and characters…");
  const loader = new GLTFLoader();
  const vehicleResults = await Promise.allSettled(
    vehicleFiles.map((file) => loadGLTF(loader, `./assets/kenney/vehicles/${file}`)),
  );
  const characterResults = await Promise.allSettled(
    characterFiles.map((file) => loadGLTF(loader, `./assets/kenney/characters/${file}`)),
  );
  const vehiclePrototypes = vehicleResults.map((result) => result.status === "fulfilled" ? result.value.scene : null);
  const characterPrototypes = characterResults.map((result) => result.status === "fulfilled" ? result.value : null);

  const vehicles = [];
  const pedestrians = [];
  const parkedCars = [];
  const buses = [];
  const bikes = [];
  const mixers = [];
  const carColors = [0x1d78c1, 0xf2b632, 0xe45f4f, 0x566673, 0x65a66e];

  // sedan, taxi, suv, delivery truck, and an ambulance as the distinct service/heavy vehicle
  const vehicleKindByIndex = [
    { proto: 0, fallback: "car" },
    { proto: 1, fallback: "car" },
    { proto: 4, fallback: "car" },
    { proto: 2, fallback: "truck" },
    { proto: 6, fallback: "car" },
    { proto: 1, fallback: "car" },
  ];

  for (const site of sites) {
    const { centerX, centerZ } = site;
    for (let i = 0; i < 6; i += 1) {
      const kind = vehicleKindByIndex[i];
      const isTruck = kind.fallback === "truck";
      const object = createAssetVehicle(vehiclePrototypes[kind.proto], kind.fallback, carColors[i]);
      scene.add(object);
      vehicles.push({
        object,
        centerX,
        centerZ,
        treatment: site.treatment,
        index: i,
        speedOffset: i * 0.11,
        vertical: i >= 4,
        truck: isTruck,
      });
    }

    const archetypes = ["commuter", "jogger", "slow walker", "parent with stroller", "phone user", "dog walker", "commuter", "slow walker"];
    for (let i = 0; i < 8; i += 1) {
      const { object, mixer } = createAssetPedestrian(characterPrototypes[i % characterPrototypes.length], carColors[(i + 2) % carColors.length]);
      const archetype = archetypes[i];
      if (archetype === "parent with stroller") {
        const stroller = makeStroller();
        stroller.position.set(0, 0, 0.8);
        object.add(stroller);
      } else if (archetype === "phone user") {
        object.add(box(0.12, 0.2, 0.04, 0x17202a, 0.28, 1.25, 0.2));
      } else if (archetype === "dog walker") {
        const dog = makeDog();
        dog.scale.setScalar(0.68);
        dog.position.set(0.72, 0, 0.45);
        object.add(dog);
        object.add(lineBetween(new THREE.Vector3(0.2, 1.05, 0), new THREE.Vector3(0.72, 0.55, 0.45), 0x553d2c));
      }
      scene.add(object);
      if (mixer) mixers.push(mixer);
      pedestrians.push({
        object,
        mixer,
        centerX,
        centerZ,
        treatment: site.treatment,
        index: i,
        horizontal: i % 2 === 0,
        reverse: i % 3 === 0,
        phase: i / 8,
        archetype,
        violationOffset: centerX + centerZ + i * 29,
      });
    }

    for (let i = 0; i < 8; i += 1) {
      const object = createAssetVehicle(vehiclePrototypes[(i + 1) % vehiclePrototypes.length], "car", carColors[i % carColors.length]);
      scene.add(object);
      parkedCars.push({
        object, centerX, centerZ, treatment: site.treatment, index: i,
        phase: i * 0.13 + (centerX > 0 ? 0.37 : 0) + (centerZ > 0 ? 0.19 : 0),
        slotX: [-15, -11.2, -7.6, 7.6, 11.2, 15, -13.2, 13.2][i],
        side: i < 6 ? -1 : 1,
      });
    }

    const bus = makeBus(centerX < 0 ? COLORS.busBlue : 0x3b8c79);
    scene.add(bus);
    buses.push({ object: bus, centerX, centerZ, phase: centerX < 0 ? 0 : 0.48 });

    for (let i = 0; i < 4; i += 1) {
      const object = makeBike(i % 2 === 1, carColors[(i + 1) % carColors.length]);
      scene.add(object);
      bikes.push({ object, centerX, centerZ, index: i, phase: i * 0.23, electric: i % 2 === 1 });
    }
  }

  const cornerObstructions = sites.filter((site) => site.treatment !== "hardened").map((site) => {
    const isSignOnly = site.treatment === "sign-only";
    const object = createAssetVehicle(
      vehiclePrototypes[isSignOnly ? 2 : 0],
      isSignOnly ? "truck" : "car",
      isSignOnly ? 0xe5e8eb : 0x8b4f40,
    );
    object.position.set(site.centerX - 6.35, 0.53, site.centerZ + 7.8);
    object.rotation.y = Math.PI / 2;
    object.userData.treatment = site.treatment;
    scene.add(object);
    return object;
  });

  const sightlines = new THREE.Group();
  const sightlineEntries = [];
  for (const site of sites) {
    const clearColor = site.treatment === "hardened" ? COLORS.hardened : COLORS.sign;
    const driver = new THREE.Vector3(site.centerX - 2.1, 1.35, site.centerZ + 10.8);
    const walker = new THREE.Vector3(site.centerX - 7.8, 1.35, site.centerZ + 1.2);
    const line = lineBetween(driver, walker, clearColor, 0.95);
    const markerA = cylinder(0.13, 1.5, clearColor, driver.x, 0.78, driver.z, 12);
    const markerB = cylinder(0.13, 1.5, clearColor, walker.x, 0.78, walker.z, 12);
    sightlines.add(line, markerA, markerB);
    sightlineEntries.push({ treatment: site.treatment, clearColor, line, markerA, markerB });
  }
  scene.add(sightlines);

  function updateSightlineColors(obstruction) {
    for (const entry of sightlineEntries) {
      const blocked = entry.treatment === "none" || (entry.treatment === "sign-only" && obstruction);
      const color = blocked ? COLORS.danger : entry.clearColor;
      entry.line.material.color.set(color);
      entry.markerA.material.color.set(color);
      entry.markerB.material.color.set(color);
    }
  }
  const streetlights = [];
  const signals = [];
  scene.traverse((object) => {
    if (object.userData.streetlight) streetlights.push(object.userData.streetlight);
    if (object.userData.signal) signals.push(object.userData.signal);
  });

  let elapsed = 0;
  let crossings = 0;
  let conflicts = 0;
  let blocked = 0;
  let parkingManeuvers = 0;
  let bikeTrips = 0;
  let previousCrossingStep = -1;
  let previousParkingStep = -1;
  let previousBikeStep = -1;
  let state = { ...initialState };
  let running = true;

  function treatmentComparison() {
    const exposure = (state.vehicleVolume / 100) * (state.pedestrianVolume / 100);
    const behavior = (state.turnSpeed / 15) * (1.35 - state.yielding / 100);
    const baseline = Math.max(1, Math.round(100 * exposure * behavior));
    const signObstructed = state.parkingRisk > 18;
    return {
      hardened: {
        nearMisses: Math.round(conflicts * 0.42),
        blocked: 0,
        detection: 22.0,
        crashRiskIndex: Math.max(1, Math.round(baseline * 0.46)),
      },
      signOnly: {
        nearMisses: Math.round(conflicts * (signObstructed ? 0.78 : 0.57)),
        blocked: signObstructed ? Math.round(blocked * 0.65) : 0,
        detection: signObstructed ? 13.5 : 19.0,
        crashRiskIndex: Math.max(1, Math.round(baseline * (signObstructed ? 0.72 : 0.58))),
      },
      none: {
        nearMisses: conflicts,
        blocked: blocked + Math.floor(crossings / 18),
        detection: 8.5,
        crashRiskIndex: baseline,
      },
    };
  }

  function setState(nextState) {
    state = { ...state, ...nextState };
    const obstruction = state.parkingRisk > 18;
    for (const object of cornerObstructions) {
      object.visible = object.userData.treatment === "none" || obstruction;
    }
    updateSightlineColors(obstruction);
  }

  function updateVehicles(time) {
    const volumeFactor = state.vehicleVolume / 55;
    for (const agent of vehicles) {
      const activeThreshold = Math.max(1, Math.round(6 * Math.min(1, volumeFactor)));
      agent.object.visible = agent.index < activeThreshold;
      if (!agent.object.visible) continue;
      const speed = (0.035 + state.turnSpeed * 0.0022) * (agent.truck ? 0.78 : 1);
      const phase = (time * speed + agent.speedOffset) % 1;
      if (agent.vertical) {
        const p = agent.index === 4 ? phase : 1 - phase;
        agent.object.position.set(agent.centerX + (agent.index % 2 ? 2.2 : -2.2), 0.53, agent.centerZ - 16 + p * 32);
        agent.object.rotation.y = agent.index === 4 ? 0 : Math.PI;
      } else {
        agent.object.position.set(agent.centerX - 17 + phase * 34, 0.53, agent.centerZ + (agent.index % 2 ? 0.2 : 3.1));
        agent.object.rotation.y = Math.PI / 2;
      }
    }
  }

  function signalState(time) {
    const phase = time % 24;
    if (phase < 10) return { avenue: "green", cross: "red", walkAvenue: true, walkCross: false };
    if (phase < 12) return { avenue: "amber", cross: "red", walkAvenue: false, walkCross: false };
    if (phase < 21) return { avenue: "red", cross: "green", walkAvenue: false, walkCross: true };
    return { avenue: "red", cross: "red", walkAvenue: false, walkCross: false };
  }

  function updateSignals(time) {
    const current = signalState(time);
    for (const signal of signals) {
      const active = current[signal.axis];
      for (const [name, lamp] of Object.entries(signal.lamps)) {
        lamp.material.emissiveIntensity = name === active ? 2.6 : 0.035;
      }
    }
    return current;
  }

  function updateParking(time) {
    for (const agent of parkedCars) {
      const cycle = (time * 0.028 + agent.phase) % 1;
      const maneuver = cycle > 0.78;
      const pull = maneuver ? Math.sin(((cycle - 0.78) / 0.22) * Math.PI) : 0;
      const baseZ = agent.side < 0 ? -3.25 : 5.9;
      const targetZ = agent.side < 0 ? -0.35 : 3.1;
      agent.object.position.set(agent.centerX + agent.slotX + pull * 3.6, 0.53, agent.centerZ + THREE.MathUtils.lerp(baseZ, targetZ, pull));
      agent.object.rotation.y = Math.PI / 2 - pull * 0.28;
    }
    const step = Math.floor(time / 8);
    if (step !== previousParkingStep) {
      if (previousParkingStep >= 0) parkingManeuvers += 4;
      previousParkingStep = step;
    }
  }

  function updateBuses(time) {
    for (const bus of buses) {
      const phase = (time * 0.022 + bus.phase) % 1;
      let x;
      if (phase < 0.56) x = -20 + (phase / 0.56) * 29;
      else if (phase < 0.7) x = 9;
      else x = 9 + ((phase - 0.7) / 0.3) * 14;
      bus.object.position.set(bus.centerX + x, 0.53, bus.centerZ + 3.15);
      bus.object.rotation.y = Math.PI / 2;
    }
  }

  function updateBikes(time, signalsNow) {
    for (const agent of bikes) {
      let phase = (time * (agent.electric ? 0.055 : 0.043) + agent.phase) % 1;
      const rareTravelLaneUse = agent.electric && Math.floor(time / 23 + agent.index) % 11 === 0;
      if (!signalsNow.avenue || signalsNow.avenue === "red") {
        if (phase > 0.36 && phase < 0.54) phase = 0.36;
      }
      agent.object.position.set(agent.centerX - 18 + phase * 36, 0.53, agent.centerZ + (rareTravelLaneUse ? 0.25 : -5.35));
      agent.object.rotation.y = Math.PI / 2;
    }
    const step = Math.floor(time / 7);
    if (step !== previousBikeStep) {
      if (previousBikeStep >= 0) bikeTrips += 4;
      previousBikeStep = step;
    }
  }

  function updatePedestrians(time, dt) {
    const pedFactor = state.pedestrianVolume / 60;
    const signalsNow = signalState(time);
    const speedByType = { jogger: 1.55, "slow walker": 0.62, "parent with stroller": 0.72, "phone user": 0.75, "dog walker": 0.82, commuter: 1 };
    for (const agent of pedestrians) {
      const activeThreshold = Math.max(1, Math.round(8 * Math.min(1, pedFactor)));
      agent.object.visible = agent.index < activeThreshold;
      if (!agent.object.visible) continue;
      let phase = (time * 0.045 * speedByType[agent.archetype] + agent.phase) % 1;
      const allowed = agent.horizontal ? signalsNow.walkCross : signalsNow.walkAvenue;
      const rareViolation = Math.floor(time / 24 + agent.violationOffset) % 97 === 0;
      if (!allowed && !rareViolation && phase > 0.07 && phase < 0.93) phase = phase < 0.5 ? 0.07 : 0.93;
      const p = agent.reverse ? 1 - phase : phase;
      if (agent.horizontal) {
        agent.object.position.set(agent.centerX - 9 + p * 18, 0.52, agent.centerZ + (agent.index % 4 ? 8.05 : -8.05));
        agent.object.rotation.y = agent.reverse ? -Math.PI / 2 : Math.PI / 2;
      } else {
        agent.object.position.set(agent.centerX + (agent.index % 3 ? 6.3 : -6.3), 0.52, agent.centerZ - 10 + p * 20);
        agent.object.rotation.y = agent.reverse ? Math.PI : 0;
      }
      if (agent.mixer) agent.mixer.update(dt);
    }
  }

  function updateMetrics() {
    const step = Math.floor(elapsed * (0.5 + state.pedestrianVolume / 120));
    if (step === previousCrossingStep) return;
    previousCrossingStep = step;
    crossings += 4;
    const obstructed = state.parkingRisk > 18;
    const exposure = (state.vehicleVolume / 100) * (state.pedestrianVolume / 100);
    const behavior = (state.turnSpeed / 15) * (1.35 - state.yielding / 100);
    if (obstructed && (step * 17 + Math.round(state.parkingRisk)) % 11 < 3) blocked += 1;
    if ((step * 13) % 23 < exposure * behavior * 8) conflicts += 1;
    const distance = obstructed ? 11.5 + (100 - state.parkingRisk) * 0.045 : 20.5;
    onMetrics({ blocked, conflicts, distance, crossings, parkingManeuvers, bikeTrips, comparison: treatmentComparison() });
  }

  function updateLighting(time) {
    const hour = state.dayNightCycle === false ? 12 : (6 + time * (state.timeScale || 1) * 24 / 90) % 24;
    const sunAngle = ((hour - 6) / 24) * Math.PI * 2;
    const daylight = THREE.MathUtils.smoothstep(Math.sin(sunAngle), -0.18, 0.35);
    const skyDay = new THREE.Color(0xdce7f2);
    const skyNight = new THREE.Color(0x071529);
    const sky = skyNight.clone().lerp(skyDay, daylight);
    scene.background.copy(sky);
    scene.fog.color.copy(sky);
    hemisphere.intensity = 0.28 + daylight * 1.72;
    sun.intensity = 0.04 + daylight * 3.16;
    sun.position.set(Math.cos(sunAngle) * 45, 8 + daylight * 48, Math.sin(sunAngle) * 32);
    for (const light of streetlights) {
      light.lamp.material.emissiveIntensity = 0.05 + (1 - daylight) * 3.2;
      light.glow.intensity = (1 - daylight) * 8;
    }
    renderer.toneMappingExposure = 0.78 + daylight * 0.3;
    return { hour, isNight: daylight < 0.4 };
  }

  function update(rawDt) {
    // Cap once, up front, so a background-tab pause never lets any per-frame
    // system (position phase or AnimationMixer) jump forward by the full delta.
    const dt = Math.min(rawDt, 0.1);
    controls.autoRotate = Boolean(state.autoRotate && !state.reducedMotion);
    controls.autoRotateSpeed = 0.45;
    controls.update();
    if (running && !state.reducedMotion) {
      elapsed += dt;
      updateVehicles(elapsed);
      const signalsNow = updateSignals(elapsed);
      updateParking(elapsed);
      updateBuses(elapsed);
      updateBikes(elapsed, signalsNow);
      updatePedestrians(elapsed, dt);
      updateMetrics();
    }
    const lightState = updateLighting(elapsed);
    onMetrics({
      blocked, conflicts,
      distance: state.parkingRisk > 18 ? 11.5 + (100 - state.parkingRisk) * 0.045 : 20.5,
      crossings, parkingManeuvers, bikeTrips,
      hour: lightState.hour, isNight: lightState.isNight,
      comparison: treatmentComparison(),
    });
    renderer.render(scene, camera);
  }

  function resize() {
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 400);
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const viewHeight = 108;
    camera.left = -viewHeight * aspect / 2;
    camera.right = viewHeight * aspect / 2;
    camera.top = viewHeight / 2;
    camera.bottom = -viewHeight / 2;
    camera.updateProjectionMatrix();
  }

  function resetCamera() {
    camera.position.copy(defaultCameraPosition);
    camera.zoom = 1;
    camera.updateProjectionMatrix();
    controls.target.set(0, 1.5, 0);
    controls.update();
  }

  function resetSimulation() {
    elapsed = 0;
    crossings = 0;
    conflicts = 0;
    blocked = 0;
    parkingManeuvers = 0;
    bikeTrips = 0;
    previousCrossingStep = -1;
    previousParkingStep = -1;
    previousBikeStep = -1;
    onMetrics({
      blocked, conflicts,
      distance: state.parkingRisk > 18 ? 13.5 : 20.5,
      crossings, parkingManeuvers, bikeTrips, hour: 6, isNight: false,
      comparison: treatmentComparison(),
    });
  }

  setState(initialState);
  resize();
  updateVehicles(0);
  updateSignals(0);
  updateParking(0);
  updateBuses(0);
  updateBikes(0, signalState(0));
  updatePedestrians(0, 0);
  onProgress("Scene ready.");

  return {
    update,
    resize,
    setState,
    setRunning(value) { running = value; },
    setSightlines(value) { sightlines.visible = value; },
    resetCamera,
    resetSimulation,
    dispose() {
      renderer.dispose();
      controls.dispose();
    },
  };
}
