import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import countries from 'world-countries';
import earthAsset from '@/assets/naat-earth.jpg.asset.json';
import { Button } from '@/components/ui/button';
import { Pause, Play, Plus, Minus } from 'lucide-react';

export type GlobeLocation = { country: string; visitors: number };
export default function VisitorGlobe({ locations, selected, onSelect }: { locations: GlobeLocation[]; selected: string; onSelect: (country: string) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const controls = useRef<{ zoom: (amount: number) => void }>({ zoom: () => {} });
  const paused = useRef(false); const [isPaused, setPaused] = useState(false);
  const [hover, setHover] = useState<GlobeLocation | null>(null); const [failed, setFailed] = useState(false);
  useEffect(() => {
    const host = container.current; if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { setFailed(true); return; }
    const styles = getComputedStyle(host);
    const markerColor = styles.getPropertyValue('--globe-marker').trim();
    const gridColor = styles.getPropertyValue('--globe-grid').trim();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100); camera.position.z = 3.5;
    const group = new THREE.Group(); group.rotation.y = 0.7; scene.add(group);
    let alive = true;
    const texture = new THREE.TextureLoader().load(earthAsset.url, () => { if (!alive) texture.dispose(); }, undefined, () => { if (alive) setFailed(true); }); texture.colorSpace = THREE.SRGBColorSpace;
    const earthMaterial = new THREE.MeshStandardMaterial({ map: texture, roughness: 1, metalness: 0 });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 64), earthMaterial); group.add(earth);
    scene.add(new THREE.AmbientLight(gridColor, 2.5)); const light = new THREE.DirectionalLight(gridColor, 3); light.position.set(3, 2, 4); scene.add(light);
    const wire = new THREE.Mesh(new THREE.SphereGeometry(1.006, 32, 16), new THREE.MeshBasicMaterial({ color: gridColor, wireframe: true, transparent: true, opacity: 0.13 })); group.add(wire);
    const dots: THREE.Mesh[] = []; const max = Math.max(1, ...locations.map(p => p.visitors));
    for (const location of locations) {
      const country = countries.find(c => [c.name.common, c.name.official, ...c.altSpellings].some(name => name.toLowerCase() === location.country.toLowerCase()));
      if (!country || location.visitors <= 0 || (selected && selected !== location.country)) continue;
      const [lat, lng] = country.latlng; if (lat === undefined || lng === undefined) continue;
      const phi = (90 - lat) * Math.PI / 180; const theta = (lng + 180) * Math.PI / 180;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018 + Math.sqrt(location.visitors / max) * 0.024, 16, 16), new THREE.MeshBasicMaterial({ color: markerColor }));
      dot.position.set(-1.025 * Math.sin(phi) * Math.cos(theta), 1.025 * Math.cos(phi), 1.025 * Math.sin(phi) * Math.sin(theta)); dot.userData = location; group.add(dot); dots.push(dot);
      const halo = new THREE.Mesh(new THREE.SphereGeometry(0.05 + Math.sqrt(location.visitors / max) * 0.02, 16, 16), new THREE.MeshBasicMaterial({ color: markerColor, transparent: true, opacity: 0.15 })); halo.position.copy(dot.position); group.add(halo);
    }
    const resize = () => { const width = host.clientWidth; const height = host.clientHeight; renderer.setSize(width, height); camera.aspect = width / height; camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize); observer.observe(host); resize();
    controls.current.zoom = amount => { camera.position.z = Math.max(2.1, Math.min(5, camera.position.z + amount)); };
    let down = false; let previous = { x: 0, y: 0 }; let moved = false;
    const ray = new THREE.Raycaster(); const pointer = new THREE.Vector2();
    const pick = (event: PointerEvent) => { const rect = host.getBoundingClientRect(); pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1); ray.setFromCamera(pointer, camera); const hit = ray.intersectObjects([earth, ...dots])[0]; return hit && dots.includes(hit.object as THREE.Mesh) ? hit.object.userData as GlobeLocation : null; };
    const start = (e: PointerEvent) => { down = true; moved = false; previous = { x: e.clientX, y: e.clientY }; renderer.domElement.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (down) { const dx = e.clientX - previous.x; const dy = e.clientY - previous.y; moved ||= Math.abs(dx) + Math.abs(dy) > 2; group.rotation.y += dx * 0.005; group.rotation.x = Math.max(-0.6, Math.min(0.6, group.rotation.x + dy * 0.005)); previous = { x: e.clientX, y: e.clientY }; } else setHover(pick(e)); };
    const end = (e: PointerEvent) => { down = false; if (!moved) { const hit = pick(e); if (hit) onSelect(hit.country); } };
    const wheel = (e: WheelEvent) => { e.preventDefault(); controls.current.zoom(e.deltaY * 0.001); };
    renderer.domElement.addEventListener('pointerdown', start); renderer.domElement.addEventListener('pointermove', move); renderer.domElement.addEventListener('pointerup', end); renderer.domElement.addEventListener('wheel', wheel, { passive: false });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0; const clock = new THREE.Clock();
    function animate() { const dt = Math.min(clock.getDelta(), 0.05); if (!paused.current && !down && !reduced) group.rotation.y += dt * 0.055; renderer.render(scene, camera); frame = requestAnimationFrame(animate); } animate();
    return () => { alive = false; cancelAnimationFrame(frame); observer.disconnect(); renderer.domElement.removeEventListener('pointerdown', start); renderer.domElement.removeEventListener('pointermove', move); renderer.domElement.removeEventListener('pointerup', end); renderer.domElement.removeEventListener('wheel', wheel); scene.traverse(object => { if (object instanceof THREE.Mesh) { object.geometry.dispose(); const materials = Array.isArray(object.material) ? object.material : [object.material]; materials.forEach(m => m.dispose()); } }); texture.dispose(); renderer.dispose(); renderer.domElement.remove(); };
  }, [locations, selected, onSelect]);
  return <div className="relative min-w-0">
    <div ref={container} className="globe-stage h-[360px] w-full cursor-grab touch-none sm:h-[470px]" role="img" aria-label="Interactive Earth showing aggregated country-level visitor counts" />
    {failed && <p role="status" className="absolute left-6 top-6 max-w-xs text-sm text-muted-foreground">The globe could not load. Country reports remain available below.</p>}
    {hover && <p role="status" className="absolute left-6 top-6 rounded-md border border-border bg-card px-4 py-2 text-sm">{hover.country} · {hover.visitors.toLocaleString()} visitors · approximate country location</p>}
    <div className="absolute bottom-4 right-4 flex gap-2"><Button variant="outline" size="icon" title={isPaused ? 'Resume rotation' : 'Pause rotation'} aria-label={isPaused ? 'Resume rotation' : 'Pause rotation'} onClick={() => { paused.current = !paused.current; setPaused(paused.current); }}>{isPaused ? <Play /> : <Pause />}</Button><Button variant="outline" size="icon" title="Zoom in" aria-label="Zoom in" onClick={() => controls.current.zoom(-0.3)}><Plus /></Button><Button variant="outline" size="icon" title="Zoom out" aria-label="Zoom out" onClick={() => controls.current.zoom(0.3)}><Minus /></Button></div>
  </div>;
}