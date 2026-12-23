const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const html = fs.readFileSync(path.join(root, 'gradle-app/app/src/main/assets/public/index.html'), 'utf8')
const particles = fs.readFileSync(path.join(root, 'gradle-app/app/src/main/assets/public/ambient-particles.js'), 'utf8')
const icon = fs.readFileSync(path.join(root, 'gradle-app/app/src/main/res/drawable/ic_flow_foreground.xml'), 'utf8')
const gradle = fs.readFileSync(path.join(root, 'gradle-app/app/build.gradle.kts'), 'utf8')

assert.match(html, /var saved = 'flow';/, 'fresh installs should use the preview launch animation')
assert.match(particles, /elapsed >= 1880/, 'the icon should dissolve into the live field')
assert.match(html, /id: 'flow',\s+name: '流光粒子散开'/, 'settings should show the default launch mode')
assert.match(html, /return 'flow';/, 'settings should select flow when no preference is saved')
assert.match(particles, /length:\s*1950/, 'the ambient field should use the preview particle density')
assert.match(particles, /k < 22/, 'reply marks should use the preview particle count')
assert.match(particles, /Math\.sin\(3\.6 \* b \+ flowTime \* 0\.91\)/, 'reply marks should use the preview flow field')
assert.match(icon, /android:translateX="7\.2" android:translateY="7\.2"/, 'the adaptive icon mark should be centered')
assert.match(gradle, /versionCode = 336[\s\S]*versionName = "3\.3\.6"/)
for (const dir of ['values-v31', 'values-night-v31']) {
  const theme = fs.readFileSync(path.join(root, 'gradle-app/app/src/main/res', dir, 'styles.xml'), 'utf8')
  assert.match(theme, /windowSplashScreenAnimatedIcon">@drawable\/splash_blank</)
}

console.log('Flow release checks passed')
