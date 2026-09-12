import { useEffect, useState } from 'react'
import { Keyboard, Platform } from 'react-native'

/**
 * 键盘高度（px）。
 *
 * Android 在 edge-to-edge 下窗口不随键盘缩小，`adjustResize` 不再生效，
 * 编辑页需要按此高度手动给内容留白，否则底部内容会被输入法遮挡、无法滚到末尾。
 * iOS 侧一般由 KeyboardAvoidingView 处理，本 hook 也可用于需要精确高度时。
 */
export function useKeyboardHeight(): number {
    const [height, setHeight] = useState(0)

    useEffect(() => {
        const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow'
        const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide'
        const showSub = Keyboard.addListener(showEvent, (e) => {
            setHeight(e.endCoordinates.height)
        })
        const hideSub = Keyboard.addListener(hideEvent, () => {
            setHeight(0)
        })
        return () => {
            showSub.remove()
            hideSub.remove()
        }
    }, [])

    return height
}
