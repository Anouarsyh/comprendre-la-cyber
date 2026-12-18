/* Sous-ensemble de three.js utilisé par scene3d.js (exactement les classes qu'il appelle).
   Ajoutez ici une classe avant de l'utiliser, puis relancez build-three.mjs. */
export {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Object3D,
  SphereGeometry, IcosahedronGeometry, TorusGeometry, BoxGeometry, OctahedronGeometry, RingGeometry,
  EdgesGeometry, BufferGeometry,
  MeshStandardMaterial, MeshBasicMaterial, LineBasicMaterial,
  LineSegments, Line,
  DirectionalLight, HemisphereLight,
  Color, Vector3, DoubleSide, SRGBColorSpace
} from 'three';
