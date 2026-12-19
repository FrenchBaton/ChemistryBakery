import * as THREE from '../three/three.module.js';
import { OrbitControls } from '../three/OrbitControls.js';



const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});


renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

document.body.appendChild(renderer.domElement);



// Создаём ядро
function createNucleus(protonCount, neutronCount) {

    const nucleus = new THREE.Group();

    const protonGeometry = new THREE.SphereGeometry(0.5, 24, 24);
    const neutronGeometry = new THREE.SphereGeometry(0.5, 24, 24);

    const protonMaterial = new THREE.MeshPhongMaterial({
        color: 0xff3333,
        shininess: 80
    });

    const neutronMaterial = new THREE.MeshPhongMaterial({
        color: 0x3388ff,
        shininess: 80
    });

    const particles = [];

    // Добавляем частицы
    for (let i = 0; i < protonCount + neutronCount; i++) {

        const isProton = i < protonCount;

        const particle = new THREE.Mesh(
            isProton ? protonGeometry : neutronGeometry,
            isProton ? protonMaterial : neutronMaterial
        );

        particles.push(particle);
        nucleus.add(particle);
    }

    // Располагаем частицы в пространстве
    particles.forEach((particle, i) => {

        const angle = i * 2.4;
        const radius = 0.7 * Math.cbrt(i);

        particle.position.set(
            radius * Math.cos(angle),
            radius * Math.sin(angle),
            (Math.random() - 0.5) * radius
        );

    });

    return nucleus;
}

const nucleus = createNucleus(6, 6);

scene.add(nucleus);


const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 2);
directionalLight.position.set(5, 5, 5);

scene.add(directionalLight);






// Создаём сферу
const geometry = new THREE.SphereGeometry(0.2, 32, 32);
const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
const sphere = new THREE.Mesh(geometry, material);

const curve = new THREE.EllipseCurve(
	0, 0,
	5, 5,
	0, 2 * Math.PI,
	false,
	0
);

const points = curve.getPoints( 50 );
const geometry2 = new THREE.BufferGeometry().setFromPoints( points );
const material2 = new THREE.LineBasicMaterial( { color: 0xff0000 } );
// Create the final object to add to the scene
const ellipse = new THREE.Line( geometry2, material2 );

scene.add(sphere);
scene.add(ellipse);
camera.position.z = 5;

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.enableZoom = true;
controls.enablePan = false;




// Обновление при изменении размеров окна
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});


function animate() {
    requestAnimationFrame(animate);

    controls.update();
    renderer.render(scene, camera);
}

animate();