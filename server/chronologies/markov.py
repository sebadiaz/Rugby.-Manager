"""Historique des sorties de ruck du 9. Modèle de Markov caché conditionnel."""
import json
import sys
from pathlib import Path
import numpy as np
from scipy.optimize import minimize
from scipy.special import expit
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression
from logistique import observations, ajuster, variables


def precedents(rows, pause=120):
    derniers = {}
    liens = np.full(len(rows),-1,dtype=int)
    for i,r in enumerate(rows):
        cle = r['match'],r['periode'],r['cle'],r['club']
        j = derniers.get(cle)
        if j is not None and rows[j]['t'] <= rows[j]['temps_geste'] < r['t'] <= rows[j]['t']+pause:
            liens[i] = j
        derniers[cle] = i
    return liens


class Sequences:
    def __init__(self, rows, base, pause=120):
        self.base = base
        self.y = np.array([r['geste'] for r in rows])
        self.prev = precedents(rows,pause)
        self.rangs = []
        suivant = np.full(len(rows),-1,dtype=int)
        suivant[self.prev[self.prev>=0]] = np.flatnonzero(self.prev>=0)
        ids = np.flatnonzero(self.prev<0)
        while len(ids):
            self.rangs.append(ids)
            ids = suivant[ids]
            ids = ids[ids>=0]

    def filtrer(self, theta, memoire=True):
        # theta[0] = logit initial, theta[1:3] = logits de transition vers B.
        # Les quatre derniers paramètres modifient les log-cotes course/passe et pied/passe.
        debut,a,b = expit(theta[:3])
        poids = np.exp(np.column_stack([np.zeros(2),theta[3:].reshape(2,2)]))
        em = self.base[:,None,:]*poids
        em /= em.sum(axis=2,keepdims=True)
        vraisemblance = em[np.arange(len(self.y)),:,self.y]
        prior = np.full(len(self.y),debut)
        post = np.empty_like(prior)
        for t,idx in enumerate(self.rangs):
            if t:
                avant = self.prev[idx]
                prior[idx] = a+(b-a)*(post if memoire else prior)[avant]
            u = prior[idx]*vraisemblance[idx,1]
            post[idx] = u/(u+(1-prior[idx])*vraisemblance[idx,0])
        proba = em[:,0]+prior[:,None]*(em[:,1]-em[:,0])
        return proba,prior,post,em

    def objectif(self, theta):
        proba,prior,post,em = self.filtrer(theta)
        debut,a,b = expit(theta[:3])
        # Lissage arrière réservé à l'apprentissage.
        gamma = post.copy()
        grad = np.zeros(7)
        for idx in self.rangs[:0:-1]:
            j = self.prev[idx]
            v = np.column_stack([1-post[j],post[j]])
            vers_b = v*[a,b]*(gamma[idx]/prior[idx])[:,None]
            vers_a = v*[1-a,1-b]*((1-gamma[idx])/(1-prior[idx]))[:,None]
            gamma[j] = vers_a[:,1]+vers_b[:,1]
            grad[1:3] += (vers_b-(vers_a+vers_b)*[a,b]).sum(axis=0)
        grad[0] = (gamma[self.rangs[0]]-debut).sum()
        erreurs = np.eye(3)[self.y,None,:]-em
        grad[3:] = np.einsum('ij,ijk->jk',np.column_stack([1-gamma,gamma]),erreurs[:,:,1:]).ravel()
        ll = np.log(proba[np.arange(len(self.y)),self.y]).sum()
        return -ll+.5*theta@theta,theta-grad

    def ajuster(self):
        essais = []
        for x in ([0,-2,2,0,-1,0,1],[0,1,-1,1,0,-1,0],[-1,-1,1,-1,-1,1,1],[1,0,0,-1,1,1,-1]):
            r = minimize(self.objectif,np.array(x,dtype=float),jac=True,method='L-BFGS-B',
                         options={'ftol':1e-12,'maxiter':300})
            if r.success:
                essais.append(r)
        if not essais:
            raise RuntimeError('Aucune convergence')
        return min(essais,key=lambda r:r.fun).x


def enrichir(rows, niveau, pause):
    for r,j in zip(rows,precedents(rows,pause)):
        v = variables(r,0)
        if niveau != 'rang':
            v['precedent'] = str(rows[j]['geste']) if j>=0 else 'aucun'
        if niveau in ('rang',2):
            rang = str(min(r['rang'],5))
            v['rang'] = rang
            v['rang_zone'] = rang+'_'+str(r['x']//25)
            if niveau==2 and j>=0:
                avant = rows[j]
                dt = r['t']-avant['t']
                v['delai'] = np.log(dt)
                v['meme_possession'] = int(avant['possession']==r['possession'] and avant['sequence']==r['sequence'])
                v['progression'] = (r['x']-avant['x'])/50
        yield v


def regression(train,test,niveau,pause):
    v = DictVectorizer()
    x = v.fit_transform(enrichir(train,niveau,pause))
    m = LogisticRegression(C=.25,max_iter=3000,tol=1e-8).fit(x,[r['geste'] for r in train])
    if m.n_iter_.max()>=3000:
        raise RuntimeError('Régression non convergée')
    return m.predict_proba(x),m.predict_proba(v.transform(enrichir(test,niveau,pause)))


def intervalle(d,groupes):
    _,index = np.unique(groupes,return_inverse=True)
    total = np.bincount(index,weights=d)
    taille = np.bincount(index)
    tirages = np.random.default_rng(7).integers(len(total),size=(10000,len(total)))
    return np.quantile(total[tirages].sum(1)/taille[tirages].sum(1),[.025,.975]).tolist()


def comparer(train,test,base_train,base_test,pause):
    simple = regression(train,test,1,pause)
    riche = regression(train,test,2,pause)
    y = np.array([r['geste'] for r in test])
    obs = np.eye(3)[y]
    def erreur(p):
        return ((p-obs)**2).sum(1)
    def score(p,ref):
        d = erreur(ref)-erreur(p)
        return dict(brier=erreur(p).mean(),log_loss=-np.log(p[np.arange(len(y)),y]).mean(),
                    gain=d.mean(),ic_match=intervalle(d,[r['match'] for r in test]),
                    ic_joueur=intervalle(d,[r['cle'] for r in test]))
    bilan = dict(contexte=score(base_test,base_test),dernier=score(simple[1],base_test),
                 tactique=score(riche[1],base_test))
    if pause == 120:
        rang = regression(train,test,'rang',pause)[1]
        bilan['rang_zone'] = score(rang,base_test)
        bilan['tactique_vs_rang'] = score(riche[1],rang)
    for nom,(tr,te) in [('contexte',(base_train,base_test)),('tactique',riche)]:
        apprentissage = Sequences(train,tr,pause)
        theta = apprentissage.ajuster()
        validation = Sequences(test,te,pause)
        p,prior,post,_ = validation.filtrer(theta)
        sans = validation.filtrer(theta,False)[0]
        bilan['hmm_'+nom] = dict(parametres=theta.tolist(),vers_B=expit(theta[:3]).tolist(),
            sequences_train=len(apprentissage.rangs[0]),sequences_test=len(validation.rangs[0]),
            vs_reference=score(p,te),vs_sans_historique=score(p,sans),
            vs_dernier=score(p,simple[1]))
    return bilan


def analyser(rows,base):
    masque = np.array([r['saison']==2017 for r in rows])
    train = [r for r in rows if r['saison']==2017]
    test = [r for r in rows if r['saison']==2018]
    assert len(rows)==len(train)+len(test)
    assert not {r['match'] for r in train} & {r['match'] for r in test}
    bilan = dict(train=len(train),test=len(test))
    for an,echantillon in [(2017,train),(2018,test)]:
        bilan['propres_22_'+str(an)] = {
            str(k): np.bincount([r['geste'] for r in echantillon
                    if r['x']<=22 and min(r['rang'],5)==k],minlength=3).tolist()
            for k in range(1,6)}
    for pause in (120,30,300):
        bilan[str(pause)] = comparer(train,test,base[masque],base[~masque],pause)
    return bilan


if __name__=='__main__':
    rows = list(observations(Path(sys.argv[1])))
    base,_ = ajuster([r for r in rows if r['saison']==2017],rows,0)
    print(json.dumps(analyser(rows,base),indent=2,allow_nan=False))
