"""Build the attributed offline English-usage subset. Requires wordfreq==3.1.1."""
from pathlib import Path
from importlib.metadata import version, distribution
import json, subprocess
from wordfreq import zipf_frequency, tokenize
if version('wordfreq') != '3.1.1': raise RuntimeError('Use wordfreq==3.1.1 for reproducible scores.')
ROOT = Path(__file__).resolve().parents[1]
script = '''const fs=require('fs'),vm=require('vm');const c=vm.createContext({});vm.runInContext(fs.readFileSync('dist/rare-air/questions.js','utf8')+fs.readFileSync('dist/rare-air/rules.js','utf8'),c);console.log(vm.runInContext(`JSON.stringify([...new Set([...rareAirQuestions.flatMap(row=>row.slice(1).flatMap(s=>s.split('|'))),...Object.keys(rareAirAliases),...Object.values(rareAirAliases),...Object.keys(rareAirPlurals),...Object.values(rareAirPlurals)])].map(word=>({word,forms:rareAirForms(rareAirKey(word))})))`,c));'''
terms=json.loads(subprocess.check_output(['node','-e',script],cwd=ROOT,text=True))
parent={}
def find(k):
    parent.setdefault(k,k)
    if parent[k]!=k: parent[k]=find(parent[k])
    return parent[k]
def union(a,b): parent[find(a)]=find(b)
for term in terms:
    for form in term['forms']: union(term['forms'][0],form)
groups={}
for term in terms:
    group=groups.setdefault(find(term['forms'][0]),{'zipf':0,'estimated':False})
    freq=zipf_frequency(term['word'],'en',wordlist='large')
    if freq>group['zipf']:
        group['zipf']=freq
        group['estimated']=len(tokenize(term['word'],'en'))>1
values={key:[groups[find(key)]['zipf'],int(groups[find(key)]['estimated'])] for key in sorted(parent)}
header='''/* English-usage estimates derived with wordfreq 3.1.1 by Robyn Speer.\n * DATA LICENSE: CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/\n * Source: https://github.com/rspeer/wordfreq (language snapshot through about 2021).\n * Credits include Google Books Ngrams, Wikipedia, OPUS OpenSubtitles, and SUBTLEX\n * authors Marc Brysbaert, Boris New, and colleagues. SUBTLEX is freely available.\n * Full retained attribution: frequency-NOTICE.md and wordfreq-LICENSE.txt.\n * Modified: English subset of accepted answers; equivalent spellings use the highest\n * frequency. Values are [Zipf frequency, multi-token-estimate flag].\n * These are English usage estimates, NOT measured prompt-response probabilities. */\n'''
(ROOT/'dist/rare-air/frequency.js').write_text(header+'const rareAirFrequency = '+json.dumps(values,separators=(',',':'))+';\nconst RARE_AIR_SCORING_VERSION = "english-usage-7q-1";\n')
dist=distribution('wordfreq')
license_file=next(p for p in dist.files if str(p).endswith('.dist-info/LICENSE.txt'))
(ROOT/'dist/rare-air/wordfreq-LICENSE.txt').write_text(dist.locate_file(license_file).read_text())
print(json.dumps({'wordfreq':version('wordfreq'),'entries':len(values),'missing':sum(v[0]==0 for v in values.values())}))
