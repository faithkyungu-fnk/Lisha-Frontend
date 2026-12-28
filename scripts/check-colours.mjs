// Fails when a change adds a raw colour instead of a token.
// It only reads the lines you add, so pages that have not moved yet still pass.
// Run: npm run check:colours
import { execFileSync } from 'node:child_process'

const base = process.argv[2] || 'origin/main'
const diff = execFileSync(
  'git',
  ['diff', base, '--unified=0', '--', 'src/*.css', 'src/*.jsx'],
  { encoding: 'utf8' }
)

let file = ''
const problems = []

for (const line of diff.split('\n')) {
  if (line.startsWith('+++ ')) {
    file = line.slice(6)
  } else if (
    line.startsWith('+') &&
    !file.startsWith('src/styles/') &&
    /#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(line)
  ) {
    problems.push(`${file}: ${line.slice(1).trim()}`)
  }
}

if (problems.length > 0) {
  console.error('Use a colour from src/styles/tokens.css instead:\n')
  console.error(problems.join('\n'))
  process.exit(1)
}

console.log('No raw colours added.')
