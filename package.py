from pathlib import Path
import base64,json,mimetypes,shutil
root=Path('live')
data={}
for path in Path('scene').rglob('*'):
 if path.is_dir() or 'boulder' in path.name or path.name=='probe.bin':continue
 data[path.name]=[mimetypes.guess_type(path.name)[0] or 'application/octet-stream',base64.b64encode(path.read_bytes()).decode()]
 target=root/path
 target.parent.mkdir(parents=True,exist_ok=True)
 shutil.copyfile(path,target)
credits="""Passo Alto
Ferrari 458 model by vicent091036, with custom material changes. Source and ambient occlusion map distributed in the Three.js car example.
https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6
https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf
https://threejs.org/examples/webgl_materials_car.html
https://creativecommons.org/licenses/by/4.0/

CC0 sky, geometry and PBR surfaces from Poly Haven. Meshes reduced and textures compressed.
""" + '\n'.join('https://polyhaven.com/a/'+n for n in ['belfast_sunset_puresky','namaqualand_cliff_01','rock_face_02','fir_tree_01','asphalt_04','concrete_wall_004','concrete_pavers_02','stacked_stone_wall','wood_floor_deck','rocky_terrain_02'])+'\n\n'+Path('node_modules/three/LICENSE').read_text()+'\nDraco decoder, Copyright Google LLC, Apache 2.0.\n'+Path('Apache-2.0.txt').read_text()
Path('credits.txt').write_text(credits)
(root/'credits.txt').write_text(credits)
for name in ['bundle.js','index.html']:shutil.copyfile(name,root/name)
code=Path('bundle.js').read_text().replace('</script','<\\/script')
html=Path('index.html').read_text().replace('<script src="bundle.js"></script>','<!--'+credits.replace('--','—')+'-->\n<script>window.files='+json.dumps(data)+';\n'+code+'</script>')
Path('../Passo-Alto.html').write_text(html)
