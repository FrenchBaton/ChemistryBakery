
import * as THREE from '../three/three.module.js';
import { OrbitControls } from '../three/OrbitControls.js';

// ==========================================
// 1. ОСНОВНЫЕ НАСТРОЙКИ СЦЕНЫ
// ==========================================

const container = document.getElementById('scene-container');

if (!container) {
    throw new Error('Не найден элемент #scene-container');
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x171b29);

const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(0, 0, 12);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);

container.appendChild(renderer.domElement);

// ==========================================
// 2. УПРАВЛЕНИЕ КАМЕРОЙ
// ==========================================

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.enableZoom = true;
controls.enablePan = false;

controls.minDistance = 4;
controls.maxDistance = 30;

// ==========================================
// 3. ОСВЕЩЕНИЕ
// ==========================================

const ambientLight = new THREE.AmbientLight(0xffffff, 1.5);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 2);
mainLight.position.set(5, 8, 10);
scene.add(mainLight);

const secondaryLight = new THREE.PointLight(0x6688ff, 20, 30);
secondaryLight.position.set(-5, -3, 5);
scene.add(secondaryLight);

// ==========================================
// 4. ЦВЕТА ЧАСТИЦ
// ==========================================

const particleColors = {
    proton: 0xff4545,
    neutron: 0x4488ff
};

// ==========================================
// 5. ЯДРО
// ==========================================

const nucleus = new THREE.Group();
scene.add(nucleus);

// Область, подсвечиваемая при перетаскивании

const nucleusZone = new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 32, 32),
    new THREE.MeshBasicMaterial({
        color: 0x55aaff,
        transparent: true,
        opacity: 0.13,
        depthWrite: false
    })
);

nucleusZone.visible = false;
scene.add(nucleusZone);

// ==========================================
// 6. ПОДСВЕТКА ЦЕНТРАЛЬНОЙ ОБЛАСТИ
// ==========================================

function highlightNucleus(active) {
    nucleusZone.visible = active;
}

// ==========================================
// 7. РАСЧЁТ ПОЛОЖЕНИЙ ЧАСТИЦ
// ==========================================

function calculateCompactPositions(count, spacing = 0.85) {
    const positions = [];

    if (count === 0) return positions;

    // Одна частица — в самом центре
    if (count === 1) {
        return [new THREE.Vector3(0, 0, 0)];
    }

    // Две частицы — симметрично относительно центра
    if (count === 2) {
        return [
            new THREE.Vector3(-spacing / 2, 0, 0),
            new THREE.Vector3(spacing / 2, 0, 0)
        ];
    }

    // Три частицы — треугольником
    if (count === 3) {
        const radius = spacing / Math.sqrt(3);

        for (let i = 0; i < 3; i++) {
            const angle = (i / 3) * Math.PI * 2;

            positions.push(new THREE.Vector3(
                Math.cos(angle) * radius,
                Math.sin(angle) * radius,
                0
            ));
        }

        return positions;
    }

    // Для остальных частиц используем
    // равномерное распределение внутри сферы

    const radius = spacing * Math.cbrt(count) * 0.65;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
        const y = 1 - 2 * (i + 0.5) / count;

        const circleRadius = Math.sqrt(1 - y * y);
        const angle = goldenAngle * i;

        const distance = radius * Math.cbrt((i + 0.5) / count);

        const x = Math.cos(angle) * circleRadius;
        const z = Math.sin(angle) * circleRadius;

        positions.push(
            new THREE.Vector3(
                x * distance,
                y * distance,
                z * distance
            )
        );
    }

    return positions;
}

// ==========================================
// 8. ПЕРЕСТРОЕНИЕ ЯДРА
// ==========================================

function arrangeNucleus() {
    const particles = nucleus.children;

    const positions = calculateCompactPositions(
        particles.length,
        0.85
    );

    particles.forEach((particle, index) => {
        particle.userData.targetPosition = positions[index].clone();
    });
}

// ==========================================
// 9. ПЛАВНОЕ ПЕРЕМЕЩЕНИЕ ЧАСТИЦ
// ==========================================

function updateNucleusPositions() {
    nucleus.children.forEach(particle => {
        const target = particle.userData.targetPosition;

        if (!target) return;

        particle.position.lerp(target, 0.08);
    });
}

// ==========================================
// 10. СОЗДАНИЕ ЧАСТИЦЫ
// ==========================================

function addParticle(type, position) {
    if (!particleColors[type]) {
        console.warn('Неизвестный тип частицы:', type);
        return null;
    }

    const geometry = new THREE.SphereGeometry(
        0.4,
        24,
        24
    );

    const material = new THREE.MeshStandardMaterial({
        color: particleColors[type],
        roughness: 0.4,
        metalness: 0.05
    });

    const particle = new THREE.Mesh(geometry, material);

    particle.userData.type = type;

    // Начальное положение — там, где отпустили частицу
    const localPosition = nucleus.worldToLocal(position.clone());
    particle.position.copy(localPosition);

    nucleus.add(particle);

    // Пересчитываем положение всех частиц
    arrangeNucleus();

    return particle;
}

// ==========================================
// 11. ПЕРЕТАСКИВАНИЕ ИЗ БОКОВОЙ ПАНЕЛИ
// ==========================================

let draggedParticle = null;

const emptyDragImage = document.createElement('canvas');
emptyDragImage.width = 1;
emptyDragImage.height = 1;

const particleItems = document.querySelectorAll('.particle-item');

particleItems.forEach(item => {

    item.addEventListener('dragstart', event => {
        draggedParticle = item.dataset.particle;

        event.dataTransfer.setData(
            'application/x-chemistry-particle',
            draggedParticle
        );

        event.dataTransfer.effectAllowed = 'copy';

        // Убираем стандартное изображение перетаскивания
        event.dataTransfer.setDragImage(
            emptyDragImage,
            0,
            0
        );
    });

    item.addEventListener('dragend', () => {
        draggedParticle = null;
        highlightNucleus(false);
    });

});

// ==========================================
// 12. ПОДСВЕТКА ПРИ ПЕРЕТАСКИВАНИИ
// ==========================================

container.addEventListener('dragenter', event => {
    event.preventDefault();
    highlightNucleus(true);
});

container.addEventListener('dragover', event => {
    event.preventDefault();

    event.dataTransfer.dropEffect = 'copy';
});

container.addEventListener('dragleave', event => {
    if (!container.contains(event.relatedTarget)) {
        highlightNucleus(false);
    }
});

// ==========================================
// 13. ОТПУСКАНИЕ ЧАСТИЦЫ
// ==========================================

container.addEventListener('drop', event => {
    event.preventDefault();

    highlightNucleus(false);

    const type =
        event.dataTransfer.getData(
            'application/x-chemistry-particle'
        ) || draggedParticle;

    if (!particleColors[type]) return;

    // Координаты мыши относительно canvas
    const rect = renderer.domElement.getBoundingClientRect();

    const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
    );

    // Создаём луч из камеры через позицию мыши
    const raycaster = new THREE.Raycaster();

    raycaster.setFromCamera(mouse, camera);

    // Плоскость, проходящая через центр ядра
    const normal = new THREE.Vector3();

    camera.getWorldDirection(normal);

    const plane = new THREE.Plane();

    plane.setFromNormalAndCoplanarPoint(
        normal,
        nucleus.position
    );

    // Ищем точку пересечения луча и плоскости
    const position = new THREE.Vector3();

    const intersection = raycaster.ray.intersectPlane(
        plane,
        position
    );

    if (!intersection) {
        console.warn('Не удалось определить позицию частицы');
        return;
    }

    addParticle(type, position);

    console.log('Добавлена частица:', type);
});

// ==========================================
// 14. ИЗМЕНЕНИЕ РАЗМЕРА СЦЕНЫ
// ==========================================

const resizeObserver = new ResizeObserver(() => {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
});

resizeObserver.observe(container);

// ==========================================
// 15. АНИМАЦИЯ
// ==========================================

function animate() {
    requestAnimationFrame(animate);

    updateNucleusPositions();

    controls.update();

    renderer.render(scene, camera);
}

animate();
