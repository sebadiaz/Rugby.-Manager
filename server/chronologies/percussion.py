"""Mètres crédités aux courses et plaqueurs associés dans les XML SuperScout."""
from collections import Counter, defaultdict
from datetime import datetime
import csv
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.stats import rankdata
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression, Ridge

from duels import apparier
from dynamique_spatiale import ecrire
from profils import joueur
from profils_croises import permutations
from pls import holm


def cle(a):
    x,y = int(a['x_coord']),int(a['y_coord'])
    if a['action']=='2':
        x,y = 100-x,68-y
    return (a['period'],a['sequence_id'],a['SetNum'],a['PlayNum'],x,y)


def courses(actions,effectif):
    principaux = {c['ID']:a for c,a in apparier(actions,Counter())}
    defense = defaultdict(list)
    for a in actions:
        if a['action']=='2':
            defense[cle(a)].append(a)
    for a in actions:
        if a['action']!='1' or a['period'] not in ('1','2') or not joueur(a,effectif):
            continue
        poste = effectif[a['PLID']]['PosID']
        x,y = cle(a)[-2:]
        if not (1<=int(poste)<=15 and 0<=x<=100 and 0<=y<=68):
            continue
        m = int(a['Metres'])
        d = principaux.get(a['ID'])
        opposition = [b for b in defense[cle(a)] if b['team_id']!=a['team_id']]
        valide = d is not None and all(joueur(b,effectif) for b in opposition)
        n = len({b['PLID'] for b in opposition}) if valide else None
        rate = int(d['Actionresult']=='161') if valide and d['Actionresult'] in ('153','161') else None
        code = a['qualifier4']
        classe = code in ('460','461','462')
        yield dict(pid=a['PLID'],poste=poste,id=a['ID'],metres=m,zero=int(m==0),
                   dominant=int(code=='460') if classe else None,
                   inefficace=int(code=='462') if classe else None,
                   dix=int(m>=10),contact_m=m if valide else None,
                   multiple=int(n>=2) if valide else None,manque=rate,defenseurs=n,
                   gain=a['qualifier3'],type_course=a['ActionType'],club=a['team_id'],
                   periode=a['period'],zone=str(x//10),bord=str(min(y,68-y)//5),
                   rang=str(min(5,int(a['PlayNum']))))


def lire(xml):
    vus = set()
    for path in sorted(xml.glob('*.xml')):
        r = ET.parse(path)
        f = r.find('.//FixData/Data').attrib
        date = datetime.strptime(f['FxDate'],'%d/%m/%Y')
        an = date.year-(date.month<7)
        effectif = {p.get('PLID'):p.attrib for p in r.iter('Player')}
        actions = [e.attrib for e in r.iter('ActionRow')]
        fx = actions[0]['FXID']
        if fx in vus or an not in (2017,2018):
            raise ValueError(path)
        vus.add(fx)
        for a in courses(actions,effectif):
            adv = f['FxATID'] if a['club']==f['FxHTID'] else f['FxHTID']
            yield dict(an=an,match=fx,adv=adv,**a)


AXES = ('metres','dix','zero','contact_m','multiple','manque','dominant','inefficace')


def variables(r):
    return {k:r[k] for k in ('poste','club','adv','periode','zone','bord','rang','type_course')}


def profils(rows,axe):
    jeu = [r for r in rows if r[axe] is not None]
    train = np.array([r['an']==2017 for r in jeu])
    vec = DictVectorizer().fit(variables(r) for r in jeu if r['an']==2017)
    x = vec.transform(variables(r) for r in jeu)
    y = np.array([r[axe] for r in jeu])
    if axe in ('metres','contact_m'):
        p = Ridge(alpha=4,solver='lsqr',tol=1e-8).fit(x[train],y[train]).predict(x)
    else:
        mod = LogisticRegression(C=.25,max_iter=1500,tol=1e-7).fit(x[train],y[train])
        p = mod.predict_proba(x)[:,1]
    groupes = defaultdict(lambda:[[],[]])
    for r,ecart in zip(jeu,y-p):
        groupes[r['pid'],r['poste']][r['an']-2017].append(ecart)
    return groupes


def communs(groupes,seuil):
    choix = {}
    for (pid,poste),(a,b) in groupes.items():
        cle = min(len(a),len(b)),len(a)+len(b),-int(poste)
        if cle[0]>=seuil and (pid not in choix or choix[pid][0]<cle):
            choix[pid] = cle,poste,np.mean(a),np.mean(b),len(a),len(b)
    return choix


def stabilite(jeu):
    postes = np.array([r[1] for r in jeu.values()])
    x = np.array([r[2:4] for r in jeu.values()])
    for poste in set(postes):
        m = postes==poste
        x[m] = (rankdata(x[m],axis=0)-.5)/m.sum()-.5
    a,b = (x/np.linalg.norm(x,axis=0)).T
    rho = a@b
    sims = b[permutations(postes,20000)]@a
    return dict(n=len(a),rho=rho,p=(1+np.sum(abs(sims)>=abs(rho)-1e-12))/20001)


def analyse(rows,out):
    tests,stats,indiv = [],[],[]
    for axe in AXES:
        for an in (2017,2018):
            y = [r[axe] for r in rows if r['an']==an and r[axe] is not None]
            stats.append(dict(an=an,axe=axe,n=len(y),total=sum(y),moyenne=np.mean(y)))
        groupes = profils(rows,axe)
        for seuil in (20,40):
            choix = communs(groupes,seuil)
            tests.append(dict(axe=axe,seuil=seuil,**stabilite(choix)))
            if seuil==20:
                for pid,(_,poste,a,b,n,m) in choix.items():
                    indiv.append(dict(plid=pid,poste=poste,axe=axe,n17=n,n18=m,
                                      ecart17=round(a,6),ecart18=round(b,6)))
    for r,q in zip(tests,holm([r['p'] for r in tests])):
        r['p_holm'] = q
    out.mkdir(exist_ok=True,parents=True)
    for nom,table in [('tests',tests),('stats',stats),('joueurs',indiv)]:
        with (out/('percussion_'+nom+'.csv')).open('w',newline='') as f:
            ecrire(f,table)


if __name__ == '__main__':
    analyse(list(lire(Path(sys.argv[1]))),Path(sys.argv[2]))
