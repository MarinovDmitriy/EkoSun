import os, glob
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def rd(p): return open(p, encoding='utf-8').read()
s = rd('src/shell.html')
css = rd('src/app.css') + rd('src/dept.css')
files = ['data_gen.js', 'data_img.js', 'data_models.js', 'data_codes.js', 'data_settings.js', 'data_gloss.js', 'data_ref.js', 'data_ref_extra.js', 'data_quiz.js']
files += sorted(os.path.relpath(p, 'src').replace(os.sep, '/') for p in glob.glob('src/quiz/*.js')) + ['data_wind.js', 'data_wind_codes.js', 'data_wind_models.js', 'data_wind_img.js', 'data_wind_guide.js', 'data_hints.js', 'app.js', 'wind.js', 'clients.js', 'wizard.js', 'guide.js', 'boot.js']
js ='\n'.join(rd('src/' + f) for f in files)
js = '{\n' + js + '\n}'
s = s.replace('/*CSS*/', css).replace('/*JS*/', js.replace('</script', '<\\/script'))
open('index.html', 'w', encoding='utf-8', newline='\n').write(s)
print(len(s))
