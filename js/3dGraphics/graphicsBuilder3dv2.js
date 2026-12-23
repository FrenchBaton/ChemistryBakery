
import * as THREE from '../three/three.module.js';
import { OrbitControls } from '../three/OrbitControls.js';
import { atomReact, aci } from '../atomConstructor.js';
// ==========================================
// 1. ATOM CREATOR
// ==========================================

// const ac = window.ac;
// const stabilizeNucleus = window.stabilizeNucleus;

// if (!ac) {
//     throw new Error('AtomCreator не найден. Проверь window.ac');
// }

// ==========================================
// 2. НАСТРОЙКИ
// ==========================================

const nucleusAnimation = {
    vibration: 0.15,
    vibrationSpeed: 8,
    floating: 0.05,
    floatingSpeed: 1.0,
    stabilizationSpeed: 0.2
};

let nucleusVibration = 0;
let nucleusVibrationTime = 0;

const particleColors = {
    proton: 0xff4545,
    neutron: 0x4488ff,
    electron: 0xffdf4d
};

const particleGlowColors = {
    proton: 0xff4545,
    neutron: 0x4488ff,
    electron: 0xffdf4d
};

// ==========================================
// 3. КОНТЕЙНЕР И СЦЕНА
// ==========================================

const container = document.getElementById('scene-container');

if (!container) {
    throw new Error('Не найден элемент #scene-container');
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080d1c);

// ==========================================
// 4. КАМЕРА И RENDERER
// ==========================================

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

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.setSize(
    container.clientWidth,
    container.clientHeight
);

container.appendChild(renderer.domElement);

// ==========================================
// 5. ЗАТЕМНЕНИЕ ПО КРАЯМ (VIGNETTE)
// ==========================================

function createVignette() {
    const vignette = document.createElement('div');

    vignette.style.cssText = `
        position: absolute;
        inset: 0;
        pointer-events: none;
        z-index: 10;

        background: radial-gradient(
            ellipse at center,
            transparent 45%,
            rgba(0, 0, 0, 0.12) 65%,
            rgba(0, 0, 0, 0.35) 85%,
            rgba(0, 0, 0, 0.55) 100%
        );
    `;

    const containerPosition = getComputedStyle(container).position;

    if (containerPosition === 'static') {
        container.style.position = 'relative';
    }

    container.appendChild(vignette);

    return vignette;
}

const vignette = createVignette();

// ==========================================
// 6. УПРАВЛЕНИЕ КАМЕРОЙ
// ==========================================

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.05;

controls.enableZoom = true;
controls.enablePan = false;

controls.minDistance = 4;
controls.maxDistance = 30;

// ==========================================
// 7. ОСВЕЩЕНИЕ
// ==========================================

scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const mainLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

mainLight.position.set(5, 8, 10);

scene.add(mainLight);

const secondaryLight = new THREE.PointLight(
    0x6688ff,
    20,
    30
);

secondaryLight.position.set(-5, -3, 5);

scene.add(secondaryLight);

// ==========================================
// 8. ГРУППЫ ОБЪЕКТОВ
// ==========================================

const nucleus = new THREE.Group();
const orbitsGroup = new THREE.Group();

scene.add(nucleus);
scene.add(orbitsGroup);

const electronAnimations = new Map();

// ==========================================
// 9. ПОДСВЕТКА ЯДРА ПРИ ПЕРЕТАСКИВАНИИ
// ==========================================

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

function highlightNucleus(active) {
    nucleusZone.visible = active;
}

// ==========================================
// 10. АНИМАЦИЯ ЭЛЕКТРОНОВ
// ==========================================

function animateElectronTo(
    electron,
    targetPosition,
    duration = 500
) {
    electronAnimations.set(electron, {
        startPosition: electron.position.clone(),
        targetPosition: targetPosition.clone(),
        startTime: performance.now(),
        duration
    });
}

function updateElectronAnimations() {
    const now = performance.now();

    for (const [electron, animation] of electronAnimations) {
        let progress =
            (now - animation.startTime) / animation.duration;

        progress = Math.min(progress, 1);

        const eased = progress * progress * (3 - 2 * progress);

        electron.position.lerpVectors(
            animation.startPosition,
            animation.targetPosition,
            eased
        );

        if (progress >= 1) {
            electron.position.copy(animation.targetPosition);
            electronAnimations.delete(electron);
        }
    }
}

// ==========================================
// 11. РАСЧЁТ ПОЛОЖЕНИЙ ЯДРА
// ==========================================

function calculateCompactPositions(count, spacing = 0.72) {
    const positions = [];

    if (count <= 0) return positions;

    positions.push(new THREE.Vector3(0, 0, 0));

    if (count === 1) return positions;

    const directions = [];

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < 1000; i++) {
        const y = 1 - 2 * (i + 0.5) / 1000;
        const radius = Math.sqrt(1 - y * y);
        const angle = goldenAngle * i;

        directions.push(new THREE.Vector3(
            Math.cos(angle) * radius,
            y,
            Math.sin(angle) * radius
        ));
    }

    while (positions.length < count) {
        let bestPosition = null;
        let bestScore = Infinity;

        positions.forEach(center => {
            directions.forEach(direction => {
                const candidate = center.clone().add(
                    direction.clone().multiplyScalar(spacing)
                );

                let minDistance = Infinity;

                positions.forEach(existing => {
                    const distance = candidate.distanceTo(existing);

                    minDistance = Math.min(
                        minDistance,
                        distance
                    );
                });

                if (minDistance < spacing * 0.96) return;

                const score = candidate.length();

                if (score < bestScore) {
                    bestScore = score;
                    bestPosition = candidate;
                }
            });
        });

        if (!bestPosition) {
            console.warn(
                'Не удалось найти место для частицы ядра'
            );
            break;
        }

        positions.push(bestPosition);
    }

    return positions;
}

// ==========================================
// 12. ПЕРЕСТРОЕНИЕ И АНИМАЦИЯ ЯДРА
// ==========================================

function arrangeNucleus() {
    const particles = nucleus.children;

    const positions = calculateCompactPositions(
        particles.length,
        0.72
    );

    particles.forEach((particle, index) => {
        particle.userData.targetPosition =
            positions[index].clone();
    });
}

function triggerNucleusVibration() {
    nucleusVibration = 1;
    nucleusVibrationTime = performance.now() * 0.001;
}

function updateNucleusPositions() {
    const time = performance.now() * 0.001;

    if (nucleusVibration > 0) {
        const elapsed = time - nucleusVibrationTime;

        if (atomReact.stabilizeNucleus === 1) {
            nucleusVibration = Math.max(
                0,
                1 - elapsed / 0.35
            );
        }
    }

    nucleus.children.forEach((particle, index) => {
        const target = particle.userData.targetPosition;

        if (!target) return;

        const phase = index * 2.17;

        const floatingOffset = new THREE.Vector3(
            Math.sin(time * nucleusAnimation.floatingSpeed + phase),
            Math.cos(time * nucleusAnimation.floatingSpeed * 0.8 + phase),
            Math.sin(time * nucleusAnimation.floatingSpeed * 1.3 + phase)
        ).multiplyScalar(nucleusAnimation.floating);

        const vibration =
            nucleusVibration * nucleusAnimation.vibration;

        const vibrationOffset = new THREE.Vector3(
            Math.sin(time * nucleusAnimation.vibrationSpeed + phase),
            Math.cos(time * nucleusAnimation.vibrationSpeed * 1.2 + phase),
            Math.sin(time * nucleusAnimation.vibrationSpeed * 0.8 + phase)
        ).multiplyScalar(vibration);

        const animatedTarget = target.clone()
            .add(floatingOffset)
            .add(vibrationOffset);

        particle.position.lerp(
            animatedTarget,
            nucleusAnimation.stabilizationSpeed
        );
    });
}

// ==========================================
// 13. ТЕКСТУРА СВЕЧЕНИЯ
// ==========================================

function createGlowTexture() {
    const canvas = document.createElement('canvas');

    canvas.width = 128;
    canvas.height = 128;

    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(
        64, 64, 2,
        64, 64, 64
    );

    gradient.addColorStop(0, 'rgba(255,255,255,0.9)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.45)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.12)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);

    return new THREE.CanvasTexture(canvas);
}

const glowTexture = createGlowTexture();

function addParticleGlow(particle, color, size = 1.4) {
    if (particle.userData.hasGlow) return;

    const material = new THREE.SpriteMaterial({
        map: glowTexture,
        color,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    const glow = new THREE.Sprite(material);

    glow.scale.set(size, size, 1);

    particle.add(glow);

    particle.userData.hasGlow = true;
}

// ==========================================
// 14. ПРОТОНЫ И НЕЙТРОНЫ
// ==========================================

function addParticle(type, worldPosition) {
    if (type !== 'proton' && type !== 'neutron') {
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

    const particle = new THREE.Mesh(
        geometry,
        material
    );

    addParticleGlow(
        particle,
        particleGlowColors[type],
        1.4
    );

    particle.userData.type = type;

    const localPosition = nucleus.worldToLocal(
        worldPosition.clone()
    );

    particle.position.copy(localPosition);

    nucleus.add(particle);

    arrangeNucleus();
    triggerNucleusVibration();

    return particle;
}

// ==========================================
// 15. ЭНЕРГЕТИЧЕСКИЕ УРОВНИ
// ==========================================

const orbitLevels = new Map();

const electronGeometry = new THREE.SphereGeometry(
    0.18,
    20,
    20
);

const electronMaterial = new THREE.MeshStandardMaterial({
    color: particleColors.electron,
    emissive: 0x997700,
    emissiveIntensity: 0.6,
    roughness: 0.3,
    metalness: 0.1
});

function getOrbitRadius(levelNumber) {
    return 2.1 + (levelNumber - 1) * 1.15;
}

// ==========================================
// 16. СОЗДАНИЕ ОРБИТЫ
// ==========================================

function createOrbit(levelNumber) {
    const group = new THREE.Group();

    const radius = getOrbitRadius(levelNumber);

    const points = [];

    for (let i = 0; i < 128; i++) {
        const angle = (i / 128) * Math.PI * 2;

        points.push(new THREE.Vector3(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            0
        ));
    }

    const geometry = new THREE.BufferGeometry()
        .setFromPoints(points);

    const material = new THREE.LineBasicMaterial({
        color: 0x6688aa,
        transparent: true,
        opacity: 0.45
    });

    const orbit = new THREE.LineLoop(
        geometry,
        material
    );

    group.add(orbit);

    group.rotation.x = (levelNumber - 1) * 0.25;
    group.rotation.y = (levelNumber - 1) * 0.15;

    orbitsGroup.add(group);

    return {
        group,
        electrons: [],
        radius,
        levelNumber
    };
}

// ==========================================
// 17. СОЗДАНИЕ ЭЛЕКТРОНА
// ==========================================

function addElectronToOrbit(
    orbitData,
    startWorldPosition
) {
    const electron = new THREE.Mesh(
        electronGeometry,
        electronMaterial
    );

    addParticleGlow(
        electron,
        particleGlowColors.electron,
        0.85
    );

    const localStartPosition =
        orbitData.group.worldToLocal(
            startWorldPosition.clone()
        );

    electron.position.copy(localStartPosition);

    orbitData.group.add(electron);
    orbitData.electrons.push(electron);

    return electron;
}

// ==========================================
// 18. ОБНОВЛЕНИЕ ОРБИТ
// ==========================================

function updateElectronOrbits(startWorldPosition) {
    const levels = aci.getEnergyLevels();

    levels.forEach(level => {
        let orbitData = orbitLevels.get(level.number);

        if (!orbitData) {
            orbitData = createOrbit(level.number);
            orbitLevels.set(level.number, orbitData);
        }

        const currentCount = orbitData.electrons.length;
        const requiredCount = level.electrons;

        for (let i = currentCount; i < requiredCount; i++) {
            const startPosition = startWorldPosition
                ? startWorldPosition.clone()
                : new THREE.Vector3(0, 0, 0);

            addElectronToOrbit(
                orbitData,
                startPosition
            );
        }

        orbitData.electrons.forEach((electron, index) => {
            if (requiredCount === 0) return;

            const angle =
                (index / requiredCount) * Math.PI * 2;

            const targetPosition = new THREE.Vector3(
                Math.cos(angle) * orbitData.radius,
                Math.sin(angle) * orbitData.radius,
                0
            );

            animateElectronTo(
                electron,
                targetPosition,
                500
            );
        });
    });
}

// ==========================================
// 19. ВРАЩЕНИЕ ОРБИТ
// ==========================================

function updateElectronAnimation() {
    orbitLevels.forEach(orbitData => {
        orbitData.group.rotation.z +=
            0.003 / orbitData.levelNumber;
    });
}

// ==========================================
// 20. ПРЕВЬЮ ЧАСТИЦЫ
// ==========================================

function createDragPreview(type) {
    const canvas = document.createElement('canvas');

    canvas.width = 100;
    canvas.height = 100;

    const ctx = canvas.getContext('2d');

    const color = particleColors[type];

    const gradient = ctx.createRadialGradient(
        35, 30, 3,
        50, 50, 48
    );

    gradient.addColorStop(0, '#ffffff');

    gradient.addColorStop(
        0.25,
        `#${color.toString(16).padStart(6, '0')}`
    );

    gradient.addColorStop(1, '#292929');

    ctx.beginPath();
    ctx.arc(50, 50, 22, 0, Math.PI * 2);

    ctx.fillStyle = gradient;
    ctx.fill();

    return canvas;
}

// ==========================================
// 21. ПЕРЕТАСКИВАНИЕ
// ==========================================

let draggedParticle = null;

const particleItems = document.querySelectorAll(
    '.particle-item'
);

particleItems.forEach(item => {
    item.addEventListener('dragstart', event => {
        draggedParticle = item.dataset.particle;

        event.dataTransfer.setData(
            'application/x-chemistry-particle',
            draggedParticle
        );

        event.dataTransfer.effectAllowed = 'copy';

        const preview = createDragPreview(
            draggedParticle
        );

        preview.style.position = 'fixed';
        preview.style.top = '0';
        preview.style.left = '-200px';

        document.body.appendChild(preview);

        event.dataTransfer.setDragImage(
            preview,
            50,
            50
        );

        requestAnimationFrame(() => {
            preview.remove();
        });
    });

    item.addEventListener('dragend', () => {
        draggedParticle = null;
        highlightNucleus(false);
    });
});

// ==========================================
// 22. ПОДСВЕТКА ПРИ ПЕРЕТАСКИВАНИИ
// ==========================================

container.addEventListener('dragenter', event => {
    event.preventDefault();

    if (draggedParticle !== 'electron') {
        highlightNucleus(true);
    }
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
// 23. ПОЛУЧЕНИЕ ПОЗИЦИИ ОТПУСКАНИЯ
// ==========================================

function getDropPosition(event) {
    const rect = renderer.domElement.getBoundingClientRect();

    const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();

    raycaster.setFromCamera(mouse, camera);

    const normal = new THREE.Vector3();

    camera.getWorldDirection(normal);

    const plane = new THREE.Plane();

    plane.setFromNormalAndCoplanarPoint(
        normal,
        nucleus.position
    );

    const position = new THREE.Vector3();

    const intersection = raycaster.ray.intersectPlane(
        plane,
        position
    );

    return intersection ? position : null;
}

// ==========================================
// 24. ОТПУСКАНИЕ ЧАСТИЦЫ
// ==========================================

container.addEventListener('drop', event => {
    event.preventDefault();

    highlightNucleus(false);

    const type =
        event.dataTransfer.getData(
            'application/x-chemistry-particle'
        ) || draggedParticle;

    if (!particleColors[type]) return;

    const position = getDropPosition(event);

    if (!position) {
        console.warn(
            'Не удалось определить позицию частицы'
        );
        return;
    }

    if (type === 'electron') {
        aci.addElement('e');

        updateElectronOrbits(position);

        console.log('Добавлен электрон');

        console.log(
            'Энергетические уровни:',
            aci.getEnergyLevels()
        );

        return;
    }

    if (type === 'proton') {
        aci.addElement('p');
    } else if (type === 'neutron') {
        aci.addElement('n');
    }

    addParticle(type, position);

    console.log('Добавлена частица:', type);
});

// ==========================================
// 25. ИЗМЕНЕНИЕ РАЗМЕРА СЦЕНЫ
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
// 26. АНИМАЦИЯ СЦЕНЫ
// ==========================================

function animate() {
    requestAnimationFrame(animate);

    updateNucleusPositions();
    updateElectronAnimation();
    updateElectronAnimations();

    controls.update();

    renderer.render(scene, camera);
}

animate();

// ==========================================
// 27. КНОПКИ «+», «−», «ОЧИСТИТЬ ВСЁ» И СЧЁТЧИКИ
// ==========================================

const particleSymbolMap = {
    proton: 'p',
    neutron: 'n',
    electron: 'e'
};

// Обновление чисел в панели частиц
function updateParticleCountsUI() {
    const counts = { proton: 0, neutron: 0, electron: 0 };

    nucleus.children.forEach(particle => {
        if (particle.userData.type === 'proton') counts.proton++;
        if (particle.userData.type === 'neutron') counts.neutron++;
    });

    orbitLevels.forEach(orbitData => {
        counts.electron += orbitData.electrons.length;
    });

    const pEl = document.getElementById('proton-count');
    const nEl = document.getElementById('neutron-count');
    const eEl = document.getElementById('electron-count');

    if (pEl) pEl.textContent = counts.proton;
    if (nEl) nEl.textContent = counts.neutron;
    if (eEl) eEl.textContent = counts.electron;
}

// Удаление протона или нейтрона со сцены и из aci
function removeNucleusParticle(type) {
    const index = [...nucleus.children]
        .reverse()
        .findIndex(p => p.userData.type === type);

    if (index === -1) return;

    const realIndex = nucleus.children.length - 1 - index;
    const particle = nucleus.children[realIndex];

    nucleus.remove(particle);
    particle.geometry?.dispose();
    particle.material?.dispose();

    if (typeof aci.removeElement === 'function') {
        aci.removeElement(particleSymbolMap[type]);
    }

    arrangeNucleus();
    triggerNucleusVibration();
}

// Удаление электрона со сцены и из aci
function removeElectron() {
    if (typeof aci.removeElement === 'function') {
        aci.removeElement('e');
    }

    const levels = aci.getEnergyLevels();
    const levelMap = new Map(levels.map(l => [l.number, l.electrons]));

    // Удаляем лишние электроны с орбит (начиная с внешних)
    const sortedLevelNumbers = [...orbitLevels.keys()].sort((a, b) => b - a);

    for (const levelNumber of sortedLevelNumbers) {
        const orbitData = orbitLevels.get(levelNumber);
        const requiredCount = levelMap.get(levelNumber) ?? 0;

        while (orbitData.electrons.length > requiredCount) {
            const electron = orbitData.electrons.pop();
            electronAnimations.delete(electron);
            orbitData.group.remove(electron);
        }

        // Если орбита опустела — убираем её
        if (orbitData.electrons.length === 0) {
            orbitsGroup.remove(orbitData.group);
            orbitLevels.delete(levelNumber);
        }
    }

    // Если removeElement в aci нет — просто удаляем последний электрон вручную
    if (typeof aci.removeElement !== 'function') {
        for (const levelNumber of sortedLevelNumbers) {
            const orbitData = orbitLevels.get(levelNumber);
            if (orbitData.electrons.length > 0) {
                const electron = orbitData.electrons.pop();
                electronAnimations.delete(electron);
                orbitData.group.remove(electron);
                if (orbitData.electrons.length === 0) {
                    orbitsGroup.remove(orbitData.group);
                    orbitLevels.delete(levelNumber);
                }
                break;
            }
        }
    }

    // Перераспределяем оставшиеся электроны по орбитам
    orbitLevels.forEach(orbitData => {
        const count = orbitData.electrons.length;
        orbitData.electrons.forEach((electron, idx) => {
            const angle = (idx / count) * Math.PI * 2;
            const target = new THREE.Vector3(
                Math.cos(angle) * orbitData.radius,
                Math.sin(angle) * orbitData.radius,
                0
            );
            animateElectronTo(electron, target, 500);
        });
    });
}

// Обработка кликов по кнопкам "+" и "−"
document.querySelectorAll('.ctrl-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const action = btn.dataset.action; // 'add' | 'remove'
        const target = btn.dataset.target; // 'proton' | 'neutron' | 'electron'

        if (!particleColors[target]) return;

        if (action === 'add') {
            aci.addElement(particleSymbolMap[target]);

            if (target === 'electron') {
                updateElectronOrbits(new THREE.Vector3(0, 0, 0));
            } else {
                // Случайная точка рядом с центром для плавного влёта в ядро
                const startPos = new THREE.Vector3(
                    (Math.random() - 0.5) * 3,
                    (Math.random() - 0.5) * 3,
                    (Math.random() - 0.5) * 3
                );
                addParticle(target, startPos);
            }
        } else if (action === 'remove') {
            if (target === 'electron') {
                removeElectron();
            } else {
                removeNucleusParticle(target);
            }
        }

        updateParticleCountsUI();
    });
});

// Обновляем счётчики также после перетаскивания (drop)
container.addEventListener('drop', () => {
    requestAnimationFrame(updateParticleCountsUI);
});

// Кнопка «Очистить всё»
const clearAllBtn = document.getElementById('clear-all-btn');
if (clearAllBtn) {
    clearAllBtn.addEventListener('click', () => {
        while (nucleus.children.length > 0) {
            const p = nucleus.children[0];
            nucleus.remove(p);
            p.geometry?.dispose();
            p.material?.dispose();
        }

        orbitLevels.forEach(orbitData => {
            orbitsGroup.remove(orbitData.group);
        });
        orbitLevels.clear();
        electronAnimations.clear();

        if (typeof aci.clear === 'function') {
            aci.clear();
        } else if (typeof aci.reset === 'function') {
            aci.reset();
        }

        updateParticleCountsUI();
    });
}