import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEFAULT_SETTINGS, type Settings, type ModelProfile } from '../types'

const uid = () => Math.random().toString(36).slice(2, 10)

interface SettingsStore {
  settings: Settings
  update: (partial: Partial<Settings>) => void
  addProfile: () => void
  updateProfile: (id: string, patch: Partial<ModelProfile>) => void
  removeProfile: (id: string) => void
  setActiveProfile: (id: string) => void
  reset: () => void
}

/** 把某个配置同步到顶层字段（聊天请求实际读取的就是这三个） */
const applyProfile = (profiles: ModelProfile[], id: string): Partial<Settings> => {
  const p = profiles.find(x => x.id === id) ?? profiles[0]
  if (!p) return {}
  return { activeProfileId: p.id, baseUrl: p.baseUrl, apiKey: p.apiKey, model: p.model, apiKind: p.apiKind ?? 'chat' }
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      update: (partial) => set(s => ({ settings: { ...s.settings, ...partial } })),

      addProfile: () => set(s => {
        const cur = s.settings
        const tpl = cur.profiles.find(p => p.id === cur.activeProfileId) ?? cur.profiles[0]
        const p: ModelProfile = {
          id: uid(),
          name: `配置 ${cur.profiles.length + 1}`,
          baseUrl: cur.baseUrl,
          apiKey: cur.apiKey,
          model: cur.model,
          thinking: tpl?.thinking ?? true,
          apiKind: tpl?.apiKind ?? 'chat',
        }
        const profiles = [...cur.profiles, p]
        return { settings: { ...cur, profiles, ...applyProfile(profiles, p.id) } }
      }),

      updateProfile: (id, patch) => set(s => {
        const cur = s.settings
        // 编辑当前生效配置时，同步顶层字段，聊天请求立即用新值
        const active = id === cur.activeProfileId
        const profiles = cur.profiles.map(p => (p.id === id ? { ...p, ...patch } : p))
        const merged = active ? { ...cur, baseUrl: patch.baseUrl ?? cur.baseUrl, apiKey: patch.apiKey ?? cur.apiKey, model: patch.model ?? cur.model } : cur
        if (active) {
          const p = profiles.find(x => x.id === id)!
          return {
            settings: { ...merged, profiles, baseUrl: p.baseUrl, apiKey: p.apiKey, model: p.model, apiKind: p.apiKind ?? 'chat' },
          }
        }
        return { settings: { ...cur, profiles } }
      }),

      removeProfile: (id) => set(s => {
        const cur = s.settings
        if (cur.profiles.length <= 1) return {}
        const profiles = cur.profiles.filter(p => p.id !== id)
        if (id === cur.activeProfileId) {
          return { settings: { ...cur, profiles, ...applyProfile(profiles, profiles[0].id) } }
        }
        return { settings: { ...cur, profiles } }
      }),

      setActiveProfile: (id) => set(s => {
        const cur = s.settings
        return { settings: { ...cur, ...applyProfile(cur.profiles, id) } }
      }),

      reset: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: 'deepseek-settings',
      // 旧版本数据没有 profiles：用旧的顶层 baseUrl/apiKey/model 生成默认配置
      merge: (persisted: any, current) => {
        if (!persisted?.settings) return current
        const ps = persisted.settings
        const hasProfiles = Array.isArray(ps.profiles) && ps.profiles.length > 0
        const normalize = (p: any): ModelProfile => ({ thinking: true, apiKind: 'chat', ...p })
        const profiles: ModelProfile[] = hasProfiles
          ? ps.profiles.map(normalize)
          : [normalize({
              id: 'default',
              name: '默认',
              baseUrl: ps.baseUrl || 'https://api.deepseek.com',
              apiKey: ps.apiKey || '',
              model: ps.model || 'deepseek-chat',
            })]
        const activeId = hasProfiles && ps.activeProfileId ? ps.activeProfileId : profiles[0].id
        const active = profiles.find(p => p.id === activeId) ?? profiles[0]
        return {
          ...current,
          settings: {
            ...current.settings,
            ...ps,
            profiles,
            activeProfileId: active.id,
            baseUrl: active.baseUrl,
            apiKey: active.apiKey,
            model: active.model,
            apiKind: active.apiKind ?? 'chat',
            // 配色只保留水墨黑（用户 m05368）：旧数据里的彩色方案统一回落
            scheme: 'ink',
            // 旧默认值 4096 → 新默认 16k（用户未主动改过）
            maxTokens: ps.maxTokens === 4096 ? 16384 : (ps.maxTokens || 16384),
            pasteToTxt: typeof ps.pasteToTxt === 'number' ? ps.pasteToTxt : 800,
            // 旧数据里的 ios / morandi 已下线（用户 m05368 只留极简白与水墨黑），统一回落到极简白
            styleId: typeof ps.styleId === 'string' && ['minimal','ink'].includes(ps.styleId) ? ps.styleId : 'minimal',
            // 正文字号只接受 4 档，密度只接受 3 档（避免旧数据/手改 localStorage 造成怪值）
            textScale: [1, 1.08, 1.16, 1.3].includes(ps.textScale) ? ps.textScale : 1,
            density: ['compact', 'normal', 'roomy'].includes(ps.density) ? ps.density : 'normal',
          },
        }
      },
    }
  )
)
