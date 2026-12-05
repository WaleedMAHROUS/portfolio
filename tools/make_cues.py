#!/usr/bin/env python3
"""Builds data/cues.json: the time (seconds) at which each card, tab or journey stop should light up while a voice file plays.
Method (no speech recognition is available offline): split each script into phrases at its punctuation and <pause>/<breath> tags,
detect the real silences in the mp3 with ffmpeg, align phrase boundaries to those silences with a small dynamic programme,
and place each cue by character position between the aligned boundaries. Accuracy is roughly +-0.5 s. Re-run after changing any audio.
Usage: python3 tools/make_cues.py [--debug]"""
import json, re, subprocess, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
DEBUG = '--debug' in sys.argv
FILES = {'globe':'01_welcome','expertise':'02_expertise','journey':'03_journey','credentials':'04_credentials','tools':'05_tools','contact':'06_contact','cv':'07_cv'}

# markers: (substring of the script, target). Targets: int or [ints] = visible data-spot cards in page order; str = tab id / 'filters'.
SPEC = {
 'en': {
  'expertise': [('Wildlife hazard management is the core','whm'),('Environment, health and safety systems are the second','ehs'),('The third is sustainable aviation fuel','saf'),('And the veterinary background','vet')],
  'journey': [('This is the path',0),('It began with a veterinary clinic',1),('then Egyptian Airports Company',2),('where I covered wildlife',3),("A master's degree in Japan",5),('then the Cairo Metro project',6),('Since two thousand twenty-one',7),('in two thousand twenty-four I founded',8),('You can filter the timeline','filters')],
  'credentials': [("A master's degree from Mie",0),('Professional courses include',1),('strategic airport management at Narita',2),('I speak Arabic',5)],
  'tools': [('There is an orientation platform',0),('a video course',1),('a risk assessment tool',2),('a risk intelligence platform',3),('two habitat scanners',[4,5])],
  'contact': [('write to me on WhatsApp',1),('or by email',[2,3]),('The first thirty minutes',0)],
  'cv': [('You can download it in English',[0,1]),('or print this page',[2])],
 },
 'ar': {
  'expertise': [('المحور الأول','whm'),('المحور التاني','ehs'),('المحور التالت','saf'),('وتحت ده كله','vet')],
  'journey': [('دي الطريق',0),('بدأت بعيادة بيطرية',1),('وبعدها الشركة المصرية للمطارات',2),('وهناك غطيت',3),('بعد كده جت الماجستير',5),('وبعدها مشروع مترو القاهرة',6),('ومن سنة ألفين وواحد وعشرين',7),('وفي سنة ألفين وأربعة وعشرين',8),('وتقدروا تفلتروا','filters')],
  'credentials': [('ماجستير من جامعة',0),('ومن الدورات المهنية',1),('والإدارة الاستراتيجية للمطارات',2),('لغتي الأم',5)],
  'tools': [('فيها منصة تعريفية',0),('وكورس فيديو',1),('وأداة لتقييم المخاطر',2),('ومنصة لذكاء المخاطر',3),('وأداتين لفحص الموائل',[4,5])],
  'contact': [('ابعتلي على واتساب',1),('أو على الإيميل',[2,3]),('وأول تلاتين دقيقة',0)],
  'cv': [('تقدروا تنزّلوها',[0,1]),('أو تطبعوا',[2])],
 }}

def script_text(lang, view):
    if lang == 'en':
        t = (ROOT/'voice-over-scripts/en'/(FILES[view]+'.txt')).read_text(encoding='utf-8')
        return t.split('=== SCRIPT ===')[1].strip()
    md = (ROOT/'voice-over-scripts/ar/ALL_Egyptian_dialect_scripts.md').read_text(encoding='utf-8')
    blocks = re.findall(r'```\n(.*?)```', md, re.S)
    order = ['globe','expertise','journey','credentials','tools','contact','cv']
    return blocks[order.index(view)].split('=== SCRIPT ===')[1].strip()

def silences(path):
    out = subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(path),'-af','silencedetect=noise=-32dB:d=0.2','-f','null','-'],capture_output=True,text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
    dur = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(path)],capture_output=True,text=True).stdout)
    while len(en) < len(st): en.append(dur)
    return list(zip(st,en)), dur

def tokenise(raw):
    """returns clean text and boundaries [(clean_index_of_next_phrase_start, strength)]"""
    clean, bnd = '', []
    for part in re.split(r'(<pause>|<breath>)', raw):
        if part in ('<pause>','<breath>'):
            clean = clean.rstrip()+' '
            if bnd and bnd[-1][0] >= len(clean)-1: bnd[-1] = (bnd[-1][0], 3)
            else: bnd.append((len(clean), 3))
            continue
        for ch in part:
            clean += ch
            if ch in '.!?؟': bnd.append((len(clean)+1, 2))
            elif ch in ',،:;': bnd.append((len(clean)+1, 1))
    return clean, bnd

def nchars(s): return len(re.sub(r'[\W_]+','',s))

def align(clean, bnd, sil, dur):
    """monotone alignment of phrase boundaries to detected silences; consecutive matches must agree with the local speaking rate"""
    import math
    lead = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
    trail = sil[-1][0] if sil and sil[-1][1] >= dur-0.05 else dur
    inner = [(a,b) for a,b in sil if a > 0.4 and b < dur-0.3]
    totsil = sum(b-a for a,b in inner)
    speech = trail - lead - totsil
    total = nchars(clean)
    r = speech/total                                   # seconds of speech per character
    S, acc = [], 0.0
    for a,b in inner: S.append(a - lead - acc); acc += b-a
    cp = [nchars(clean[:i]) for i,_ in bnd]            # characters before each boundary
    K, J = len(bnd), len(inner)
    U = {3:2.5, 2:1.2, 1:0.5}
    def mcost(k, j):                                   # cost of matching boundary k to silence j (strength vs silence length)
        d = inner[j][1]-inner[j][0]; st = bnd[k][1]; c = 0.0
        if st == 3 and d < 0.5: c += 1.5
        if st == 1 and d > 0.9: c += 0.6
        return c
    # states: (k,j) matched. start (-1,-1) at speech time 0, chars 0. end (K,J) at speech time `speech`, chars total.
    INF = 1e18
    states = [(-1,-1,0.0,0)] + [(k,j,S[j],cp[k]) for k in range(K) for j in range(J)] + [(K,J,speech,total)]
    n = len(states); best = [INF]*n; prev = [-1]*n; best[0] = 0.0
    for a in range(n):
        if best[a] >= INF: continue
        ka, ja, ta, ca = states[a]
        for b in range(a+1, n):
            kb, jb, tb, cb = states[b]
            if kb <= ka or jb <= ja: continue
            e = (tb-ta) - r*(cb-ca)
            sg = 0.35*math.sqrt(max(0.0, r*(cb-ca))) + 0.3
            c = 0.5*(e/sg)**2 + sum(U[bnd[k][1]] for k in range(ka+1, kb))
            if 0 <= kb < K: c += mcost(kb, jb)
            if best[a] + c < best[b]: best[b] = best[a] + c; prev[b] = a
    path, x = [], n-1
    while x != -1: path.append(x); x = prev[x]
    path.reverse()
    anchors = [(0, lead)]
    for x in path[1:-1]:
        k, j, _, _ = states[x]; anchors.append((bnd[k][0], inner[j][1]))
    anchors.append((len(clean), trail)); anchors.sort()
    return anchors, inner, None, bnd

def time_at(idx, anchors):
    for (i0,t0),(i1,t1) in zip(anchors, anchors[1:]):
        if i0 <= idx <= i1:
            c0, c1 = nchars(''), nchars('')
            return t0 + (t1-t0)*((idx-i0)/max(1,(i1-i0)))
    return anchors[-1][1]

def main():
    out = {}
    for lang in ('ar','en'):
        out[lang] = {}
        for view, markers in SPEC[lang].items():
            raw = script_text(lang, view)
            clean, bnd = tokenise(raw)
            sil, dur = silences(ROOT/'audio'/lang/(view+'.mp3'))
            anchors, inner, match, bnd = align(clean, bnd, sil, dur)
            cues = []
            for sub, tgt in markers:
                i = clean.find(sub)
                if i < 0: sys.exit(f'marker not found: {lang}/{view}: {sub}')
                # position within phrase: use character weights between anchors
                t = time_at(i, anchors)
                at_anchor = any(abs(i-ai) <= 1 for ai,_ in anchors)
                t = max(0.0, t - (0.12 if at_anchor else 0.0))
                cues.append({'t': round(t,2), 'to': tgt})
                if DEBUG: print(f'{lang}/{view:11s} {t:6.2f}s {"snap" if at_anchor else "lerp"} {tgt!s:8s} {sub}')
            out[lang][view] = {'dur': round(dur,2), 'cues': cues}
    (ROOT/'data/cues.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
    print('wrote data/cues.json')
main()
