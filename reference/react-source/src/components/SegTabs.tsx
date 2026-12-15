import { useEffect, useRef, useState } from 'react'

export interface SegOption<T extends string | number> {
  value: T
  label: string
}

interface Props<T extends string | number> {
  options: SegOption<T>[]
  value: T
  onChange: (value: T) => void
  /** 无障碍名称，例如「主题」「加载动画尺寸」 */
  label: string
  /** 紧凑版：用在设置页右侧的开关行里 */
  compact?: boolean
}

/**
 * 分段控件 + 滑动指示器（用户 m04684 参考的 YouTube「CSS Only Navigation Tabs
 * with Sliding Menu Indicator」效果）。
 *
 * 滑块是一个绝对定位的胶囊，宽度 = 容器内宽 / 选项数，靠
 * `transform: translateX(计算值)` 滑到当前项；只动 transform，不重排。
 * 缓动与时长走全站唯一曲线 --ease-out（docs/motion-spec.md）。
 */
export function SegTabs<T extends string | number>({ options, value, onChange, label, compact }: Props<T>) {
  const index = Math.max(0, options.findIndex(o => o.value === value))
  const wrapRef = useRef<HTMLDivElement>(null)
  // 首帧不要从 0 滑过来：挂载后再开启过渡
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div
      ref={wrapRef}
      className={'seg-tabs' + (compact ? ' compact' : '') + (ready ? ' ready' : '')}
      style={{ ['--seg-count' as string]: options.length, ['--seg-index' as string]: index }}
      role="radiogroup"
      aria-label={label}
    >
      <span className="seg-indicator" aria-hidden="true" />
      {options.map(o => {
        const on = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            className={'seg-item' + (on ? ' on' : '')}
            onClick={() => onChange(o.value)}
            onKeyDown={e => {
              if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
              e.preventDefault()
              const next = (index + (e.key === 'ArrowRight' ? 1 : -1) + options.length) % options.length
              onChange(options[next].value)
              const btns = wrapRef.current?.querySelectorAll<HTMLButtonElement>('.seg-item')
              btns?.[next]?.focus()
            }}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
