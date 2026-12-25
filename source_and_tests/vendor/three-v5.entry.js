// What space_v5.js uses of three.js. Rebuild (needs node):
//   npm i --ignore-scripts three@0.188.0 esbuild
//   npx esbuild three-v5.entry.js --bundle --minify --format=iife --global-name=THREE_V5 --legal-comments=inline --outfile=three-0.188.0.v5.min.js
export {AmbientLight, BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide,
  Group, HemisphereLight, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, Quaternion, Scene, ShadowMaterial, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer} from 'three';
