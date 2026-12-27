const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const html = fs.readFileSync(path.join(root, 'gradle-app/app/src/main/assets/public/index.html'), 'utf8')
const reply = fs.readFileSync(path.join(root, 'gradle-app/app/src/main/assets/public/reply-text.js'), 'utf8')
const icon = fs.readFileSync(path.join(root, 'gradle-app/app/src/main/res/drawable/ic_bot.xml'), 'utf8')
const gradle = fs.readFileSync(path.join(root, 'gradle-app/app/build.gradle.kts'), 'utf8')

assert.match(html,/bot\/icon\.svg/)
assert.doesNotMatch(html+reply,/ds-particle-field|ambient-particles|ds-reply-field/)
assert.match(icon,/android:translateX="10" android:translateY="10"/)
const version = gradle.match(/versionName = "([\d.]+)"/)[1]
assert.equal(Number(gradle.match(/versionCode = (\d+)/)[1]), Number(version.replaceAll('.', '')))
for (const dir of ['values-v31', 'values-night-v31']) {
  const theme = fs.readFileSync(path.join(root, 'gradle-app/app/src/main/res', dir, 'styles.xml'), 'utf8')
  assert.match(theme, /windowSplashScreenAnimatedIcon">@drawable\/bot_launch</)
}

console.log('Flow release checks passed')
