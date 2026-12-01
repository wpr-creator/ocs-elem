const fs = require('node:fs');
const path = require('node:path');

const output = process.argv[2];
if (!output || fs.existsSync(output)) {
  throw new Error('Pass the path to a new, empty output folder outside the repository.');
}
const repository = path.resolve(__dirname, '../..');
const destination = path.resolve(output);
if (destination === repository || destination.startsWith(repository + path.sep)) {
  throw new Error('Package outside the repository.');
}
const game = path.join(repository, 'dist/rare-air');
const read = name => fs.readFileSync(path.join(game, name), 'utf8');

const scripts = ['questions.js', 'frequency.js', 'rules.js', 'game.js'];
const style = read('style.css').replace(/url\('\.\.\/fonts\/([^']+)'\)/g, (_, name) => {
  const mime = name.endsWith('.woff2') ? 'font/woff2' : 'font/ttf';
  const bytes = fs.readFileSync(path.join(game, '../fonts', name)).toString('base64');
  return `url('data:${mime};base64,${bytes}')`;
});
const html = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + style + '</style>')
  .replace(/\s*<script defer src="[^"]+"><\/script>/g, '')
  .replace('</body>', () => '<script>const RARE_AIR_CLASSROOM = true;<? if (codeAccess) { ?>const RARE_AIR_CODE_ACCESS = true;<? } ?></script>\n' +
    scripts.map(name => '<script>\n' + read(name) + '\n</script>').join('\n') + '\n</body>');

fs.mkdirSync(destination, {recursive: true});
fs.writeFileSync(path.join(destination, 'Index.html'), html);
fs.writeFileSync(path.join(destination, 'RareAirRules.gs'), scripts.slice(0, -1).map(read).join('\n'));
for (const name of ['Code.gs', 'Teacher.html', 'appsscript.json']) {
  fs.copyFileSync(path.join(__dirname, name), path.join(destination, name));
}
fs.copyFileSync(path.join(game, '../fonts/manrope-OFL.txt'), path.join(destination, 'manrope-OFL.txt'));

// Single-file form for deployments already using one Code.gs file.
const teacher = fs.readFileSync(path.join(__dirname, 'Teacher.html'), 'utf8');
let backend = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8')
  .replace("HtmlService.createHtmlOutputFromFile('Teacher')", "HtmlService.createHtmlOutput(rareAirTeacherHtml_())")
  .replace("const template = HtmlService.createTemplateFromFile('Index');\n    template.codeAccess = codeAccess_();\n    return template.evaluate()", "return HtmlService.createHtmlOutput(rareAirStudentHtml_())");
const marker = '<? if (codeAccess) { ?>const RARE_AIR_CODE_ACCESS = true;<? } ?>';
const bundled = backend + '\n' + scripts.slice(0, -1).map(read).join('\n') +
  '\nfunction rareAirStudentHtml_() { return ' + JSON.stringify(html) +
  '.replace(' + JSON.stringify(marker) + ', codeAccess_() ? "const RARE_AIR_CODE_ACCESS = true;" : ""); }\n' +
  'function rareAirTeacherHtml_() { return ' + JSON.stringify(teacher) + '; }\n';
fs.writeFileSync(path.join(destination, 'Bundled.gs'), bundled);

for (const name of ['frequency-NOTICE.md', 'wordfreq-LICENSE.txt']) fs.copyFileSync(path.join(game, name), path.join(destination, name));

for (const name of ['fredoka-OFL.txt', 'nunitosans-OFL.txt']) fs.copyFileSync(path.join(game, '../fonts', name), path.join(destination, name));
