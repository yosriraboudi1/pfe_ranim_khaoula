const fs = require('fs');
const path = require('path');

const base = 'C:/Users/LENOVO/Desktop/pfe_ranim_khaoula/APUS-ERP-Front/src/app/features';

function makeGetter(varName, codeField, libelleField) {
  const bs = String.fromCharCode(92); // backslash
  const bt = String.fromCharCode(96); // backtick
  const dol = '$';
  const template = bt + '- ' + dol + '{' + varName + '.' + codeField + '} : ' + dol + '{' + varName + '.' + libelleField + '}' + bt;
  const ret = "    return this.dataSource.data.slice(0, 30).map((" + varName + ": any) => " + template + ").join('" + bs + "n');";
  return '  get assistantContext(): string {\n' + ret + '\n  }';
}

const components = [
  { file: 'parametres/devise/devise-list/devise-list.component.ts',
    getter: makeGetter('d', 'codeDevise', 'libelleDevise') },
  { file: 'parametres/activite-societe/activite-societe-list/activite-societe-list.component.ts',
    getter: makeGetter('a', 'codeActiviteSociete', 'libelleActiviteSociete') },
  { file: 'parametres/code-postal/code-postal-list/code-postal-list.component.ts',
    getter: makeGetter('c', 'idCodePostal', 'libelleCodePostal') },
  { file: 'parametres/forme-juridique/forme-juridique-list/forme-juridique-list.component.ts',
    getter: makeGetter('f', 'codeFormeJuridique', 'libelleFormeJuridique') },
  { file: 'parametres/pays/pays-list/pays-list.component.ts',
    getter: makeGetter('p', 'codePays', 'libellePays') },
  { file: 'parametres/type-identite/type-identite-list/type-identite-list.component.ts',
    getter: makeGetter('t', 'codeTypeIdentite', 'libelleTypeIdentite') },
  { file: 'documents/type-document/type-document-list/type-document-list.component.ts',
    getter: makeGetter('t', 'codeTypeDocument', 'libelleTypeDocument') },
  { file: 'articles/tva/tva-list/tva-list.component.ts',
    getter: makeGetter('t', 'codeTVA', 'libelleTVA') }
];

// Verify getter format
console.log('Sample getter (devise):');
console.log(JSON.stringify(components[0].getter));

for (const comp of components) {
  const filePath = path.join(base, comp.file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Step 1: Normalize CRLF -> LF
  content = content.replace(/\r\n/g, '\n');

  // Step 2: Remove all assistantContext getter blocks (iterate until stable)
  let prev;
  let iter = 0;
  do {
    prev = content;
    // Remove getter block + following } (class closer was included)
    content = content.replace(/\n\s*get assistantContext\(\): string \{[^}]*\}\n\}/g, '\n}');
    // Remove getter block + following empty lines (orphan getter at end)
    content = content.replace(/\n\s*get assistantContext\(\): string \{[^}]*\}\n?/g, '\n');
    iter++;
  } while (content !== prev && iter < 10);

  // Trim trailing whitespace/newlines
  content = content.trimEnd();

  // Step 3: Find the class closing brace using brace counting
  const exportClassIdx = content.indexOf('export class ');
  if (exportClassIdx === -1) { console.error('No export class:', comp.file); continue; }

  // Find opening brace of class
  let classOpenBrace = content.indexOf('{', exportClassIdx);
  let depth = 0;
  let classCloseBrace = -1;

  for (let i = classOpenBrace; i < content.length; i++) {
    const c = content[i];
    if (c === '{') depth++;
    else if (c === '}') {
      depth--;
      if (depth === 0) {
        classCloseBrace = i;
        break;
      }
    }
  }

  if (classCloseBrace === -1) { console.error('Class close brace not found:', comp.file); continue; }

  // Step 4: Insert getter before class closing brace
  content = content.slice(0, classCloseBrace) + '\n' + comp.getter + '\n}\n';

  fs.writeFileSync(filePath, content, 'utf8');

  // Verify
  const lines = content.split('\n');
  const getterLine = lines.findIndex(l => l.includes('get assistantContext'));
  console.log('OK: ' + comp.file + ' - getter at line ' + (getterLine + 1) + '/' + lines.length);
}

// Final verification of devise-list join content
const check = fs.readFileSync(path.join(base, 'parametres/devise/devise-list/devise-list.component.ts'), 'utf8');
const joinPos = check.indexOf('.join(');
console.log('\nDevise join check:', JSON.stringify(check.slice(joinPos, joinPos + 15)));
console.log('\nDone!');
