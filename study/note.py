from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor as C
from pathlib import Path
import json,math
for n,f in [('R','Arial'),('B','Arial Bold')]:
 p=Path('/System/Library/Fonts/Supplemental/'+f+'.ttf')
 fm.registerFont(TTFont(n,str(p)))
c=Canvas('Starship-Tower-Jets-EN.pdf',pagesize=(612,792))
c.setTitle('Tower jets for Starship | A test of lateral control authority')
c.setAuthor('Independent engineering study')
ink='#112F43';mut='#476073';teal='#006D70';light='#E9F4F2';gold='#AD4E20';rule='#C8D7D8';white='#FFFFFF'
def txt(x,y,s,n=11,f='R',col=ink,align='left'):
 c.setFillColor(C(col));c.setFont(f,n)
 w=fm.stringWidth(s,f,n)
 x-=w*(1 if align=='right' else .5 if align=='center' else 0)
 assert x>0 and x+w<611,(s,x,w)
 c.drawString(x,792-y,s)
def ln(x,y,X,Y,color=rule,w=1):
 c.setStrokeColor(C(color));c.setLineWidth(w);c.line(x,792-y,X,792-Y)
def box(x,y,w,h,color):
 c.setFillColor(C(color));c.rect(x,792-y-h,w,h,fill=1,stroke=0)
def dot(x,y,r,color):
 c.setFillColor(C(color));c.circle(x,792-y,r,fill=1,stroke=0)
def para(y,s,x=44,w=524,n=11.5,l=16,col=ink):
 line=''
 for a in s.split():
  if fm.stringWidth((line+' '+a).strip(),'R',n)>w:
   txt(x,y,line,n,'R',col);line='';y+=l
  line=(line+' '+a).strip()
 txt(x,y,line,n,'R',col);return y
def start(i,section,title):
 box(44,31,13,13,teal);txt(66,42,'STARSHIP    /    TOWER JETS                                     ENGINEERING NOTE    2.0',9,'B',teal)
 txt(568,42,section,9,'B',mut,'right');ln(44,56,568,56)
 txt(44,97,title,26,'B')
 ln(44,747,568,747);txt(44,765,'INDEPENDENT CONCEPT STUDY     /     22 DEC 2026     /     NO FLIGHT DATA',8.6,'B',mut)
 txt(568,765,'0%d   /   03'%i,9,'B',teal,'right')
def head(y,s):txt(44,y,s,15,'B')
def banner(y,a,b):
 box(44,y,524,65,ink);txt(59,y+24,a,12,'B',white);para(y+44,b,59,495,10.5,13,'#C4EAE5')
def link(x,y,s,url):
 txt(x,y,s,9.3,'B',teal);c.linkURL(url,(x,792-y-2,x+fm.stringWidth(s,'B',9.3),792-y+11),relative=0)
data=json.load(open('review.json'));geo=json.load(open('geometry.json'))
start(1,'01    CONCEPT','Can the tower help steer Starship?')
para(126,'The proposal gives the flight controller a second way to correct lateral drift. It commands air jets on the catch arms while the ship continues to steer with its onboard systems. The aim is to avoid scraping the hull before the load transfers to the supports.')
box(44,180,524,255,'#F0F5F5')
txt(58,200,'PLAN VIEW    /    LATE GUST    /    t = 2.92 s',9,'B',mut)
txt(554,200,'8 ACTIVE JETS    /    2 ROWS',9,'B',teal,'right')
X=lambda x:306+15*x
Y=lambda y:329-15*y
ln(X(-11),Y(6.9),X(11),Y(6.7),ink,7)
dot(306,329,68.5,ink);dot(306,329,66.5,white)
for j in geo['rays']:
 col=teal if j['mod']==2 else '#3784BA'
 ln(X(j['x']),Y(j['y']),X(j['hx']),Y(j['hy']),col,1.6)
 dot(X(j['x']),Y(j['y']),3.1,col);dot(X(j['hx']),Y(j['hy']),3.4,gold)
txt(306,322,'9 m hull',13,'B',ink,'center')
ln(306,333,308,372,gold,3);ln(301,365,308,373,gold,3);ln(315,364,308,373,gold,3)
txt(384,357,'50.0 kN',17,'B',gold);txt(384,373,'net horizontal force',10,'R',mut)
txt(62,277,'6.3–8.8 m',13,'B',teal);txt(62,292,'jet paths in 3D',10,'R',mut)
txt(306,421,'One active arm shown. Two nozzle rows overlap in projection. Dots mark modeled impact points.',9.6,'R',mut,'center')
head(465,'What the paired runs show')
para(487,'In 160 matched approaches, the model recorded 83 hull contacts with tower jets off and 46 with them on. The controller avoided 37 contacts and introduced none at the assumed 50% transfer of normal momentum. The 160 cases form a test grid, not a flight probability sample.')
para(553,'The controller also reduced minimum clearance in 32 of the 77 pairs that stayed clear in both modes. The largest reduction was 2.75 cm. A control review should examine when to withhold a correction.')
banner(616,'Decision requested     /     Test one arm against a curved target.','Measure the delivered impulse and the pressure field together. At 25% transfer, the model avoids just two of the same 83 contacts.')
para(705,'Scope    The model counts side contact at the deck edge. It does not simulate structural capture, damage, thermal protection or turnaround time. No SpaceX or Tesla hardware performance is assumed known.',44,524,10,14,mut)
c.showPage()
start(2,'02    PHYSICS','From air flow to hull load')
para(126,'The 22 m/s gust example uses a 200 t vehicle and a 5.5 s descent segment. The controller selects up to eight of 40 jets every 160 ms with a 40 ms delay. The baseline has the same onboard control law and 10 kN of assumed auxiliary lateral authority.')
for x,a,b in [(44,'178.8 kN','Sum of jet momentum rates'),(227,'50.0 kN','Resultant force on hull'),(407,'0.25 m/s²','Added acceleration')]:
 txt(x,207,a,22,'B',teal);txt(x,225,b,10,'B',mut)
ln(44,240,568,240)
head(267,'Why 50% transfer gives 28% of the source force')
para(290,'Each jet contributes a force normal to the hull of magnitude η × mass flow × exit speed × cos θ. Here θ is measured from the inward normal. Oblique incidence and vector cancellation reduce the net force. At peak load, 50.0 / 178.8 = 28%. The coefficient η is unmeasured.')
para(352,'Over the full approach, 316 kg of air delivers 49.4 kN·s of net horizontal impulse in the model. The predicted minimum gap is 7.7 cm. With tower jets off, contact begins at 3.88 s.')
head(403,'The pressure estimate depends on the footprint')
para(425,'For each jet, the assumed Gaussian footprint has width σ = 0.10 m + 0.08 L, with L the jet path in metres. Its central excess pressure is F / (2πσ²). The model samples overlapping footprints at their centres and pairwise midpoints. The true peak may lie elsewhere.')
for i,(label,v) in enumerate([('Half width',29.41),('Nominal width',7.45),('Double width',1.87)]):
 y=490+i*25;txt(44,y,label,10.5,'B');box(163,y-9,302,10,'#E2EBEB');box(163,y-9,v*10,10,gold if i==0 else teal);txt(568,y,('%.2f'%v)+' kPa',11,'B',ink,'right')
para(566,'This sensitivity range is neither a measured load nor a safety limit. The force is held fixed as width changes. No local allowable pressure for the vehicle is available to this study.',44,524,10.4,14,mut)
head(615,'What the air supply assumes')
para(637,'Four independent tanks contain 1,141 kg of ideal air at 300 bar absolute and 293 K, with cutoff at 60 bar. Initial flow of 32.5 kg/s per nozzle implies a 24.2 mm effective throat and 688 m/s ideal exit speed at ambient expansion [1, 2]. Actual valve capacity, line losses, real-gas effects and jet interaction remain unresolved.')
para(717,'The 64.5 MJ in this example is ideal jet kinetic energy over the approach. Compressor input is outside the model.',44,524,9.7,13,mut)
c.showPage()
start(3,'03    VALIDATION','What would justify a tower trial?')
para(125,'The first question is how much useful impulse reaches a curved surface at the modeled range. A second question is whether local pressure stays within limits set by the vehicle owner. Both measurements must come from the same firing.')
head(192,'Contacts avoided out of 83 baseline contacts')
for i,row in enumerate([['Assumed η','25%','37.5%','50%','62.5%','75%'],['Video geometry']+[str(r['avoided']) for r in data['grid'][:5]],['Distance filter removed']+[str(r['avoided']) for r in data['grid'][5:]]]):
 y=203+29*i;box(44,y,524,29,[ink,light,'#F1F4F4'][i])
 for j,v in enumerate(row):txt(55 if j==0 else 188+68*j,y+19,v,10.5,'B',white if not i else teal if j==3 else ink,'left' if not j else 'center')
para(309,'The video excludes nozzles within 9.5 m of the ship axis in the model’s radial check. Removing that filter changes the 50% result from 37 to 41. This diagnostic does not establish line of sight. Verify obstructions and clearances against the actual arm geometry.',44,524,10.7,14,mut)
for i,(a,b) in enumerate([
 ('Measure the load on a representative surface.','Use a curved, instrumented target with a 4.5 m radius. The three examples span 5.7–11.4 m of jet travel. Record time-resolved force, pressure maps, mass flow, supply state and command latency. Compare isolated jets with overlapping groups.'),
 ('Estimate transfer and its uncertainty.','For a single jet, divide measured normal impulse by the time integral of the modeled normal source momentum rate. Vary range and incidence. For groups, compare integrated pressure with independent force measurements and quantify repeatability.'),
 ('Replay the paired cases before a tower trial.','Use the measured response, delay and scatter. Recheck contact counts, lost clearance and local loads against vehicle limits. Include sensor errors and a stronger onboard baseline. Reject a configuration that exceeds limits or adds contacts.')]):
 y=378+88*i;txt(44,y,'0'+str(i+1),13,'B',teal);txt(77,y,a,13,'B');para(y+18,b,77,488,10.7,14)
box(44,631,524,47,light)
para(650,'If measured transfer is near 25%, the current design has little benefit on this grid. A result near 50% warrants further evaluation only if local loads and clearance margins are acceptable.',55,502,10.5,14,teal)
link(44,700,'[1] NASA Glenn · Choked flow','https://www.grc.nasa.gov/www/k-12/airplane/mflchk.html')
link(207,700,'[2] Isentropic relations','https://www.grc.nasa.gov/www/k-12/airplane/isentrop.html')
link(350,700,'[3] NASA · Jet impingement experiments','https://ntrs.nasa.gov/citations/19660007268')
para(718,'[3] reports flat-plate measurements under different conditions. It does not validate the footprint used here. The companion files include the model, inputs, paired results and geometry check.',44,524,9.3,12,mut)
c.showPage();c.save()
