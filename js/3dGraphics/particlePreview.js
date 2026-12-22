
import * as THREE from '../three/three.module.js';

function createParticlePreview(elementId, color) {
    const container = document.getElementById(elementId);

    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        45, 1, 0.1, 100
    );

    camera.position.z = 4;

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setSize(70, 70);
    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    container.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(1, 24, 24);

    const material = new THREE.MeshPhongMaterial({
        color,
        shininess: 80
    });

    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));

    const light = new THREE.DirectionalLight(0xffffff, 1.5);
    light.position.set(3, 3, 5);
    scene.add(light);

    renderer.render(scene, camera);
}

createParticlePreview('proton-preview', 0xff3333);
createParticlePreview('neutron-preview', 0x3388ff);
createParticlePreview('electron-preview', 0xffdf4d);
