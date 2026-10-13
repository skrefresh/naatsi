import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import earthAsset from '@/assets/naat-earth.jpg.asset.json';

// Geographic context, not visitor locations or provider activity.
const PLACES = [
  { name: 'Ciudad de México', lat: 19.43, lon: -99.13 },
  { name: 'Bogotá', lat: 4.71, lon: -74.07 },
  { name: 'Lima', lat: -12.04, lon: -77.04 },
  { name: 'Buenos Aires', lat: -34.6, lon: -58.38 },
  { name: 'São Paulo', lat: -23.55, lon: -46.63 },
  { name: 'Santiago', lat: -33.45, lon: -70.67 },
];
function position(lat: number, lon: number, radius = 1.018) {
  const phi = THREE.MathUtils.degToRad(90 - lat), theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
}
type Palette = { light: string; line: string; node: string };
function Network({ palette, paused, onSelect }: { palette: Palette; paused: boolean; onSelect: (name: string) => void }) {
  const texture = useTexture(earthAsset.url); texture.colorSpace = THREE.SRGBColorSpace;
  const pulse = useRef<THREE.Group>(null);
  const routes = useMemo(() => PLACES.slice(1).map(place => {
    const start = position(19.43, -99.13), end = position(place.lat, place.lon);
    const midpoint = start.clone().add(end).normalize().multiplyScalar(1.25);
    return new THREE.QuadraticBezierCurve3(start, midpoint, end);
  }), []);
  const geometries = useMemo(() => routes.map(route => new THREE.TubeGeometry(route, 48, 0.002, 4, false)), [routes]);
  useEffect(() => () => geometries.forEach(geometry => geometry.dispose()), [geometries]);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    if (paused) return;
    elapsed.current += Math.min(delta, 0.05);
    pulse.current?.children.forEach((child, i) => {
      const route = routes[i];
      if (route) child.position.copy(route.getPoint((elapsed.current * 0.14 + i * 0.18) % 1));
    });
  });
  return <group rotation={[0.13, 0.15, 0.03]}>
    <mesh><sphereGeometry args={[1, 64, 48]} /><meshStandardMaterial map={texture} emissiveMap={texture} emissive={palette.light} emissiveIntensity={0.2} roughness={0.85} metalness={0.08} /></mesh>
    <mesh><sphereGeometry args={[1.005, 36, 18]} /><meshBasicMaterial color={palette.line} wireframe transparent opacity={0.075} /></mesh>
    {geometries.map((geometry, i) => <mesh key={i} geometry={geometry}><meshBasicMaterial color={palette.line} transparent opacity={0.65} /></mesh>)}
    {PLACES.map(place => <group key={place.name} position={position(place.lat, place.lon)}>
      <mesh onClick={event => { event.stopPropagation(); onSelect(place.name); }} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={() => { document.body.style.cursor = ''; }}>
        <sphereGeometry args={[0.019, 12, 12]} /><meshBasicMaterial color={palette.node} />
      </mesh>
      <mesh><sphereGeometry args={[0.035, 12, 12]} /><meshBasicMaterial color={palette.node} transparent opacity={0.15} depthWrite={false} /></mesh>
    </group>)}
    <group ref={pulse}>{routes.map((_, i) => <mesh key={i}><sphereGeometry args={[0.009, 8, 8]} /><meshBasicMaterial color={palette.light} /></mesh>)}</group>
  </group>;
}
export default function LiveGlobe({ es }: { es: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const orbit = useRef<OrbitControlsImpl>(null);
  const [palette, setPalette] = useState<Palette | null>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const [selected, setSelected] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const el = host.current; if (!el) return;
    const style = getComputedStyle(el);
    setPalette({ light: style.getPropertyValue('--earth-light').trim(), line: style.getPropertyValue('--earth-line').trim(), node: style.getPropertyValue('--earth-node').trim() });
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { setReduced(media.matches); setPaused(media.matches); }; update(); media.addEventListener('change', update);
    const observer = new IntersectionObserver(([entry]) => { if (entry) setVisible(entry.isIntersecting); }); observer.observe(el);
    const contextLost = (event: Event) => { event.preventDefault(); setFailed(true); };
    el.addEventListener('webglcontextlost', contextLost, true);
    return () => { media.removeEventListener('change', update); observer.disconnect(); el.removeEventListener('webglcontextlost', contextLost, true); document.body.style.cursor = ''; };
  }, []);
  const label = (english: string, spanish: string) => es ? spanish : english;
  const zoom = (factor: number) => {
    const controls = orbit.current; if (!controls) return;
    const camera = controls.object; const offset = camera.position.clone().sub(controls.target);
    offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, 2.65, 5));
    camera.position.copy(controls.target).add(offset); controls.update();
  };
  return <div ref={host} className="live-earth" aria-label={label('Interactive globe of Latin America', 'Globo interactivo de Latinoamérica')}>
    {palette && !failed && <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0.12, 3.4], fov: 42 }} frameloop={visible ? 'always' : 'never'} gl={{ antialias: true, alpha: true }} fallback={<p role="status">{label('3D is unavailable on this device.', '3D no disponible en este dispositivo.')}</p>}>
      <ambientLight intensity={1.7} color={palette.light} />
      <directionalLight position={[2, 3, 4]} intensity={2.2} color={palette.light} />
      <Suspense fallback={null}>
        <Environment resolution={64}><Lightformer intensity={0.8} position={[0, 3, 3]} scale={[4, 4, 1]} color={palette.light} /></Environment>
        <Network palette={palette} paused={paused || reduced || !visible} onSelect={setSelected} />
      </Suspense>
      <OrbitControls ref={orbit} enablePan={false} enableDamping dampingFactor={0.08} autoRotate={!paused && !reduced} autoRotateSpeed={0.45} minDistance={2.65} maxDistance={5} minPolarAngle={0.5} maxPolarAngle={2.5} zoomSpeed={0.45} />
    </Canvas>}
    {failed && <p role="status" className="absolute inset-x-8 top-1/2 text-center text-muted-foreground">{label('The globe is unavailable. Search is still ready.', 'El globo no está disponible. Puedes seguir buscando.')}</p>}
    <div className="earth-caption"><span className="earth-status" />{selected || (es ? 'México y Latinoamérica' : 'Mexico & Latin America')}</div>
    <div className="earth-controls">
      <Button variant="ghost" size="icon" aria-label={label(paused ? 'Resume globe' : 'Pause globe', paused ? 'Reanudar globo' : 'Pausar globo')} title={label(paused ? 'Resume rotation' : 'Pause rotation', paused ? 'Reanudar rotación' : 'Pausar rotación')} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</Button>
      <Button variant="ghost" size="icon" aria-label={label('Zoom in', 'Acercar')} title={label('Zoom in', 'Acercar')} onClick={() => zoom(0.88)}><Plus /></Button>
      <Button variant="ghost" size="icon" aria-label={label('Zoom out', 'Alejar')} title={label('Zoom out', 'Alejar')} onClick={() => zoom(1.14)}><Minus /></Button>
      <Button variant="ghost" size="icon" aria-label={label('Reset globe', 'Restablecer globo')} title={label('Reset globe', 'Restablecer globo')} onClick={() => { orbit.current?.reset(); setSelected(''); }}><RotateCcw /></Button>
    </div>
  </div>;
}