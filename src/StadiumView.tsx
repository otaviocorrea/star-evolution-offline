import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { stadiumSectors } from "./game";
type Stands = ReturnType<typeof stadiumSectors>;
const labels = ["NO", "N", "NE", "E", "SE", "S", "SO", "O"];
function pitch() {
  const canvas = document.createElement("canvas");
  canvas.width = 2400;
  canvas.height = 1600;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(20, 20);
  ctx.translate(60, 40);
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = i % 2 ? "#508439" : "#639a46";
    ctx.fillRect(i * 6 - 60, -40, 6, 80);
  }
  ctx.strokeStyle = "#f8fff5";
  ctx.lineWidth = 0.16;
  ctx.strokeRect(-52.5, -34, 105, 68);
  function circle(x: number, y: number, r: number, a = 0, b = Math.PI * 2) {
    ctx.beginPath();
    ctx.arc(x, y, r, a, b);
    ctx.stroke();
  }
  circle(0, 0, 9.15);
  circle(0, 0, 0.18);
  ctx.fillStyle = "white";
  ctx.fillRect(-0.08, -34, 0.16, 68);
  for (let j = 0; j < 2; j++) {
    ctx.rotate(Math.PI);
    ctx.strokeRect(36, -20.16, 16.5, 40.32);
    ctx.strokeRect(47, -9.16, 5.5, 18.32);
    circle(41.5, 0, 0.2);
    circle(41.5, 0, 9.15, 2.22, 4.06);
    circle(52.5, 34, 1, Math.PI, 1.5 * Math.PI);
    circle(52.5, -34, 1, 0.5 * Math.PI, Math.PI);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
function model(stands: Stands, active: number, color: string) {
  const scene = new T.Scene(),
    cube = new T.BoxGeometry(),
    map = pitch();
  scene.background = new T.Color("#acc8da");
  const ambient = new T.HemisphereLight(0xffffff, 0x96aabc, 1.86),
    sun = new T.DirectionalLight(0xfff2d7, 2.2);
  sun.position.set(-80, 150, -60);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -135,
    right: 135,
    top: 135,
    bottom: -135,
    far: 420,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.08;
  scene.add(ambient, sun);
  const batches = new Map<string, T.Matrix4[]>(),
    targets: T.Mesh[] = [];
  const tmp = new T.Object3D();
  function block(
    col: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
  ) {
    tmp.position.set(x, y, z);
    tmp.rotation.y = angle;
    tmp.scale.set(w, h, d);
    tmp.updateMatrix();
    if (!batches.has(col)) batches.set(col, []);
    batches.get(col)!.push(tmp.matrix.clone());
  }
  block("#57814a", 0, -1, 0, 1600, 1, 1600);
  block("#777e80", 0, -0.34, 0, 244, 0.32, 202);
  block("#c7c6ba", 0, -0.14, 0, 225, 0.28, 184);
  for (let j = -10; j <= 10; j++)
    for (const sign of [-1, 1]) {
      block("#ffffff", j * 10, -0.17, sign * 96, 4, 0.03, 0.18);
      block("#725436", j * 11, 1.8, sign * 106, 0.8, 5, 0.8);
      block("#376b42", j * 11, 5, sign * 106, 5, 6, 5);
    }
  const lawn = new T.Mesh(
    new T.PlaneGeometry(120, 80),
    new T.MeshStandardMaterial({ map }),
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = 0.04;
  lawn.receiveShadow = true;
  scene.add(lawn);
  for (const sign of [-1, 1]) {
    for (const side of [-1, 1]) {
      block("#ffffff", sign * 52.5, 1.27, side * 3.66, 0.18, 2.5, 0.18);
      block("#ffffff", sign * 53.5, 2.52, side * 3.66, 2, 0.12, 0.12);
      const x = sign * 56,
        z = side * 36;
      block("#e9edf2", x, 10, z, 0.42, 20, 0.42);
      block("#3b424a", x, 20, z, 5, 2.3, 0.48);
      for (let k = -2; k < 3; k++)
        for (let l = 0; l < 2; l++)
          block("#ffffff", x + k, 19.5 + l, z - side * 0.3, 0.77, 0.78, 0.16);
    }
    block("#ffffff", sign * 52.5, 2.52, 0, 0.18, 0.18, 7.5);
    for (let j = -12; j <= 12; j++)
      block("#eef1ec", sign * 54.5, 1.28, j * 0.3, 0.04, 2.5, 0.04);
    for (let j = 0; j < 9; j++)
      block("#eef1ec", sign * 54.5, 0.1 + j * 0.3, 0, 0.04, 0.04, 7.3);
    for (let k = -5; k <= 5; k++)
      block(k % 2 ? color : "#eeeeee", 10 * k, 0.55, sign * 39, 9.8, 1, 0.24);
  }
  const vertices = [
    [-62, -32],
    [-52, -42],
    [52, -42],
    [62, -32],
    [62, 32],
    [52, 42],
    [-52, 42],
    [-62, 32],
  ];
  stands.forEach((s, i) => {
    const [x, z] = vertices[i],
      [u, v] = vertices[(i + 1) % 8],
      len = Math.hypot(u - x, v - z),
      dx = (u - x) / len,
      dz = (v - z) / len,
      angle = -Math.atan2(dz, dx);
    function local(
      c: string,
      a: number,
      y: number,
      b: number,
      w: number,
      h: number,
      d: number,
    ) {
      block(
        c,
        (x + u) / 2 + a * dx + b * dz,
        y,
        (z + v) / 2 + a * dz - b * dx,
        w,
        h,
        d,
        angle,
      );
    }
    const rows = s.count
      ? Math.min(38, Math.max(5, Math.ceil(s.count / (len * 1.5))))
      : 0;
    const rise = Math.tan((s.slope * Math.PI) / 180) * 0.96;
    const base = ["#87949f", "#ad755f", "#cac8be"][s.material];
    const width = (r: number) =>
      len + 2 * Math.tan(Math.PI / 8) * r * 0.96 - 0.35;
    const depth = rows * 0.96;
    local(
      i === active ? "#ffbc38" : "#eeeeea",
      0,
      0.1,
      -0.45,
      len - 0.2,
      0.19,
      0.6,
    );
    if (!rows)
      local(i === active ? "#daa44a" : "#a6aea8", 0, 0.08, 2, len, 0.15, 4);
    for (let r = 0; r < rows; r++) {
      const y = 1 + r * rise,
        w = width(r);
      local(base, 0, y - 0.23, r * 0.96, w, 0.46, 0.98);
      if (!r) local(base, 0, 0.45, 0, w, 0.9, 0.5);
      const n = Math.floor(w / 0.62);
      for (let j = 0; j < n; j++) {
        const a = (j - (n - 1) * 0.5) * 0.62;
        if (j % 24 < 2) {
          local("#dedbd0", a, y + 0.11, r * 0.96, 0.62, 0.22, 0.44);
          continue;
        }
        const seat =
          r % 8 === 4
            ? "#e8eae8"
            : s.seat === 1
              ? "#bbbbba"
              : s.seat === 0
                ? "#b68967"
                : color;
        local(seat, a, y + 0.15, r * 0.96, 0.54, 0.21, 0.49);
        if (s.seat === 2)
          local(seat, a, y + 0.4, r * 0.96 + 0.22, 0.54, 0.45, 0.1);
      }
    }
    if (rows) {
      const height = 1 + (rows - 1) * rise;
      for (let j = 0; j <= Math.ceil(len / 6); j++) {
        const a = j / Math.ceil(len / 6) - 0.5;
        local(
          base,
          a * (width(rows) - 1),
          height / 2,
          depth - 0.96,
          0.55,
          height,
          0.55,
        );
      }
      local(
        i === active ? "#ffb832" : color,
        0,
        height + 0.42,
        depth - 0.53,
        width(rows),
        1,
        0.27,
      );
      for (const sign of [-1, 1])
        local(
          "#e4e8e6",
          0,
          height + sign * 0.22 + 0.54,
          depth - 0.53,
          width(rows),
          0.08,
          0.36,
        );
    }
    const target = new T.Mesh(
      cube,
      new T.MeshBasicMaterial({ visible: false }),
    );
    target.position.set(
      (x + u) / 2 + (dz * depth) / 2,
      0.55 + (rows * rise) / 2,
      (z + v) / 2 - (dx * depth) / 2,
    );
    target.rotation.y = angle;
    target.scale.set(len, 1.5 + rows * rise, Math.max(7, depth + 2));
    target.userData.id = i;
    scene.add(target);
    targets.push(target);
  });
  for (const [col, ms] of batches) {
    const mesh = new T.InstancedMesh(
      cube,
      new T.MeshStandardMaterial({ color: col }),
      ms.length,
    );
    ms.forEach((m, j) => mesh.setMatrixAt(j, m));
    mesh.receiveShadow = mesh.castShadow = true;
    scene.add(mesh);
  }
  return {
    scene,
    targets,
    dispose() {
      map.dispose();
      sun.shadow.dispose();
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
        }
      });
    },
  };
}
export function StadiumView({
  stands,
  active,
  pick,
  preview,
  color,
}: {
  stands: Stands;
  active: number;
  pick: (i: number) => void;
  preview: boolean;
  color: string;
}) {
  const host = useRef<HTMLDivElement>(null),
    driver = useRef<{
      reset: () => void;
      update: () => void;
      zoom: (k: number) => void;
    } | null>(null);
  const [big, expand] = useState(false),
    [error, fail] = useState(false);
  const current = useRef({ stands, active, color, pick });
  current.current = { stands, active, color, pick };
  useEffect(() => {
    const node = host.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true });
    } catch {
      fail(true);
      return;
    }
    const canvas = renderer.domElement;
    node.append(canvas);
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    const cam = new T.PerspectiveCamera(39, 1, 0.5, 1500);
    const ctrl = new OrbitControls(cam, canvas);
    ctrl.enablePan = false;
    ctrl.minDistance = 70;
    ctrl.maxDistance = 420;
    ctrl.maxPolarAngle = 1.49;
    let world: ReturnType<typeof model> | undefined;
    function draw() {
      if (world) renderer.render(world.scene, cam);
    }
    function update() {
      world?.dispose();
      const { stands, active, color } = current.current;
      world = model(stands, active, color);
      renderer.shadowMap.needsUpdate = true;
      draw();
    }
    function zoom(k: number) {
      cam.position.multiplyScalar(k);
      ctrl.update();
    }
    function reset() {
      cam.position.set(-105, 138, 157);
      ctrl.update();
    }
    driver.current = { reset, update, zoom };
    const observer = new ResizeObserver(() => {
      const w = node.clientWidth,
        h = node.clientHeight;
      if (!h || !w) return;
      renderer.setSize(w, h);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      draw();
    });
    observer.observe(node);
    reset();
    ctrl.addEventListener("change", draw);
    let start = [0, 0];
    canvas.onpointerdown = (e) => {
      start = [e.clientX, e.clientY];
    };
    canvas.onclick = (e) => {
      if (!world || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 4)
        return;
      const r = canvas.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - r.left) * 2) / r.width - 1,
          1 - ((e.clientY - r.top) * 2) / r.height,
        ),
        cam,
      );
      const hit = ray.intersectObjects(world.targets)[0];
      if (hit) current.current.pick(hit.object.userData.id);
    };
    return () => {
      observer.disconnect();
      ctrl.dispose();
      world?.dispose();
      renderer.dispose();
      canvas.remove();
      driver.current = null;
    };
  }, []);
  useEffect(
    () => driver.current?.update(),
    [JSON.stringify(stands), active, color],
  );
  return (
    <div className={"viewer" + (big ? " enlarged" : "")}>
      <div className="viewTitle">
        {preview ? "Prévia da obra" : "Estádio atual"} ·{" "}
        {stands.reduce((a, s) => a + s.count, 0).toLocaleString("pt-BR")}{" "}
        lugares · Setor {labels[active]}
      </div>
      <div className="canvasHost" ref={host}>
        {error && (
          <p>
            WebGL 2 indisponível. Ative a aceleração gráfica para ver a maquete.
          </p>
        )}
      </div>
      <div className="spread">
        <button onClick={() => driver.current?.zoom(0.8)}>＋ Aproximar</button>
        <button onClick={() => driver.current?.zoom(1.25)}>− Afastar</button>
        <button onClick={() => driver.current?.reset()}>Centralizar</button>
        <button onClick={() => expand(!big)}>
          {big ? "Reduzir" : "Ampliar"}
        </button>
      </div>
      <center>Arraste para girar · Clique em um setor para selecioná-lo</center>
    </div>
  );
}
