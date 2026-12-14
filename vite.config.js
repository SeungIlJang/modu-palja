import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 모두의 인성측정(ai-human-scanner)의 vite 설정에서 사이트 주소·OTA 버전 부분을 가져왔다.
const [owner, repo] = (process.env.GITHUB_REPOSITORY || '').split('/')
const base = repo ? `/${repo}/` : '/'
const { homepage, liveUpdate, ads } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))
// 공유 링크가 가리킬 웹 주소. 앱 안(https://localhost)에서 만든 링크도 이 주소로 간다.
const siteUrl = (process.env.SITE_URL || (repo ? `https://${owner.toLowerCase()}.github.io/${repo}/` : homepage)).replace(/\/?$/, '/')

function otaVersion() {
  let outDir
  return {
    name: 'site-url-and-ota-version',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir) },
    transformIndexHtml: html => html.replaceAll('__SITE_URL__', siteUrl),
    // 앱에 들어가는 파일 전체의 지문. 같은 소스면 같은 버전이라 새로 설치한 앱이 자기 자신을 다시 받지 않는다.
    closeBundle() {
      const shipped = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile())
        .map(entry => relative(outDir, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
        .filter(path => !/^ota\//.test(path) && path !== 'ota-version.json')
        .sort()
      const hash = createHash('sha256')
      for (const path of shipped) hash.update(path).update(readFileSync(join(outDir, path)))
      writeFileSync(join(outDir, 'ota-version.json'), JSON.stringify({ version: hash.digest('hex').slice(0, 16), nativeApi: liveUpdate.nativeApi, built: new Date().toISOString() }) + '\n')
    }
  }
}

export default defineConfig({
  base,
  define: { __SITE_URL__: JSON.stringify(siteUrl), __ADS__: JSON.stringify(ads) },
  plugins: [vue(), otaVersion()]
})
