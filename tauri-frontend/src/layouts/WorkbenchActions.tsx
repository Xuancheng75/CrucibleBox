import { Button, message } from 'antd'
import { MoonOutlined, SunOutlined } from '@ant-design/icons'
import { useThemeStore } from '../store/theme.store'
import { switchPreset } from '../features/plugins/runtime/NextThemeController'
export default function WorkbenchActions() {
  const id = useThemeStore((s) => s.theme.id)
  const dark = id === 'dark'
  const report = (e: unknown) => message.error(String(e))
  return (
    <>
      {(dark || id === 'light') && (
        <Button
          type="text"
          shape="circle"
          title={dark ? '切换到浅色' : '切换到深色'}
          icon={dark ? <SunOutlined /> : <MoonOutlined />}
          onClick={() =>
            void switchPreset(dark ? 'light' : 'dark')
              .then((ok) => {
                if (!ok) message.error('无法保存主题')
              })
              .catch(report)
          }
        />
      )}
    </>
  )
}
