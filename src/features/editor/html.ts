/**
 * 富文本（HTML）与纯文本互转工具。
 *
 * 笔记正文以 HTML 存储（富文本编辑器产物），以下场景需要纯文本：
 * - 列表卡片摘要显示
 * - 搜索匹配（避免匹配到标签名）
 * - 导出 .txt / .md、导入纯文本
 */

const TAG_RE = /<[^>]*>/g
const BLOCK_END_RE = /<\/(p|div|h[1-6]|li|blockquote|pre|tr)>/gi
const BR_RE = /<br\s*\/?>/gi
const MULTI_NEWLINE_RE = /\n{3,}/g
const WS_TRIM_RE = /^\s+|\s+$/g
const AMP_RE = /&/g
const LT_RE = /</g
const GT_RE = />/g
const BLANK_LINE_RE = /\n{2,}/
const SINGLE_NEWLINE_RE = /\n/g

const ENTITIES: Record<string, string> = {
    '&nbsp;': ' ',
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': '\'',
    '&apos;': '\'',
}

/** HTML 转纯文本：保留块级换行、解码常见实体、压缩多余空行 */
export function htmlToPlainText(html: string): string {
    if (!html) return ''
    let text = html
        .replace(BR_RE, '\n')
        .replace(BLOCK_END_RE, '\n')
        .replace(TAG_RE, '')
    for (const [entity, char] of Object.entries(ENTITIES)) {
        text = text.split(entity).join(char)
    }
    return text.replace(MULTI_NEWLINE_RE, '\n\n').replace(WS_TRIM_RE, '')
}

/** 纯文本转 HTML：转义后按空行分段（导入、旧数据迁移用） */
export function plainTextToHtml(text: string): string {
    if (!text) return ''
    const escaped = text
        .replace(AMP_RE, '&amp;')
        .replace(LT_RE, '&lt;')
        .replace(GT_RE, '&gt;')
    return escaped
        .split(BLANK_LINE_RE)
        .map(para => `<p>${para.replace(SINGLE_NEWLINE_RE, '<br>')}</p>`)
        .join('')
}
