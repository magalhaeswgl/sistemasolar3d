import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

// Configurações da cena
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x010510);
scene.fog = new THREE.FogExp2(0x010510, 0.0002);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(0, 20, 85);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.toneMapping = THREE.ReinhardToneMapping;
renderer.toneMappingExposure = 1.3;
document.body.appendChild(renderer.domElement);

// Pós-processamento Bloom
const renderScene = new RenderPass(scene, camera);
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.8);
bloomPass.threshold = 0.05;
bloomPass.strength = 1.2;
bloomPass.radius = 0.7;
const effectComposer = new EffectComposer(renderer);
effectComposer.addPass(renderScene);
effectComposer.addPass(bloomPass);

// Controles de órbita
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.rotateSpeed = 0.8;
controls.zoomSpeed = 1.0;
controls.enableZoom = true;
controls.enablePan = true;
controls.panSpeed = 0.5;
controls.target.set(0, 0, 0);
controls.maxDistance = 350;
controls.minDistance = 4;

// Raycaster para detectar cliques nos planetas
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let currentFocus = null;

// ======================== TEXTURAS DOS PLANETAS ========================
function createEarthTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#2a5f8a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#5a9e5a';
    ctx.beginPath();
    ctx.moveTo(420, 520);
    ctx.lineTo(480, 480);
    ctx.lineTo(520, 530);
    ctx.lineTo(490, 580);
    ctx.lineTo(440, 590);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(500, 420);
    ctx.lineTo(560, 400);
    ctx.lineTo(580, 450);
    ctx.lineTo(550, 500);
    ctx.lineTo(510, 490);
    ctx.fill();
    for (let i = 0; i < 1500; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.1 + Math.random() * 0.2})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
    return new THREE.CanvasTexture(canvas);
}

function createJupiterTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#c9a87b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    [0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88].forEach(y => {
        ctx.fillStyle = '#a07a4a';
        ctx.fillRect(0, y * canvas.height, canvas.width, canvas.height * 0.05);
    });
    ctx.fillStyle = '#aa5533';
    ctx.beginPath();
    ctx.ellipse(canvas.width * 0.65, canvas.height * 0.52, canvas.width * 0.12, canvas.height * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 3000; i++) {
        ctx.fillStyle = `rgba(80,50,30,${0.1 + Math.random() * 0.3})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
    return new THREE.CanvasTexture(canvas);
}

function createMarsTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#c47a5a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 2000; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 3 + Math.random() * 18, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(100,50,30,${0.3 + Math.random() * 0.4})`;
        ctx.fill();
    }
    return new THREE.CanvasTexture(canvas);
}

function createVenusTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e8b86a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 2000; i++) {
        ctx.fillStyle = `rgba(180,100,50,${0.2 + Math.random() * 0.4})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
    return new THREE.CanvasTexture(canvas);
}

function createMercuryTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#a8a8a8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 3000; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 2 + Math.random() * 16, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(70,70,70,${0.3 + Math.random() * 0.5})`;
        ctx.fill();
    }
    return new THREE.CanvasTexture(canvas);
}

function createSaturnTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e8cfaa';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 10; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#d4b88c' : '#c4a878';
        ctx.fillRect(0, i * 0.08 * canvas.height, canvas.width, canvas.height * 0.04);
    }
    for (let i = 0; i < 2500; i++) {
        ctx.fillStyle = `rgba(100,70,40,${0.15 + Math.random() * 0.3})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
    return new THREE.CanvasTexture(canvas);
}

function createUranusTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#b8e8e8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 1200; i++) {
        ctx.fillStyle = `rgba(100,180,180,${0.2 + Math.random() * 0.3})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
    return new THREE.CanvasTexture(canvas);
}

function createNeptuneTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#4a6ea8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 1600; i++) {
        ctx.fillStyle = `rgba(80,120,200,${0.2 + Math.random() * 0.4})`;
        ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }
    return new THREE.CanvasTexture(canvas);
}

// ======================== SOL - EFEITO REALISTA (FOGO/PLASMA) ========================
const createNoiseTexture = () => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const imageData = ctx.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
        const val = Math.floor(Math.random() * 255);
        imageData.data[i * 4] = val;
        imageData.data[i * 4 + 1] = val;
        imageData.data[i * 4 + 2] = val;
        imageData.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 2);
    return texture;
};

const noiseTexture = createNoiseTexture();

const fireVertexShader = `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_PointSize = 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
`;

const fireFragmentShader = `
    uniform float uTime;
    uniform sampler2D uNoiseTex;
    varying vec2 vUv;
    
    void main() {
        vec2 uv = vUv;
        vec2 uv1 = uv * 3.0;
        vec2 uv2 = uv * 6.0;
        
        float noise1 = texture2D(uNoiseTex, uv1 + vec2(uTime * 0.15, uTime * 0.1)).r;
        float noise2 = texture2D(uNoiseTex, uv2 - vec2(uTime * 0.2, uTime * 0.12)).g;
        float noise3 = texture2D(uNoiseTex, uv * 1.5 + vec2(uTime * 0.08, uTime * 0.05)).b;
        
        float fire = (noise1 * 0.6 + noise2 * 0.3 + noise3 * 0.2);
        float granules = sin(uv.x * 45.0) * cos(uv.y * 45.0 + uTime * 3.0) * 0.15;
        granules += sin(uv.x * 90.0 * 1.3) * 0.08;
        granules += cos(uv.y * 80.0 * 1.2 + uTime * 2.5) * 0.08;
        
        vec2 centerVec = uv - 0.5;
        float distToCenter = length(centerVec) * 1.2;
        float limbDark = 1.0 - smoothstep(0.3, 0.9, distToCenter) * 0.45;
        
        float intensity = fire * 0.9 + granules * 0.5;
        intensity = clamp(intensity, 0.3, 1.2);
        
        vec3 colorCenter = vec3(1.0, 0.85, 0.4);
        vec3 colorMid = vec3(1.0, 0.55, 0.15);
        vec3 colorOuter = vec3(0.9, 0.25, 0.05);
        
        vec3 finalColor;
        if (intensity > 0.7) {
            float t = (intensity - 0.7) / 0.5;
            finalColor = mix(colorCenter, colorMid, t);
        } else {
            float t = intensity / 0.7;
            finalColor = mix(colorOuter, colorMid, t);
        }
        
        finalColor += vec3(noise1 * 0.25, noise2 * 0.15, noise3 * 0.1);
        finalColor *= limbDark;
        float glowIntensity = clamp(intensity * 1.2, 0.5, 1.5);
        finalColor *= glowIntensity;
        
        gl_FragColor = vec4(finalColor, 1.0);
    }
`;

const sunMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uNoiseTex: { value: noiseTexture } },
    vertexShader: fireVertexShader,
    fragmentShader: fireFragmentShader,
    emissiveIntensity: 1.2
});

const sunGeometry = new THREE.SphereGeometry(3.5, 512, 512);
const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
scene.add(sunMesh);

// Camada de plasma externa
const plasmaFragmentShader = `
    uniform float uTime;
    uniform sampler2D uNoiseTex;
    varying vec2 vUv;
    void main() {
        vec2 uv = vUv;
        float flame = texture2D(uNoiseTex, uv * 5.0 + vec2(uTime * 0.12, uTime * 0.08)).r;
        float intensity = clamp(flame * 1.1, 0.2, 1.2);
        gl_FragColor = vec4(vec3(1.0, 0.5 + intensity * 0.2, 0.1 + intensity * 0.15), intensity * 0.45);
    }
`;

const plasmaMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uNoiseTex: { value: noiseTexture } },
    vertexShader: fireVertexShader,
    fragmentShader: plasmaFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending
});

const plasmaLayer = new THREE.Mesh(new THREE.SphereGeometry(3.85, 384, 384), plasmaMaterial);
scene.add(plasmaLayer);

// Coroa solar
const coronaFragmentShader = `
    uniform float uTime;
    uniform sampler2D uNoiseTex;
    varying vec2 vUv;
    void main() {
        vec2 uv = vUv;
        float n = texture2D(uNoiseTex, uv * 2.5 + vec2(uTime * 0.03, uTime * 0.02)).r;
        float i = clamp(n * 0.8 + 0.2, 0.15, 0.6);
        gl_FragColor = vec4(vec3(1.0, 0.55 + n * 0.2, 0.2), i * 0.55);
    }
`;

const coronaMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uNoiseTex: { value: noiseTexture } },
    vertexShader: fireVertexShader,
    fragmentShader: coronaFragmentShader,
    transparent: true,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide
});

const coronaLayer = new THREE.Mesh(new THREE.SphereGeometry(4.2, 256, 256), coronaMaterial);
scene.add(coronaLayer);

// Luz do Sol
const sunLight = new THREE.PointLight(0xff8844, 1.8, 150);
sunLight.position.set(0, 0, 0);
scene.add(sunLight);

const ambientLight = new THREE.AmbientLight(0x111133, 0.35);
scene.add(ambientLight);

// ======================== PLANETAS ========================
const planetsData = [
    { name: "MERCÚRIO", size: 0.45, radiusOrbit: 9, angle: 0.0, yOff: 0.1, speed: 0.022, texture: createMercuryTexture() },
    { name: "VÊNUS", size: 0.55, radiusOrbit: 13, angle: 1.2, yOff: -0.15, speed: 0.015, texture: createVenusTexture() },
    { name: "TERRA", size: 0.60, radiusOrbit: 17, angle: 2.5, yOff: 0.2, speed: 0.012, texture: createEarthTexture() },
    { name: "MARTE", size: 0.52, radiusOrbit: 21, angle: 3.8, yOff: -0.2, speed: 0.010, texture: createMarsTexture() },
    { name: "JÚPITER", size: 1.35, radiusOrbit: 32, angle: 1.5, yOff: 0.4, speed: 0.006, texture: createJupiterTexture() },
    { name: "SATURNO", size: 1.18, radiusOrbit: 42, angle: 4.2, yOff: -0.35, speed: 0.005, texture: createSaturnTexture() },
    { name: "URANO", size: 0.95, radiusOrbit: 54, angle: 2.8, yOff: 0.25, speed: 0.0038, texture: createUranusTexture() },
    { name: "NETUNO", size: 0.92, radiusOrbit: 66, angle: 5.5, yOff: -0.3, speed: 0.0032, texture: createNeptuneTexture() }
];

const planets = [];

planetsData.forEach((data) => {
    const material = new THREE.MeshStandardMaterial({ map: data.texture, roughness: 0.5, metalness: 0.15 });
    const geometry = new THREE.SphereGeometry(data.size, 128, 128);
    const planet = new THREE.Mesh(geometry, material);
    planet.position.set(Math.cos(data.angle) * data.radiusOrbit, data.yOff, Math.sin(data.angle) * data.radiusOrbit);
    planet.userData = { name: data.name, radiusOrbit: data.radiusOrbit, angle: data.angle, yOff: data.yOff, speed: data.speed };
    scene.add(planet);
    planets.push(planet);

    // Anéis de Saturno
    if (data.name === "SATURNO") {
        const ringCount = 5000;
        const ringGeo = new THREE.BufferGeometry();
        const ringPositions = new Float32Array(ringCount * 3);
        const ringColors = new Float32Array(ringCount * 3);
        for (let i = 0; i < ringCount; i++) {
            const r = 1.65 + Math.random() * 0.65;
            const a = Math.random() * Math.PI * 2;
            const yOffRing = (Math.random() - 0.5) * 0.1;
            ringPositions[i * 3] = Math.cos(a) * r;
            ringPositions[i * 3 + 1] = yOffRing;
            ringPositions[i * 3 + 2] = Math.sin(a) * r;
            ringColors[i * 3] = 0.85 + Math.random() * 0.2;
            ringColors[i * 3 + 1] = 0.7 + Math.random() * 0.2;
            ringColors[i * 3 + 2] = 0.5 + Math.random() * 0.2;
        }
        ringGeo.setAttribute('position', new THREE.BufferAttribute(ringPositions, 3));
        ringGeo.setAttribute('color', new THREE.BufferAttribute(ringColors, 3));
        const ringMat = new THREE.PointsMaterial({ size: 0.04, vertexColors: true, transparent: true, opacity: 0.7 });
        const rings = new THREE.Points(ringGeo, ringMat);
        planet.add(rings);
    }
});

// Apenas a Lua da Terra
const terraPlanet = planets.find(p => p.userData.name === "TERRA");
let moonObj = null;
if (terraPlanet) {
    const moonGeo = new THREE.SphereGeometry(0.13, 64, 64);
    const moonMat = new THREE.MeshStandardMaterial({ color: 0xbbaa99, roughness: 0.8 });
    moonObj = new THREE.Mesh(moonGeo, moonMat);
    moonObj.userData = { parent: terraPlanet, distance: 1.15, angle: Math.random() * Math.PI * 2, speed: 0.09 };
    scene.add(moonObj);
}

const planetMap = new Map();
planets.forEach(p => planetMap.set(p.userData.name, p));

// ======================== ESTRELAS DE FUNDO ========================
const starCount = 6000;
const starGeo = new THREE.BufferGeometry();
const starPositions = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);

for (let i = 0; i < starCount; i++) {
    const radius = 100 + Math.random() * 180;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.5;
    starPositions[i * 3 + 2] = radius * Math.cos(phi);
    const brightness = 0.4 + Math.random() * 0.7;
    starColors[i * 3] = brightness;
    starColors[i * 3 + 1] = brightness * (0.6 + Math.random() * 0.4);
    starColors[i * 3 + 2] = brightness * (0.5 + Math.random() * 0.5);
}

starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
const starMat = new THREE.PointsMaterial({ size: 0.1, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// ======================== FUNÇÃO DE FOCO SEM ZOOM AUTOMÁTICO ========================
function focusOnPlanet(planetName) {
    if (planetName === "SOL") {
        currentFocus = null;
        controls.target.set(0, 0, 0);
    } else {
        const target = planetMap.get(planetName);
        if (target) {
            currentFocus = target;
            controls.target.copy(target.position);
        }
    }

    document.querySelectorAll('.planet-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-planet') === planetName) btn.classList.add('active');
    });
}

// Eventos dos botões
document.querySelectorAll('.planet-btn').forEach(btn => {
    btn.addEventListener('click', () => focusOnPlanet(btn.getAttribute('data-planet')));
});

// Clique nos planetas
window.addEventListener('click', (e) => {
    if (e.target.closest('.planet-btn')) return;

    mouse.x = (e.clientX / renderer.domElement.clientWidth) * 2 - 1;
    mouse.y = -(e.clientY / renderer.domElement.clientHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(planets);

    if (intersects.length > 0) {
        focusOnPlanet(intersects[0].object.userData.name);
    }
});

// ======================== ANIMAÇÃO ========================
let time = 0;

function animate() {
    requestAnimationFrame(animate);
    time += 0.012;

    // Atualizar shaders do Sol
    sunMaterial.uniforms.uTime.value = time;
    plasmaMaterial.uniforms.uTime.value = time;
    coronaMaterial.uniforms.uTime.value = time;

    // Rotações
    sunMesh.rotation.y += 0.0008;
    plasmaLayer.rotation.y += 0.0005;
    coronaLayer.rotation.y -= 0.0003;
    stars.rotation.y += 0.0001;

    // Movimento dos planetas
    planets.forEach(planet => {
        planet.rotation.y += 0.005;
        if (planet.userData.radiusOrbit) {
            planet.userData.angle += planet.userData.speed * 0.55;
            const ang = planet.userData.angle;
            planet.position.x = Math.cos(ang) * planet.userData.radiusOrbit;
            planet.position.z = Math.sin(ang) * planet.userData.radiusOrbit;
        }
    });

    // Movimento da Lua
    if (moonObj && moonObj.userData.parent) {
        moonObj.userData.angle += moonObj.userData.speed * 0.55;
        const parentPos = moonObj.userData.parent.position;
        moonObj.position.x = parentPos.x + Math.cos(moonObj.userData.angle) * moonObj.userData.distance;
        moonObj.position.z = parentPos.z + Math.sin(moonObj.userData.angle) * moonObj.userData.distance;
        moonObj.position.y = parentPos.y + Math.sin(moonObj.userData.angle * 1.5) * 0.08;
        moonObj.rotation.y += 0.03;
    }

    // Atualizar foco da câmera suavemente
    if (currentFocus) {
        controls.target.lerp(currentFocus.position, 0.05);
    }

    // Pulsação da luz do Sol
    sunLight.intensity = 1.7 + Math.sin(time * 1.3) * 0.2;

    controls.update();
    effectComposer.render();
}

animate();

// Redimensionamento da janela
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    effectComposer.setSize(window.innerWidth, window.innerHeight);
});