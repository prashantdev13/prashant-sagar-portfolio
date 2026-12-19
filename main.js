import * as THREE from 'three';
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, 0.1, 100);
camera.position.z = 6;
const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// घूमता हुआ 3D ऑब्जेक्ट
const knot = new THREE.Mesh(
  new THREE.TorusKnotGeometry(1.2, 0.35, 200, 32),
  new THREE.MeshStandardMaterial({ color:0x66ccff, metalness:0.8, roughness:0.2 })
);
knot.position.x = innerWidth > 700 ? 2.5 : 0;
scene.add(knot);

// पीछे तारे
const pts = new Float32Array(1500*3).map(() => (Math.random()-0.5)*40);
const stars = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pts,3)),
  new THREE.PointsMaterial({ color:0xffffff, size:0.04 })
);
scene.add(stars, new THREE.AmbientLight(0xffffff, 0.4));
const light = new THREE.PointLight(0xffffff, 80);
light.position.set(5,5,5);
scene.add(light);

// टच/माउस के साथ कैमरा हिलेगा
let mx=0, my=0;
addEventListener('pointermove', e => {
  mx = (e.clientX/innerWidth-0.5)*2;
  my = (e.clientY/innerHeight-0.5)*2;
});

(function animate(){
  requestAnimationFrame(animate);
  knot.rotation.x += 0.004; knot.rotation.y += 0.006;
  stars.rotation.y += 0.0004;
  camera.position.x += (mx*0.8 - camera.position.x)*0.05;
  camera.position.y += (-my*0.8 - camera.position.y)*0.05;
  camera.lookAt(0,0,0);
  renderer.render(scene, camera);
})();

addEventListener('resize', () => {
  camera.aspect = innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
