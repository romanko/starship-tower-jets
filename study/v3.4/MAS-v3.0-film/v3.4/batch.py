import json,subprocess,sys,concurrent.futures as ft
def run(kv):
 k,o=kv
 p=o.pop('profile','40-15-10')
 subprocess.run(['node','run.mjs',k,p,sys.argv[1],json.dumps(o)],check=True)
jobs=json.load(open(sys.argv[2]))
with ft.ThreadPoolExecutor(7) as pool:list(pool.map(run,jobs.items()))
