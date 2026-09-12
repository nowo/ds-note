import type { ReactElement } from 'react'
import type { IconRecord } from 'react-native-pell-rich-editor'
import { useEffect, useMemo, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import { actions, RichEditor, RichToolbar } from 'react-native-pell-rich-editor'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { AppIcon } from '@/components/app-icon'

const styles = StyleSheet.create({
    wrap: {
        flex: 1,
    },
    // 左右留白由 RN 控制（与标题同一 16dp），避免 WebView 内 CSS px 与 dp 换算产生差异
    editor: {
        flex: 1,
        backgroundColor: '#fff',
        marginHorizontal: 16,
    },
    // 外层负责背景铺满到屏幕底（含手势条区域），内层 RichToolbar 保持自身 44 高度
    toolbarWrap: {
        backgroundColor: '#f6f7f9',
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: '#e3e3e3',
    },
    toolbar: {
        backgroundColor: '#f6f7f9',
    },
})

/** 工具栏按钮（不含图片/链接，后续需要再加） */
const TOOLBAR_ACTIONS: actions[] = [
    actions.undo,
    actions.redo,
    actions.setBold,
    actions.setItalic,
    actions.setUnderline,
    actions.setStrikethrough,
    actions.heading2,
    actions.heading3,
    actions.insertBulletsList,
    actions.insertOrderedList,
    actions.blockquote,
    actions.code,
    actions.removeFormat,
]

/** action → mdi 图标（需在 babel.config.js 的 iconify 列表中声明） */
const ACTION_ICONS: Record<string, string> = {
    [actions.undo]: 'mdi:undo',
    [actions.redo]: 'mdi:redo',
    [actions.setBold]: 'mdi:format-bold',
    [actions.setItalic]: 'mdi:format-italic',
    [actions.setUnderline]: 'mdi:format-underline',
    [actions.setStrikethrough]: 'mdi:format-strikethrough',
    [actions.heading2]: 'mdi:format-header-2',
    [actions.heading3]: 'mdi:format-header-3',
    [actions.insertBulletsList]: 'mdi:format-list-bulleted',
    [actions.insertOrderedList]: 'mdi:format-list-numbered',
    [actions.blockquote]: 'mdi:format-quote-close',
    [actions.code]: 'mdi:code-tags',
    [actions.removeFormat]: 'mdi:format-clear',
}

const EDITOR_STYLE = {
    backgroundColor: '#fff',
    color: '#222',
    placeholderColor: '#bbb',
    caretColor: '#2f6fed',
    // 左右留白交给外层 RN 的 marginHorizontal（与标题一致），这里只留上下间距
    contentCSSText: 'font-size: 16px; line-height: 1.7; padding: 8px 0;',
}

interface NoteRichEditorProps {
    /** 初始 HTML（笔记内容；加载完成后自动填充） */
    initialHtml: string
    placeholder?: string
    /** 内容变化回调（参数为 HTML） */
    onChangeHtml: (html: string) => void
    /** 首次渲染后是否自动聚焦 */
    autoFocus?: boolean
}

/**
 * 富文本编辑器：基于 react-native-pell-rich-editor（WebView，无原生依赖，Expo Go 可用）。
 * 正文以 HTML 存储；纯文本场景（摘要/搜索/导出）用 features/editor/html.ts 转换。
 */
export function NoteRichEditor({
    initialHtml,
    placeholder = '开始输入内容…',
    onChangeHtml,
    autoFocus = false,
}: NoteRichEditorProps) {
    const editorRef = useRef<RichEditor>(null)
    // 内容已填充标记：initialContentHTML 只在挂载时生效，异步加载的笔记需用 setContentHTML 补填
    const filledRef = useRef(false)
    // 底部安全区（手势条）：工具栏背景铺满到屏幕底，内容用 padding 避开手势条
    const insets = useSafeAreaInsets()

    useEffect(() => {
        if (filledRef.current) return
        if (initialHtml.length > 0) {
            editorRef.current?.setContentHTML(initialHtml)
            filledRef.current = true
        }
    }, [initialHtml])

    const iconMap = useMemo(() => {
        const map: Record<string, (icon: IconRecord) => ReactElement> = {}
        for (const [action, icon] of Object.entries(ACTION_ICONS)) {
            map[action] = ({ selected, iconSize, tintColor }: IconRecord) => (
                <AppIcon
                    name={icon}
                    size={iconSize}
                    color={selected ? '#2f6fed' : tintColor}
                />
            )
        }
        return map
    }, [])

    return (
        <View style={styles.wrap}>
            <RichEditor
                ref={editorRef}
                useContainer={false}
                style={styles.editor}
                initialContentHTML={initialHtml}
                placeholder={placeholder}
                initialFocus={autoFocus}
                onChange={onChangeHtml}
                editorStyle={EDITOR_STYLE}
                defaultParagraphSeparator="div"
            />
            <View style={[styles.toolbarWrap, { paddingBottom: insets.bottom }]}>
                <RichToolbar
                    editor={editorRef}
                    actions={TOOLBAR_ACTIONS}
                    iconMap={iconMap}
                    style={styles.toolbar}
                    iconSize={20}
                    iconTint="#555"
                    selectedIconTint="#2f6fed"
                />
            </View>
        </View>
    )
}
