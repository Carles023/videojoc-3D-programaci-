// Escena, càmera i renderer
import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 6, 12);
camera.lookAt(0, 0.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// Lums
scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(10, 20, 10);
sun.castShadow = true;
scene.add(sun);

// Terra
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: 0x4caf50 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const grid = new THREE.GridHelper(200, 100, 0x2e7d32, 0x2e7d32);
scene.add(grid);

// El cub del jugador
const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0xff5722 })
);
cube.position.y = 0.5;
cube.castShadow = true;
scene.add(cube);

// Control WASD
const keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "Space") e.preventDefault();
});
window.addEventListener("keyup", (e) => (keys[e.code] = false));

const SPEED = 8;
const CUBE_SIZE = 1;
const HALF = CUBE_SIZE / 2;
const GRAVITY = 55;
const JUMP_SPEED = 13;

let vy = 0;
let grounded = true;

function update(delta) {
  let dx = 0;
  let dz = 0;
  if (keys["KeyW"]) dz -= 1;
  if (keys["KeyS"]) dz += 1;
  if (keys["KeyA"]) dx -= 1;
  if (keys["KeyD"]) dx += 1;

  if (dx !== 0 || dz !== 0) {
    const len = Math.hypot(dx, dz);
    cube.position.x += (dx / len) * SPEED * delta;
    cube.position.z += (dz / len) * SPEED * delta;
    const target = Math.atan2(dx, dz) + Math.PI;
    cube.rotation.y += (target - cube.rotation.y) * 0.2;
  }

  // Salt amb la barra espaiadora
  if (keys["Space"] && grounded) {
    vy = JUMP_SPEED;
    grounded = false;
  }

  if (!grounded) {
    vy -= GRAVITY * delta;
    cube.position.y += vy * delta;
    if (cube.position.y <= HALF) {
      cube.position.y = HALF;
      vy = 0;
      grounded = true;
    }
  }
}

// Bucle d'anivellament
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  update(clock.getDelta());
  renderer.render(scene, camera);
}
animate();

// Redimensionament
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
