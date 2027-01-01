import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { getLaplaceDiscoveryCutout } from '../../data/laplacePortraits';
import type { LaplaceDiscoveryPhase } from '../../engine/laplaceDiscovery';
import { getLaplacePhaseVisualTargets } from '../../engine/laplaceSceneGraph';
import type { LaplaceMood } from '../../engine/megLaplace';

export interface LaplaceThreeStageProps {
    phase: LaplaceDiscoveryPhase;
    mood: LaplaceMood;
}

const createChalkTexture = (lines: string[]): THREE.CanvasTexture | null => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#e7e5e4';
    ctx.font = 'bold 20px monospace';
    lines.forEach((line, idx) => {
        ctx.fillText(line, 12, 34 + idx * 34);
    });
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
};

const createScoutMesh = (
    name: string,
    height: number,
    withLantern: boolean,
    withShield: boolean,
    withStaff: boolean,
    disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] }
): THREE.Group => {
    const group = new THREE.Group();
    group.name = name;

    const cloakMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.95 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 });
    disposables.materials.push(cloakMat, rimMat);

    const bodyGeo = new THREE.CylinderGeometry(0.18, 0.34, height * 0.68, 8);
    const headGeo = new THREE.SphereGeometry(0.18, 12, 10);
    disposables.geometries.push(bodyGeo, headGeo);

    const body = new THREE.Mesh(bodyGeo, cloakMat);
    body.position.y = height * 0.34;
    const head = new THREE.Mesh(headGeo, cloakMat);
    head.position.y = height * 0.78;
    group.add(body, head);

    if (withLantern) {
        const armGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.45, 6);
        const lanternBodyGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.22, 8);
        const flameGeo = new THREE.SphereGeometry(0.055, 8, 8);
        const flameMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
        disposables.geometries.push(armGeo, lanternBodyGeo, flameGeo);
        disposables.materials.push(flameMat);

        const arm = new THREE.Mesh(armGeo, rimMat);
        arm.position.set(0.24, height * 0.64, -0.18);
        arm.rotation.x = Math.PI / 2.4;
        arm.rotation.z = -0.35;

        const oilLantern = new THREE.Mesh(lanternBodyGeo, rimMat);
        oilLantern.name = 'OilLanternMesh';
        oilLantern.position.set(0.42, height * 0.72, -0.36);

        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(0.42, height * 0.72, -0.36);

        group.add(arm, oilLantern, flame);
    }

    if (withShield) {
        const shieldGeo = new THREE.BoxGeometry(0.1, 0.65, 0.42);
        disposables.geometries.push(shieldGeo);
        const shield = new THREE.Mesh(shieldGeo, rimMat);
        shield.position.set(0.32, height * 0.45, -0.05);
        group.add(shield);
    }

    if (withStaff) {
        const staffGeo = new THREE.CylinderGeometry(0.025, 0.025, height * 0.95, 6);
        disposables.geometries.push(staffGeo);
        const staff = new THREE.Mesh(staffGeo, rimMat);
        staff.position.set(-0.32, height * 0.48, -0.08);
        group.add(staff);
    }

    return group;
};

export const LaplaceThreeStage: React.FC<LaplaceThreeStageProps> = ({ phase, mood }) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const targetRef = useRef(getLaplacePhaseVisualTargets(phase));
    const [webglReady, setWebglReady] = useState(false);

    useEffect(() => {
        targetRef.current = getLaplacePhaseVisualTargets(phase);
    }, [phase]);

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return;

        let renderer: THREE.WebGLRenderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'default' });
        } catch {
            // Headless / jsdom fallback (no WebGL context available)
            setWebglReady(false);
            return;
        }

        const width = Math.max(320, container.clientWidth || 640);
        const height = Math.max(200, container.clientHeight || 256);
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        // Os filhos do contêiner são do React: só acrescenta o canvas, nunca os apaga
        container.appendChild(renderer.domElement);
        setWebglReady(true);

        const disposables = {
            geometries: [] as THREE.BufferGeometry[],
            materials: [] as THREE.Material[],
            textures: [] as THREE.Texture[],
        };

        // 1. Scene & Fog
        const scene = new THREE.Scene();
        scene.name = 'LaplaceDiscoveryScene';
        scene.background = new THREE.Color(0x141210);
        scene.fog = new THREE.FogExp2(0x171412, 0.085);

        const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 40);
        camera.name = 'MainCamera';
        const initial = targetRef.current;
        camera.position.set(...initial.cameraPos);
        const currentLookAt = new THREE.Vector3(...initial.cameraLookAt);
        camera.lookAt(currentLookAt);

        const ambient = new THREE.AmbientLight(0x44403c, 0.48);
        ambient.name = 'AmbientLight';
        scene.add(ambient);

        // 2. CorridorGroup (Stone Steam-Era Hallway)
        const corridorGroup = new THREE.Group();
        corridorGroup.name = 'CorridorGroup';

        const floorMat = new THREE.MeshStandardMaterial({ color: 0x171412, roughness: 0.95 });
        const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x0c0a09, roughness: 0.98 });
        const wallMat = new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.92 });
        const archMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.9 });
        const doorMat = new THREE.MeshStandardMaterial({ color: 0x342820, roughness: 0.85 });
        disposables.materials.push(floorMat, ceilingMat, wallMat, archMat, doorMat);

        const floorGeo = new THREE.PlaneGeometry(7.2, 18);
        const wallGeo = new THREE.PlaneGeometry(18, 4.4);
        const backWallGeo = new THREE.PlaneGeometry(7.2, 4.4);
        const archPillarGeo = new THREE.BoxGeometry(0.42, 4.2, 0.48);
        const archBeamGeo = new THREE.BoxGeometry(6.4, 0.42, 0.48);
        const doorGeo = new THREE.BoxGeometry(1.45, 2.75, 0.14);
        disposables.geometries.push(floorGeo, wallGeo, backWallGeo, archPillarGeo, archBeamGeo, doorGeo);

        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.name = 'Floor';
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, 0, -2);

        const ceiling = new THREE.Mesh(floorGeo, ceilingMat);
        ceiling.name = 'Ceiling';
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.set(0, 4.2, -2);

        const leftWall = new THREE.Mesh(wallGeo, wallMat);
        leftWall.name = 'LeftWall';
        leftWall.rotation.y = Math.PI / 2;
        leftWall.position.set(-3.2, 2.1, -2);

        const rightWall = new THREE.Mesh(wallGeo, wallMat);
        rightWall.name = 'RightWall';
        rightWall.rotation.y = -Math.PI / 2;
        rightWall.position.set(3.2, 2.1, -2);

        const backWall = new THREE.Mesh(backWallGeo, wallMat);
        backWall.position.set(0, 2.1, -6.9);

        const archesGroup = new THREE.Group();
        archesGroup.name = 'StoneArches';
        [-5.2, -2.4, 0.4, 3.2].forEach((z) => {
            const pL = new THREE.Mesh(archPillarGeo, archMat);
            pL.position.set(-3.0, 2.1, z);
            const pR = new THREE.Mesh(archPillarGeo, archMat);
            pR.position.set(3.0, 2.1, z);
            const beam = new THREE.Mesh(archBeamGeo, archMat);
            beam.position.set(0, 4.0, z);
            archesGroup.add(pL, pR, beam);
        });

        // Chalk equations on walls
        const chalkGroup = new THREE.Group();
        chalkGroup.name = 'ChalkEquations';
        const chalkMaterials: THREE.MeshBasicMaterial[] = [];
        const chalkGeo = new THREE.PlaneGeometry(1.9, 0.95);
        disposables.geometries.push(chalkGeo);
        const leftTex = createChalkTexture(['Σ(x) = Δt', 'Andar XX', 'N ↑ · 12 passos']);
        const rightTex = createChalkTexture(['∂ψ / ∂t', 'XX → XXIII', 'Arco VII']);
        if (leftTex) {
            disposables.textures.push(leftTex);
            const mat = new THREE.MeshBasicMaterial({ map: leftTex, transparent: true, opacity: 0.1, depthWrite: false });
            disposables.materials.push(mat);
            chalkMaterials.push(mat);
            const m = new THREE.Mesh(chalkGeo, mat);
            m.position.set(-3.12, 1.9, -2.2);
            m.rotation.y = Math.PI / 2;
            chalkGroup.add(m);
        }
        if (rightTex) {
            disposables.textures.push(rightTex);
            const mat = new THREE.MeshBasicMaterial({ map: rightTex, transparent: true, opacity: 0.1, depthWrite: false });
            disposables.materials.push(mat);
            chalkMaterials.push(mat);
            const m = new THREE.Mesh(chalkGeo, mat);
            m.position.set(3.12, 1.95, -3.1);
            m.rotation.y = -Math.PI / 2;
            chalkGroup.add(m);
        }

        // Articulated door pivot
        const doorPivot = new THREE.Group();
        doorPivot.name = 'DoorPivot';
        doorPivot.position.set(0.15, 0, -6.5);
        const doorLeaf = new THREE.Mesh(doorGeo, doorMat);
        doorLeaf.name = 'DoorLeaf';
        doorLeaf.position.set(0.72, 1.38, 0);
        doorPivot.add(doorLeaf);

        corridorGroup.add(floor, ceiling, leftWall, rightWall, backWall, archesGroup, chalkGroup, doorPivot);
        scene.add(corridorGroup);

        // 3. PartyGroup (3 Steam-Era Scouts + Oil Lantern Lights)
        const partyGroup = new THREE.Group();
        partyGroup.name = 'PartyGroup';
        partyGroup.position.set(-1.15, 0, initial.partyPosZ);

        const scout1 = createScoutMesh('Scout1', 1.82, true, false, false, disposables);
        scout1.position.set(0.55, 0, 0);
        const scout2 = createScoutMesh('Scout2', 1.74, false, true, false, disposables);
        scout2.position.set(-0.22, 0, 0.55);
        const scout3 = createScoutMesh('Scout3', 1.68, false, false, true, disposables);
        scout3.position.set(-0.82, 0, 1.05);

        const lanternTarget = new THREE.Object3D();
        lanternTarget.position.set(...initial.lanternTarget);
        scene.add(lanternTarget);

        const lanternSpot = new THREE.SpotLight(0xfbbf24, initial.lanternIntensity, 22, Math.PI / 4.2, 0.55, 1.4);
        lanternSpot.name = 'LanternSpotLight';
        lanternSpot.position.set(0.42, 1.35, -0.4);
        lanternSpot.target = lanternTarget;
        scout1.add(lanternSpot);

        const lanternPoint = new THREE.PointLight(0xf59e0b, 3.2, 7.5, 1.8);
        lanternPoint.name = 'LanternPointLight';
        lanternPoint.position.set(0.42, 1.35, -0.25);
        scout1.add(lanternPoint);

        partyGroup.add(scout1, scout2, scout3);
        scene.add(partyGroup);

        // 4. DustParticles
        const dustCount = 70;
        const dustPositions = new Float32Array(dustCount * 3);
        for (let i = 0; i < dustCount; i++) {
            dustPositions[i * 3] = (Math.random() - 0.5) * 4.8;
            dustPositions[i * 3 + 1] = 0.4 + Math.random() * 2.8;
            dustPositions[i * 3 + 2] = -5.8 + Math.random() * 8.5;
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
        const dustMat = new THREE.PointsMaterial({
            color: 0xfde68a,
            size: 0.045,
            transparent: true,
            opacity: 0,
            depthWrite: false,
        });
        disposables.geometries.push(dustGeo);
        disposables.materials.push(dustMat);
        const dustPoints = new THREE.Points(dustGeo, dustMat);
        dustPoints.name = 'DustParticles';
        scene.add(dustPoints);

        // 5. LaplaceGroup (Real RGBA Cutout Textures preserved!)
        const laplaceGroup = new THREE.Group();
        laplaceGroup.name = 'LaplaceGroup';
        laplaceGroup.position.set(0.95, 0, -5.2);

        const loader = new THREE.TextureLoader();
        const moodTextures: Record<'surprised' | 'neutral' | 'happy', THREE.Texture> = {
            surprised: loader.load(getLaplaceDiscoveryCutout('surprised')),
            neutral: loader.load(getLaplaceDiscoveryCutout('neutral')),
            happy: loader.load(getLaplaceDiscoveryCutout('happy')),
        };
        Object.values(moodTextures).forEach((tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            disposables.textures.push(tex);
        });

        const laplaceGeo = new THREE.PlaneGeometry(2.55, 2.55);
        const laplaceMat = new THREE.MeshBasicMaterial({
            map: moodTextures.surprised,
            color: new THREE.Color(0x050505),
            transparent: true,
            opacity: 0,
            alphaTest: 0.05,
            depthWrite: true,
            side: THREE.DoubleSide,
        });
        disposables.geometries.push(laplaceGeo);
        disposables.materials.push(laplaceMat);

        const laplaceBillboard = new THREE.Mesh(laplaceGeo, laplaceMat);
        laplaceBillboard.name = 'LaplaceBillboard';
        laplaceBillboard.position.set(0, 1.28, 0);

        const shadowGeo = new THREE.CircleGeometry(0.85, 24);
        const shadowMat = new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0,
            depthWrite: false,
        });
        disposables.geometries.push(shadowGeo);
        disposables.materials.push(shadowMat);
        const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
        contactShadow.name = 'ContactShadow';
        contactShadow.rotation.x = -Math.PI / 2;
        contactShadow.position.set(0, 0.02, 0);

        laplaceGroup.add(laplaceBillboard, contactShadow);
        scene.add(laplaceGroup);

        // Resize observer
        const handleResize = () => {
            if (!container) return;
            const w = Math.max(320, container.clientWidth || 640);
            const h = Math.max(200, container.clientHeight || 256);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        };
        window.addEventListener('resize', handleResize);

        // Animation loop
        let frameId = 0;
        const clock = new THREE.Clock();
        const desiredCamPos = new THREE.Vector3();
        const desiredLookAt = new THREE.Vector3();
        const desiredLightTarget = new THREE.Vector3();
        let curBrightness = 0.04;
        let curScale = 0.9;
        let activeTexKey: 'surprised' | 'neutral' | 'happy' = 'surprised';

        const animate = () => {
            frameId = requestAnimationFrame(animate);
            const t = clock.getElapsedTime();
            const cfg = targetRef.current;

            // Camera dolly-in
            desiredCamPos.set(...cfg.cameraPos);
            desiredLookAt.set(...cfg.cameraLookAt);
            camera.position.lerp(desiredCamPos, 0.05);
            currentLookAt.lerp(desiredLookAt, 0.06);
            camera.lookAt(currentLookAt);

            // Party movement & walking bob
            partyGroup.visible = cfg.partyVisible;
            partyGroup.position.z = THREE.MathUtils.lerp(partyGroup.position.z, cfg.partyPosZ, 0.055);
            if (cfg.partyWalking) {
                scout1.position.y = Math.abs(Math.sin(t * 5.2)) * 0.065;
                scout2.position.y = Math.abs(Math.sin(t * 5.2 + 1.1)) * 0.06;
                scout3.position.y = Math.abs(Math.sin(t * 5.2 + 2.2)) * 0.055;
            } else {
                scout1.position.y = THREE.MathUtils.lerp(scout1.position.y, 0, 0.12);
                scout2.position.y = THREE.MathUtils.lerp(scout2.position.y, 0, 0.12);
                scout3.position.y = THREE.MathUtils.lerp(scout3.position.y, 0, 0.12);
            }

            // Oil lantern flicker & sweep
            const flicker = 1 + Math.sin(t * 14) * 0.05 + Math.cos(t * 23) * 0.03;
            lanternSpot.intensity = THREE.MathUtils.lerp(lanternSpot.intensity, cfg.lanternIntensity * flicker, 0.08);
            lanternPoint.intensity = cfg.partyVisible ? 3.2 * flicker : 0.2;

            desiredLightTarget.set(...cfg.lanternTarget);
            if (cfg.lanternSweep) {
                desiredLightTarget.x += Math.sin(t * 1.45) * 1.85;
                desiredLightTarget.y += Math.cos(t * 1.1) * 0.25;
            }
            lanternTarget.position.lerp(desiredLightTarget, 0.07);

            // Door & Chalk & Dust
            doorPivot.rotation.y = THREE.MathUtils.lerp(doorPivot.rotation.y, cfg.doorAngleY, 0.06);
            chalkMaterials.forEach((m) => {
                m.opacity = THREE.MathUtils.lerp(m.opacity, cfg.chalkOpacity, 0.06);
            });
            dustMat.opacity = THREE.MathUtils.lerp(dustMat.opacity, cfg.dustOpacity, 0.05);
            dustPoints.position.y = Math.sin(t * 0.6) * 0.12;

            // Laplace RGBA cutout billboard & silhouette -> reveal
            const desiredKey: 'surprised' | 'neutral' | 'happy' =
                cfg.laplaceMood === 'happy' ? 'happy' : cfg.laplaceMood === 'neutral' ? 'neutral' : 'surprised';
            if (desiredKey !== activeTexKey) {
                activeTexKey = desiredKey;
                laplaceMat.map = moodTextures[desiredKey];
                laplaceMat.needsUpdate = true;
            }

            laplaceGroup.visible = cfg.laplaceVisible || laplaceMat.opacity > 0.01;
            curBrightness = THREE.MathUtils.lerp(curBrightness, cfg.laplaceBrightness, 0.07);
            laplaceMat.color.setRGB(curBrightness, curBrightness, curBrightness);
            laplaceMat.opacity = THREE.MathUtils.lerp(laplaceMat.opacity, cfg.laplaceOpacity, 0.08);
            curScale = THREE.MathUtils.lerp(curScale, cfg.laplaceScale, 0.07);
            laplaceBillboard.scale.set(curScale, curScale, 1);
            shadowMat.opacity = THREE.MathUtils.lerp(shadowMat.opacity, cfg.shadowOpacity, 0.08);

            renderer.render(scene, camera);
        };

        animate();

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener('resize', handleResize);
            disposables.geometries.forEach((g) => g.dispose());
            disposables.materials.forEach((m) => m.dispose());
            disposables.textures.forEach((tex) => tex.dispose());
            renderer.dispose();
            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, []);

    const cfg = getLaplacePhaseVisualTargets(phase);
    const portraitSrc = getLaplaceDiscoveryCutout(mood);

    return (
        <div
            ref={mountRef}
            data-testid="laplace-three-stage"
            data-webgl-ready={webglReady ? 'true' : 'false'}
            className="absolute inset-0 w-full h-full bg-stone-950"
        >
            {/* Fallback sem WebGL (ex: testes jsdom ou navegador sem GPU) */}
            {!webglReady && (
                <div className="absolute inset-0 flex items-end justify-between px-8 pb-2">
                    <div
                        data-testid="laplace-party-scouts"
                        style={{ opacity: cfg.partyVisible ? 1 : 0 }}
                        className="text-xs font-mono text-stone-400"
                    >
                        Esquadrão (Lampião a Óleo)
                    </div>
                    {cfg.laplaceVisible && (
                        <img
                            src={portraitSrc}
                            alt="Laplace no corredor do Limiar"
                            data-testid="laplace-cutscene-portrait"
                            className={`h-52 w-auto object-contain select-none ${
                                cfg.laplaceBrightness > 0.5 ? 'brightness-100 opacity-100' : 'brightness-0 opacity-70'
                            }`}
                        />
                    )}
                </div>
            )}
        </div>
    );
};
