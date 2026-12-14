from PIL import Image
import numpy as np
from scipy.ndimage import gaussian_filter
def hdr(file):
 f=open('raw/'+file+'.hdr','rb')
 while not f.readline().startswith(b'-Y'):pass
 rows=[]
 for i in range(512):
  f.read(4);r=bytearray()
  while len(r)<8192:
   a=f.read(1)[0]
   r.extend(f.read(1)*(a-128) if a>128 else f.read(a))
  rows.append(np.frombuffer(r,np.uint8).reshape(4,-1))
 a=np.stack(rows,0).astype(float).transpose(0,2,1)
 return a[:,:,:3]*2**(a[:,:,3:]-136)
for name,out,c in zip(['rough_wood','dark_rock','rocky_trail','stone_wall_02','rusty_metal_02'],['wood','rock','trail','stone','iron'],[[120,104,87],[87,88,89],[132,119,105],[170,162,147],[116,74,53]]):
 for m in ['diff','nor_gl','rough']:
  a=Image.open('raw/'+name+'_'+m+'_1k.jpg').convert('RGB')
  if m=='diff':
   v=np.array(a).astype(float)
   v=(v/v.mean((0,1)))**(1.5 if out=='stone' else 1)*c
   a=Image.fromarray(np.uint8(v.clip(0,255)))
  if m=='rough':a=a.convert('L').resize((256,256))
  elif out=='iron':a=a.resize((512,512))
  a.save(''+out+m+'.webp',quality=80)
np.random.seed(12)
def noise(s,t):
 a=gaussian_filter(np.random.randn(512,512),(s,t),mode='wrap')
 return a/a.std()
v=sum(noise(2**i,1.6*2**i)*2**(i*.75) for i in range(6))
x,y=[np.roll(v,1,k)-v for k in range(2)]
n=sum(noise(2**i,2**i) for i in range(7))
Image.fromarray(np.uint8(np.clip(128+np.stack([y*34,x*34,n*17],2),0,255))).save('sea.webp',quality=91)
l=np.log(hdr('cloud').mean(2)+1e-5)
Image.fromarray(np.uint8(np.clip(114+l*73,0,255))).save('cloud.webp',quality=94)
